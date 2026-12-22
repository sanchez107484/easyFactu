import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInvoiceSeriesDto } from './dto/create-invoice-series.dto';
import { UpdateInvoiceSeriesDto } from './dto/update-invoice-series.dto';
import { QueryInvoiceSeriesDto } from './dto/query-invoice-series.dto';
import { SeriesType } from '@easyfactura/shared-types';
import { Prisma } from '@prisma/client';
import { InvoiceSeriesYearService } from './invoice-series-year.service';
import { madridYear } from '../../common/utils/madrid-date';

@Injectable()
export class InvoiceSeriesService {
  constructor(
    private prisma: PrismaService,
    private readonly seriesYearService: InvoiceSeriesYearService
  ) {}

  async create(tenantId: string, dto: CreateInvoiceSeriesDto) {
    const year = dto.year ?? madridYear(new Date());

    // Check if series with same code and year already exists
    const existing = await this.prisma.invoiceSeries.findUnique({
      where: {
        tenantId_code_year: {
          tenantId,
          code: dto.code,
          year,
        },
      },
    });

    if (existing) {
      throw new ConflictException(`Ya existe una serie con código ${dto.code} para el año ${year}`);
    }

    // If isDefault is true, unset other defaults of the same type and year
    if (dto.isDefault) {
      await this.prisma.invoiceSeries.updateMany({
        where: {
          tenantId,
          type: dto.type,
          year,
          isDefault: true,
        },
        data: { isDefault: false },
      });
    }

    return this.prisma.invoiceSeries.create({
      data: {
        ...dto,
        year,
        tenantId,
        digits: dto.digits ?? 4,
        nextNumber: dto.nextNumber ?? 1,
      },
    });
  }

  async findAll(tenantId: string, query: QueryInvoiceSeriesDto) {
    const { page = 1, limit = 20, type, year, isDefault } = query;
    const skip = (page - 1) * limit;

    // On a new year the series do not exist until someone needs them
    await this.seriesYearService.ensureYear(tenantId, year ?? madridYear(new Date()));

    const where: Prisma.InvoiceSeriesWhereInput = { tenantId };

    if (type !== undefined) {
      where.type = type;
    }

    if (year !== undefined) {
      where.year = year;
    }

    if (isDefault !== undefined) {
      where.isDefault = isDefault;
    }

    const [data, total] = await Promise.all([
      this.prisma.invoiceSeries.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ year: 'desc' }, { code: 'asc' }],
      }),
      this.prisma.invoiceSeries.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(tenantId: string, id: string) {
    const series = await this.prisma.invoiceSeries.findFirst({
      where: { id, tenantId },
      include: {
        _count: {
          select: { invoices: true },
        },
      },
    });

    if (!series) {
      throw new NotFoundException('Serie no encontrada');
    }

    return series;
  }

  async update(tenantId: string, id: string, dto: UpdateInvoiceSeriesDto) {
    const series = await this.findOne(tenantId, id);

    // If trying to set as default, unset other defaults of the same type and year
    if (dto.isDefault === true && !series.isDefault) {
      await this.prisma.invoiceSeries.updateMany({
        where: {
          tenantId,
          type: series.type,
          year: series.year,
          isDefault: true,
        },
        data: { isDefault: false },
      });
    }

    return this.prisma.invoiceSeries.update({
      where: { id },
      data: dto,
    });
  }

  async delete(tenantId: string, id: string): Promise<void> {
    const series = await this.findOne(tenantId, id);

    const invoiceCount = series._count?.invoices ?? 0;
    if (invoiceCount > 0) {
      throw new ConflictException(
        `No se puede eliminar la serie "${series.code}" porque tiene ${invoiceCount} factura(s) asociada(s). ` +
          'Archiva las facturas o asígnalas a otra serie antes de eliminar esta.'
      );
    }

    await this.prisma.invoiceSeries.delete({
      where: { id, tenantId },
    });
  }

  /**
   * Atomically increments the next number for a series
   * Used when creating a new invoice to prevent race conditions
   */
  async getNextNumber(tenantId: string, seriesId: string): Promise<number> {
    const series = await this.prisma.invoiceSeries.findFirst({
      where: { id: seriesId, tenantId },
    });

    if (!series) {
      throw new NotFoundException('Serie no encontrada');
    }

    // Atomic increment using transaction
    const updated = await this.prisma.invoiceSeries.update({
      where: { id: seriesId },
      data: {
        nextNumber: {
          increment: 1,
        },
      },
    });

    return series.nextNumber;
  }

  /**
   * Creates default invoice series for a new tenant (F and R for current year)
   * Called automatically during tenant registration. Accepts an optional Prisma
   * transaction client so the caller can ensure atomicity with the tenant create.
   */
  async createDefaultSeries(
    tenantId: string,
    tx: Prisma.TransactionClient | PrismaService = this.prisma
  ): Promise<void> {
    const currentYear = madridYear(new Date());

    const defaultSeries = [
      {
        code: 'F',
        name: 'Facturas',
        type: SeriesType.INVOICE,
        prefix: `F-${currentYear}-`,
        year: currentYear,
        isDefault: true,
        digits: 4,
        tenantId,
      },
      {
        code: 'R',
        name: 'Facturas rectificativas',
        type: SeriesType.RECTIFICATIVE,
        prefix: `R-${currentYear}-`,
        year: currentYear,
        isDefault: true,
        digits: 4,
        tenantId,
      },
    ];

    await tx.invoiceSeries.createMany({
      data: defaultSeries,
      skipDuplicates: true,
    });
  }

  /**
   * Creates the series of a new year from the tenant's latest earlier ones.
   * Normally not needed: they are created on first use (see InvoiceSeriesYearService).
   */
  async createSeriesForNewYear(tenantId: string, newYear: number): Promise<void> {
    const currentYear = madridYear(new Date());

    if (newYear !== currentYear && newYear !== currentYear + 1) {
      throw new BadRequestException('Solo se pueden crear series para el año actual o el siguiente');
    }

    await this.seriesYearService.ensureYear(tenantId, newYear);

    const created = await this.prisma.invoiceSeries.count({ where: { tenantId, year: newYear } });
    if (created === 0) {
      throw new NotFoundException('No hay series de años anteriores para replicar');
    }
  }
}
