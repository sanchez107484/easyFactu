import { Invoice, InvoiceStatus, RectificationType } from '@easyfactura/shared-types';

const ACTIVE_STATUSES: readonly InvoiceStatus[] = [
  InvoiceStatus.CONFIRMED,
  InvoiceStatus.SENT,
  InvoiceStatus.PAID,
];

type RevenueInvoiceFields = Pick<
  Invoice,
  'status' | 'isSupersededBySubstitution' | 'rectificativeInvoices'
>;

/**
 * Client-side mirror of the backend `buildRevenueInvoiceFilter`: active invoices count,
 * substituted ones never do, and a RECTIFIED original counts only when its confirmed
 * rectificatives are credit notes (DIFFERENCES), so they add up algebraically.
 */
export function countsAsRevenue(invoice: RevenueInvoiceFields): boolean {
  if (ACTIVE_STATUSES.includes(invoice.status)) return true;
  if (invoice.status !== InvoiceStatus.RECTIFIED || invoice.isSupersededBySubstitution) {
    return false;
  }
  return (invoice.rectificativeInvoices ?? []).some(
    (child) =>
      child.rectificationType === RectificationType.DIFFERENCES &&
      ACTIVE_STATUSES.includes(child.status)
  );
}
