import type { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/components/site-header';
import FooterLanding from '@/components/FooterLanding';
import { FORAL_FAQ, INVOICE_RECORD_TODAY, NATICKET_STATUS } from '@/lib/navarra-foral';
import { faqPageJsonLd } from '@/lib/structured-data';
import { AgencyBeforeAfter, AgencyHowItWorks, AgencyTestimonials } from './agency-sections';
import { brandConfig } from '@easyfactura/brand-config';
import {
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  Users,
  Shield,
  Repeat,
  Download,
  FileSpreadsheet,
  FileDown,
  ChevronRight,
  Sparkles,
  Gift,
  Building2,
  Database,
  ClipboardCheck,
  BarChart3,
  Layers,
} from 'lucide-react';

export const nafacturaSoftwareParaAsesoriasMetadata: Metadata = {
  title: `Software para asesorías y gestorías en Pamplona y Navarra, gratis | ${brandConfig.app.name}`,
  description:
    'Programa de facturación para asesorías y gestorías de Pamplona y toda Navarra: todos tus clientes en un panel y cada factura con su NIF y su serie. Gratis para siempre.',
  alternates: {
    canonical: `${brandConfig.app.url}/software-para-asesorias`,
  },
  openGraph: {
    title: `Software para asesorías y gestorías en Pamplona y Navarra, gratis | ${brandConfig.app.name}`,
    description:
      'Todos los clientes de tu asesoría o gestoría navarra en un solo panel, cada factura con su NIF. Gratis para siempre.',
    url: `${brandConfig.app.url}/software-para-asesorias`,
    type: 'website',
    siteName: brandConfig.app.name,
    locale: 'es_ES',
    images: [
      {
        url: `${brandConfig.app.url}${brandConfig.app.ogImage}`,
        width: 1200,
        height: 630,
        alt: `${brandConfig.app.name} — Software para asesorías en Pamplona y Navarra`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Software para asesorías en Pamplona y Navarra | ${brandConfig.app.name}`,
    description:
      'Gestiona todos tus clientes desde un solo panel, con exportación CSV/PDF. Gratis para asesorías navarras.',
    images: [`${brandConfig.app.url}${brandConfig.app.ogImage}`],
  },
  robots: { index: true, follow: true },
};

const softwareJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: `${brandConfig.app.name} — Software para Asesorías en Navarra`,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  url: `${brandConfig.app.url}/software-para-asesorias`,
  description:
    'Software de facturación multi-cliente para asesorías y gestorías en Navarra. Panel centralizado para gestionar la facturación de todos tus clientes navarros bajo sus propios NIFs.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'EUR',
    description: 'Completamente gratuito para asesorías y gestorías en Navarra',
  },
  publisher: {
    '@type': 'Organization',
    name: brandConfig.app.name,
    url: brandConfig.app.url,
  },
};

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: brandConfig.app.url },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Software para asesorías',
      item: `${brandConfig.app.url}/software-para-asesorias`,
    },
  ],
};

const serviceJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: `${brandConfig.app.name} — Gestión multi-cliente para asesorías Navarra`,
  serviceType: 'Software de facturación multi-cliente para gestorías Navarra',
  description:
    'Panel centralizado para gestionar la facturación de todos los clientes de una asesoría o gestoría navarra. Cada factura lleva el NIF y la serie del cliente.',
  provider: {
    '@type': 'Organization',
    name: brandConfig.app.name,
    url: brandConfig.app.url,
  },
  areaServed: { '@type': 'State', name: 'Navarra' },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Servicios para asesorías navarras',
    itemListElement: [
      {
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: 'Panel multi-cliente Navarra' },
      },
      {
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: 'Facturación con el NIF de cada cliente' },
      },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Exportación CSV/PDF' } },
    ],
  },
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'EUR',
    description: 'Gratuito para asesorías y gestorías en Navarra',
  },
};

const exportServiceJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: `${brandConfig.app.name} — Exportación contable para asesorías Navarra`,
  serviceType: 'Exportación de facturas en CSV y PDF para asesorías contables Navarra',
  description:
    'Exporta las facturas de todos tus clientes navarros en CSV y PDF. Cada archivo incluye los datos fiscales bajo el NIF del cliente correspondiente para importación en ContaPlus, Sage o A3.',
  provider: {
    '@type': 'Organization',
    name: brandConfig.app.name,
    url: brandConfig.app.url,
  },
  areaServed: { '@type': 'State', name: 'Navarra' },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Formatos de exportación contable',
    itemListElement: [
      {
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: 'CSV para ContaPlus / Sage / A3' },
      },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'PDF facturado por cliente' } },
    ],
  },
};

const DIFFERENTIATORS = [
  {
    icon: LayoutDashboard,
    title: 'Panel multi-cliente navarro',
    description:
      'Gestiona la facturación de todos tus clientes desde un único panel. Cambio de contexto en un clic.',
  },
  {
    icon: Shield,
    title: 'Factura con su NIF',
    description:
      'Cada factura lleva el NIF y la serie del cliente, con huella digital encadenada y código QR.',
  },
  {
    icon: Download,
    title: 'Exportación CSV/PDF',
    description:
      'Descarga las facturas de cada cliente en CSV para ContaPlus, Sage y A3, o en PDF profesional.',
  },
  {
    icon: Gift,
    title: 'Gratis para asesorías navarras',
    description:
      'Sin límite de clientes, sin coste mensual, sin letra pequeña. Completamente gratuito para gestorías.',
  },
];

const FEATURES = [
  {
    icon: LayoutDashboard,
    title: 'Panel centralizado clientes Navarra',
    description:
      'Accede al dashboard de cada cliente con un solo clic. Sin cerrar sesión, sin complicaciones. Todo tu portfolio navarro en una sola pantalla.',
  },
  {
    icon: Repeat,
    title: 'Cambio de contexto en 1 clic',
    description:
      'Pasa de la facturación de un cliente a la del siguiente en segundos. Un banner permanente te indica siempre en qué empresa estás operando.',
  },
  {
    icon: Users,
    title: 'Directorio compartido',
    description:
      'Crea una empresa o autónomo una sola vez y reutilízalo en todos tus clientes. Sin duplicados, sin trabajo repetido entre carteras.',
  },
  {
    icon: Shield,
    title: 'Huella digital y código QR',
    description:
      'Cada factura confirmada queda enlazada con la anterior del mismo cliente y lleva un QR para comprobarla en NaFactura.',
  },
  {
    icon: ClipboardCheck,
    title: 'Log de auditoría completo',
    description:
      'Cada acción queda registrada con tu usuario. Cuando operas en nombre de un cliente, el sistema lleva un registro de auditoría para cada factura emitida.',
  },
  {
    icon: FileSpreadsheet,
    title: 'Exportación CSV/PDF contable',
    description:
      'Descarga las facturas de cada cliente en CSV listo para ContaPlus, Sage o A3. Cada archivo lleva los datos fiscales bajo el NIF del cliente navarro.',
  },
];

const USE_CASES = [
  {
    icon: Building2,
    title: 'Asesorías fiscales en Pamplona',
    description:
      'Gestiona la facturación de decenas de autónomos y pequeñas empresas desde tu panel. Cada cliente con su NIF, su serie y su histórico.',
  },
  {
    icon: Database,
    title: 'Gestorías con cartera larga',
    description:
      'Si gestionas más de 20 clientes navarros, el panel multi-cliente te permite operar sin cambiar de sesión. Todo bajo control, todo centralizado.',
  },
  {
    icon: BarChart3,
    title: 'Despachos contables multi-sector',
    description:
      'De hosteleros a informáticos, de Tudela a Estella. El directorio compartido te permite crear una vez y asignar a tantos clientes como necesites.',
  },
  {
    icon: Layers,
    title: 'Consultorías con clientes navarros',
    description:
      'Centraliza la facturación de los clientes que tributan en la Hacienda Foral de Navarra y exporta sus datos para preparar las declaraciones.',
  },
];

const COMPARISON_ROWS = [
  { feature: 'Panel multi-cliente para gestionar varios clientes', them: false, us: true },
  { feature: 'Facturas con el NIF y la serie de cada cliente', them: 'Variable', us: true },
  { feature: 'Exportación CSV para ContaPlus / Sage / A3', them: false, us: true },
  { feature: 'Log de auditoría por cada acción en nombre del cliente', them: false, us: true },
  { feature: 'Directorio compartido sin duplicados', them: false, us: true },
  { feature: 'Gratis para asesorías y gestorías navarras', them: false, us: true },
  { feature: 'Cambio de contexto entre clientes en 1 clic', them: false, us: true },
  { feature: 'Soporte técnico especializado en Navarra', them: 'Variable', us: true },
];

// Machine-readable version of the comparison table — the visual cells use
// icons, so crawlers get this plus the sr-only text in each cell.
const comparisonTableJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Table',
  name: `Comparativa: ${brandConfig.app.name} frente a software tradicional para asesorías navarras`,
  about:
    'Comparativa de software de facturación para asesorías en Navarra: panel multi-cliente, facturas con el NIF de cada cliente, exportación CSV, log de auditoría, directorio compartido, precio y soporte.',
  description: `${brandConfig.app.name} ofrece panel multi-cliente, facturas con el NIF y la serie de cada cliente, exportación CSV para ContaPlus/Sage/A3, log de auditoría por acción, directorio compartido y cambio de contexto en un clic — gratis para asesorías y gestorías navarras.`,
};

const FAQS = [
  {
    q: '¿Puedo gestionar las facturas de todos mis clientes navarros desde un solo panel?',
    a: 'Sí. El panel de asesoría te permite acceder al dashboard de cada cliente con un solo clic. Emites facturas en nombre de cada uno, con su NIF y su serie. Sin límite de clientes.',
  },
  {
    q: '¿Las facturas quedan a nombre de mi cliente?',
    a: 'Sí. Aunque las crees desde tu sesión de asesoría, cada factura lleva el NIF del cliente y su propia serie. El emisor es el cliente, no tu despacho.',
  },
  {
    q: '¿Cómo sé en todo momento a qué cliente le estoy haciendo la factura?',
    a: 'Un banner fijo muestra el nombre y el NIF del cliente con el que estás trabajando, y no desaparece hasta que cambias de cliente. Así evitas emitir una factura con el NIF equivocado.',
  },
  {
    q: '¿Qué pasa si ahora hago las facturas de mis clientes con Excel?',
    a: 'Puedes seguir haciéndolo: NaTicket todavía no es obligatorio. Pero con un programa evitas números repetidos o saltados y tienes todas las facturas de cada cliente en un sitio.',
  },
  {
    q: '¿Las facturas de mis clientes ya salen con NaTicket?',
    a: FORAL_FAQ.naticketReady.a,
  },
  FORAL_FAQ.naticketWhen,
  {
    q: '¿Cómo exporto las facturas de mis clientes a mi programa de contabilidad?',
    a: 'Desde el panel de cada cliente puedes descargar un archivo CSV con todos los datos fiscales (NIF, base imponible, IVA, IRPF, total) o un PDF profesional por factura. El CSV es compatible con ContaPlus, Sage y A3.',
  },
  {
    q: '¿Mis clientes necesitan crear una cuenta en NaFactura?',
    a: 'No es necesario. Puedes dar de alta a tus clientes directamente tú mismo con sus datos fiscales. Si el cliente ya tiene cuenta, puedes invitarle por email y vincularte a su tenant existente sin perder ningún dato.',
  },
  {
    q: '¿NaFactura envía las facturas a la Hacienda Foral de Navarra?',
    a: INVOICE_RECORD_TODAY,
  },
  {
    q: '¿NaFactura es realmente gratis para asesorías navarras?',
    a: `${brandConfig.app.name} es completamente gratuito para asesorías y gestorías en Navarra. Sin límite de clientes, sin coste mensual, sin letra pequeña. El modelo de negocio se sustenta en que tus clientes navarros descubren la plataforma a través de ti. Todo el mundo gana.`,
  },
];

const faqJsonLd = faqPageJsonLd(FAQS);

export function NafacturaSoftwareParaAsesoriasPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(exportServiceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(comparisonTableJsonLd) }}
      />

      <div className="flex min-h-screen flex-col bg-white dark:bg-gray-950">
        <SiteHeader />

        {/* Hero */}
        <section className="relative overflow-hidden bg-white dark:bg-gray-950 py-24 md:py-32">
          <div className="absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,white,transparent)]">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:64px_64px] opacity-60 dark:opacity-10" />
          </div>

          <div className="mx-auto max-w-5xl px-6 text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">
              <Gift className="h-4 w-4" />
              Completamente gratis para asesorías y gestorías navarras
            </div>

            <h1
              data-speakable
              className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl md:text-6xl"
            >
              Software para asesorías y gestorías en Pamplona y Navarra:
              <br />
              <span className="text-red-600 dark:text-red-400">
                todos tus clientes en un solo panel
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
              ¿Haces tú las facturas de tus clientes? Emítelas desde un solo panel, cada una con el
              NIF y la serie del cliente, sin que ellos tengan que tocar nada. Gratis para tu
              despacho.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/registro/asesoria"
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-8 py-4 text-base font-semibold text-white shadow-lg transition-all hover:bg-red-700 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              >
                Crear cuenta de asesoría
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="#como-funciona"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-8 py-4 text-base font-semibold text-gray-900 shadow-sm transition-all hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              >
                Ver cómo funciona
              </Link>
            </div>
            <p className="mt-4 text-sm text-gray-500">Sin tarjeta · Gratis para siempre</p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-gray-500">
              {[
                'Panel multi-cliente para gestorías navarras',
                'Cada factura con el NIF de tu cliente',
                'Exportación CSV/PDF para ContaPlus, Sage y A3',
              ].map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        <AgencyBeforeAfter />

        <AgencyHowItWorks />

        {/* Key differentiators */}
        <section className="py-20 md:py-28">
          <div className="mx-auto max-w-5xl px-6">
            <div className="mb-16 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                Diseñado para las necesidades específicas de las asesorías navarras
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {DIFFERENTIATORS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm dark:border-red-800 dark:bg-gray-900"
                  >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 mx-auto dark:bg-red-950">
                      <Icon className="h-6 w-6 text-red-600 dark:text-red-400" />
                    </div>
                    <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features grid */}
        <section className="bg-gray-50 py-20 dark:bg-gray-900/50 md:py-28">
          <div className="mx-auto max-w-5xl px-6">
            <div className="mb-16 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                Todo lo que necesitas para gestionar tu cartera de clientes navarros
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
                  >
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950">
                      <Icon className="h-5 w-5 text-red-600 dark:text-red-400" />
                    </div>
                    <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* NaTicket callout */}
        <section className="py-20 md:py-28">
          <div className="mx-auto max-w-5xl px-6">
            <div className="overflow-hidden rounded-3xl border border-red-100 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20">
              <div className="grid md:grid-cols-5">
                <div className="p-10 md:col-span-3 md:p-14">
                  <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700 dark:bg-red-900 dark:text-red-300">
                    <Shield className="h-4 w-4" />
                    NaTicket para asesorías
                  </div>
                  <h2 className="mb-4 text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
                    NaTicket y tu cartera de clientes: en qué punto está
                  </h2>
                  <p className="mb-6 text-gray-600 dark:text-gray-400">
                    {FORAL_FAQ.naticketWhen.a}
                  </p>
                  <ul className="space-y-3">
                    {[INVOICE_RECORD_TODAY, NATICKET_STATUS].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-600" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex items-center justify-center bg-red-100 p-10 md:col-span-2 dark:bg-red-900/20">
                  <div className="text-center">
                    <p className="mb-1 text-sm font-medium uppercase tracking-widest text-red-500 dark:text-red-400">
                      Panel para asesorías
                    </p>
                    <div className="mb-3 text-7xl font-bold text-red-600 dark:text-red-400">0€</div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Plan gratuito
                      <br />
                      para asesorías navarras
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Export section */}
        <section className="py-20 md:py-28">
          <div className="mx-auto max-w-5xl px-6">
            <div className="mb-12 text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">
                <FileSpreadsheet className="h-4 w-4" />
                Exportación contable
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                Exporta las facturas de tus clientes a tu programa de contabilidad
              </h2>
              <p className="mt-4 text-gray-600 dark:text-gray-400">
                Genera archivos CSV y PDF con todos los datos fiscales de cada cliente navarro. Cada
                archivo lleva el NIF del cliente correspondiente para que puedas importarlo
                correctamente en tu software contable.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm dark:border-red-800 dark:bg-gray-900">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950">
                  <FileSpreadsheet className="h-5 w-5 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">
                  CSV para tu software contable
                </h3>
                <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                  Un archivo CSV por cliente con todos los datos necesarios para importar en
                  ContaPlus, Sage, A3 u otro programa. Una factura por fila, lista para importar
                  directamente.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                    Descarga individual por cliente o batch completo
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                    NIF, Base imponible, IVA, IRPF, Total por factura
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                    Compatible con ContaPlus, Sage y A3
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm dark:border-red-800 dark:bg-gray-900">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950">
                  <FileDown className="h-5 w-5 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">
                  PDF facturado por cliente
                </h3>
                <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                  Descarga el PDF profesional de cada factura con el logo, datos fiscales y código
                  QR. Cada PDF lleva el NIF del cliente.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                    Un PDF por factura, listo para archivar
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                    Logo y datos fiscales del cliente navarro
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                    Código QR de verificación de NaFactura
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Use cases */}
        <section className="bg-gray-50 py-20 dark:bg-gray-900/50 md:py-28">
          <div className="mx-auto max-w-5xl px-6">
            <div className="mb-16 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                ¿Para quién es este software de gestión multi-cliente?
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {USE_CASES.map((uc) => {
                const Icon = uc.icon;
                return (
                  <div
                    key={uc.title}
                    className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
                  >
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950">
                      <Icon className="h-5 w-5 text-red-600 dark:text-red-400" />
                    </div>
                    <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">{uc.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{uc.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <AgencyTestimonials />

        {/* Comparison table */}
        <section className="py-20 md:py-28">
          <div className="mx-auto max-w-5xl px-6">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                ¿Por qué elegir NaFactura frente a otros programas para asesorías?
              </h2>
              <p className="mt-4 text-gray-600 dark:text-gray-400">
                Está pensado para despachos que facturan en nombre de muchos autónomos y quieren
                hacerlo desde un solo sitio.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 dark:bg-gray-900 dark:border-gray-800">
                      <th className="px-6 py-4 text-left font-bold text-gray-700 dark:text-gray-300">
                        Característica
                      </th>
                      <th className="px-6 py-4 text-center font-bold text-gray-400">
                        Software tradicional
                      </th>
                      <th className="px-6 py-4 text-center font-bold text-red-600">
                        {brandConfig.app.name}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON_ROWS.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-gray-100 dark:border-gray-800 ${
                          i % 2 === 0 ? '' : 'bg-gray-50/50 dark:bg-gray-900/50'
                        }`}
                      >
                        <td className="px-6 py-4 font-medium text-gray-700 dark:text-gray-300">
                          {row.feature}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {typeof row.them === 'string' ? (
                            <span className="font-medium text-amber-600">{row.them}</span>
                          ) : row.them ? (
                            <>
                              <CheckCircle2
                                aria-hidden="true"
                                className="mx-auto h-5 w-5 text-green-500"
                              />
                              <span className="sr-only">Sí</span>
                            </>
                          ) : (
                            <>
                              <span aria-hidden="true" className="text-gray-300">
                                —
                              </span>
                              <span className="sr-only">No</span>
                            </>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <CheckCircle2
                            aria-hidden="true"
                            className="mx-auto h-5 w-5 text-red-500"
                          />
                          <span className="sr-only">Sí</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="mx-auto mt-6 max-w-2xl text-center text-sm leading-relaxed text-gray-600 dark:text-gray-400">
              En resumen: {brandConfig.app.name} incluye de serie para asesorías panel
              multi-cliente, facturas con el NIF de cada cliente, directorio compartido, log de
              auditoría y exportación CSV para ContaPlus, Sage y A3. Y es gratis para asesorías y
              gestorías navarras, sin límite de clientes.
            </p>
          </div>
        </section>

        {/* Free CTA */}
        <section className="py-20 md:py-28">
          <div className="mx-auto max-w-3xl px-6">
            <div className="rounded-3xl bg-red-600 p-12 text-center text-white shadow-2xl dark:bg-red-700">
              <div className="mb-4 flex justify-center">
                <Sparkles className="h-10 w-10 text-red-200" />
              </div>
              <h2 className="mb-4 text-3xl font-bold">
                Gratis para asesorías navarras. Para siempre.
              </h2>
              <p className="mb-8 text-lg text-red-100">
                Nosotros te damos la herramienta gratis. A cambio, tus clientes navarros descubren{' '}
                {brandConfig.app.name} a través de ti. Todo el mundo gana.
              </p>
              <div className="mb-8 flex flex-col items-center gap-3 text-red-100">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-red-300" />
                  Clientes navarros ilimitados en tu cartera
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-red-300" />
                  Panel multi-cliente con cambio de contexto en 1 clic
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-red-300" />
                  Facturas con el NIF y la serie de cada cliente
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-red-300" />
                  Exportación CSV/PDF para ContaPlus, Sage y A3
                </span>
              </div>
              <Link
                href="/registro/asesoria"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-base font-semibold text-red-600 shadow-lg transition-all hover:bg-red-50"
              >
                Empezar gratis ahora
                <ChevronRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-gray-50 py-20 dark:bg-gray-900/50 md:py-28">
          <div className="mx-auto max-w-3xl px-6">
            <h2 className="mb-12 text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              Preguntas frecuentes sobre el software para asesorías en Pamplona y Navarra
            </h2>
            <div className="space-y-6">
              {FAQS.map(({ q, a }) => (
                <div
                  key={q}
                  className="rounded-2xl border border-gray-100 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
                >
                  <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">{q}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <FooterLanding />
      </div>
    </>
  );
}
