export const IS_NAFACTURA = process.env.NEXT_PUBLIC_BRAND === 'nafactura';

// VeriFactu does not generally apply to taxpayers under Navarra's foral rules,
// so the NaFactura brand must not present it as a feature.
export const INVOICE_QR_LABEL = IS_NAFACTURA ? 'código QR' : 'QR VeriFactu';
