import { InvoiceSeries, Prisma } from '@prisma/client';

type RolloverSource = Pick<
  InvoiceSeries,
  'tenantId' | 'code' | 'name' | 'type' | 'prefix' | 'nextNumber' | 'digits' | 'year' | 'isDefault'
>;

/**
 * Replaces the year inside a series code, name or prefix, written in full ("F-2026-")
 * or with two digits ("F26-"), also when padded with zeros ("F260"). Text without the year is returned unchanged.
 */
export function rollYear(text: string, fromYear: number, toYear: number): string {
  const fullYear = String(fromYear);
  if (text.includes(fullYear)) return text.split(fullYear).join(String(toYear));

  const standaloneShortYear = new RegExp(`(?<!\\d)${fullYear.slice(-2)}(?=0*(?!\\d))`);
  return text.replace(standaloneShortYear, String(toYear).slice(-2));
}

/**
 * Same series for another year. The numbering restarts only when the prefix carries the
 * year: with a fixed prefix ("F-") restarting would repeat numbers already issued.
 */
export function buildSeriesForYear(
  source: RolloverSource,
  year: number
): Prisma.InvoiceSeriesCreateManyInput {
  const prefix = rollYear(source.prefix, source.year, year);
  return {
    tenantId: source.tenantId,
    code: rollYear(source.code, source.year, year),
    name: rollYear(source.name, source.year, year),
    type: source.type,
    prefix,
    digits: source.digits,
    year,
    isDefault: source.isDefault,
    nextNumber: prefix === source.prefix ? source.nextNumber : 1,
  };
}
