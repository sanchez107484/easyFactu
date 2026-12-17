import { IS_NAFACTURA } from '@/lib/invoice-record-label';

// Each brand has its own agency offer: NaFactura is free only during the launch period.
export const AGENCY_FREE_PERIOD = IS_NAFACTURA ? 'hasta el 30 de junio de 2027' : 'para siempre';
