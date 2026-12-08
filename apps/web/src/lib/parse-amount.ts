const DOT_THOUSANDS_REGEX = /^-?[1-9]\d{0,2}(\.\d{3})+$/;

/**
 * Reads an amount typed or displayed in Spanish format. Returns NaN when it is not a number.
 * The last separator is the decimal one, except for dots that can only group thousands:
 * '12.345,67' → 12345.67 | '1.234' → 1234 | '12.50' → 12.5 | '1,234.56' → 1234.56
 */
export function parseAmount(value: string): number {
  const text = value.replace(/[\s€]/g, '');
  const hasDecimalComma = text.lastIndexOf(',') > text.lastIndexOf('.');

  if (hasDecimalComma) return parseFloat(text.replace(/\./g, '').replace(',', '.'));
  if (DOT_THOUSANDS_REGEX.test(text)) return parseFloat(text.replace(/\./g, ''));
  return parseFloat(text.replace(/,/g, ''));
}
