import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { SeriesType } from '@easyfactura/shared-types';
import {
  InvoiceSeriesYearService,
  missingSeriesMessage,
} from '../invoice-series/invoice-series-year.service';

@Injectable()
export class InvoiceNumberService {
  constructor(
    private prisma: PrismaService,
    private readonly seriesYearService: InvoiceSeriesYearService
  ) {}

  /**
   * Finds the default series of the given type for the year of the invoice date.
   * Used when no seriesId is explicitly provided. Falls back to the first series of that
   * type when none is marked as default, which is what the web form preselects.
   */
  async findDefaultSeries(
    tenantId: string,
    seriesType: SeriesType,
    issueDate: Date,
    client: Prisma.TransactionClient | PrismaService = this.prisma
  ) {
    const year = issueDate.getUTCFullYear();
    await this.seriesYearService.ensureYear(tenantId, year, client);

    const series = await client.invoiceSeries.findFirst({
      where: { tenantId, type: seriesType, year },
      orderBy: [{ isDefault: 'desc' }, { code: 'asc' }],
    });

    if (!series) {
      throw new NotFoundException(missingSeriesMessage(year));
    }

    return series;
  }

  /**
   * Generates the next invoice number for a series atomically.
   *
   * RULE: Must be called inside a Prisma transaction to ensure atomicity.
   * The UPDATE query on next_number is atomic at DB level (row lock).
   *
   * Series sharing a prefix (e.g. "F-" in 2026 and in 2027) produce the same printed
   * numbers, so they also share the counter. Otherwise an invoice dated in the old year
   * and issued in the new one would repeat a number.
   *
   * @returns The formatted invoice number (e.g. "F-2025-0001")
   */
  async generateNextNumber(
    tenantId: string,
    seriesId: string,
    tx: Prisma.TransactionClient
  ): Promise<string> {
    const series = await tx.invoiceSeries.findFirst({
      where: { id: seriesId, tenantId },
      select: { prefix: true, digits: true, year: true },
    });

    if (!series) {
      throw new NotFoundException('Serie de facturación no encontrada');
    }

    const samePrefix = { tenantId, prefix: series.prefix };
    const counters = await tx.invoiceSeries.updateManyAndReturn({
      where: samePrefix,
      data: { nextNumber: { increment: 1 } },
      select: { nextNumber: true },
    });
    const nextNumber = Math.max(...counters.map((counter) => counter.nextNumber));

    if (counters.some((counter) => counter.nextNumber !== nextNumber)) {
      await tx.invoiceSeries.updateMany({ where: samePrefix, data: { nextNumber } });
    }

    // nextNumber is already incremented, so the assigned number is nextNumber - 1
    return this.formatNumber(series.prefix, series.year, nextNumber - 1, series.digits);
  }

  /**
   * Formats a number into the standard invoice number format.
   * The year is NOT added automatically — the prefix must include it if desired.
   * Example: prefix="F-2026-", number=1, digits=4 → "F-2026-0001"
   * Example: prefix="F-", number=1, digits=4 → "F-0001"
   */
  formatNumber(prefix: string, _year: number, number: number, digits: number): string {
    return `${prefix}${number.toString().padStart(digits, '0')}`;
  }

  /**
   * Finds or creates the QUOTE series for a tenant in the year of the quote date.
   * Auto-creates with the year in the prefix ("PRE-2027-") and 4 digits if it doesn't exist yet.
   * This avoids requiring the user to create a quote series before using quotes.
   */
  async findOrCreateQuoteSeries(tenantId: string, issueDate: Date, tx: Prisma.TransactionClient) {
    const year = issueDate.getUTCFullYear();
    await this.seriesYearService.ensureYear(tenantId, year, tx);

    const findQuoteSeries = () =>
      tx.invoiceSeries.findFirst({
        where: { tenantId, type: SeriesType.QUOTE, year },
        orderBy: [{ isDefault: 'desc' }, { code: 'asc' }],
      });

    const existing = await findQuoteSeries();
    if (existing) return existing;

    // skipDuplicates: two first quotes created at once must share the series, not fail
    await tx.invoiceSeries.createMany({
      data: [
        {
          tenantId,
          code: `PRE-${year}`,
          name: `Presupuestos ${year}`,
          type: SeriesType.QUOTE,
          prefix: `PRE-${year}-`,
          nextNumber: 1,
          digits: 4,
          year,
          isDefault: true,
        },
      ],
      skipDuplicates: true,
    });

    const created = await findQuoteSeries();
    if (!created) throw new NotFoundException(missingSeriesMessage(year));
    return created;
  }

  /**
   * Validates that a series belongs to a tenant, matches the expected type and is of the
   * same year as the invoice date.
   */
  async validateSeries(
    tenantId: string,
    seriesId: string,
    expectedType: SeriesType,
    issueDate: Date
  ) {
    const series = await this.prisma.invoiceSeries.findFirst({
      where: { id: seriesId, tenantId },
    });

    if (!series) {
      throw new NotFoundException('Serie de facturación no encontrada o no pertenece a tu cuenta');
    }

    if (series.type !== expectedType) {
      throw new BadRequestException(
        `La serie ${series.code} es de tipo ${series.type} pero se esperaba ${expectedType}. ` +
          'Las facturas rectificativas deben usar series de tipo RECTIFICATIVE.'
      );
    }

    this.assertSeriesMatchesDate(series, issueDate);

    return series;
  }

  /** An invoice dated in one year must be numbered with a series of that same year. */
  assertSeriesMatchesDate(series: { code: string; year: number }, issueDate: Date): void {
    const issueYear = issueDate.getUTCFullYear();
    if (series.year === issueYear) return;

    throw new BadRequestException(
      `La fecha de emisión es de ${issueYear} pero la serie ${series.code} es de ${series.year}. ` +
        `Elige una serie de ${issueYear} o cambia la fecha de emisión.`
    );
  }
}
