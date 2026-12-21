import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  nafacturaModelo130Metadata,
  NafacturaModelo130Page,
} from '@/landing/nafactura/modelo-130-page';
import { IS_NAFACTURA } from '@/lib/invoice-record-label';

// Navarra-only guide: the 130 rules here are those of the Hacienda Foral de Navarra.
export const metadata: Metadata = IS_NAFACTURA ? nafacturaModelo130Metadata : {};

export default function Modelo130NavarraPage() {
  if (!IS_NAFACTURA) notFound();
  return <NafacturaModelo130Page />;
}
