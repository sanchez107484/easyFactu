import { Injectable, Logger } from '@nestjs/common';
import { RecurringInvoiceService } from './recurring-invoice.service';
import {
  RecurringInvoiceGeneratorService,
  RecurringWithLines,
} from './recurring-invoice-generator.service';

type StopReason = 'no-more-due' | 'time-budget' | 'max-per-run';

export interface RecurringInvoiceSchedulerResult {
  generatedCount: number;
  failedCount: number;
  /** Periods another run claimed first. */
  skippedCount: number;
  /** Why the run ended. Anything but 'no-more-due' means work is left for the next run. */
  stopReason: StopReason;
  timeBudgetMs: number;
  durationMs: number;
}

type RunState = {
  deadline: number;
  generatedCount: number;
  failedCount: number;
  skippedCount: number;
  failedIds: Set<string>;
};

type ProcessOutcome = 'generated' | 'skipped' | 'failed';

/**
 * Generates the invoices of every recurring invoice that is due.
 *
 * Runs inside a Vercel serverless function triggered once a day by Vercel Cron
 * (see vercel.json). The function is killed at maxDuration, and the cold start of
 * the NestJS app counts against that limit, so the run stops itself well before it.
 * Whatever is left is picked up by the next run, oldest period first.
 */
@Injectable()
export class RecurringInvoiceSchedulerService {
  private readonly logger = new Logger(RecurringInvoiceSchedulerService.name);

  /** Must match `maxDuration` of api/index.ts in apps/api/vercel.json. */
  private static readonly FUNCTION_MAX_DURATION_MS = 30_000;
  /** Room for the invoice in progress when the budget runs out, plus the response. */
  private static readonly SAFETY_MARGIN_MS = 8_000;
  /** Even after a very slow cold start, try at least a couple of invoices. */
  private static readonly MIN_TIME_BUDGET_MS = 4_000;
  /** Hard cap per run, on top of the time budget. */
  private static readonly MAX_INVOICES_PER_RUN = 25;

  constructor(
    private readonly recurringInvoiceService: RecurringInvoiceService,
    private readonly generatorService: RecurringInvoiceGeneratorService
  ) {}

  async execute(): Promise<RecurringInvoiceSchedulerResult> {
    const startedAt = Date.now();
    const timeBudgetMs = this.computeTimeBudgetMs();
    const state: RunState = {
      deadline: startedAt + timeBudgetMs,
      generatedCount: 0,
      failedCount: 0,
      skippedCount: 0,
      failedIds: new Set(),
    };

    this.logger.log(`Starting recurring invoice generation (time budget ${timeBudgetMs} ms).`);
    const stopReason = await this.processDueInBatches(state);

    const result: RecurringInvoiceSchedulerResult = {
      generatedCount: state.generatedCount,
      failedCount: state.failedCount,
      skippedCount: state.skippedCount,
      stopReason,
      timeBudgetMs,
      durationMs: Date.now() - startedAt,
    };
    this.logResult(result);
    return result;
  }

  /**
   * Re-queries after each batch so that a template several periods behind gets all of
   * them generated (each claim moves its nextRunDate forward by one period).
   */
  private async processDueInBatches(state: RunState): Promise<StopReason> {
    for (;;) {
      const due = await this.findDueExcludingFailed(state);
      if (due.length === 0) return 'no-more-due';

      for (const recurring of due) {
        const stopReason = this.checkLimits(state);
        if (stopReason) return stopReason;
        this.count(state, recurring.id, await this.processOne(recurring));
      }
    }
  }

  private async findDueExcludingFailed(state: RunState): Promise<RecurringWithLines[]> {
    const due = await this.recurringInvoiceService.findDueRecurringInvoices(
      RecurringInvoiceSchedulerService.MAX_INVOICES_PER_RUN + state.failedIds.size
    );
    return due.filter((recurring) => !state.failedIds.has(recurring.id));
  }

  private checkLimits(state: RunState): StopReason | null {
    if (state.generatedCount >= RecurringInvoiceSchedulerService.MAX_INVOICES_PER_RUN) {
      return 'max-per-run';
    }
    if (Date.now() >= state.deadline) return 'time-budget';
    return null;
  }

  /** One failing template must never block the rest of the run. */
  private async processOne(recurring: RecurringWithLines): Promise<ProcessOutcome> {
    try {
      const result = await this.generatorService.generateForNextPeriod(recurring);
      return result ? 'generated' : 'skipped';
    } catch (error) {
      this.logger.error(
        `Failed to process recurring invoice ${recurring.id} (tenant ${recurring.tenantId}): ` +
          (error instanceof Error ? error.message : String(error))
      );
      return 'failed';
    }
  }

  private count(state: RunState, recurringId: string, outcome: ProcessOutcome): void {
    if (outcome === 'generated') state.generatedCount++;
    if (outcome === 'skipped') state.skippedCount++;
    if (outcome === 'failed') {
      state.failedCount++;
      state.failedIds.add(recurringId);
    }
  }

  /**
   * On a cold start the app is bootstrapped by this very request (api/index.ts), so the
   * process uptime is time already spent from the function's limit. A process alive for
   * longer than maxDuration is warm, and its uptime says nothing about this request.
   */
  private computeTimeBudgetMs(): number {
    const { FUNCTION_MAX_DURATION_MS, SAFETY_MARGIN_MS, MIN_TIME_BUDGET_MS } =
      RecurringInvoiceSchedulerService;
    const uptimeMs = process.uptime() * 1000;
    const coldStartMs = uptimeMs < FUNCTION_MAX_DURATION_MS ? uptimeMs : 0;

    return Math.max(
      MIN_TIME_BUDGET_MS,
      Math.round(FUNCTION_MAX_DURATION_MS - SAFETY_MARGIN_MS - coldStartMs)
    );
  }

  private logResult(result: RecurringInvoiceSchedulerResult): void {
    this.logger.log(
      `Recurring invoice run finished in ${result.durationMs} ms: generated ${result.generatedCount}, ` +
        `failed ${result.failedCount}, skipped ${result.skippedCount}, stop reason ${result.stopReason}.`
    );
    if (result.stopReason !== 'no-more-due') {
      this.logger.warn('Due recurring invoices remain; they will be generated on the next run.');
    }
  }
}
