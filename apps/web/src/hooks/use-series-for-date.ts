'use client';

import { useQueries } from '@tanstack/react-query';
import { InvoiceSeries, SeriesType } from '@easyfactura/shared-types';
import { seriesQueryOptions } from '@/hooks/use-invoice-series';
import { isValidIssueYear } from '@/lib/invoice-dates';

interface UseSeriesForDateParams {
  /** Issue date as YYYY-MM-DD. It decides the year the series must belong to. */
  issueDate: string | undefined;
  type: SeriesType;
  /** Series explicitly chosen by the user (or stored in the edited draft) */
  selectedSeriesId: string | undefined;
  /** False for documents without a series selector, such as proformas */
  enabled?: boolean;
}

/** Year of a YYYY-MM-DD date. While the user types it, partial years fall back to today's. */
function getIssueYear(issueDate: string | undefined): number {
  const year = Number(issueDate?.split('-')[0]);
  return isValidIssueYear(year) ? year : new Date().getFullYear();
}

function findDefaultForYear(series: InvoiceSeries[], year: number): InvoiceSeries | undefined {
  const ofYear = series.filter((s) => s.year === year);
  return ofYear.find((s) => s.isDefault) ?? ofYear[0];
}

/**
 * Series that can be picked for an invoice: those of the issue year plus the current and
 * previous ones, since invoices dated last year can still be issued in January.
 * The default follows the issue date; an explicit choice of another year is an error.
 */
export function useSeriesForDate({
  issueDate,
  type,
  selectedSeriesId,
  enabled = true,
}: UseSeriesForDateParams) {
  const issueYear = getIssueYear(issueDate);
  const currentYear = new Date().getFullYear();
  const years = [...new Set([issueYear, currentYear, currentYear - 1])].sort((a, b) => b - a);

  const queries = useQueries({
    queries: years.map((year) => ({ ...seriesQueryOptions(year), enabled })),
  });

  const availableSeries = enabled
    ? queries.flatMap((query) => query.data?.data ?? []).filter((s) => s.type === type)
    : [];
  const defaultSeries = findDefaultForYear(availableSeries, issueYear);
  const effectiveSeriesId = enabled ? selectedSeriesId || defaultSeries?.id || '' : '';
  const selectedSeries = availableSeries.find((s) => s.id === effectiveSeriesId) ?? null;

  const yearMismatchError =
    selectedSeries && selectedSeries.year !== issueYear
      ? `La fecha de emisión es de ${issueYear} y la serie es de ${selectedSeries.year}. Elige una serie de ${issueYear} o cambia la fecha.`
      : null;
  const isMissing = enabled && !effectiveSeriesId && queries.every((query) => query.isSuccess);

  return {
    issueYear,
    availableSeries,
    effectiveSeriesId,
    selectedSeries,
    yearMismatchError,
    /** Set when the tenant has no series of this type for the issue year */
    missingSeriesError: isMissing
      ? `No tienes ninguna serie de ${issueYear}. Créala en Ajustes > Facturación.`
      : null,
  };
}
