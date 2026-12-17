import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ChevronRight, Clock, Info, Map } from 'lucide-react';
import { brandConfig, PRICING, formatPrice } from '@easyfactura/brand-config';
import RelatedLinksSection from '@/components/RelatedLinksSection';
import SiteHeader from '@/components/site-header';
import FooterLanding from '@/components/FooterLanding';
import { VERIFACTU_ANNOUNCED_DEADLINE } from '@/lib/verifactu-deadlines';
import {
  FORAL_FAQ,
  FORAL_REVIEWED_AT,
  INVOICE_RECORD_TODAY,
  NATICKET_COMMITMENT,
  type FaqItem,
} from '@/lib/navarra-foral';
import { faqPageJsonLd } from '@/lib/structured-data';
import { ForalFaqList, ForalSources, JsonLdScripts } from './foral-sections';

const PAGE_URL = `${brandConfig.app.url}/naticket`;
const PAGE_TITLE = 'NaTicket Navarra: qué es y cuándo será obligatorio';
const PAGE_DESCRIPTION =
  'Qué se sabe de NaTicket, el sistema que prepara la Hacienda Foral de Navarra: en qué fase está, por qué aún no hay fecha oficial y en qué se diferencia de VeriFactu.';

// ─────────────────────────────────────────────────────────────────────────────
// Metadata
// ─────────────────────────────────────────────────────────────────────────────
export const nafacturaNavicketMetadata: Metadata = {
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
        alt: `NaTicket Navarra — Guía para autónomos | ${brandConfig.app.name}`,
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
const COMPARISON_TABLE = [
  {
    feature: 'Dónde se aplica',
    naticket: 'Comunidad Foral de Navarra',
    verifactu: 'Territorio común',
    ticketbai: 'Álava, Bizkaia y Gipuzkoa',
  },
  {
    feature: 'Administración',
    naticket: 'Hacienda Foral de Navarra',
    verifactu: 'Agencia Tributaria (AEAT)',
    ticketbai: 'Haciendas forales vascas',
  },
  {
    feature: 'Estado',
    naticket: 'En desarrollo',
    verifactu: 'Aprobado, con obligación futura',
    ticketbai: 'En funcionamiento',
  },
  {
    feature: 'Fecha de obligación',
    naticket: 'Sin fecha oficial',
    verifactu: VERIFACTU_ANNOUNCED_DEADLINE.dateLabel,
    ticketbai: 'Según cada hacienda foral',
  },
];

const TIMELINE = [
  {
    date: 'Septiembre de 2025',
    datetime: '2025-09',
    event: 'Plan de Lucha contra el Fraude Fiscal 2025-2027',
    detail: 'El Gobierno de Navarra aprueba el plan en el que se encuadra NaTicket.',
    done: true,
  },
  {
    date: 'Julio de 2026',
    datetime: '2026-07-16',
    event: 'El Boletín Oficial de Navarra describe el proyecto',
    detail:
      'Sitúa NaTicket en desarrollo durante 2026 y habla de envío telemático e inmediato, período informativo transitorio e implantación progresiva.',
    done: true,
  },
  {
    date: 'Sin fecha',
    event: 'Norma que fije obligados, requisitos y plazos',
    detail:
      'No la hemos localizado. Hasta que se publique, cualquier fecha concreta que leas es una previsión.',
    done: false,
  },
];

const PENDING_POINTS = [
  'Qué autónomos y empresas estarán obligados, y si habrá exenciones',
  'Desde qué fecha se aplicará a cada grupo',
  'Qué formato y qué datos tendrá el envío',
  'Qué requisitos tendrá que cumplir el programa de facturación',
  'Qué sanciones se aplicarán',
];

const PREPARE_STEPS = [
  'Emite las facturas con numeración correlativa, sin huecos ni duplicados.',
  'Ten al día el NIF y los datos fiscales de tus clientes.',
  'Usa un programa en lugar de una hoja de cálculo: luego será más fácil adaptarse.',
  'Guarda copia de tus facturas y comprueba que puedes exportarlas.',
];

const FAQS: FaqItem[] = [
  FORAL_FAQ.naticketWhat,
  FORAL_FAQ.naticketWhen,
  {
    q: '¿A quién obligará NaTicket?',
    a: 'No lo sabemos todavía: no hemos localizado una norma foral que concrete qué autónomos y empresas estarán obligados ni qué exenciones habrá.',
  },
  FORAL_FAQ.verifactu,
  {
    q: '¿Tendré que usar VeriFactu y NaTicket a la vez?',
    a: 'Con carácter general, no. Si estás sujeto a la normativa foral de Navarra, la Agencia Tributaria indica que VeriFactu no se te aplica. Si tienes actividad en varios territorios, consúltalo con tu asesoría.',
  },
  {
    q: '¿NaTicket es lo mismo que TicketBAI?',
    a: 'No. TicketBAI es el sistema de las haciendas forales de Álava, Bizkaia y Gipuzkoa. NaTicket es un proyecto propio de la Hacienda Foral de Navarra.',
  },
  FORAL_FAQ.naticketReady,
  FORAL_FAQ.sending,
];

const RELATED_LINKS = [
  {
    href: '/verifactu',
    label: 'VeriFactu en Navarra',
    description: 'A quién se aplica y a quién no',
  },
  {
    href: '/alternativa-holded-navarra',
    label: 'Alternativa a Holded',
    description: 'NaFactura y Holded, comparados para autónomos navarros',
  },
  {
    href: '/mejor-software-facturacion-navarra',
    label: 'Mejor software Navarra 2027',
    description: 'Comparativa de 4 programas de facturación',
  },
  {
    href: '/software-facturacion-pamplona',
    label: 'Software para Pamplona',
    description: 'Facturación para autónomos de la capital navarra',
  },
  {
    href: '/funcionalidades',
    label: 'Funcionalidades de NaFactura',
    description: 'Todo lo que incluye el programa',
  },
  {
    href: '/precios',
    label: 'Planes y precios',
    description: `Gratis hasta el 30 de junio de 2027. Desde ${formatPrice(PRICING.starter.monthly)}€/mes después.`,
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
  datePublished: '2026-05-19',
  dateModified: FORAL_REVIEWED_AT.iso,
  author: { '@type': 'Organization', name: brandConfig.app.name, url: brandConfig.app.url },
  publisher: {
    '@type': 'Organization',
    name: brandConfig.app.name,
    url: brandConfig.app.url,
    logo: { '@type': 'ImageObject', url: `${brandConfig.app.url}${brandConfig.logos.main}` },
  },
  mainEntityOfPage: { '@type': 'WebPage', '@id': PAGE_URL },
  about: { '@type': 'Thing', name: 'NaTicket', description: FORAL_FAQ.naticketWhat.a },
};

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: brandConfig.app.url },
    { '@type': 'ListItem', position: 2, name: 'NaTicket Navarra', item: PAGE_URL },
  ],
};

const comparisonTableJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Table',
  name: 'Comparativa: NaTicket, VeriFactu y TicketBAI',
  about: 'Territorio, administración, estado y fecha de obligación de cada sistema.',
  description: `NaTicket es el proyecto de la Hacienda Foral de Navarra: está en desarrollo y no tiene fecha oficial. VeriFactu es el sistema de la AEAT para territorio común, obligatorio desde el ${VERIFACTU_ANNOUNCED_DEADLINE.dateLabel}. TicketBAI es el de Álava, Bizkaia y Gipuzkoa.`,
};

// ─────────────────────────────────────────────────────────────────────────────
// Sections
// ─────────────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section id="que-es-naticket" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
          <Map className="h-4 w-4" />
          Guía para autónomos y pymes de Navarra
        </div>
        <h1
          data-speakable
          className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl md:text-6xl"
        >
          NaTicket en Navarra: qué es{' '}
          <span className="text-red-600">y cuándo será obligatorio</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-500">{FORAL_FAQ.naticketWhat.a}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/registro"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg transition hover:bg-red-700"
          >
            Empezar gratis
            <ArrowRight className="h-5 w-5" />
          </Link>
          <Link
            href="/verifactu"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-base font-semibold text-slate-700 shadow-sm transition hover:border-slate-300"
          >
            ¿Se aplica VeriFactu en Navarra?
            <ChevronRight className="h-5 w-5" />
          </Link>
        </div>
        <div className="mt-10 inline-flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-left text-sm text-amber-800">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <span>
            <strong>Estado actual:</strong> {FORAL_FAQ.naticketWhen.a}
          </span>
        </div>
      </div>
    </section>
  );
}

function ComparisonSection() {
  return (
    <section
      id="diferencias-naticket-verifactu-ticketbai"
      className="border-y border-slate-100 bg-slate-50 py-16 md:py-24"
    >
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-4 text-3xl font-bold text-slate-900">
          NaTicket, VeriFactu y TicketBAI: diferencias clave
        </h2>
        <p className="mb-10 text-slate-500">
          Los tres sistemas controlan la facturación, pero cada uno depende de una administración
          distinta. Lo que cuenta es dónde tributas, no dónde están tus clientes.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <th className="px-4 py-3 text-left font-semibold">Característica</th>
                <th className="px-4 py-3 text-center font-semibold text-red-700">NaTicket</th>
                <th className="px-4 py-3 text-center font-semibold">VeriFactu</th>
                <th className="px-4 py-3 text-center font-semibold">TicketBAI</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_TABLE.map((row, i) => (
                <tr key={row.feature} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                  <td className="px-4 py-3 font-medium text-slate-800">{row.feature}</td>
                  <td className="px-4 py-3 text-center text-red-700">{row.naticket}</td>
                  <td className="px-4 py-3 text-center text-slate-600">{row.verifactu}</td>
                  <td className="px-4 py-3 text-center text-slate-600">{row.ticketbai}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function TimelineSection() {
  return (
    <section id="fechas-naticket-navarra" className="py-16 md:py-24">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="mb-10 text-3xl font-bold text-slate-900">
          Fechas de NaTicket: lo publicado y lo pendiente
        </h2>
        <ol className="space-y-6">
          {TIMELINE.map(({ date, datetime, event, detail, done }) => (
            <li
              key={event}
              className="flex gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              {done ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
              ) : (
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              )}
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  {datetime ? <time dateTime={datetime}>{date}</time> : date}
                </p>
                <h3 className="mb-1 font-semibold text-slate-900">{event}</h3>
                <p className="text-sm text-slate-500">{detail}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-8">
          <ForalSources />
        </div>
      </div>
    </section>
  );
}

function BulletList({ items, isDone }: { items: string[]; isDone: boolean }) {
  const Icon = isDone ? CheckCircle2 : Clock;
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 text-slate-600">
          <Icon
            className={`mt-0.5 h-5 w-5 shrink-0 ${isDone ? 'text-green-600' : 'text-amber-600'}`}
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

function PreparationSection() {
  return (
    <section
      id="a-quien-afecta-naticket"
      className="border-y border-slate-100 bg-slate-50 py-16 md:py-24"
    >
      <div className="mx-auto grid max-w-5xl gap-12 px-6 md:grid-cols-2">
        <div>
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Lo que aún falta por conocer</h2>
          <BulletList items={PENDING_POINTS} isDone={false} />
        </div>
        <div>
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Lo que puedes hacer ya</h2>
          <BulletList items={PREPARE_STEPS} isDone />
        </div>
      </div>
    </section>
  );
}

function ProductSection() {
  return (
    <section id="nafactura-naticket" className="py-16 md:py-24">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="mb-6 text-3xl font-bold text-slate-900">
          {brandConfig.app.name} y NaTicket
        </h2>
        <div className="space-y-4 leading-relaxed text-slate-500">
          <p>{INVOICE_RECORD_TODAY}</p>
          <p>{NATICKET_COMMITMENT}</p>
        </div>
        <Link
          href="/registro"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-red-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg transition hover:bg-red-700"
        >
          Empezar gratis — sin tarjeta
          <ArrowRight className="h-5 w-5" />
        </Link>
        <p className="mt-4 text-sm text-slate-500">
          Gratis hasta el 30 de junio de 2027 · Sin tarjeta · Sin permanencia
        </p>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
export function NafacturaNavicketPage(): React.JSX.Element {
  return (
    <>
      <JsonLdScripts
        schemas={[articleJsonLd, faqPageJsonLd(FAQS), breadcrumbJsonLd, comparisonTableJsonLd]}
      />
      <div className="flex min-h-screen flex-col bg-white">
        <SiteHeader />
        <Hero />
        <ComparisonSection />
        <TimelineSection />
        <PreparationSection />
        <ProductSection />
        <section
          id="preguntas-frecuentes-naticket"
          className="border-t border-slate-100 bg-slate-50 py-16 md:py-24"
        >
          <div className="mx-auto max-w-4xl px-6">
            <h2 className="mb-10 text-3xl font-bold text-slate-900">
              Preguntas frecuentes sobre NaTicket
            </h2>
            <ForalFaqList faqs={FAQS} />
          </div>
        </section>
        <RelatedLinksSection
          title="Guías relacionadas para autónomos navarros"
          links={RELATED_LINKS}
        />
        <FooterLanding />
      </div>
    </>
  );
}
