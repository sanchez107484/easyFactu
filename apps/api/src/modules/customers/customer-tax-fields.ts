import { CustomerType, isForeignCustomerType } from '@easyfactura/shared-types';
import { isEuCountry } from '@easyfactura/shared-constants';
import {
  normalizeForeignTaxId,
  validateForeignTaxId,
  validateNif,
  validatePostalCode,
} from '@easyfactura/shared-validators';

export interface CustomerTaxFields {
  type: CustomerType;
  nif: string;
  postalCode?: string | null;
  country?: string | null;
}

const SPAIN = 'ES';
const FOREIGN_POSTAL_CODE_REGEX = /^[A-Z0-9][A-Z0-9 -]{0,9}$/i;

/** Normalises the tax ID the way it is stored (Spanish IDs as they always were: upper case, trimmed). */
export function normalizeCustomerTaxId(type: CustomerType, nif: string): string {
  if (isForeignCustomerType(type)) return normalizeForeignTaxId(nif);
  return nif.toUpperCase().trim();
}

/** Whether an update changes any field the tax rules look at. */
export function haveTaxFieldsChanged(before: CustomerTaxFields, after: CustomerTaxFields): boolean {
  const same = (a?: string | null, b?: string | null) =>
    (a ?? '').trim().toUpperCase() === (b ?? '').trim().toUpperCase();
  return (
    before.type !== after.type ||
    !same(before.nif, after.nif) ||
    !same(before.postalCode, after.postalCode) ||
    !same(before.country, after.country)
  );
}

/**
 * Checks that the tax ID, postal code and country fit the customer type.
 * Spanish customers need a valid NIF/CIF/NIE; intra-EU customers an EU country
 * other than Spain; foreign customers a country outside the EU.
 *
 * @returns the error message to show, or null when everything is consistent.
 */
export function findCustomerTaxFieldsError(fields: CustomerTaxFields): string | null {
  return isForeignCustomerType(fields.type)
    ? findForeignFieldsError(fields)
    : findDomesticFieldsError(fields);
}

function findDomesticFieldsError({ nif, postalCode, country }: CustomerTaxFields): string | null {
  if (!validateNif(nif).isValid) return 'El NIF/CIF/NIE no es válido';
  if (postalCode && !validatePostalCode(postalCode).isValid) {
    return 'El código postal no es válido';
  }
  if (country && country.toUpperCase() !== SPAIN) {
    return 'Para un cliente de otro país elige el tipo Intracomunitario o Extranjero';
  }
  return null;
}

function findForeignFieldsError({
  type,
  nif,
  postalCode,
  country,
}: CustomerTaxFields): string | null {
  const taxIdResult = validateForeignTaxId(nif);
  if (!taxIdResult.isValid) return taxIdResult.message ?? 'El identificador fiscal no es válido';
  if (postalCode && !FOREIGN_POSTAL_CODE_REGEX.test(postalCode.trim())) {
    return 'El código postal no es válido';
  }

  const countryCode = country?.toUpperCase();
  if (!countryCode || countryCode === SPAIN)
    return 'Indica el país del cliente (distinto de España)';
  if (type === CustomerType.INTRACOMMUNITY && !isEuCountry(countryCode)) {
    return 'Un cliente intracomunitario debe ser de un país de la UE. Para otros países elige Extranjero';
  }
  if (type === CustomerType.FOREIGN && isEuCountry(countryCode)) {
    return 'Para un cliente de la UE elige el tipo Intracomunitario';
  }
  return null;
}
