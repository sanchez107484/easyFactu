'use client';

import { DEFAULT_COUNTRY } from '@easyfactura/shared-constants';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { COUNTRY_OPTIONS } from '@/lib/country-options';

interface SupplierCountrySelectProps {
  id: string;
  value: string | undefined;
  onChange: (countryCode: string) => void;
  disabled?: boolean;
  className?: string;
}

export function SupplierCountrySelect({
  id,
  value,
  onChange,
  disabled,
  className,
}: SupplierCountrySelectProps) {
  // Radix may emit '' when the form is reset; that must not wipe the country
  const handleChange = (countryCode: string) => {
    if (countryCode) onChange(countryCode);
  };

  return (
    <Select value={value || DEFAULT_COUNTRY} onValueChange={handleChange} disabled={disabled}>
      <SelectTrigger id={id} className={className}>
        <SelectValue placeholder="Selecciona país" />
      </SelectTrigger>
      <SelectContent>
        {COUNTRY_OPTIONS.map(({ code, name }) => (
          <SelectItem key={code} value={code}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
