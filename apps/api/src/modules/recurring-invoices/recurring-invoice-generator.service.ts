import { Injectable, Logger, ConflictException } from '@nestjs/common';
import { RecurringGenerateResult } from '@easyfactura/shared-types';
import {
  RecurringInvoiceService,
  RecurringRunClaim,
  RecurringRunSource,
} from './recurring-invoice.service';
import { InvoiceService } from '../invoices/invoice.service';
import { InvoiceSeriesYearService } from '../invoice-series/invoice-series-year.service';
import { madridDate } from '../../common/utils/madrid-date';
import { CreateInvoiceDto } from '../invoices/dto/create-invoice.dto';

/** Minimal shape of a recurring invoice needed to generate an invoice from it. */
export type RecurringWithLines = RecurringRunSource & {
  customerId: string;
  seriesId: string | null;
  autoConfirm: boolean;
  discountPercent: unknown;
  irpfPercent: unknown;
  /** Stored REAGYP rate override. When set, used instead of the tenant's reaypRate at invoice creation. */
  compensacionPercent: unknown;
  paymentMethod: string | null;
  paymentDetails: unknown;
  notes: string | null;
  layoutOverride: unknown;
  lines: Array<{
    description: string;
    quantity: unknown;
    unitPrice: unknown;
    taxRate: unknown;
    surchargeRate: unknown;
    discountPercent: unknown;
    hideQty: boolean;
    productId: string | null;
  }>;
};

/**
 * Generates one invoice from one period of a recurring invoice.
 * Shared by the daily scheduler and the manual "Generar ahora" action.
 */
@Injectable()
export class RecurringInvoiceGeneratorService {
  private readonly logger = new Logger(RecurringInvoiceGeneratorService.name);

  constructor(
    private readonly recurringInvoiceService: RecurringInvoiceService,
    private readonly invoiceService: InvoiceService,
    private readonly seriesYearService: InvoiceSeriesYearService
  ) {}

  /** Manual trigger: generates the next period now, regardless of its nextRunDate. */
  async generateNow(tenantId: string, id: string): Promise<RecurringGenerateResult> {
    const recurring = await this.recurringInvoiceService.findOne(tenantId, id);

    if (recurring.status === 'COMPLETED') {
      throw new ConflictException('No se puede generar una factura de una plantilla ya completada');
    }

    const result = await this.generateForNextPeriod(recurring);
    if (!result) {
      throw new ConflictException(
        'Esta factura recurrente se acaba de generar desde otro proceso. Recarga la página.'
      );
    }
    return result;
  }

  /**
   * Claims the next period and generates its invoice.
   * Returns null if another run claimed the period first. Throws on failure.
   */
  async generateForNextPeriod(
    recurring: RecurringWithLines
  ): Promise<RecurringGenerateResult | null> {
    const claim = await this.recurringInvoiceService.claimNextRun(recurring);
    if (!claim) return null;

    const invoice = await this.createInvoiceOrReleaseClaim(recurring, claim);

    // From here on the invoice exists, so the claim is kept even if a later step fails:
    // retrying the period would create a second invoice for it. The draft stays visible
    // to the user, who can confirm it manually.
    await this.invoiceService.linkToRecurringInvoice(invoice.id, recurring.id);

    if (recurring.autoConfirm) {
      await this.invoiceService.confirm(recurring.tenantId, invoice.id);
    }

    this.logger.log(
      `${recurring.autoConfirm ? 'Confirmed' : 'Draft'} invoice ${invoice.id} for recurring ` +
        `${recurring.id} (tenant ${recurring.tenantId})`
    );
    return { invoiceId: invoice.id, invoiceNumber: invoice.number ?? null };
  }

  private async createInvoiceOrReleaseClaim(
    recurring: RecurringWithLines,
    claim: RecurringRunClaim
  ) {
    try {
      return await this.invoiceService.create(
        recurring.tenantId,
        null,
        await this.buildInvoiceDto(recurring)
      );
    } catch (error) {
      await this.recurringInvoiceService.releaseClaim(claim).catch((releaseError: unknown) => {
        this.logger.error(
          `Could not release claim for recurring ${recurring.id}; its period will be skipped: ` +
            (releaseError instanceof Error ? releaseError.message : String(releaseError))
        );
      });
      throw error;
    }
  }

  /** A template keeps the series it was created with; each invoice uses that year's one. */
  private async resolveSeriesId(
    recurring: RecurringWithLines,
    issueDate: string
  ): Promise<string | undefined> {
    if (!recurring.seriesId) return undefined;
    const issueYear = new Date(issueDate).getUTCFullYear();
    const series = await this.seriesYearService.resolveForYear(
      recurring.tenantId,
      recurring.seriesId,
      issueYear
    );
    return series.id;
  }

  private async buildInvoiceDto(recurring: RecurringWithLines): Promise<CreateInvoiceDto> {
    const issueDate = madridDate(new Date());

    return {
      customerId: recurring.customerId,
      seriesId: await this.resolveSeriesId(recurring, issueDate),
      issueDate,
      invoiceType: 'standard',
      discountPercent: toOptionalNumber(recurring.discountPercent),
      irpfPercent: toOptionalNumber(recurring.irpfPercent),
      // An explicit REAGYP rate on the template wins over the tenant's current reaypRate.
      ...(recurring.compensacionPercent != null
        ? { compensacionPercent: Number(recurring.compensacionPercent) }
        : {}),
      paymentMethod: recurring.paymentMethod as CreateInvoiceDto['paymentMethod'],
      paymentDetails: recurring.paymentDetails as Record<string, unknown> | undefined,
      notes: recurring.notes ?? undefined,
      layoutOverride: recurring.layoutOverride as Record<string, unknown> | undefined,
      lines: recurring.lines.map((line) => ({
        productId: line.productId ?? undefined,
        description: line.description,
        quantity: Number(line.quantity),
        unitPrice: Number(line.unitPrice),
        taxRate: Number(line.taxRate),
        hideQty: line.hideQty,
        ...(isPositive(line.discountPercent)
          ? { discountPercent: Number(line.discountPercent) }
          : {}),
        ...(isPositive(line.surchargeRate) ? { surchargeRate: Number(line.surchargeRate) } : {}),
      })),
    };
  }
}

function toOptionalNumber(value: unknown): number | undefined {
  return value != null ? Number(value) : undefined;
}

function isPositive(value: unknown): boolean {
  return value != null && Number(value) > 0;
}
