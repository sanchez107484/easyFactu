import { Frequency } from '@easyfactura/shared-types';

/**
 * Run dates of recurring invoices. Shared so that the date the form announces is the one
 * the API schedules. All arithmetic is in UTC to avoid timezone and DST discrepancies.
 */
const MONTHS_PER_PERIOD: Record<Frequency, number> = {
  [Frequency.MONTHLY]: 1,
  [Frequency.QUARTERLY]: 3,
  [Frequency.SEMIANNUAL]: 6,
  [Frequency.ANNUAL]: 12,
};

/** `month` is 0-based and may overflow the year. The day is clamped to the end of the month. */
function buildUtcDate(year: number, month: number, dayOfMonth: number): Date {
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(dayOfMonth, daysInMonth)));
}

/** Next run strictly after `baseDate`: that month's day if still ahead, otherwise one period later. */
export function computeNextRunDate(baseDate: Date, frequency: Frequency, dayOfMonth: number): Date {
  const year = baseDate.getUTCFullYear();
  const month = baseDate.getUTCMonth();

  const candidate = buildUtcDate(year, month, dayOfMonth);
  if (candidate > baseDate) return candidate;

  return buildUtcDate(year, month + MONTHS_PER_PERIOD[frequency], dayOfMonth);
}

/**
 * First run of a recurring invoice. A future start date that falls on the chosen day is
 * itself the first run. Today never is: the user has usually just issued that invoice.
 */
export function computeFirstRunDate(
  startDate: Date,
  frequency: Frequency,
  dayOfMonth: number,
  now: Date = new Date()
): Date {
  const today = buildUtcDate(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (startDate <= today) return computeNextRunDate(today, frequency, dayOfMonth);

  const inStartMonth = buildUtcDate(
    startDate.getUTCFullYear(),
    startDate.getUTCMonth(),
    dayOfMonth
  );
  return inStartMonth.getTime() === startDate.getTime()
    ? inStartMonth
    : computeNextRunDate(startDate, frequency, dayOfMonth);
}
