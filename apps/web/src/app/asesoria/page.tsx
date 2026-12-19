import {
  novafacturaAsesoriaMetadata,
  NovafacturaAsesoriaPage,
} from '@/landing/novafactura/asesoria-page';

// NaFactura redirects this URL to /software-para-asesorias in middleware.ts.
export const metadata = novafacturaAsesoriaMetadata;

export default function AsesoriaPage() {
  return <NovafacturaAsesoriaPage />;
}
