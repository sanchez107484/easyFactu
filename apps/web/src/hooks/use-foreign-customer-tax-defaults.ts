import { useCallback, useEffect, useRef } from 'react';
import { isForeignCustomerType, type CustomerType } from '@easyfactura/shared-types';

interface TaxAccessor {
  getLineTaxRates: () => number[];
  setLineTaxRate: (index: number, rate: number) => void;
  getIrpfPercent: () => number | undefined;
  setIrpfPercent: (percent: number | undefined) => void;
}

interface SavedTaxes {
  lineTaxRates: number[];
  irpfPercent: number | undefined;
}

interface HandledCustomer {
  customerId: string;
  isForeign: boolean;
}

export interface ForeignCustomerTaxDefaults {
  /** The selected customer is intra-EU or outside the EU. */
  isForeignCustomer: boolean;
  /** Sets every line to 0 % VAT and removes the IRPF withholding. */
  removeSpanishTaxes: () => void;
}

/**
 * Invoices to EU and non-EU customers normally carry no Spanish VAT and no IRPF
 * withholding. When the user picks such a customer, sets the lines to 0 % and the
 * IRPF to 0; when they switch back to a Spanish customer, restores what was there.
 * It only reacts to a customer change, so a rate the user sets afterwards stays
 * (e.g. Spanish VAT for a foreign private individual).
 *
 * @param skipInitialCustomer true for drafts and duplicates: their customer was
 *   already chosen and their rates must be kept as they were saved.
 */
export function useForeignCustomerTaxDefaults(
  customerId: string | undefined,
  customerType: CustomerType | undefined,
  skipInitialCustomer: boolean,
  accessor: TaxAccessor,
): ForeignCustomerTaxDefaults {
  const isForeignCustomer = isForeignCustomerType(customerType);
  const handledRef = useRef<HandledCustomer | null>(null);
  const savedRef = useRef<SavedTaxes | null>(null);
  const accessorRef = useRef(accessor);
  accessorRef.current = accessor;

  const removeSpanishTaxes = useCallback(() => {
    const { getLineTaxRates, setLineTaxRate, getIrpfPercent, setIrpfPercent } = accessorRef.current;
    const lineTaxRates = getLineTaxRates();
    savedRef.current ??= { lineTaxRates, irpfPercent: getIrpfPercent() };
    lineTaxRates.forEach((rate, index) => {
      if (rate !== 0) setLineTaxRate(index, 0);
    });
    if (getIrpfPercent()) setIrpfPercent(0);
  }, []);

  const restoreSpanishTaxes = useCallback(() => {
    const saved = savedRef.current;
    savedRef.current = null;
    if (!saved) return;
    const { getLineTaxRates, setLineTaxRate, getIrpfPercent, setIrpfPercent } = accessorRef.current;
    getLineTaxRates().forEach((rate, index) => {
      const savedRate = saved.lineTaxRates[index];
      if (rate === 0 && savedRate !== undefined && savedRate !== 0)
        setLineTaxRate(index, savedRate);
    });
    if (!getIrpfPercent()) setIrpfPercent(saved.irpfPercent);
  }, []);

  useEffect(() => {
    if (!customerId || customerType === undefined) return;
    const previous = handledRef.current;
    handledRef.current = { customerId, isForeign: isForeignCustomer };
    if (previous?.customerId === customerId) return;
    if (!previous && skipInitialCustomer) return;

    const wasForeign = previous?.isForeign ?? false;
    if (isForeignCustomer && !wasForeign) removeSpanishTaxes();
    else if (!isForeignCustomer && wasForeign) restoreSpanishTaxes();
    // Reacts to the customer only; the rest are stable or read through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId, customerType]);

  return { isForeignCustomer, removeSpanishTaxes };
}
