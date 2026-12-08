import { BadRequestException } from '@nestjs/common';
import { RecurringExpenseFrequency } from '@easyfactura/shared-types';
import { PrismaService } from '../src/prisma/prisma.service';
import { ExpensesCalculationService } from '../src/modules/expenses/expenses-calculation.service';
import { RecurringExpensesService } from '../src/modules/recurring-expenses/recurring-expenses.service';
import { SuppliersService } from '../src/modules/suppliers/suppliers.service';

const TENANT_ID = 'tenant-a';
const ATTACHMENT_ID = 'attachment-1';

function buildRecurring(attachmentId: string | null) {
  return {
    id: 'recurring-1',
    isActive: true,
    frequency: RecurringExpenseFrequency.MONTHLY,
    startDate: new Date(2026, 0, 15),
    endDate: null,
    lastGeneratedDate: null,
    baseAmount: 100,
    vatRate: 21,
    vatAmount: 21,
    totalAmount: 121,
    attachmentId,
  };
}

describe('Recurring expense attachment', () => {
  const prisma = {
    expense: { create: jest.fn() },
    recurringExpense: { findFirst: jest.fn(), update: jest.fn(), create: jest.fn() },
    expenseAttachment: { findFirst: jest.fn() },
    expenseCategory: { findUnique: jest.fn() },
    $transaction: jest.fn(),
  };
  const service = new RecurringExpensesService(
    prisma as unknown as PrismaService,
    new ExpensesCalculationService(),
    {} as SuppliersService
  );

  const generatedAttachments = () =>
    prisma.expense.create.mock.calls.map(([args]) => args.data.attachmentId);

  const createRecurring = () =>
    service.create(TENANT_ID, 'user', {
      description: 'Alquiler',
      categoryId: 'category',
      baseAmount: 100,
      vatRate: 21,
      frequency: RecurringExpenseFrequency.MONTHLY,
      startDate: new Date().toISOString().slice(0, 10),
      attachmentId: ATTACHMENT_ID,
    });

  beforeEach(() => {
    jest.resetAllMocks();
    prisma.expenseCategory.findUnique.mockResolvedValue({ isActive: true });
  });

  it('gives the attachment only to the first generated expense and clears it', async () => {
    prisma.recurringExpense.findFirst.mockResolvedValue(buildRecurring(ATTACHMENT_ID));

    const result = await service.generate(TENANT_ID, 'recurring-1', '2026-03-20');

    expect(result.generatedCount).toBe(3);
    expect(generatedAttachments()).toEqual([ATTACHMENT_ID, null, null]);
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(prisma.recurringExpense.update).toHaveBeenCalledWith({
      where: { id: 'recurring-1' },
      data: { attachmentId: null },
    });
  });

  it('generates expenses without attachment when there is none pending', async () => {
    prisma.recurringExpense.findFirst.mockResolvedValue(buildRecurring(null));
    await service.generate(TENANT_ID, 'recurring-1', '2026-02-20');
    expect(generatedAttachments()).toEqual([null, null]);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('stores the attachment when it belongs to the tenant', async () => {
    prisma.expenseAttachment.findFirst.mockResolvedValue({ id: ATTACHMENT_ID });
    await createRecurring();
    expect(prisma.expenseAttachment.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: ATTACHMENT_ID, tenantId: TENANT_ID } })
    );
    expect(prisma.recurringExpense.create.mock.calls[0][0].data.attachmentId).toBe(ATTACHMENT_ID);
  });

  it('rejects an attachment from another tenant', async () => {
    prisma.expenseAttachment.findFirst.mockResolvedValue(null);
    await expect(createRecurring()).rejects.toThrow(BadRequestException);
    expect(prisma.recurringExpense.create).not.toHaveBeenCalled();
  });
});
