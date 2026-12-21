import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CalendarClock, CheckCircle2, FileText, Info } from 'lucide-react';
import { brandConfig } from '@easyfactura/brand-config';
import RelatedLinksSection from '@/components/RelatedLinksSection';
import SiteHeader from '@/components/site-header';
import FooterLanding from '@/components/FooterLanding';
import { faqPageJsonLd } from '@/lib/structured-data';
import {
  DEADLINE_SHIFT_NOTE,
  MONTHLY_FILING_THRESHOLD,
  QUARTER_DEADLINES,
  VAT_RETURN_FAQ,
  VAT_RETURN_REVIEWED_AT,
  VAT_RETURN_SOURCES,
} from '@/lib/navarra-vat-return';
import { ForalFaqList, ForalSources, JsonLdScripts } from './foral-sections';

const PAGE_PATH = '/iva-trimestral-navarra-f69';
const PAGE_URL = `${brandConfig.app.url}${PAGE_PATH}`;
const PAGE_TITLE = 'Modelo F-69: el IVA trimestral en Navarra, plazos y cómo presentarlo';
const PAGE_DESCRIPTION =
  'Quién presenta el modelo F-69 en Navarra, los plazos de cada trimestre, cómo se presenta en Hacienda Foral y en qué se diferencia del 303. Con fuentes oficiales.';

export const nafacturaIvaTrimestralMetadata: Metadata = {
  title: `${PAGE_TITLE} | ${brandConfig.app.name}`,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    type: 'article',
    siteName: brandConfig.app.name,
    locale: 'es_ES',
    images: [{ url: `${brandConfig.app.url}${brandConfig.app.ogImage}`, width: 1200, height: 630 }],
  },
  robots: { index: true, follow: true },
};

const WHO_FILES = [
  {
    model: 'F-69 (trimestral)',
    who: `Autónomos y empresas con domicilio fiscal en Navarra y un volumen de operaciones de hasta ${MONTHLY_FILING_THRESHOLD}.`,
  },
  {
    model: 'F-66 (mensual)',
    who: `Empresas con más de ${MONTHLY_FILING_THRESHOLD} de volumen de operaciones y quienes están en el régimen de devolución mensual.`,
  },
  {
    model: '303 (AEAT)',
    who: 'No es el modelo de Navarra: lo usan quienes declaran el IVA ante la Agencia Tributaria.',
  },
];

const FILING_STEPS = [
  'Reúne las facturas que has emitido y las facturas de gastos del trimestre.',
  'Suma el IVA de tus facturas emitidas (IVA repercutido) y el IVA de tus gastos que puedes deducir (IVA soportado).',
  'Entra en el trámite del F-69 en navarra.es con certificado digital, DNI electrónico o Cl@ve.',
  'Rellena el formulario web o usa el programa de ayuda de Hacienda Tributaria de Navarra.',
  'Si sale a pagar, paga con la carta de pago 713. En el cuarto trimestre rellena también el resumen anual.',
];

const FAQS = [
  VAT_RETURN_FAQ.what,
  VAT_RETURN_FAQ.vs303,
  VAT_RETURN_FAQ.deadline,
  VAT_RETURN_FAQ.how,
  VAT_RETURN_FAQ.annual,
  VAT_RETURN_FAQ.refund,
  VAT_RETURN_FAQ.monthly,
  {
    q: `¿${brandConfig.app.name} presenta el F-69 por mí?`,
    a: `No. ${brandConfig.app.name} es un programa de facturación: no presenta declaraciones ante Hacienda Foral. Te ayuda a tener las facturas en orden y a ver el IVA de tus facturas de cada trimestre; la declaración la presentas tú o tu asesoría.`,
  },
];

const RELATED_LINKS = [
  {
    href: '/modelo-130-navarra',
    label: 'Modelo 130 en Navarra',
    description: 'El IRPF trimestral, con los mismos plazos que el F-69',
  },
  {
    href: '/naticket',
    label: 'NaTicket Navarra',
    description: 'Qué se sabe y qué falta por publicar',
  },
  {
    href: '/verifactu',
    label: 'VeriFactu en Navarra',
    description: 'A quién se aplica y a quién no',
  },
  {
    href: '/software-para-asesorias',
    label: 'Para asesorías',
    description: 'Factura por tus clientes desde un solo panel, gratis',
  },
];

const articleJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  url: PAGE_URL,
  datePublished: VAT_RETURN_REVIEWED_AT.iso,
  dateModified: VAT_RETURN_REVIEWED_AT.iso,
  author: { '@type': 'Organization', name: brandConfig.app.name, url: brandConfig.app.url },
  publisher: { '@type': 'Organization', name: brandConfig.app.name, url: brandConfig.app.url },
  mainEntityOfPage: { '@type': 'WebPage', '@id': PAGE_URL },
  about: { '@type': 'Thing', name: 'Modelo F-69', description: VAT_RETURN_FAQ.what.a },
};

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: brandConfig.app.url },
    { '@type': 'ListItem', position: 2, name: 'IVA trimestral en Navarra (F-69)', item: PAGE_URL },
  ],
};

function Hero() {
  return (
    <section className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
          <FileText className="h-4 w-4" />
          Guía para autónomos y pymes de Navarra
        </div>
        <h1 data-speakable className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Modelo F-69: <span className="text-red-600">el IVA trimestral en Navarra</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-500">
          Si tu domicilio fiscal está en Navarra, el IVA trimestral no se declara con el modelo 303
          de la Agencia Tributaria, sino con el F-69 ante la Hacienda Foral. Aquí tienes quién lo
          presenta, los plazos de cada trimestre y cómo hacerlo.
        </p>
        <div className="mx-auto mt-10 inline-flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-left text-sm text-amber-800">
          <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <span>
            <strong>Próximo plazo:</strong> el F-69 del cuarto trimestre de 2026 se presenta en
            enero de 2027. El día exacto lo fija el{' '}
            <a
              href={VAT_RETURN_SOURCES.calendar.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2"
            >
              calendario fiscal de Hacienda Foral
            </a>
            .
          </span>
        </div>
      </div>
    </section>
  );
}

function WhoFilesSection() {
  return (
    <section id="quien-presenta-f69" className="border-y border-slate-100 bg-slate-50 py-16">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="mb-8 text-3xl font-bold text-slate-900">¿Quién presenta el F-69?</h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-700">
                <th className="px-4 py-3 font-semibold">Modelo</th>
                <th className="px-4 py-3 font-semibold">Quién lo presenta</th>
              </tr>
            </thead>
            <tbody>
              {WHO_FILES.map((row) => (
                <tr key={row.model} className="border-b border-slate-100 last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                    {row.model}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{row.who}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function DeadlinesSection() {
  return (
    <section id="plazos-f69" className="py-16">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="mb-4 text-3xl font-bold text-slate-900">Plazos del F-69 por trimestre</h2>
        <p className="mb-8 text-slate-500">
          Regla general: los 20 primeros días naturales del mes siguiente al trimestre. El segundo y
          el cuarto trimestre tienen más margen.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2">
          {QUARTER_DEADLINES.map(({ quarter, deadline }) => (
            <li
              key={quarter}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <p className="text-sm font-semibold text-slate-500">{quarter}</p>
              <p className="mt-1 text-lg font-bold text-slate-900">{deadline}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 flex items-start gap-2 text-sm text-slate-500">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          {DEADLINE_SHIFT_NOTE}
        </p>
      </div>
    </section>
  );
}

function HowToSection() {
  return (
    <section id="como-presentar-f69" className="border-y border-slate-100 bg-slate-50 py-16">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="mb-8 text-3xl font-bold text-slate-900">
          Cómo presentar el F-69, paso a paso
        </h2>
        <ol className="space-y-4">
          {FILING_STEPS.map((step, index) => (
            <li
              key={step}
              className="flex gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-50 font-bold text-red-600">
                {index + 1}
              </span>
              <p className="text-slate-600">{step}</p>
            </li>
          ))}
        </ol>
        <a
          href={VAT_RETURN_SOURCES.procedure.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center gap-2 font-semibold text-red-600 hover:text-red-700"
        >
          Ir al trámite oficial del F-69 en navarra.es
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}

function ProductSection() {
  return (
    <section id="nafactura-iva-trimestral" className="py-16">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="mb-6 text-3xl font-bold text-slate-900">
          Llega al F-69 con las facturas en orden
        </h2>
        <p className="mb-6 text-slate-500">{FAQS[FAQS.length - 1].a}</p>
        <ul className="mb-8 space-y-3">
          {[
            'Numeración correlativa automática, sin huecos ni duplicados',
            'IVA e IRPF calculados en cada factura',
            'El IVA de tus facturas del trimestre, a la vista en el panel',
            'Tu asesoría puede gestionar tus facturas desde su panel gratuito',
          ].map((item) => (
            <li key={item} className="flex items-start gap-3 text-slate-600">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
              {item}
            </li>
          ))}
        </ul>
        <Link
          href="/registro"
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg transition hover:bg-red-700"
        >
          Empezar gratis
          <ArrowRight className="h-5 w-5" />
        </Link>
        <p className="mt-4 text-sm text-slate-500">
          Gratis hasta el 30 de junio de 2027 · Sin tarjeta
        </p>
      </div>
    </section>
  );
}

export function NafacturaIvaTrimestralPage(): React.JSX.Element {
  return (
    <>
      <JsonLdScripts schemas={[articleJsonLd, faqPageJsonLd(FAQS), breadcrumbJsonLd]} />
      <div className="flex min-h-screen flex-col bg-white">
        <SiteHeader />
        <Hero />
        <WhoFilesSection />
        <DeadlinesSection />
        <HowToSection />
        <ProductSection />
        <section
          id="preguntas-frecuentes-f69"
          className="border-t border-slate-100 bg-slate-50 py-16"
        >
          <div className="mx-auto max-w-4xl px-6">
            <h2 className="mb-10 text-3xl font-bold text-slate-900">
              Preguntas frecuentes sobre el F-69
            </h2>
            <ForalFaqList faqs={FAQS} />
            <div className="mt-10">
              <ForalSources
                sources={Object.values(VAT_RETURN_SOURCES)}
                reviewedAt={VAT_RETURN_REVIEWED_AT}
              />
            </div>
          </div>
        </section>
        <RelatedLinksSection title="Otras guías para autónomos navarros" links={RELATED_LINKS} />
        <FooterLanding />
      </div>
    </>
  );
}
