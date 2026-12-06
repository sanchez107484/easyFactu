/**
 * Validator for tax IDs issued outside Spain: EU VAT numbers (DE123456789)
 * and foreign identifiers such as a US EIN (12-3456789).
 *
 * There is no single checksum to apply, so it only checks the shape that the
 * AEAT accepts in IDOtro/ID: 2 to 20 characters, letters and digits, with
 * optional inner separators (space, dot, dash or slash).
 */

const FOREIGN_TAX_ID_REGEX = /^[A-Z0-9][A-Z0-9 ./-]{0,18}[A-Z0-9]$/;

export interface ForeignTaxIdValidationResult {
  isValid: boolean;
  normalized: string;
  message?: string;
}

export function normalizeForeignTaxId(taxId: string): string {
  return taxId.toUpperCase().trim().replace(/\s+/g, ' ');
}

export function validateForeignTaxId(taxId: string): ForeignTaxIdValidationResult {
  if (!taxId || typeof taxId !== 'string') {
    return { isValid: false, normalized: '', message: 'El identificador fiscal es obligatorio' };
  }

  const normalized = normalizeForeignTaxId(taxId);
  if (!FOREIGN_TAX_ID_REGEX.test(normalized)) {
    return {
      isValid: false,
      normalized,
      message: 'El identificador fiscal debe tener entre 2 y 20 letras o números',
    };
  }

  return { isValid: true, normalized };
}
