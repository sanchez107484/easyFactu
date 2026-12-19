import {
  novafacturaAsesoriaFacturasMetadata,
  NovafacturaAsesoriaFacturasPage,
} from '@/landing/novafactura/asesoria-facturas-clientes-page';

// NaFactura redirects this URL to /software-para-asesorias in middleware.ts.
export const metadata = novafacturaAsesoriaFacturasMetadata;

export default function AsesoriaFacturasClientesPage() {
  return <NovafacturaAsesoriaFacturasPage />;
}
