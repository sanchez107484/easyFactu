import { Injectable, NotFoundException } from '@nestjs/common';
import { InvoiceSeries, Prisma, SeriesType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { madridYear } from '../../common/utils/madrid-date';
import { buildSeriesForYear, rollYear } from './series-rollover';

type PrismaClientLike = Prisma.TransactionClient | PrismaService;

/**
 * Series are per year. This service carries them over to a new year the first time that
 * year is needed, so no scheduled job is required on 1 January.
 */
@Injectable()
export class InvoiceSeriesYearService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Copies the tenant's latest earlier series into `year`, for each series type that has
   * none yet. Idempotent and safe to run concurrently (unique tenant + code + year).
   */
  async ensureYear(
    tenantId: string,
    year: number,
    client: PrismaClientLike = this.prisma
  ): Promise<void> {
    if (!this.canCreateAutomatically(year)) return;

    const existing = await client.invoiceSeries.findMany({
      where: { tenantId, year },
      select: { type: true },
      distinct: ['type'],
    });
    const existingTypes = new Set(existing.map((series) => series.type));
    const missingTypes = Object.values(SeriesType).filter((type) => !existingTypes.has(type));
    if (missingTypes.length === 0) return;

    const earlier = await client.invoiceSeries.findMany({
      where: { tenantId, type: { in: missingTypes }, year: { lt: year } },
      orderBy: { year: 'desc' },
    });
    const sources = keepLatestYearPerType(earlier);
    if (sources.length === 0) return;

    await client.invoiceSeries.createMany({
      data: sources.map((source) => buildSeriesForYear(source, year)),
      skipDuplicates: true,
    });
  }

  /**
   * Returns the series equivalent to `seriesId` in `year`, creating it if needed.
   * Used by documents that outlive the year of their series (recurring, proformas).
   */
  async resolveForYear(tenantId: string, seriesId: string, year: number): Promise<InvoiceSeries> {
    const source = await this.prisma.invoiceSeries.findFirst({ where: { id: seriesId, tenantId } });
    if (!source) {
      throw new NotFoundException('Serie de facturación no encontrada o no pertenece a tu cuenta');
    }
    if (source.year === year) return source;

    await this.ensureYear(tenantId, year);
    const equivalent = await this.findEquivalent(source, year);
    if (equivalent) return equivalent;

    if (source.year > year || !this.canCreateAutomatically(year)) {
      throw new NotFoundException(missingSeriesMessage(year));
    }
    await this.prisma.invoiceSeries.createMany({
      // The year already has its own series of this type, so its default must not change.
      data: [{ ...buildSeriesForYear(source, year), isDefault: false }],
      skipDuplicates: true,
    });
    const created = await this.findEquivalent(source, year);
    if (!created) throw new NotFoundException(missingSeriesMessage(year));
    return created;
  }

  private findEquivalent(source: InvoiceSeries, year: number): Promise<InvoiceSeries | null> {
    return this.prisma.invoiceSeries.findFirst({
      where: {
        tenantId: source.tenantId,
        type: source.type,
        year,
        code: { in: [source.code, rollYear(source.code, source.year, year)] },
      },
    });
  }

  /** Previous year (late invoices), current year and next year (invoices dated ahead). */
  private canCreateAutomatically(year: number): boolean {
    return Math.abs(year - madridYear(new Date())) <= 1;
  }
}

export function missingSeriesMessage(year: number): string {
  return (
    `No tienes ninguna serie de este tipo para el año ${year}. ` +
    'Ve a Ajustes > Series de facturación para crear una.'
  );
}

function keepLatestYearPerType(seriesByYearDesc: InvoiceSeries[]): InvoiceSeries[] {
  const latestYear = new Map<SeriesType, number>();
  return seriesByYearDesc.filter((series) => {
    if (!latestYear.has(series.type)) latestYear.set(series.type, series.year);
    return latestYear.get(series.type) === series.year;
  });
}
