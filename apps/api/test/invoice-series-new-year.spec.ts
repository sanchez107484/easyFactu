import { InvoiceSeries, SeriesType } from '@prisma/client';
import { InvoiceNumberService } from '../src/modules/invoices/invoice-number.service';
import { InvoiceSeriesService } from '../src/modules/invoice-series/invoice-series.service';
import { InvoiceSeriesYearService } from '../src/modules/invoice-series/invoice-series-year.service';
import { rollYear } from '../src/modules/invoice-series/series-rollover';
import { InvoiceService } from '../src/modules/invoices/invoice.service';
import { PrismaService } from '../src/prisma/prisma.service';

/** Pure unit tests (no database): an in-memory invoice_series table, set in January 2027. */

const TENANT = 'tenant-1';
const IN_2026 = new Date('2026-12-30');
const IN_2027 = new Date('2027-01-03');

type Where = Record<string, unknown>;

function matches(row: Record<string, unknown>, where: Where): boolean {
  return Object.entries(where).every(([field, condition]) => {
    if (condition === null || typeof condition !== 'object') return row[field] === condition;
    const { in: options, lt } = condition as { in?: unknown[]; lt?: number };
    if (options) return options.includes(row[field]);
    return (row[field] as number) < lt!;
  });
}

function sortRows(rows: InvoiceSeries[], orderBy: unknown): InvoiceSeries[] {
  const rules = [orderBy ?? []].flat() as Array<Record<string, 'asc' | 'desc'>>;
  return [...rows].sort((a, b) => {
    for (const rule of rules) {
      const [field, direction] = Object.entries(rule)[0]!;
      const left = a[field as keyof InvoiceSeries]!;
      const right = b[field as keyof InvoiceSeries]!;
      if (left !== right) return (left < right ? -1 : 1) * (direction === 'asc' ? 1 : -1);
    }
    return 0;
  });
}

function createFakePrisma(rows: InvoiceSeries[]) {
  const applyData = (row: InvoiceSeries, data: Record<string, unknown>) => {
    const increment = (data.nextNumber as { increment?: number } | undefined)?.increment;
    Object.assign(row, data, increment ? { nextNumber: row.nextNumber + increment } : {});
  };
  const insert = (data: Partial<InvoiceSeries>) => {
    const row = { id: `s${rows.length + 1}`, nextNumber: 1, digits: 4, ...data } as InvoiceSeries;
    rows.push(row);
    return row;
  };
  const invoiceSeries = {
    findMany: async ({ where, orderBy }: { where: Where; orderBy?: unknown }) =>
      sortRows(rows.filter((row) => matches(row, where)), orderBy),
    findFirst: async ({ where, orderBy }: { where: Where; orderBy?: unknown }) =>
      sortRows(rows.filter((row) => matches(row, where)), orderBy)[0] ?? null,
    findUnique: async ({ where }: { where: { tenantId_code_year: Where } }) =>
      rows.find((row) => matches(row, where.tenantId_code_year)) ?? null,
    count: async ({ where }: { where: Where }) => rows.filter((row) => matches(row, where)).length,
    create: async ({ data }: { data: Partial<InvoiceSeries> }) => insert(data),
    createMany: async ({ data }: { data: Partial<InvoiceSeries>[] }) => {
      for (const item of data) {
        const { tenantId, code, year } = item;
        if (!rows.some((row) => matches(row, { tenantId, code, year }))) insert(item);
      }
    },
    updateMany: async ({ where, data }: { where: Where; data: Record<string, unknown> }) =>
      rows.filter((row) => matches(row, where)).forEach((row) => applyData(row, data)),
    updateManyAndReturn: async ({ where, data }: { where: Where; data: Record<string, unknown> }) => {
      const updated = rows.filter((row) => matches(row, where));
      updated.forEach((row) => applyData(row, data));
      return updated;
    },
  };
  return { invoiceSeries } as unknown as PrismaService;
}

function series(id: string, overrides: Partial<InvoiceSeries> = {}): InvoiceSeries {
  return {
    id,
    tenantId: TENANT,
    code: 'F',
    name: 'Facturas',
    type: SeriesType.INVOICE,
    prefix: 'F-2026-',
    nextNumber: 120,
    digits: 4,
    year: 2026,
    isDefault: true,
    createdAt: IN_2026,
    updatedAt: IN_2026,
    ...overrides,
  };
}

function setup(rows: InvoiceSeries[]) {
  const prisma = createFakePrisma(rows);
  const yearService = new InvoiceSeriesYearService(prisma);
  return {
    rows,
    prisma,
    yearService,
    numberService: new InvoiceNumberService(prisma, yearService),
    seriesService: new InvoiceSeriesService(prisma, yearService),
    of: (year: number) => rows.filter((row) => row.year === year),
  };
}

beforeEach(() => {
  jest.useFakeTimers({ now: IN_2027 });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('rollYear', () => {
  it.each([
    ['F-2026-', 'F-2027-'],
    ['F26-', 'F27-'],
    ['Presupuestos 2026', 'Presupuestos 2027'],
    ['F260', 'F270'],
    ['26', '27'],
    ['F2615-', 'F2615-'],
    ['LF/', 'LF/'],
    ['F-', 'F-'],
    ['A126-', 'A126-'],
  ])('%s → %s', (text, expected) => {
    expect(rollYear(text, 2026, 2027)).toBe(expected);
  });
});

describe('series of a new year', () => {
  it('creates every series of the previous year when the list is requested', async () => {
    const { seriesService, of } = setup([
      series('f'),
      series('x', { code: 'EXPORT', prefix: 'X26-', isDefault: false }),
      series('r', { code: 'R', prefix: 'R-2026-', type: SeriesType.RECTIFICATIVE }),
    ]);

    await seriesService.findAll(TENANT, { year: 2027 } as never);
    await seriesService.findAll(TENANT, { year: 2027 } as never);

    expect(of(2027).map((s) => [s.code, s.prefix, s.nextNumber, s.isDefault])).toEqual([
      ['F', 'F-2027-', 1, true],
      ['EXPORT', 'X27-', 1, false],
      ['R', 'R-2027-', 1, true],
    ]);
    expect(of(2026)[0]).toMatchObject({ prefix: 'F-2026-', nextNumber: 120, isDefault: true });
  });

  it('does not touch the series a tenant already created for the year', async () => {
    const { yearService, of } = setup([
      series('f'),
      series('own', { year: 2027, code: 'MIA', prefix: 'MIA-', nextNumber: 7 }),
    ]);

    await yearService.ensureYear(TENANT, 2027);

    expect(of(2027).map((s) => s.code)).toEqual(['MIA']);
  });

  it('never copies series from another tenant nor for distant years', async () => {
    const { yearService, rows } = setup([series('f'), series('o', { tenantId: 'other' })]);

    await yearService.ensureYear('empty-tenant', 2027);
    await yearService.ensureYear(TENANT, 2035);
    await yearService.ensureYear(TENANT, 202);

    expect(rows).toHaveLength(2);
  });

  it('keeps the default of the other year when a series is set as default', async () => {
    const { seriesService, of } = setup([series('f'), series('g', { year: 2027 })]);

    await seriesService.create(TENANT, {
      code: 'N',
      name: 'Nueva',
      type: SeriesType.INVOICE as never,
      prefix: 'N-2027-',
      year: 2027,
      isDefault: true,
    });

    expect(of(2026)[0]!.isDefault).toBe(true);
    expect(of(2027).map((s) => s.isDefault)).toEqual([false, true]);
  });
});

describe('series and issue date must be of the same year', () => {
  const invoiceType = SeriesType.INVOICE as never;

  it('uses the default series of the year of the date', async () => {
    const { numberService } = setup([series('f')]);

    const late = await numberService.findDefaultSeries(TENANT, invoiceType, IN_2026);
    const current = await numberService.findDefaultSeries(TENANT, invoiceType, IN_2027);

    expect(late.prefix).toBe('F-2026-');
    expect(current.prefix).toBe('F-2027-');
  });

  it('accepts a 2026 series for a 2026 date in January 2027', async () => {
    const { numberService } = setup([series('f')]);
    await expect(
      numberService.validateSeries(TENANT, 'f', invoiceType, IN_2026)
    ).resolves.toMatchObject({ id: 'f' });
  });

  it('rejects both mismatches', async () => {
    const { numberService } = setup([series('f'), series('g', { year: 2027 })]);

    await expect(
      numberService.validateSeries(TENANT, 'f', invoiceType, IN_2027)
    ).rejects.toThrow('La fecha de emisión es de 2027 pero la serie F es de 2026');
    await expect(
      numberService.validateSeries(TENANT, 'g', invoiceType, IN_2026)
    ).rejects.toThrow('La fecha de emisión es de 2026 pero la serie F es de 2027');
  });

  it('does not number a draft whose date and series disagree', async () => {
    const { prisma, numberService, yearService } = setup([series('f')]);
    const draft = {
      id: 'inv',
      status: 'DRAFT',
      invoiceType: 'standard',
      seriesId: 'f',
      series: { id: 'f', type: 'INVOICE', code: 'F', year: 2026 },
      issueDate: IN_2027,
      lines: [],
    };
    Object.assign(prisma, { invoice: { findFirst: async () => draft } });
    const service = new InvoiceService(
      prisma,
      {} as never,
      numberService,
      {} as never,
      yearService
    );

    await expect(service.confirm(TENANT, 'inv')).rejects.toThrow('Elige una serie de 2027');
  });
});

describe('numbering', () => {
  it('restarts when the prefix carries the year', async () => {
    const { prisma, numberService, yearService } = setup([series('f')]);
    const next = await yearService.resolveForYear(TENANT, 'f', 2027);

    const number = await numberService.generateNextNumber(TENANT, next.id, prisma);
    const late = await numberService.generateNextNumber(TENANT, 'f', prisma);

    expect([number, late]).toEqual(['F-2027-0001', 'F-2026-0120']);
  });

  it('never repeats a number when both years share the prefix', async () => {
    const { prisma, numberService, yearService } = setup([series('f', { prefix: 'F-' })]);
    const next = await yearService.resolveForYear(TENANT, 'f', 2027);

    const numbers = [];
    for (const id of [next.id, 'f', 'f', next.id]) {
      numbers.push(await numberService.generateNextNumber(TENANT, id, prisma));
    }

    expect(numbers).toEqual(['F-0120', 'F-0121', 'F-0122', 'F-0123']);
  });

  it.each([
    ['PRE-', 'PRE-2027-0001'],
    ['PRE', 'PRE-2027-0001'],
    ['P/', 'P/2027/0001'],
    ['PRE26-', 'PRE27-0001'],
    ['PRE-2026-', 'PRE-2027-0001'],
  ])('restarts quotes with the year in the prefix: %s → %s', async (prefix, expected) => {
    const { prisma, numberService, of } = setup([
      series('q', {
        type: SeriesType.QUOTE,
        code: 'PRE-2026',
        name: 'Presupuestos 2026',
        prefix,
        nextNumber: 43,
      }),
    ]);

    const quote = await numberService.findOrCreateQuoteSeries(TENANT, IN_2027, prisma);
    const number = await numberService.generateNextNumber(TENANT, quote.id, prisma);

    expect(quote).toMatchObject({ year: 2027, code: 'PRE-2027', name: 'Presupuestos 2027' });
    expect(number).toBe(expected);
    expect(of(2026)[0]).toMatchObject({ prefix, nextNumber: 43 });
  });

  it('puts the year in the first quote series of a tenant', async () => {
    const { prisma, numberService } = setup([]);

    const quote = await numberService.findOrCreateQuoteSeries(TENANT, IN_2027, prisma);

    expect(await numberService.generateNextNumber(TENANT, quote.id, prisma)).toBe('PRE-2027-0001');
  });
});

describe('resolveForYear', () => {
  it('finds the same non-default series in the new year', async () => {
    const { yearService } = setup([
      series('f'),
      series('x', { code: 'X2026', prefix: 'X-2026-', isDefault: false }),
    ]);

    await expect(yearService.resolveForYear(TENANT, 'x', 2027)).resolves.toMatchObject({
      code: 'X2027',
      prefix: 'X-2027-',
      year: 2027,
    });
  });

  it('adds the missing series without changing the default of the year', async () => {
    const { yearService, of } = setup([series('x', { code: 'X' }), series('g', { year: 2027 })]);

    const resolved = await yearService.resolveForYear(TENANT, 'x', 2027);

    expect(resolved).toMatchObject({ code: 'X', year: 2027, isDefault: false });
    expect(of(2027)).toHaveLength(2);
  });

  it('rejects a series of another tenant', async () => {
    const { yearService } = setup([series('o', { tenantId: 'other' })]);
    await expect(yearService.resolveForYear(TENANT, 'o', 2027)).rejects.toThrow('no encontrada');
  });
});
