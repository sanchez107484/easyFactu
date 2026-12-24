import { useEffect, useRef } from 'react';
import { Separator } from '@/components/ui/separator';
import { FileText } from 'lucide-react';
import { SectionLabel } from '@/components/common/section-label';
import { DataRow } from '@/components/common/data-row';
import type { Invoice, InvoiceTemplate } from '@easyfactura/shared-types';
import { EQUIVALENCE_SURCHARGE_RATES } from '@easyfactura/shared-constants';
import { cn, formatCurrency, parseNum } from '@/lib/utils';
import { formatUnitPriceCurrency } from '@/lib/math';

interface InvoiceLinesCardProps {
  invoice: Invoice;
  template: InvoiceTemplate | null | undefined;
  highlightLineId?: string;
}

export function InvoiceLinesCard({ invoice, template, highlightLineId }: InvoiceLinesCardProps) {
  const highlightedRowRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    if (highlightLineId && highlightedRowRef.current) {
      highlightedRowRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightLineId]);

  const taxRates = [...new Set((invoice.lines ?? []).map((l) => l.taxRate))];
  const taxLabel = taxRates.length === 1 ? `IVA (${taxRates[0]}%)` : 'IVA';
  const isReagyp = invoice.compensacionPercent != null;
  const hasCustomerRE = (invoice.customer as { hasEquivalenceSurcharge?: boolean } | null)?.hasEquivalenceSurcharge === true;
  // When surchargeTotal is stored (not null), use it directly.
  // When it's null but the customer has RE and the invoice is not REAGYP, recalculate from lines.
  // This handles invoices created before the Math.abs() fix was deployed.
  const storedSurchargeTotal = invoice.surchargeTotal != null ? Number(invoice.surchargeTotal) : null;
  const hasSurcharge = storedSurchargeTotal !== null && storedSurchargeTotal !== 0
    || (hasCustomerRE && !isReagyp && (invoice.lines ?? []).some((l) => {
      const rate = EQUIVALENCE_SURCHARGE_RATES[Number(l.taxRate ?? 0)];
      return rate != null && rate > 0;
    }));
  // Recalculate RE from stored line subtotals when not persisted.
  // Uses the same formula as invoice-calculation.service.ts (Art. 161 LIVA).
  const effectiveSurchargeTotal = storedSurchargeTotal !== null && storedSurchargeTotal !== 0
    ? storedSurchargeTotal
    : (invoice.lines ?? []).reduce((sum, l) => {
        const rate = EQUIVALENCE_SURCHARGE_RATES[Number(l.taxRate ?? 0)] ?? Number(l.surchargeRate ?? 0);
        if (rate <= 0 || isReagyp) return sum;
        // Use stored subtotal (after line discount, before tax) to compute RE
        const lineSubtotal = parseNum(l.subtotal);
        return sum + lineSubtotal * (rate / 100);
      }, 0);
  // Resolve the effective RE rate for each line from the tax-rate-based default map (Art. 161 LIVA),
  // falling back to the stored per-line value. Saved invoices only persist the per-line rate when
  // it differs from the LIVA default (the backend applies the map and never stores a per-line value).
  const surchargeRates = [
    ...new Set(
      (invoice.lines ?? [])
        .map((l) => EQUIVALENCE_SURCHARGE_RATES[Number(l.taxRate ?? 0)] ?? Number(l.surchargeRate ?? 0))
        .filter((r) => r !== 0),
    ),
  ];
  const surchargeLabel = surchargeRates.length === 1 ? `RE (${surchargeRates[0]}%)` : 'Recargo de Equivalencia';

  const showQtyColumn = (invoice.lines ?? []).some((l) => !l.hideQty);
  const showUnitPrice = template?.layout.itemsTable.showUnitPrice ?? true;
  // In REAGYP mode, the IVA column is meaningless (all lines are 0%) — hide it
  const showTaxColumn = !isReagyp && (template?.layout.itemsTable.showTaxColumn ?? true);
  const showLineTotal = template?.layout.itemsTable.showLineTotal ?? true;
  const showDiscount = (invoice.lines ?? []).some((l) => parseNum(l.discountPercent) > 0);

  return (
    <div className="rounded-xl border bg-card p-5">
      <SectionLabel icon={FileText}>Líneas de factura</SectionLabel>
      <div className="overflow-x-auto">
      <table className="w-full min-w-[24rem] sm:min-w-0 text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left pb-2 font-medium text-muted-foreground text-xs">
              Descripción
            </th>
            {showQtyColumn && (
              <th className="text-right pb-2 font-medium text-muted-foreground text-xs w-12">
                Cant.
              </th>
            )}
            {showUnitPrice && (
              <th className="text-right pb-2 font-medium text-muted-foreground text-xs w-20">
                Precio
              </th>
            )}
            {showTaxColumn && (
              <th className="text-right pb-2 font-medium text-muted-foreground text-xs w-12">
                IVA
              </th>
            )}
            {showDiscount && (
              <th className="text-right pb-2 font-medium text-muted-foreground text-xs w-12">
                Dto.
              </th>
            )}
            {showLineTotal && (
              <th className="text-right pb-2 font-medium text-muted-foreground text-xs w-20">
                Total
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y">
          {(invoice.lines ?? []).map((line) => (
            <tr
              key={line.id}
              ref={line.id === highlightLineId ? highlightedRowRef : undefined}
              className={cn(
                line.id === highlightLineId && 'ring-2 ring-primary rounded-md'
              )}
            >
              <td className="py-2.5 pr-4">{line.description}</td>
              {showQtyColumn && (
                <td className="py-2.5 text-right tabular-nums">
                  {line.hideQty
                    ? ''
                    : parseNum(line.quantity).toLocaleString('es-ES', { maximumFractionDigits: 4 })}
                </td>
              )}
              {showUnitPrice && (
                <td className="py-2.5 text-right tabular-nums">
                  {formatUnitPriceCurrency(line.unitPrice)}
                </td>
              )}
              {showTaxColumn && (
                <td className="py-2.5 text-right tabular-nums text-muted-foreground">
                  {parseNum(line.taxRate)}%
                </td>
              )}
              {showDiscount && (
                <td className="py-2.5 text-right tabular-nums text-muted-foreground">
                  {parseNum(line.discountPercent) > 0
                    ? `${parseNum(line.discountPercent).toLocaleString('es-ES', { maximumFractionDigits: 2 })}%`
                    : '—'}
                </td>
              )}
              {showLineTotal && (
                <td className="py-2.5 text-right tabular-nums font-medium">
                  {formatCurrency(line.subtotal)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      </div>

      <div className="mt-4 pt-4 border-t ml-auto w-full sm:w-64 space-y-1.5">
        <DataRow label="Base imponible" value={formatCurrency(invoice.subtotal)} />
        {parseNum(invoice.discountPercent) > 0 && (
          <div className="flex justify-between items-baseline py-1">
            <span className="text-sm text-secondary-600">
              Descuento ({invoice.discountPercent}%)
            </span>
            <span className="text-sm text-secondary-600">
              −{formatCurrency(invoice.discountAmount ?? 0)}
            </span>
          </div>
        )}
        {invoice.compensacionPercent != null ? (
          Number(invoice.compensacionPercent) > 0 && (
            <div className="flex justify-between items-baseline py-1">
              <span className="text-sm">Compensación agraria ({invoice.compensacionPercent}%)</span>
              <span className="text-sm tabular-nums">
                +{formatCurrency(invoice.compensacionAmount ?? 0)}
              </span>
            </div>
          )
        ) : (
          <DataRow label={taxLabel} value={formatCurrency(invoice.taxTotal)} />
        )}
        {hasSurcharge && !isReagyp && (
          <div className="flex justify-between items-baseline py-1">
            <span className="text-sm">{surchargeLabel}</span>
            <span className="text-sm tabular-nums">
              {effectiveSurchargeTotal < 0 ? '' : '+'}{formatCurrency(effectiveSurchargeTotal)}
            </span>
          </div>
        )}
        {parseNum(invoice.irpfPercent) > 0 && (
          <div className="flex justify-between items-baseline py-1">
            <span className="text-sm text-rectificativa-600">IRPF ({invoice.irpfPercent}%)</span>
            <span className="text-sm text-rectificativa-600">
              −{formatCurrency(invoice.irpfTotal ?? 0)}
            </span>
          </div>
        )}
        <Separator />
        <div className="flex justify-between items-baseline py-1">
          <span className="font-semibold">Total</span>
          <span className="font-bold text-lg tabular-nums">{formatCurrency(invoice.total)}</span>
        </div>
      </div>
    </div>
  );
}
