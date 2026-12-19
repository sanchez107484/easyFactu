export const HISTORY_MONTHS = 12;

export interface MonthlyUsersRow {
  month: string;
  count: number;
  countToDate: number;
}

export interface MonthlyInvoicesRow extends MonthlyUsersRow {
  tenants: number;
  tenantsToDate: number;
}

export interface MonthlyActiveRow {
  month: string;
  count: number;
}

export interface MonthlyPoint {
  month: string;
  newUsers: number;
  totalUsers: number;
  /** null before activity started to be recorded: unknown, not zero. */
  activeUsers: number | null;
  invoices: number;
  invoicingTenants: number;
}

export interface PeriodComparison {
  current: number;
  previous: number;
}

/** Last `count` calendar months ending in `lastMonth` (YYYY-MM), oldest first. */
export function listMonths(lastMonth: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) => {
    const month = new Date(`${lastMonth}-01T00:00:00Z`);
    month.setUTCMonth(month.getUTCMonth() - (count - 1 - index));
    return month.toISOString().slice(0, 7);
  });
}

export function buildMonthlyHistory(
  currentMonth: string,
  users: MonthlyUsersRow[],
  invoices: MonthlyInvoicesRow[],
  active: MonthlyActiveRow[]
): MonthlyPoint[] {
  const usersByMonth = new Map(users.map((row) => [row.month, row]));
  const invoicesByMonth = new Map(invoices.map((row) => [row.month, row]));
  const activeByMonth = new Map(active.map((row) => [row.month, row.count]));
  const firstRecordedMonth = active.map((row) => row.month).sort()[0];
  const months = listMonths(currentMonth, HISTORY_MONTHS);
  const firstMonth = months[0] ?? currentMonth;

  let totalUsers = users
    .filter((row) => row.month < firstMonth)
    .reduce((sum, row) => sum + row.count, 0);

  return months.map((month) => {
    const newUsers = usersByMonth.get(month)?.count ?? 0;
    totalUsers += newUsers;
    const isRecorded = firstRecordedMonth !== undefined && month >= firstRecordedMonth;
    return {
      month,
      newUsers,
      totalUsers,
      activeUsers: isRecorded ? (activeByMonth.get(month) ?? 0) : null,
      invoices: invoicesByMonth.get(month)?.count ?? 0,
      invoicingTenants: invoicesByMonth.get(month)?.tenants ?? 0,
    };
  });
}

/** This month so far against the same days of the previous month. */
export function compareToDate(
  currentMonth: string,
  users: MonthlyUsersRow[],
  invoices: MonthlyInvoicesRow[]
) {
  const previousMonth = listMonths(currentMonth, 2)[0] ?? currentMonth;
  const compare = <T extends { month: string }>(
    rows: T[],
    pick: (row: T) => number
  ): PeriodComparison => {
    const valueOf = (month: string) => {
      const row = rows.find((candidate) => candidate.month === month);
      return row ? pick(row) : 0;
    };
    return { current: valueOf(currentMonth), previous: valueOf(previousMonth) };
  };

  return {
    newUsers: compare(users, (row) => row.countToDate),
    invoices: compare(invoices, (row) => row.countToDate),
    invoicingTenants: compare(invoices, (row) => row.tenantsToDate),
  };
}
