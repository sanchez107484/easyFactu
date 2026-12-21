import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CalendarClock, CheckCircle2, FileText } from 'lucide-react';
import { brandConfig } from '@easyfactura/brand-config';
import RelatedLinksSection from '@/components/RelatedLinksSection';
import SiteHeader from '@/components/site-header';
import FooterLanding from '@/components/FooterLanding';
import { faqPageJsonLd } from '@/lib/structured-data';
import {
  INSTALLMENTS_FAQ,
  INSTALLMENTS_REVIEWED_AT,
  INSTALLMENTS_SOURCES,
} from '@/lib/navarra-income-tax-installments';
import { ForalFaqList, ForalSources, JsonLdScripts } from './foral-sections';
import {
  DeadlinesSection,
  HowToSection,
  ModalitiesSection,
  ProposalSection,
  WhoFilesSection,
} from './modelo-130-sections';

const PAGE_PATH = '/modelo-130-navarra';
const PAGE_URL = `${brandConfig.app.url}${PAGE_PATH}`;
const PAGE_TITLE = 'Modelo 130 en Navarra: el pago trimestral del IRPF';
const PAGE_DESCRIPTION =
  'Quién presenta el modelo 130 en Navarra, la escala del 6 al 24 %, las dos modalidades y los plazos de cada trimestre. Con fuentes oficiales.';

export const nafacturaModelo130Metadata: Metadata = {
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

const PRODUCT_FAQ = {
  q: `¿${brandConfig.app.name} calcula o presenta el 130 por mí?`,
  a: `No. ${brandConfig.app.name} es un programa de facturación: no calcula el 130 ni presenta declaraciones ante Hacienda Foral. Te ayuda a tener tus facturas en orden, con la retención de IRPF de cada una; la declaración la presentas tú o tu asesoría.`,
};

const FAQS = [...Object.values(INSTALLMENTS_FAQ), PRODUCT_FAQ];

const RELATED_LINKS = [
  {
    href: '/iva-trimestral-navarra-f69',
    label: 'IVA trimestral en Navarra (F-69)',
    description: 'La otra declaración de cada trimestre',
  },
  {
    href: '/facturacion-autonomo-agricola',
    label: 'Factura de agricultor',
    description: 'Qué IVA aplicar en Navarra',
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
  datePublished: INSTALLMENTS_REVIEWED_AT.iso,
  dateModified: INSTALLMENTS_REVIEWED_AT.iso,
  author: { '@type': 'Organization', name: brandConfig.app.name, url: brandConfig.app.url },
  publisher: { '@type': 'Organization', name: brandConfig.app.name, url: brandConfig.app.url },
  mainEntityOfPage: { '@type': 'WebPage', '@id': PAGE_URL },
  about: { '@type': 'Thing', name: 'Modelo 130', description: INSTALLMENTS_FAQ.what.a },
};

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: brandConfig.app.url },
    { '@type': 'ListItem', position: 2, name: 'Modelo 130 en Navarra', item: PAGE_URL },
  ],
};

function Hero() {
  return (
    <section className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
          <FileText className="h-4 w-4" />
          Guía para autónomos de Navarra
        </div>
        <h1 data-speakable className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Modelo 130 en Navarra:{' '}
          <span className="text-red-600">el IRPF trimestral del autónomo</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-500">
          En Navarra el 130 tiene sus propias reglas: una escala del 6 al 24 %, dos modalidades de
          cálculo y una propuesta de Hacienda Foral que puede ahorrarte presentarlo. Aquí tienes
          quién lo presenta, cuánto se paga y los plazos de cada trimestre.
        </p>
        <div className="mx-auto mt-10 inline-flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-left text-sm text-amber-800">
          <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <span>
            <strong>Próximo plazo:</strong> el 130 del cuarto trimestre de 2026 se presenta en enero
            de 2027. Como el 31 de enero de 2027 es domingo, por la regla general el plazo pasa al
            lunes 1 de febrero. Confírmalo en el{' '}
            <a
              href={INSTALLMENTS_SOURCES.calendar.url}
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

function ProductSection() {
  return (
    <section id="nafactura-modelo-130" className="py-16">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="mb-6 text-3xl font-bold text-slate-900">
          Llega al 130 con las facturas en orden
        </h2>
        <p className="mb-6 text-slate-500">{PRODUCT_FAQ.a}</p>
        <ul className="mb-8 space-y-3">
          {[
            'La retención de IRPF calculada en cada factura: la que luego restas en el 130',
            'Numeración correlativa automática, sin huecos ni duplicados',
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

export function NafacturaModelo130Page(): React.JSX.Element {
  return (
    <>
      <JsonLdScripts schemas={[articleJsonLd, faqPageJsonLd(FAQS), breadcrumbJsonLd]} />
      <div className="flex min-h-screen flex-col bg-white">
        <SiteHeader />
        <Hero />
        <WhoFilesSection />
        <ModalitiesSection />
        <DeadlinesSection />
        <ProposalSection />
        <HowToSection />
        <ProductSection />
        <section
          id="preguntas-frecuentes-130"
          className="border-t border-slate-100 bg-slate-50 py-16"
        >
          <div className="mx-auto max-w-4xl px-6">
            <h2 className="mb-10 text-3xl font-bold text-slate-900">
              Preguntas frecuentes sobre el 130 en Navarra
            </h2>
            <ForalFaqList faqs={FAQS} />
            <div className="mt-10">
              <ForalSources
                sources={Object.values(INSTALLMENTS_SOURCES)}
                reviewedAt={INSTALLMENTS_REVIEWED_AT}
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
