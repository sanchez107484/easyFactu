import { BadRequestException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { QuerySupplierDto } from '../src/modules/suppliers/dto/query-supplier.dto';
import { SuppliersService } from '../src/modules/suppliers/suppliers.service';
import { PrismaService } from '../src/prisma/prisma.service';

const TENANT_ID = 'tenant-1';
const SUPPLIER_ID = 'supplier-1';

/** No database: only the Prisma calls used by the service are mocked. */
function buildService(stored: { country: string; taxId: string | null }) {
  const supplier = {
    findFirst: jest.fn().mockResolvedValue({ id: SUPPLIER_ID, tenantId: TENANT_ID, ...stored }),
    findMany: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0),
    update: jest.fn().mockResolvedValue({}),
  };
  const expense = {
    aggregate: jest.fn().mockResolvedValue({ _count: 150, _sum: { totalAmount: 3000 } }),
  };
  const service = new SuppliersService({ supplier, expense } as unknown as PrismaService);
  return { service, supplier, expense };
}

describe('SuppliersService partial updates', () => {
  it('validates a new tax ID against the stored country', async () => {
    const { service, supplier } = buildService({ country: 'FR', taxId: null });
    await service.update(TENANT_ID, SUPPLIER_ID, { taxId: 'FR12345678901' });
    expect(supplier.update).toHaveBeenCalled();
  });

  it('rejects moving to Spain while keeping a foreign tax ID', async () => {
    const { service, supplier } = buildService({ country: 'FR', taxId: 'FR12345678901' });
    await expect(service.update(TENANT_ID, SUPPLIER_ID, { country: 'ES' })).rejects.toThrow(
      BadRequestException
    );
    expect(supplier.update).not.toHaveBeenCalled();
  });

  it('still rejects an invalid Spanish tax ID', async () => {
    const { service } = buildService({ country: 'ES', taxId: null });
    await expect(service.update(TENANT_ID, SUPPLIER_ID, { taxId: '12345678' })).rejects.toThrow(
      BadRequestException
    );
  });

  it('can deactivate a supplier whose stored tax ID is not valid', async () => {
    const { service, supplier } = buildService({ country: 'ES', taxId: 'OLD-VALUE' });
    await service.update(TENANT_ID, SUPPLIER_ID, { isActive: false });
    expect(supplier.update).toHaveBeenCalledWith({
      where: { id: SUPPLIER_ID },
      data: { isActive: false },
    });
  });
});

describe('SuppliersService queries', () => {
  it.each([
    ['true', true],
    ['false', false],
  ])('filters by active=%s', async (raw, expected) => {
    const { service, supplier } = buildService({ country: 'ES', taxId: null });
    const query = plainToInstance(
      QuerySupplierDto,
      { active: raw },
      { enableImplicitConversion: true }
    );
    await service.findAll(TENANT_ID, query);
    expect(supplier.count).toHaveBeenCalledWith({
      where: { tenantId: TENANT_ID, isActive: expected },
    });
  });

  it('returns totals over every expense of the supplier, within the tenant', async () => {
    const { service, expense } = buildService({ country: 'ES', taxId: null });
    const result = await service.findOneWithStats(TENANT_ID, SUPPLIER_ID);
    expect(result).toMatchObject({ expenseCount: 150, totalExpenses: 3000 });
    expect(expense.aggregate.mock.calls[0][0].where).toEqual({
      tenantId: TENANT_ID,
      supplierId: SUPPLIER_ID,
    });
  });
});
