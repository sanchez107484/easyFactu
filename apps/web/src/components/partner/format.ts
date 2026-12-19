const integerFormat = new Intl.NumberFormat('es-ES');
const averageFormat = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });

export const formatInteger = (value: number) => integerFormat.format(value);
export const formatAverage = (value: number) => averageFormat.format(value);

export function percentage(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

/** "2026-12" → "dic 26" (short) or "diciembre de 2026" (long). */
export function formatMonth(month: string, style: 'short' | 'long' = 'short'): string {
  const date = new Date(`${month}-01T00:00:00Z`);
  if (style === 'long') {
    return date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  }
  const name = date.toLocaleDateString('es-ES', { month: 'short', timeZone: 'UTC' });
  return `${name.replace('.', '')} ${month.slice(2, 4)}`;
}
