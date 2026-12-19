import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { IS_NAFACTURA } from '@/lib/invoice-record-label';

/**
 * Layout for nationwide guides that only NovaFactura publishes. NaFactura targets
 * Navarra, where these pages would compete with its own content, so they return 404.
 */
export function NovafacturaOnlyLayout({ children }: { children: ReactNode }) {
  if (IS_NAFACTURA) notFound();
  return children;
}
