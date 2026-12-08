import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { QuerySupplierDto } from './dto/query-supplier.dto';
import { isValidNif } from '@easyfactura/shared-validators';

@Injectable()
export class SuppliersService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateSupplierDto) {
    this.validateTaxId(dto);

    const data: Prisma.SupplierCreateInput = {
      ...dto,
      country: dto.country ?? 'ES',
      tenant: { connect: { id: tenantId } },
    };

    return this.prisma.supplier.create({ data });
  }

  async findAll(tenantId: string, query: QuerySupplierDto) {
    const { page = 1, limit = 20, search, active, sortBy, sortOrder = 'asc' } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.SupplierWhereInput = { tenantId };

    if (active !== undefined) {
      where.isActive = active;
    }

    if (search?.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { legalName: { contains: q, mode: 'insensitive' } },
        { taxId: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
      ];
    }

    const SUPPLIER_SORT_FIELDS: Record<string, true> = {
      name: true,
      taxId: true,
      createdAt: true,
    };
    const orderBy = { [SUPPLIER_SORT_FIELDS[sortBy ?? ''] ? sortBy! : 'name']: sortOrder };

    const [data, total] = await Promise.all([
      this.prisma.supplier.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          _count: { select: { expenses: true } },
        },
      }),
      this.prisma.supplier.count({ where }),
    ]);

    const supplierIds = data.map((s) => s.id);
    const expenseStats = supplierIds.length
      ? await this.prisma.expense.groupBy({
          by: ['supplierId'],
          where: { supplierId: { in: supplierIds }, tenantId },
          _sum: { totalAmount: true },
        })
      : [];

    const statsMap = new Map(expenseStats.map((s) => [s.supplierId, s._sum.totalAmount ?? 0]));

    const dataWithStats = data.map((supplier) => ({
      ...supplier,
      expenseCount: supplier._count.expenses,
      totalExpenses: statsMap.get(supplier.id) ?? 0,
    }));

    return {
      data: dataWithStats,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(tenantId: string, id: string) {
    const supplier = await this.prisma.supplier.findFirst({
      where: { id, tenantId },
    });

    if (!supplier) {
      throw new NotFoundException('Proveedor no encontrado');
    }

    return supplier;
  }

  async findOneWithStats(tenantId: string, id: string) {
    const [supplier, stats] = await Promise.all([
      this.findOne(tenantId, id),
      this.prisma.expense.aggregate({
        where: { tenantId, supplierId: id },
        _count: true,
        _sum: { totalAmount: true },
      }),
    ]);

    return {
      ...supplier,
      expenseCount: stats._count,
      totalExpenses: stats._sum.totalAmount ?? 0,
    };
  }

  async update(tenantId: string, id: string, dto: UpdateSupplierDto) {
    const existing = await this.findOne(tenantId, id);

    if (dto.taxId !== undefined || dto.country !== undefined) {
      this.validateTaxId({
        country: dto.country ?? existing.country,
        taxId: dto.taxId === undefined ? existing.taxId : dto.taxId,
      });
    }

    const data: Prisma.SupplierUpdateInput = { ...dto };

    return this.prisma.supplier.update({
      where: { id },
      data,
    });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    return this.prisma.supplier.delete({ where: { id } });
  }

  /**
   * Verifies that a supplier belongs to the tenant. Used by expense service
   * to prevent IDOR when associating suppliers to expenses.
   */
  async belongsToTenant(tenantId: string, id: string): Promise<boolean> {
    const count = await this.prisma.supplier.count({
      where: { id, tenantId },
    });
    return count > 0;
  }

  private validateTaxId(fields: { country?: string; taxId?: string | null }): void {
    const country = fields.country ?? 'ES';
    const taxId = fields.taxId?.trim();

    if (country === 'ES' && taxId && !isValidNif(taxId)) {
      throw new BadRequestException('El NIF/CIF/NIE no es válido');
    }
  }
}
