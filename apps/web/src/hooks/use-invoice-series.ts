'use client';

import { queryOptions, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { seriesApi } from '@/lib/api/series-api';
import { CreateInvoiceSeriesInput, UpdateInvoiceSeriesInput } from '@easyfactura/shared-types';
import { getApiErrorMessage } from '@/lib/api-error';

export const seriesKeys = {
  all: ['invoice-series'] as const,
  lists: () => [...seriesKeys.all, 'list'] as const,
  list: (year?: number) => [...seriesKeys.lists(), { year }] as const,
};

/** More series than any tenant has in a year, so the list is never cut by the page size. */
const MAX_SERIES = 100;

export const seriesQueryOptions = (year?: number) =>
  queryOptions({
    queryKey: seriesKeys.list(year),
    queryFn: () => seriesApi.getAll(year, MAX_SERIES),
    staleTime: 5 * 60_000,
  });

export function useInvoiceSeries(year?: number) {
  return useQuery(seriesQueryOptions(year));
}

/** Distinct series codes across all years (series are per year: "A" 2025, "A" 2026...). */
export function useSeriesCodes() {
  return useQuery({
    queryKey: [...seriesKeys.lists(), 'codes'] as const,
    queryFn: () => seriesApi.getAll(undefined, 500),
    staleTime: 5 * 60_000,
    select: (response) => [...new Set(response.data.map((series) => series.code))].sort(),
  });
}

export function useCreateSeries() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateInvoiceSeriesInput) => seriesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seriesKeys.lists() });
      toast.success('Serie de facturación creada');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}

export function useUpdateSeries() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateInvoiceSeriesInput }) =>
      seriesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seriesKeys.lists() });
      toast.success('Serie actualizada');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}

export function useDeleteSeries() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => seriesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seriesKeys.lists() });
      toast.success('Serie eliminada');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}
