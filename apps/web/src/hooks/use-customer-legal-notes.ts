import { useEffect } from 'react';
import type { CustomerType } from '@easyfactura/shared-types';
import type { LineMode } from '@/lib/invoice-line-types';
import { requiredLegalNotes, syncLegalNotes } from '@/lib/customer-legal-notes';

interface NotesAccessor {
  getNotes: () => string | undefined;
  setNotes: (notes: string) => void;
}

/**
 * Keeps the VAT legal mention (intra-EU or export) in the invoice notes while
 * the selected customer needs one. Runs only when the customer or the kind of
 * lines (goods / services) changes, so a mention the user deletes stays deleted.
 * Does nothing until the customer is known (e.g. while the list loads).
 *
 * @returns whether the invoice currently needs a legal mention.
 */
export function useCustomerLegalNotes(
  customerType: CustomerType | undefined,
  lineModes: readonly LineMode[],
  { getNotes, setNotes }: NotesAccessor,
): boolean {
  const required = requiredLegalNotes(customerType, lineModes);
  const requiredKey = required.join('\n');

  useEffect(() => {
    if (customerType === undefined) return;
    const currentNotes = getNotes() ?? '';
    const nextNotes = syncLegalNotes(currentNotes, required);
    if (nextNotes !== currentNotes) setNotes(nextNotes);
    // `required` is derived from requiredKey; listing it would re-run on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerType, requiredKey]);

  return required.length > 0;
}
