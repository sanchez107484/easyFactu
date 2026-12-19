import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  FileText,
  Info,
  MinusCircle,
  QrCode,
  Shield,
} from 'lucide-react';
import { brandConfig, PRICING, formatPrice } from '@easyfactura/brand-config';
import RelatedLinksSection from '@/components/RelatedLinksSection';
import SiteHeader from '@/components/site-header';
import FooterLanding from '@/components/FooterLanding';
import { VERIFACTU_ANNOUNCED_DEADLINE } from '@/lib/verifactu-deadlines';
import {
  FORAL_FAQ,
  FORAL_REVIEWED_AT,
  INVOICE_RECORD_TODAY,
  type FaqItem,
} from '@/lib/navarra-foral';
import { faqPageJsonLd } from '@/lib/structured-data';
import { ForalFaqList, ForalSources, JsonLdScripts } from './foral-sections';

const PAGE_URL = `${brandConfig.app.url}/verifactu`;
const PAGE_TITLE = '¿Es obligatorio VeriFactu en Navarra? A quién se aplica';
const PAGE_DESCRIPTION =
  'VeriFactu no se aplica, con carácter general, a quien tributa en la Hacienda Foral de Navarra. Te explicamos a quién sí obliga, qué es NaTicket y qué hacer hoy.';

export const nafacturaVerifactuMetadata: Metadata = {
  title: `${PAGE_TITLE} | ${brandConfig.app.name}`,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: `${PAGE_TITLE} | ${brandConfig.app.name}`,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    type: 'website',
    siteName: brandConfig.app.name,
    locale: 'es_ES',
    images: [
      {
        url: `${brandConfig.app.url}${brandConfig.app.ogImage}`,
        width: 1200,
        height: 630,
        alt: `VeriFactu en Navarra — Guía para autónomos | ${brandConfig.app.name}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${PAGE_TITLE} | ${brandConfig.app.name}`,
    description: PAGE_DESCRIPTION,
    images: [`${brandConfig.app.url}${brandConfig.app.ogImage}`],
  },
  robots: { index: true, follow: true },
};

// ─────────────────────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────────────────────
const WHO_IS_AFFECTED = [
  {
    label: 'Estás sujeto a la normativa foral de Navarra',
    verdict: 'No, con carácter general.',
    affected: false,
  },
  {
    label: 'Tributas en Navarra y vendes a clientes de otras comunidades',
    verdict: 'No por ese motivo: no depende de dónde vendes.',
    affected: false,
  },
  {
    label: 'Tienes el domicilio fiscal en territorio común',
    verdict: `Sí, desde el ${VERIFACTU_ANNOUNCED_DEADLINE.dateLabel}.`,
    affected: true,
  },
];

const PRODUCT_FEATURES = [
  {
    icon: Shield,
    title: 'Huella digital encadenada',
    desc: 'Cada factura confirmada queda enlazada con la anterior, de modo que un cambio posterior se puede detectar.',
  },
  {
    icon: QrCode,
    title: 'Código QR en el PDF',
    desc: 'Tu cliente lo escanea y abre la página de verificación de NaFactura. No es un QR de Hacienda.',
  },
  {
    icon: FileText,
    title: 'Numeración por series',
    desc: 'El programa asigna a cada factura el número que le corresponde en su serie.',
  },
];

const FAQS: FaqItem[] = [
  FORAL_FAQ.verifactu,
  {
    q: 'Vendo a clientes de fuera de Navarra, ¿me obliga VeriFactu?',
    a: 'Vender fuera no te obliga por sí solo. El criterio es si estás sujeto a la normativa foral, no dónde están tus clientes. Si tienes actividad en varios territorios o facturas en nombre de tus proveedores, consúltalo con tu asesoría.',
  },
  {
    q: '¿Me pueden sancionar en Navarra por no usar VeriFactu?',
    a: 'Si VeriFactu no se te aplica, no se te puede exigir. La cifra de 50.000 € que se suele citar viene de la Ley General Tributaria estatal, y Navarra tiene su propia Ley Foral General Tributaria. Consulta con tu asesoría qué sanciones te afectan.',
  },
  {
    q: '¿Puedo seguir usando Excel para facturar en Navarra?',
    a: 'NaTicket todavía no es obligatorio, así que hoy no te exige cambiar de programa. Lo que sí tienes que cumplir son las reglas de facturación: numeración correlativa, datos fiscales completos e impuestos correctos. Con una hoja de cálculo es más fácil equivocarse.',
  },
  FORAL_FAQ.naticketWhat,
  FORAL_FAQ.naticketWhen,
  {
    q: '¿VeriFactu es lo mismo que la factura electrónica?',
    a: 'No. VeriFactu regula cómo registra las facturas el programa. La factura electrónica entre empresas (Ley 18/2022, Crea y Crece) regula el formato en que se envían.',
  },
  FORAL_FAQ.sending,
];

const RELATED_LINKS = [
  {
    href: '/naticket',
    label: 'NaTicket en Navarra',
    description: 'Qué se sabe del sistema de la Hacienda Foral',
  },
  {
    href: '/funcionalidades',
    label: 'Todas las funcionalidades',
    description: 'Descubre todo lo que incluye el programa',
  },
  {
    href: '/alternativa-holded-navarra',
    label: 'Alternativa a Holded en Navarra',
    description: 'NaFactura y Holded, comparados',
  },
  {
    href: '/mejor-software-facturacion-navarra',
    label: 'Comparativa de programas en Navarra',
    description: 'Comparativa de 4 programas para autónomos navarros',
  },
  {
    href: '/precios',
    label: 'Planes y precios',
    description: `Desde ${formatPrice(PRICING.starter.monthly)}€/mes. Gratis hasta el 30 de junio de 2027.`,
  },
  {
    href: '/software-para-asesorias',
    label: 'Para asesorías en Navarra',
    description: 'Gestiona la facturación de todos tus clientes navarros',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Schema.org JSON-LD
// ─────────────────────────────────────────────────────────────────────────────
const articleJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  url: PAGE_URL,
  datePublished: '2026-01-01',
  dateModified: FORAL_REVIEWED_AT.iso,
  author: { '@type': 'Organization', name: brandConfig.app.name, url: brandConfig.app.url },
  publisher: {
    '@type': 'Organization',
    name: brandConfig.app.name,
    url: brandConfig.app.url,
    logo: { '@type': 'ImageObject', url: `${brandConfig.app.url}${brandConfig.logos.main}` },
  },
  mainEntityOfPage: { '@type': 'WebPage', '@id': PAGE_URL },
  mentions: [
    {
      '@type': 'Legislation',
      name: 'Ley 11/2021, de medidas de prevención y lucha contra el fraude fiscal',
      url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2021-11473',
    },
    {
      '@type': 'Organization',
      name: 'Hacienda Foral de Navarra',
      sameAs: 'https://hacienda.navarra.es/',
    },
  ],
};

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: brandConfig.app.url },
    { '@type': 'ListItem', position: 2, name: 'VeriFactu en Navarra', item: PAGE_URL },
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// Sections
// ─────────────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section id="cumplimiento-navarra" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
          <Shield className="h-4 w-4" />
          Guía para autónomos y pymes de Navarra
        </div>
        <h1
          data-speakable
          className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl md:text-6xl"
        >
          ¿Es obligatorio <span className="text-red-600">VeriFactu en Navarra</span>?
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-500">{FORAL_FAQ.verifactu.a}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/registro"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg transition hover:bg-red-700"
          >
            Empezar gratis — hasta el 30 de junio de 2027 sin coste
            <ArrowRight className="h-5 w-5" />
          </Link>
          <Link
            href="/naticket"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-base font-semibold text-slate-700 shadow-sm transition hover:border-slate-300"
          >
            Qué es NaTicket
            <ChevronRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function ScopeList() {
  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-100 bg-white">
      {WHO_IS_AFFECTED.map(({ label, verdict, affected }) => (
        <li key={label} className="flex items-start gap-4 px-5 py-4">
          {affected ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          ) : (
            <MinusCircle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
          )}
          <div>
            <p className="font-medium text-slate-900">{label}</p>
            <p className="text-sm text-slate-500">{verdict}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function ScopeSection() {
  return (
    <section id="a-quien-afecta" className="border-y border-slate-100 bg-slate-50 py-16 md:py-24">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="mb-4 text-3xl font-bold text-slate-900">
          ¿A quién obliga VeriFactu y a quién no?
        </h2>
        <p className="mb-8 text-slate-500">
          VeriFactu es el sistema de la Agencia Tributaria para los programas de facturación.
          Navarra gestiona sus propios impuestos en virtud del Convenio Económico, y por eso queda
          fuera con carácter general.
        </p>
        <ScopeList />
        <div className="mt-6 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p>
            Hay casos particulares, como facturar en nombre de tus proveedores o tener actividad en
            varios territorios. Si es tu caso, consúltalo con tu asesoría.
          </p>
        </div>
        <div className="mt-6">
          <ForalSources />
        </div>
      </div>
    </section>
  );
}

function NaticketSection() {
  return (
    <section id="naticket-navarra" className="py-16 md:py-24">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="mb-4 text-3xl font-bold text-slate-900">
          NaTicket: el sistema que prepara Navarra
        </h2>
        <div className="space-y-4 leading-relaxed text-slate-500">
          <p>{FORAL_FAQ.naticketWhat.a}</p>
          <p>{FORAL_FAQ.naticketWhen.a}</p>
        </div>
        <Link
          href="/naticket"
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-red-200 hover:text-red-600"
        >
          Guía de NaTicket para autónomos navarros
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

function ProductSection() {
  return (
    <section id="como-funciona" className="border-y border-slate-100 bg-slate-50 py-16 md:py-24">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="mb-4 text-3xl font-bold text-slate-900">
          Qué hace {brandConfig.app.name} con tus facturas
        </h2>
        <p className="mb-8 text-slate-500">{INVOICE_RECORD_TODAY}</p>
        <div className="grid gap-6 sm:grid-cols-3">
          {PRODUCT_FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <Icon className="mb-4 h-6 w-6 text-red-600" />
              <h3 className="mb-1 font-semibold text-slate-900">{title}</h3>
              <p className="text-sm leading-relaxed text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-3xl bg-red-600 p-8 text-center text-white shadow-xl">
          <h3 className="mb-2 text-2xl font-bold">Factura gratis hasta el 30 de junio de 2027</h3>
          <p className="mb-6 text-red-100">
            Sin tarjeta y sin permanencia. Para autónomos y pymes de Navarra.
          </p>
          <Link
            href="/registro"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-base font-semibold text-red-600 shadow-lg transition hover:bg-red-50"
          >
            Crear cuenta gratis
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function NafacturaVerifactuPage(): React.JSX.Element {
  return (
    <>
      <JsonLdScripts schemas={[articleJsonLd, faqPageJsonLd(FAQS), breadcrumbJsonLd]} />
      <div className="flex min-h-screen flex-col bg-white">
        <SiteHeader />
        <Hero />
        <ScopeSection />
        <NaticketSection />
        <ProductSection />
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-4xl px-6">
            <h2 className="mb-10 text-3xl font-bold text-slate-900">
              Preguntas frecuentes sobre facturación en Navarra
            </h2>
            <ForalFaqList faqs={FAQS} />
          </div>
        </section>
        <RelatedLinksSection title="También te puede interesar" links={RELATED_LINKS} />
        <FooterLanding />
      </div>
    </>
  );
}
