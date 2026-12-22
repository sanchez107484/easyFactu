'use client';

import { SeriesType } from '@easyfactura/shared-types';
import { useSeriesForDate } from '@/hooks/use-series-for-date';

/**
 * Series for a recurring invoice: those of the year of its first run. If the user picked
 * one and then moved the start to another year, the same series of that year is selected.
 */
export function useRecurringSeries(firstRunDate: Date | null, selectedSeriesId: string | undefined) {
  const { issueYear, availableSeries: allSeries } = useSeriesForDate({
    issueDate: firstRunDate?.toISOString().split('T')[0],
    type: SeriesType.INVOICE,
    selectedSeriesId: undefined,
  });

  const availableSeries = allSeries.filter((s) => s.year === issueYear);
  const picked = allSeries.find((s) => s.id === selectedSeriesId);
  const pickedCodeInYear = picked?.code.replace(String(picked.year), String(issueYear));
  const selectedSeries =
    availableSeries.find((s) => s.id === selectedSeriesId) ??
    availableSeries.find((s) => s.code === pickedCodeInYear) ??
    availableSeries.find((s) => s.isDefault) ??
    availableSeries[0];

  return { issueYear, availableSeries, selectedSeries };
}
