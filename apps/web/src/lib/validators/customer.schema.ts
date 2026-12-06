import { z } from 'zod';
import { validateForeignTaxId, validateNif } from '@easyfactura/shared-validators';
import { CustomerType, isForeignCustomerType } from '@easyfactura/shared-types';
import { isEuCountry } from '@easyfactura/shared-constants';

/**
 * Esquema Zod compartido para los formularios de creación y edición de clientes.
 * Fuente única de verdad para la validación del lado del cliente.
 */
export const customerFormSchema = z
  .object({
    name: z.string().min(2, 'Mínimo 2 caracteres').max(100, 'Máximo 100 caracteres'),
    nif: z.string().min(1, 'El NIF/CIF es obligatorio'),
    type: z.nativeEnum(CustomerType),
    legalName: z.string().max(100, 'Máximo 100 caracteres').optional().or(z.literal('')),
    email: z.string().email('Formato de email no válido').optional().or(z.literal('')),
    phone: z.string().max(20, 'Máximo 20 caracteres').optional().or(z.literal('')),
    address: z.string().max(200, 'Máximo 200 caracteres').optional().or(z.literal('')),
    postalCode: z.string().max(10).optional().or(z.literal('')),
    city: z.string().max(100).optional().or(z.literal('')),
    province: z.string().max(100).optional().or(z.literal('')),
    country: z.string().length(2, 'Código de país de 2 letras').default('ES').optional(),
    notes: z.string().max(500, 'Máximo 500 caracteres').optional().or(z.literal('')),
    isReagyp: z.boolean().default(false).optional(),
    hasEquivalenceSurcharge: z.boolean().default(false).optional(),
  })
  .superRefine((data, ctx) => {
    const addIssue = (path: 'nif' | 'country', message: string) =>
      ctx.addIssue({ code: z.ZodIssueCode.custom, message, path: [path] });

    if (isForeignCustomerType(data.type)) {
      const foreignIssue = findForeignIssue(data.type, data.nif, data.country);
      if (foreignIssue) addIssue(foreignIssue.path, foreignIssue.message);
    } else if (data.nif) {
      const cleanedNif = data.nif
        .toUpperCase()
        .trim()
        .replace(/[\s.-]/g, '');
      if (!validateNif(cleanedNif).isValid) {
        addIssue('nif', 'NIF/CIF no válido para el tipo seleccionado');
      }
    }
    if (data.isReagyp && data.hasEquivalenceSurcharge) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Un cliente no puede estar simultáneamente en REAGYP y en Recargo de Equivalencia',
        path: ['hasEquivalenceSurcharge'],
      });
    }
  });

export type CustomerFormData = z.infer<typeof customerFormSchema>;

/** Mirrors the API rules (customer-tax-fields.ts) for intra-EU and non-EU customers. */
function findForeignIssue(
  type: CustomerType,
  nif: string,
  country: string | undefined,
): { path: 'nif' | 'country'; message: string } | null {
  const taxIdResult = validateForeignTaxId(nif);
  if (!taxIdResult.isValid) {
    return { path: 'nif', message: taxIdResult.message ?? 'Identificador fiscal no válido' };
  }
  const countryCode = country?.trim().toUpperCase();
  if (!countryCode || countryCode === 'ES') {
    return { path: 'country', message: 'Indica el país del cliente (distinto de España)' };
  }
  if (type === CustomerType.INTRACOMMUNITY && !isEuCountry(countryCode)) {
    return { path: 'country', message: 'Debe ser un país de la UE. Si no lo es, elige Extranjero' };
  }
  if (type === CustomerType.FOREIGN && isEuCountry(countryCode)) {
    return { path: 'country', message: 'Es un país de la UE: elige Intracomunitario' };
  }
  return null;
}
