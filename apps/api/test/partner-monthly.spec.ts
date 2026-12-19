import { madridDate, madridMonth } from '../src/common/utils/madrid-date';
import { UserActivityMonthService } from '../src/modules/auth/user-activity-month.service';
import {
  buildMonthlyHistory,
  compareToDate,
  listMonths,
} from '../src/modules/partner/partner-monthly';
import type { PrismaService } from '../src/prisma/prisma.service';

const users = [
  { month: '2025-10', count: 5, countToDate: 5 },
  { month: '2026-11', count: 8, countToDate: 4 },
  { month: '2026-12', count: 6, countToDate: 6 },
];
const invoices = [{ month: '2026-12', count: 20, countToDate: 20, tenants: 4, tenantsToDate: 4 }];

describe('partner monthly history', () => {
  it('lists months across a year change', () => {
    expect(listMonths('2027-01', 3)).toEqual(['2026-11', '2026-12', '2027-01']);
  });

  it('fills empty months with zero and accumulates users from before the window', () => {
    const history = buildMonthlyHistory('2026-12', users, invoices, []);
    expect(history).toHaveLength(12);
    expect(history[0]).toMatchObject({ month: '2026-01', newUsers: 0, totalUsers: 5, invoices: 0 });
    expect(history[11]).toMatchObject({ newUsers: 6, totalUsers: 19, invoicingTenants: 4 });
  });

  it('reports active users as unknown before they were recorded', () => {
    const history = buildMonthlyHistory('2026-12', users, invoices, [
      { month: '2026-11', count: 7 },
    ]);
    expect(history.slice(9).map((point) => point.activeUsers)).toEqual([null, 7, 0]);
  });

  it('compares with the same days of the previous month, not the whole month', () => {
    const comparison = compareToDate('2026-12', users, invoices);
    expect(comparison.newUsers).toEqual({ current: 6, previous: 4 });
    expect(comparison.invoices).toEqual({ current: 20, previous: 0 });
  });
});

describe('monthly activity recording', () => {
  const nearMidnight = new Date('2026-12-31T23:30:00Z');

  function buildService(createMany: jest.Mock) {
    return new UserActivityMonthService({
      userActivityMonth: { createMany },
    } as unknown as PrismaService);
  }

  it('uses the calendar of Spain, not UTC', async () => {
    expect(madridDate(nearMidnight)).toBe('2027-01-01');
    expect(madridMonth(nearMidnight)).toBe('2027-01');
    const createMany = jest.fn().mockResolvedValue({ count: 1 });
    await buildService(createMany).record('user-1', nearMidnight);
    expect(createMany).toHaveBeenCalledWith({
      data: [{ userId: 'user-1', month: new Date('2027-01-01T00:00:00Z') }],
      skipDuplicates: true,
    });
  });

  it('never breaks a login when the write fails', async () => {
    const service = buildService(jest.fn().mockRejectedValue(new Error('table missing')));
    await expect(service.record('user-1')).resolves.toBeUndefined();
  });
});
