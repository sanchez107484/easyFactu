import { RecurringStatus as PrismaRecurringStatus } from '@prisma/client';
import { RecurringInvoiceSchedulerService } from '../src/modules/recurring-invoices/recurring-invoice-scheduler.service';
import {
  RecurringInvoiceGeneratorService,
  RecurringWithLines,
} from '../src/modules/recurring-invoices/recurring-invoice-generator.service';
import {
  RecurringInvoiceService,
  RecurringRunClaim,
} from '../src/modules/recurring-invoices/recurring-invoice.service';
import { InvoiceSeriesYearService } from '../src/modules/invoice-series/invoice-series-year.service';
import { InvoiceService } from '../src/modules/invoices/invoice.service';

/**
 * Pure unit tests (no database): the scheduler loop, its time budget, and the
 * claim-before-generate ordering that prevents duplicated invoices.
 */

const WARM_PROCESS_UPTIME_S = 3600;

function buildRecurring(
  id: string,
  overrides: Partial<RecurringWithLines> = {}
): RecurringWithLines {
  return {
    id,
    tenantId: 'tenant-1',
    nextRunDate: new Date(Date.UTC(2026, 10, 1)),
    status: PrismaRecurringStatus.ACTIVE,
    frequency: 'MONTHLY',
    dayOfMonth: 1,
    endDate: null,
    customerId: 'customer-1',
    seriesId: null,
    autoConfirm: false,
    discountPercent: null,
    irpfPercent: null,
    compensacionPercent: null,
    paymentMethod: null,
    paymentDetails: null,
    notes: null,
    layoutOverride: null,
    lines: [],
    ...overrides,
  };
}

/** A tiny fake store: each due template stays due for `periodsBehind` generations. */
function createFakeRecurringService(periodsBehind: Record<string, number>) {
  const remaining = { ...periodsBehind };
  return {
    remaining,
    service: {
      findDueRecurringInvoices: jest.fn(async (limit: number) =>
        Object.entries(remaining)
          .filter(([, count]) => count > 0)
          .slice(0, limit)
          .map(([id]) => buildRecurring(id))
      ),
    } as unknown as RecurringInvoiceService,
  };
}

function createScheduler(
  recurringService: RecurringInvoiceService,
  generate: (recurring: RecurringWithLines) => Promise<unknown>
) {
  const generator = {
    generateForNextPeriod: jest.fn(generate),
  } as unknown as RecurringInvoiceGeneratorService;
  return new RecurringInvoiceSchedulerService(recurringService, generator);
}

describe('RecurringInvoiceSchedulerService', () => {
  beforeEach(() => {
    jest.spyOn(process, 'uptime').mockReturnValue(WARM_PROCESS_UPTIME_S);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('generates every missed period of a template in one run (catch-up)', async () => {
    const fake = createFakeRecurringService({ a: 3, b: 1 });
    const scheduler = createScheduler(fake.service, async (recurring) => {
      fake.remaining[recurring.id]!--;
      return { invoiceId: `inv-${recurring.id}`, invoiceNumber: null };
    });

    const result = await scheduler.execute();

    expect(result.generatedCount).toBe(4);
    expect(result.stopReason).toBe('no-more-due');
  });

  it('keeps going when one template fails and does not retry it in the same run', async () => {
    const fake = createFakeRecurringService({ broken: 5, ok: 1 });
    const generate = jest.fn(async (recurring: RecurringWithLines) => {
      if (recurring.id === 'broken') throw new Error('boom');
      fake.remaining[recurring.id]!--;
      return { invoiceId: 'inv', invoiceNumber: null };
    });
    const scheduler = createScheduler(fake.service, generate);

    const result = await scheduler.execute();

    expect(result).toMatchObject({ generatedCount: 1, failedCount: 1, stopReason: 'no-more-due' });
    expect(generate.mock.calls.filter(([r]) => r.id === 'broken')).toHaveLength(1);
  });

  it('counts periods claimed by another run as skipped', async () => {
    const fake = createFakeRecurringService({ a: 1 });
    const scheduler = createScheduler(fake.service, async (recurring) => {
      fake.remaining[recurring.id] = 0;
      return null;
    });

    const result = await scheduler.execute();

    expect(result).toMatchObject({ generatedCount: 0, skippedCount: 1 });
  });

  it('stops at the per-run cap and reports pending work', async () => {
    const fake = createFakeRecurringService({ a: 100 });
    const scheduler = createScheduler(fake.service, async (recurring) => {
      fake.remaining[recurring.id]!--;
      return { invoiceId: 'inv', invoiceNumber: null };
    });

    const result = await scheduler.execute();

    expect(result.generatedCount).toBe(25);
    expect(result.stopReason).toBe('max-per-run');
  });

  it('stops when the time budget runs out', async () => {
    let now = 1_000_000;
    jest.spyOn(Date, 'now').mockImplementation(() => now);
    const fake = createFakeRecurringService({ a: 100 });
    const scheduler = createScheduler(fake.service, async (recurring) => {
      now += 5_000;
      fake.remaining[recurring.id]!--;
      return { invoiceId: 'inv', invoiceNumber: null };
    });

    const result = await scheduler.execute();

    // Warm process: budget = 30s - 8s margin = 22s → invoices start at 0, 5, 10, 15, 20s.
    expect(result.timeBudgetMs).toBe(22_000);
    expect(result.generatedCount).toBe(5);
    expect(result.stopReason).toBe('time-budget');
  });

  it('subtracts the cold start from the time budget', async () => {
    jest.spyOn(process, 'uptime').mockReturnValue(12);
    const scheduler = createScheduler(createFakeRecurringService({}).service, jest.fn());

    const result = await scheduler.execute();

    expect(result.timeBudgetMs).toBe(10_000);
  });

  it('keeps a minimum budget after a very slow cold start', async () => {
    jest.spyOn(process, 'uptime').mockReturnValue(25);
    const scheduler = createScheduler(createFakeRecurringService({}).service, jest.fn());

    const result = await scheduler.execute();

    expect(result.timeBudgetMs).toBe(4_000);
  });
});

describe('RecurringInvoiceGeneratorService', () => {
  const claim: RecurringRunClaim = {
    id: 'a',
    tenantId: 'tenant-1',
    previousRunDate: new Date(Date.UTC(2026, 10, 1)),
    previousStatus: PrismaRecurringStatus.ACTIVE,
    nextRunDate: new Date(Date.UTC(2026, 11, 1)),
  };

  function setup(invoiceOverrides: Partial<Record<keyof InvoiceService, jest.Mock>> = {}) {
    const recurringService = {
      claimNextRun: jest.fn().mockResolvedValue(claim),
      releaseClaim: jest.fn().mockResolvedValue(undefined),
    };
    const invoiceService = {
      create: jest.fn().mockResolvedValue({ id: 'inv-1', number: 'A-1' }),
      linkToRecurringInvoice: jest.fn().mockResolvedValue(undefined),
      confirm: jest.fn().mockResolvedValue(undefined),
      ...invoiceOverrides,
    };
    const seriesYearService = {
      resolveForYear: jest.fn().mockResolvedValue({ id: 'series-2027' }),
    };
    const generator = new RecurringInvoiceGeneratorService(
      recurringService as unknown as RecurringInvoiceService,
      invoiceService as unknown as InvoiceService,
      seriesYearService as unknown as InvoiceSeriesYearService
    );
    return { generator, recurringService, invoiceService, seriesYearService };
  }

  it('uses the series of the year in which the invoice is issued', async () => {
    jest.useFakeTimers({ now: new Date('2027-01-01T06:00:00Z') });
    const { generator, invoiceService, seriesYearService } = setup();

    await generator.generateForNextPeriod(buildRecurring('a', { seriesId: 'series-2026' }));
    jest.useRealTimers();

    expect(seriesYearService.resolveForYear).toHaveBeenCalledWith('tenant-1', 'series-2026', 2027);
    expect(invoiceService.create.mock.calls[0]![2]).toMatchObject({
      seriesId: 'series-2027',
      issueDate: '2027-01-01',
    });
  });

  it('claims the period before creating the invoice', async () => {
    const { generator, recurringService, invoiceService } = setup();

    await generator.generateForNextPeriod(buildRecurring('a', { autoConfirm: true }));

    const claimOrder = recurringService.claimNextRun.mock.invocationCallOrder[0]!;
    expect(claimOrder).toBeLessThan(invoiceService.create.mock.invocationCallOrder[0]!);
    expect(invoiceService.confirm).toHaveBeenCalledWith('tenant-1', 'inv-1');
  });

  it('creates nothing when another run already claimed the period', async () => {
    const { generator, recurringService, invoiceService } = setup();
    recurringService.claimNextRun.mockResolvedValue(null);

    await expect(generator.generateForNextPeriod(buildRecurring('a'))).resolves.toBeNull();
    expect(invoiceService.create).not.toHaveBeenCalled();
  });

  it('releases the claim when the invoice could not be created', async () => {
    const { generator, recurringService } = setup({
      create: jest.fn().mockRejectedValue(new Error('db down')),
    });

    await expect(generator.generateForNextPeriod(buildRecurring('a'))).rejects.toThrow('db down');
    expect(recurringService.releaseClaim).toHaveBeenCalledWith(claim);
  });

  it('keeps the claim when the invoice exists but confirming it fails', async () => {
    const { generator, recurringService } = setup({
      confirm: jest.fn().mockRejectedValue(new Error('confirm failed')),
    });

    await expect(
      generator.generateForNextPeriod(buildRecurring('a', { autoConfirm: true }))
    ).rejects.toThrow('confirm failed');
    expect(recurringService.releaseClaim).not.toHaveBeenCalled();
  });
});
