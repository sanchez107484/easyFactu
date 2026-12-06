import {
  EXPORT_LEGAL_NOTES,
  INTRACOMMUNITY_LEGAL_NOTES,
  type IntracommunityLegalNoteKind,
} from '@easyfactura/shared-constants';
import { CustomerType } from '@easyfactura/shared-types';
import type { LineMode } from '@/lib/invoice-line-types';

type LegalNoteKind = IntracommunityLegalNoteKind;

/** Customer types whose invoices carry a VAT exemption / non-subject mention. */
const NOTES_BY_CUSTOMER_TYPE: Partial<Record<CustomerType, Record<LegalNoteKind, string>>> = {
  [CustomerType.INTRACOMMUNITY]: INTRACOMMUNITY_LEGAL_NOTES,
  [CustomerType.FOREIGN]: EXPORT_LEGAL_NOTES,
};

const ALL_KINDS: readonly LegalNoteKind[] = ['GOODS', 'SERVICES'];

const ALL_MENTIONS: readonly string[] = Object.values(NOTES_BY_CUSTOMER_TYPE).flatMap((notes) =>
  ALL_KINDS.map((kind) => notes[kind]),
);

/**
 * Mentions the invoice needs for this customer: goods lines need the goods
 * exemption; services and free-text lines the services one.
 */
export function requiredLegalNotes(
  customerType: CustomerType | undefined,
  lineModes: readonly LineMode[],
): string[] {
  const notes = customerType ? NOTES_BY_CUSTOMER_TYPE[customerType] : undefined;
  if (!notes) return [];
  const required = new Set<LegalNoteKind>();
  for (const mode of lineModes) required.add(mode === 'product' ? 'GOODS' : 'SERVICES');
  if (required.size === 0) required.add('SERVICES');
  return ALL_KINDS.filter((kind) => required.has(kind)).map((kind) => notes[kind]);
}

/**
 * Returns the notes with exactly the required legal mentions: adds the missing
 * ones at the end and removes the known mentions the invoice no longer needs
 * (e.g. after switching from an EU to a non-EU customer). Any other text the
 * user wrote is kept untouched.
 */
export function syncLegalNotes(notes: string, required: readonly string[]): string {
  let result = notes;
  for (const mention of ALL_MENTIONS) {
    const isPresent = result.includes(mention);
    if (required.includes(mention) && !isPresent) {
      result = result.trim() ? `${result.trimEnd()}\n${mention}` : mention;
    } else if (!required.includes(mention) && isPresent) {
      result = result
        .replace(mention, '')
        .replace(/\n{2,}/g, '\n')
        .trim();
    }
  }
  return result;
}
