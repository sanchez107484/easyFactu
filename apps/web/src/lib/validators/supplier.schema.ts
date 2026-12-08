'use client';

import { z } from 'zod';

/** Same limits as CreateSupplierDto in the API */
const optionalText = (max: number) => z.string().max(max, `Máximo ${max} caracteres`).optional();

export const supplierFormSchema = z.object({
  name: z
    .string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'Máximo 100 caracteres'),
  legalName: optionalText(100),
  taxId: z
    .string()
    .max(20, 'Máximo 20 caracteres')
    .regex(/^[A-Z0-9]/i, 'La identificación fiscal debe empezar por letra o número')
    .optional()
    .or(z.literal('')),
  email: z.string().email('El email no es válido').optional().or(z.literal('')),
  phone: optionalText(20),
  address: optionalText(200),
  postalCode: optionalText(10),
  city: optionalText(100),
  province: optionalText(100),
  country: z.string().length(2, 'Selecciona un país').default('ES'),
  notes: optionalText(500),
});

export type SupplierFormData = z.infer<typeof supplierFormSchema>;
