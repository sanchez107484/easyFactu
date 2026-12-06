'use client';

import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ForeignCustomerTaxNoticeProps {
  taxedLineCount: number;
  irpfPercent: number | undefined;
  onRemoveTaxes: () => void;
}

/**
 * Warns when an invoice to an EU or non-EU customer still carries Spanish VAT or
 * IRPF. It does not block: a foreign private individual may owe Spanish VAT.
 */
export function ForeignCustomerTaxNotice({
  taxedLineCount,
  irpfPercent,
  onRemoveTaxes,
}: ForeignCustomerTaxNoticeProps) {
  const hasIrpf = !!irpfPercent;
  if (taxedLineCount === 0 && !hasIrpf) return null;

  const charges = [
    taxedLineCount > 0 &&
      (taxedLineCount === 1 ? '1 línea con IVA' : `${taxedLineCount} líneas con IVA`),
    hasIrpf && `una retención de IRPF del ${irpfPercent} %`,
  ].filter(Boolean);

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1 space-y-2 text-xs">
        <p>
          <span className="font-semibold">Cliente de fuera de España.</span> La factura tiene{' '}
          {charges.join(' y ')}. A una empresa extranjera normalmente se le factura sin IVA español
          y sin retención de IRPF. Si el cliente es un particular, puede corresponder IVA español.
        </p>
        <Button type="button" size="sm" variant="outline" onClick={onRemoveTaxes}>
          Quitar IVA e IRPF
        </Button>
      </div>
    </div>
  );
}
