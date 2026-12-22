'use client';

import type { ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatSeriesPreview } from '@easyfactura/shared-validators';
import type { InvoiceSeries } from '@easyfactura/shared-types';

interface InvoiceSeriesSelectProps {
  series: InvoiceSeries[];
  value: string;
  onChange: (seriesId: string) => void;
  /** Shown inside the dropdown when there are no series */
  emptyMessage: ReactNode;
  placeholder?: string;
  error?: string | null;
  disabled?: boolean;
}

/** Series selector, grouped by year when there is more than one to choose from. */
export function InvoiceSeriesSelect({
  series,
  value,
  onChange,
  emptyMessage,
  placeholder = 'Selecciona una serie',
  error,
  disabled,
}: InvoiceSeriesSelectProps) {
  const years = [...new Set(series.map((s) => s.year))].sort((a, b) => b - a);

  return (
    <>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger
          aria-label="Serie"
          aria-invalid={!!error}
          className={error ? 'border-destructive' : ''}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {years.map((year) => (
            <SelectGroup key={year}>
              {years.length > 1 && <SelectLabel>{year}</SelectLabel>}
              {series
                .filter((s) => s.year === year)
                .map((s) => (
                  <SeriesOption key={s.id} series={s} />
                ))}
            </SelectGroup>
          ))}
          {series.length === 0 && (
            <div className="p-3 text-sm text-muted-foreground flex gap-2 items-start">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{emptyMessage}</span>
            </div>
          )}
        </SelectContent>
      </Select>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </>
  );
}

function SeriesOption({ series }: { series: InvoiceSeries }) {
  return (
    <SelectItem value={series.id}>
      {series.name}
      {' — '}
      <span className="font-mono text-xs">
        {formatSeriesPreview(series.prefix, series.year, series.nextNumber)}
      </span>
      {series.isDefault && <span className="ml-1 text-[10px] text-primary">(por defecto)</span>}
    </SelectItem>
  );
}
