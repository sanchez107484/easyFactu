import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  nafacturaIvaTrimestralMetadata,
  NafacturaIvaTrimestralPage,
} from '@/landing/nafactura/iva-trimestral-page';
import { IS_NAFACTURA } from '@/lib/invoice-record-label';

// Navarra-only guide: the F-69 is the Hacienda Foral de Navarra VAT return.
export const metadata: Metadata = IS_NAFACTURA ? nafacturaIvaTrimestralMetadata : {};

export default function IvaTrimestralNavarraPage() {
  if (!IS_NAFACTURA) notFound();
  return <NafacturaIvaTrimestralPage />;
}
