import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, X, ArrowRight, Map, HelpCircle } from 'lucide-react';
import { brandConfig, PRICING, formatPrice } from '@easyfactura/brand-config';
import RelatedLinksSection from '@/components/RelatedLinksSection';
import SiteHeader from '@/components/site-header';
import FooterLanding from '@/components/FooterLanding';
import { FORAL_FAQ, FORAL_REVIEWED_AT } from '@/lib/navarra-foral';

// ─────────────────────────────────────────────────────────────────────────────
// Metadata
// ─────────────────────────────────────────────────────────────────────────────
export const nafacturaMejorSoftwareMetadata: Metadata = {
  title: `Mejor software de facturación para autónomos navarros 2027 | ${brandConfig.app.name}`,
  description: `Comparativa de los mejores programas de facturación para autónomos y pymes de Navarra en 2027: precio, facilidad de uso y soporte. ${brandConfig.app.name} gratis hasta el 30 de junio de 2027.`,
  alternates: { canonical: `${brandConfig.app.url}/mejor-software-facturacion-navarra` },
  openGraph: {
    title: `Mejor software de facturación para autónomos navarros 2027 | ${brandConfig.app.name}`,
    description: `Comparativa completa de programas de facturación para autónomos de Navarra: precio, facilidad de uso y soporte.`,
    url: `${brandConfig.app.url}/mejor-software-facturacion-navarra`,
    type: 'website',
    siteName: brandConfig.app.name,
    locale: 'es_ES',
    images: [
      {
        url: `${brandConfig.app.url}${brandConfig.app.ogImage}`,
        width: 1200,
        height: 630,
        alt: `Mejor software facturación Navarra — Comparativa 2027 | ${brandConfig.app.name}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Mejor software facturación autónomos Navarra 2027 | ${brandConfig.app.name}`,
    description:
      'Comparativa completa de programas de facturación para Navarra. Gratis hasta el 30 de junio de 2027.',
    images: [`${brandConfig.app.url}${brandConfig.app.ogImage}`],
  },
  robots: { index: true, follow: true },
};

// ─────────────────────────────────────────────────────────────────────────────
// Schema.org JSON-LD
// ─────────────────────────────────────────────────────────────────────────────
const articleJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Mejor software de facturación para autónomos navarros 2027: comparativa completa',
  description:
    'Comparativa de los mejores programas de facturación para autónomos y pymes navarras, por precio, facilidad de uso y soporte.',
  url: `${brandConfig.app.url}/mejor-software-facturacion-navarra`,
  datePublished: '2026-05-19',
  dateModified: FORAL_REVIEWED_AT.iso,
  author: { '@type': 'Organization', name: brandConfig.app.name, url: brandConfig.app.url },
  publisher: {
    '@type': 'Organization',
    name: brandConfig.app.name,
    url: brandConfig.app.url,
    logo: { '@type': 'ImageObject', url: `${brandConfig.app.url}${brandConfig.logos.main}` },
  },
  mainEntityOfPage: {
    '@type': 'WebPage',
    '@id': `${brandConfig.app.url}/mejor-software-facturacion-navarra`,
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
      name: 'Mejor software facturación Navarra',
      item: `${brandConfig.app.url}/mejor-software-facturacion-navarra`,
    },
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────────────────────
const CRITERIA = [
  'Pensado para Navarra',
  'Envío a la AEAT (VeriFactu, territorio común)',
  'Precio para autónomos',
  'Facilidad de uso',
  'Soporte en español',
  'Gratis para empezar',
  'Sin permanencia',
];

const SOFTWARE_LIST = [
  {
    rank: 1,
    name: brandConfig.app.name,
    tagline: 'Facturación sencilla, pensada para Navarra',
    price: `Gratis hasta el 30 de junio de 2027, luego desde ${formatPrice(PRICING.starter.monthly)}€/mes`,
    scores: [true, false, true, true, true, true, true],
    highlight: true,
    pros: [
      'Pensado para autónomos y pymes de Navarra',
      'Huella digital y código QR en cada factura',
      'Gratis hasta el 30 de junio de 2027',
      'Interfaz muy sencilla',
    ],
    cons: [
      'No envía facturas a la AEAT (VeriFactu)',
      'Sin módulo de contabilidad avanzada',
      'Sin CRM ni RRHH',
    ],
  },
  {
    rank: 2,
    name: 'Holded',
    tagline: 'ERP completo, no especializado en Navarra',
    price: 'Desde 14€/mes',
    scores: [false, true, false, true, true, false, true],
    highlight: false,
    pros: ['ERP completo (CRM, RRHH, inventario)', 'VeriFactu activo', 'Buena UX'],
    cons: ['No especializado en Navarra', 'Precio más alto', 'Sin período gratuito'],
  },
  {
    rank: 3,
    name: 'Billin / TeamSystem',
    tagline: 'Sólido para España, sin especialización navarra',
    price: 'Desde 9€/mes',
    scores: [false, true, true, true, true, false, true],
    highlight: false,
    pros: ['VeriFactu incluido', 'Precio competitivo', 'Buen soporte'],
    cons: ['No especializado en Navarra', 'Sin período gratuito'],
  },
  {
    rank: 4,
    name: 'Quipu',
    tagline: 'Para autónomos y pymes genéricas en España',
    price: 'Desde 14€/mes',
    scores: [false, true, false, true, true, false, true],
    highlight: false,
    pros: ['Interfaz intuitiva', 'VeriFactu compatible', 'Integración bancaria'],
    cons: ['No especializado en Navarra', 'Precio moderado-alto'],
  },
];

const FAQS = [
  {
    q: `¿Cuál es el mejor software de facturación para autónomos en Navarra en 2027?`,
    a: `Depende de lo que necesites. Si quieres facturar de forma sencilla y tributas en Navarra, ${brandConfig.app.name} está pensado para ti y es gratuito hasta el 30 de junio de 2027. Si necesitas CRM, inventario o RRHH, te encaja mejor un ERP como Holded. Esta comparativa la publica ${brandConfig.app.name}.`,
  },
  {
    q: '¿Hay programas de facturación homologados por la Hacienda Foral de Navarra?',
    a: 'No hemos localizado ningún registro ni homologación oficial de programas de facturación en Navarra. NaTicket está en desarrollo y aún no se conocen sus requisitos técnicos, así que desconfía de quien te ofrezca un programa «certificado» para NaTicket.',
  },
  {
    q: '¿Hay algún software de facturación gratuito para autónomos navarros?',
    a: `Sí. ${brandConfig.app.name} es completamente gratuito para autónomos navarros hasta el 30 de junio de 2027. Sin tarjeta, sin límites de facturas, sin trampa. Incluye soporte en español. Después, desde ${formatPrice(PRICING.starter.monthly)}€/mes sin permanencia.`,
  },
  {
    q: '¿Qué diferencia hay entre VeriFactu y NaTicket para autónomos navarros?',
    a: `VeriFactu es el sistema de la Agencia Tributaria para territorio común y, con carácter general, no se aplica a quien tributa en Navarra. ${FORAL_FAQ.naticketWhat.a} Todavía no tiene fecha oficial.`,
  },
  {
    q: '¿Puedo cambiar de software si ya tengo facturas con Holded o Billin?',
    a: 'Sí. Tú mismo importas clientes y productos desde una plantilla de Excel. Las facturas y demás datos de Holded u otros programas los migra nuestro equipo bajo petición y sin coste: escríbenos y nos encargamos.',
  },
];

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
};

// ─────────────────────────────────────────────────────────────────────────────
export function NafacturaMejorSoftwarePage(): React.JSX.Element {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="flex min-h-screen flex-col bg-white">
        <SiteHeader />

        {/* Hero */}
        <section className="bg-white py-20 md:py-28">
          <div className="mx-auto max-w-4xl px-6 text-center">
            <nav className="mb-6 flex justify-center" aria-label="Breadcrumb">
              <ol className="flex items-center gap-2 text-sm text-slate-500">
                <li>
                  <Link href="/" className="hover:text-slate-700">
                    Inicio
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li className="font-medium text-slate-700">Mejor software Navarra 2027</li>
              </ol>
            </nav>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
              <Map className="h-4 w-4" />
              Datos de otros programas: mayo de 2026
            </div>
            <h1
              data-speakable
              className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl"
            >
              Mejor software de facturación para{' '}
              <span className="text-red-600">autónomos navarros</span> en 2027
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-500">
              Comparativa honesta de los programas de facturación más usados por autónomos y pymes
              de Navarra, valorados por precio, facilidad de uso y soporte. La publica{' '}
              {brandConfig.app.name}, uno de los programas comparados.
            </p>
          </div>
        </section>

        {/* Criterios */}
        <section className="border-y border-slate-100 bg-slate-50 py-12">
          <div className="mx-auto max-w-4xl px-6">
            <h2 className="mb-6 text-xl font-semibold text-slate-800">
              Criterios de evaluación (específicos para Navarra)
            </h2>
            <div className="flex flex-wrap gap-3">
              {CRITERIA.map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm"
                >
                  <CheckCircle2 className="h-4 w-4 text-red-600" />
                  {c}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Listado */}
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-4xl px-6 space-y-8">
            {SOFTWARE_LIST.map(({ rank, name, tagline, price, scores, highlight, pros, cons }) => (
              <div
                key={name}
                className={`rounded-2xl border p-6 shadow-sm ${
                  highlight ? 'border-red-200 bg-red-50' : 'border-slate-100 bg-white'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                        highlight ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      #{rank}
                    </span>
                    <div>
                      <h3 className="font-bold text-slate-900 text-lg">{name}</h3>
                      <p className="text-sm text-slate-500">{tagline}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block rounded-lg px-3 py-1 text-sm font-semibold ${
                        highlight ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {price}
                    </span>
                  </div>
                </div>

                {/* Scores grid */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 mb-5">
                  {CRITERIA.slice(0, 8).map((criterion, idx) => (
                    <div
                      key={criterion}
                      className="flex items-center gap-2 rounded-lg border border-slate-100 bg-white px-3 py-2"
                    >
                      {scores[idx] ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
                      ) : (
                        <X className="h-4 w-4 shrink-0 text-slate-300" />
                      )}
                      <span className="text-xs text-slate-600 leading-tight">{criterion}</span>
                    </div>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-green-700 mb-2 uppercase tracking-wide">
                      Puntos fuertes
                    </p>
                    <ul className="space-y-1">
                      {pros.map((pro) => (
                        <li key={pro} className="flex items-start gap-2 text-sm text-slate-600">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                          {pro}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-red-700 mb-2 uppercase tracking-wide">
                      Limitaciones
                    </p>
                    <ul className="space-y-1">
                      {cons.map((con) => (
                        <li key={con} className="flex items-start gap-2 text-sm text-slate-600">
                          <X className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                          {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {highlight && (
                  <div className="mt-5 flex flex-col items-start gap-3 sm:flex-row sm:items-center border-t border-red-200 pt-5">
                    <Link
                      href="/registro"
                      className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-red-700"
                    >
                      Empezar gratis — sin tarjeta
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <span className="text-xs text-red-700">
                      Gratis hasta el 30 de junio de 2027 · Sin permanencia
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Conclusión */}
        <section className="border-t border-slate-100 bg-slate-50 py-16">
          <div className="mx-auto max-w-4xl px-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">
              ¿Cuál elegir siendo autónomo navarro?
            </h2>
            <p className="text-slate-500 leading-relaxed mb-6">
              Si tributas en Navarra y solo necesitas facturar,{' '}
              <strong className="text-slate-900">{brandConfig.app.name}</strong> es la opción más
              sencilla y puedes usarla gratis hasta el 30 de junio de 2027. Si necesitas un ERP con
              CRM, inventario o RRHH, o tributas en territorio común y tienes que enviar las
              facturas a la AEAT, te encaja mejor Holded, Billin o Quipu.
            </p>
            <p className="text-slate-500 leading-relaxed">
              Sobre{' '}
              <Link
                href="/naticket"
                className="font-semibold text-red-600 underline decoration-dotted underline-offset-2 hover:text-red-700"
              >
                NaTicket
              </Link>
              : aún no tiene fecha oficial. {FORAL_FAQ.naticketReady.a}
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
          <div className="mx-auto max-w-3xl px-6 text-center">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Prueba {brandConfig.app.name} gratis hasta el 30 de junio de 2027
            </h2>
            <Link
              href="/registro"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-8 py-4 text-lg font-semibold text-white shadow-lg transition hover:bg-red-700"
            >
              Empezar gratis — sin tarjeta
              <ArrowRight className="h-5 w-5" />
            </Link>
            <p className="mt-4 text-sm text-slate-400">
              Sin tarjeta · Gratis hasta el 30 de junio de 2027 · Sin permanencia · Soporte en
              español
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="preguntas-frecuentes-software-navarra"
          className="border-t border-slate-100 bg-slate-50 py-16 md:py-24"
        >
          <div className="mx-auto max-w-4xl px-6">
            <h2 className="mb-10 text-3xl font-bold text-slate-900">
              Preguntas frecuentes sobre software de facturación en Navarra
            </h2>
            <div className="space-y-4">
              {FAQS.map(({ q, a }) => (
                <div key={q} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <div className="flex gap-3">
                    <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-2">{q}</h3>
                      <p className="text-sm leading-relaxed text-slate-500">{a}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <RelatedLinksSection
          title="También te puede interesar"
          links={[
            {
              href: '/naticket',
              label: 'NaTicket Navarra',
              description: 'Qué se sabe del sistema que prepara la Hacienda Foral',
            },
            {
              href: '/alternativa-holded-navarra',
              label: 'Alternativa a Holded',
              description: 'Comparativa directa NaFactura vs Holded para navarros',
            },
            {
              href: '/verifactu',
              label: 'VeriFactu en Navarra',
              description: 'A quién se aplica y a quién no',
            },
            {
              href: '/software-facturacion-pamplona',
              label: 'Software para Pamplona',
              description: 'Especializado para autónomos de la capital navarra',
            },
          ]}
        />

        <FooterLanding />
      </div>
    </>
  );
}
