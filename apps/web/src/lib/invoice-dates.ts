import { z } from 'zod';

/** Same range the API accepts: from 2000 to next year. */
const MIN_ISSUE_YEAR = 2000;
const MAX_ISSUE_YEAR = new Date().getFullYear() + 1;

/** Limits for issue date inputs. With a 4-digit `max`, browsers do not accept longer years. */
export const ISSUE_DATE_LIMITS = {
  min: `${MIN_ISSUE_YEAR}-01-01`,
  max: `${MAX_ISSUE_YEAR}-12-31`,
} as const;

export const MAX_DUE_DATE = '2100-12-31';

export function isValidIssueYear(year: number): boolean {
  return year >= MIN_ISSUE_YEAR && year <= MAX_ISSUE_YEAR;
}

export const issueDateSchema = z
  .string()
  .min(1, 'La fecha es obligatoria')
  .refine((date) => isValidIssueYear(Number(date.split('-')[0])), {
    message: `El año debe estar entre ${MIN_ISSUE_YEAR} y ${MAX_ISSUE_YEAR}`,
  });

/** Parses YYYY-MM-DD at noon to avoid DST edge cases. Null while the date is not a real one. */
export function parseLocalDate(dateStr: string): Date | null {
  const date = new Date(`${dateStr}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}
