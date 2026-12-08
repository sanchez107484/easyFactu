import { RecurringExpenseFrequency } from '@easyfactura/shared-types';
import { PrismaService } from '../src/prisma/prisma.service';
import { ExpensesCalculationService } from '../src/modules/expenses/expenses-calculation.service';
import { RecurringExpensesService } from '../src/modules/recurring-expenses/recurring-expenses.service';
import { SuppliersService } from '../src/modules/suppliers/suppliers.service';

function daysFromToday(days: number): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}

describe('Due recurring expenses', () => {
  const findMany = jest.fn();
  const service = new RecurringExpensesService(
    { recurringExpense: { findMany } } as unknown as PrismaService,
    new ExpensesCalculationService(),
    {} as SuppliersService
  );

  const isDue = async (startDate: Date, lastGeneratedDate: Date | null, endDate: Date | null = null) => {
    findMany.mockResolvedValue([
      {
        id: 'recurring-1',
        tenantId: 'tenant-a',
        frequency: RecurringExpenseFrequency.WEEKLY,
        startDate,
        lastGeneratedDate,
        endDate,
      },
    ]);
    return (await service.findDueRecurringExpensesAllTenants()).length === 1;
  };

  it('generates the first expense on the start date', async () => {
    expect(await isDue(daysFromToday(0), null)).toBe(true);
  });

  it('catches up when the start date has already passed', async () => {
    expect(await isDue(daysFromToday(-3), null)).toBe(true);
  });

  it('waits until a future start date', async () => {
    expect(await isDue(daysFromToday(1), null)).toBe(false);
  });

  it('waits a full period after the last generated expense', async () => {
    expect(await isDue(daysFromToday(-20), daysFromToday(-6))).toBe(false);
    expect(await isDue(daysFromToday(-20), daysFromToday(-7))).toBe(true);
  });

  it('does not generate again on the same day', async () => {
    expect(await isDue(daysFromToday(0), daysFromToday(0))).toBe(false);
  });

  it('skips recurring expenses that have already ended', async () => {
    expect(await isDue(daysFromToday(-20), null, daysFromToday(-1))).toBe(false);
  });
});
