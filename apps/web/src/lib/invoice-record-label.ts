export const IS_NAFACTURA = process.env.NEXT_PUBLIC_BRAND === 'nafactura';

// VeriFactu does not generally apply to taxpayers under Navarra's foral rules,
// so the NaFactura brand must not present it as a feature.
export const INVOICE_QR_LABEL = IS_NAFACTURA ? 'código QR' : 'QR VeriFactu';

// Taxpayers under Navarra's Hacienda Foral file quarterly VAT with the F-69, not the AEAT 303.
export const QUARTERLY_VAT_FORM_LABEL = IS_NAFACTURA ? 'Modelo F-69' : 'Modelo 303';
