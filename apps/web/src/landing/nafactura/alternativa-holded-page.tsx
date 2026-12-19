import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Shield,
  CheckCircle2,
  X,
  ArrowRight,
  ChevronRight,
  BadgeCheck,
  Map,
  Zap,
  HelpCircle,
} from 'lucide-react';
import { brandConfig, PRICING, formatPrice } from '@easyfactura/brand-config';
import RelatedLinksSection from '@/components/RelatedLinksSection';
import SiteHeader from '@/components/site-header';
import FooterLanding from '@/components/FooterLanding';
import { FORAL_FAQ, INVOICE_RECORD_TODAY, type FaqItem } from '@/lib/navarra-foral';
import { faqPageJsonLd } from '@/lib/structured-data';

// ─────────────────────────────────────────────────────────────────────────────
// Metadata
// ─────────────────────────────────────────────────────────────────────────────
export const nafacturaHoldedMetadata: Metadata = {
  title: `Alternativa a Holded para autónomos navarros — ${brandConfig.app.name}`,
  description: `¿Por qué los autónomos navarros prefieren ${brandConfig.app.name} a Holded? Comparativa de precio, funcionalidades y soporte. Gratis hasta el 30 de junio de 2027.`,
  alternates: { canonical: `${brandConfig.app.url}/alternativa-holded-navarra` },
  openGraph: {
    title: `Alternativa a Holded para autónomos navarros | ${brandConfig.app.name}`,
    description: `Comparativa honesta: ${brandConfig.app.name} vs Holded para autónomos navarros: precio, funcionalidades y soporte.`,
    url: `${brandConfig.app.url}/alternativa-holded-navarra`,
    type: 'website',
    siteName: brandConfig.app.name,
    locale: 'es_ES',
    images: [
      {
        url: `${brandConfig.app.url}${brandConfig.app.ogImage}`,
        width: 1200,
        height: 630,
        alt: `${brandConfig.app.name} vs Holded — Autónomos navarros`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Alternativa a Holded para autónomos navarros | ${brandConfig.app.name}`,
    description: `Descubre por qué los autónomos navarros eligen ${brandConfig.app.name} antes que Holded.`,
    images: [`${brandConfig.app.url}${brandConfig.app.ogImage}`],
  },
  robots: { index: true, follow: true },
};

// ─────────────────────────────────────────────────────────────────────────────
// Schema.org JSON-LD
// ─────────────────────────────────────────────────────────────────────────────
const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: brandConfig.app.url },
    {
      '@type': 'ListItem',
      position: 2,
      name: `${brandConfig.app.name} vs Holded`,
      item: `${brandConfig.app.url}/alternativa-holded-navarra`,
    },
  ],
};

const FAQS: FaqItem[] = [
  {
    q: '¿En qué se diferencian NaFactura y Holded para un autónomo navarro?',
    a: 'NaFactura es un programa de facturación sencillo pensado para autónomos y pymes de Navarra. Holded es un ERP para toda España, con módulos de CRM, RRHH e inventario. Si solo necesitas facturar, NaFactura es más simple; si necesitas un ERP completo, Holded ofrece más.',
  },
  {
    q: '¿Puedo migrar mis datos de Holded a NaFactura?',
    a: 'Sí. Tú mismo importas clientes y productos desde una plantilla de Excel. Las facturas y demás datos de Holded u otros programas los migra nuestro equipo bajo petición y sin coste: escríbenos y nos encargamos.',
  },
  {
    q: '¿Cuánto cuesta NaFactura comparado con Holded?',
    a: `NaFactura es completamente gratuito hasta el 30 de junio de 2027. Después, desde ${formatPrice(PRICING.starter.monthly)}€/mes sin permanencia. Holded parte desde 14€/mes e incluye módulos de CRM, RRHH e inventario.`,
  },
  FORAL_FAQ.verifactu,
  FORAL_FAQ.naticketReady,
  {
    q: '¿NaFactura envía mis facturas a Hacienda?',
    a: `${INVOICE_RECORD_TODAY} Si tributas en territorio común y necesitas el envío a la AEAT, NaFactura no es tu programa.`,
  },
];

const faqJsonLd = faqPageJsonLd(FAQS);

// ─────────────────────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────────────────────
const COMPARISON = [
  { feature: 'Pensado para Navarra', nafactura: true, holded: false },
  { feature: 'Huella digital y código QR', nafactura: true, holded: true },
  { feature: 'Envío a la AEAT (VeriFactu, territorio común)', nafactura: false, holded: true },
  { feature: 'Gratis hasta el 30 de junio de 2027', nafactura: true, holded: false },
  { feature: 'Sin tarjeta al registrarte', nafactura: true, holded: false },
  {
    feature: 'Precio desde',
    nafactura: `${formatPrice(PRICING.starter.monthly)}€/mes`,
    holded: 'Desde 14€/mes',
  },
  { feature: 'Migración asistida desde Holded (bajo petición)', nafactura: true, holded: false },
  { feature: 'Soporte en español <2h', nafactura: true, holded: 'Variable' },
  { feature: 'Sin permanencia', nafactura: true, holded: true },
  { feature: 'Diseñado para ERP completo', nafactura: false, holded: true },
];

// Machine-readable version of the comparison table — the visual cells use
// icons, so crawlers get this plus the sr-only text in each cell.
const comparisonTableJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Table',
  name: `Comparativa: ${brandConfig.app.name} vs. Holded para autónomos navarros`,
  about:
    'Comparativa entre NaFactura y Holded: especialización en Navarra, envío a la AEAT, precio, migración, soporte y permanencia.',
  description: `${brandConfig.app.name} es un programa de facturación sencillo pensado para Navarra, gratis hasta el 30 de junio de 2027. Holded es un ERP para toda España: incluye el envío a la AEAT y más módulos, y su precio parte de 14€/mes.`,
};

const ADVANTAGES = [
  {
    icon: Map,
    title: 'Pensado para Navarra',
    desc: `Holded es un ERP para toda España. ${brandConfig.app.name} está pensado para autónomos y pymes navarros, con guías y soporte centrados en quien tributa en la Hacienda Foral.`,
  },
  {
    icon: Shield,
    title: 'Facturas verificables',
    desc: 'Cada factura confirmada queda enlazada con la anterior mediante una huella digital y lleva un código QR para comprobarla en NaFactura.',
  },
  {
    icon: Zap,
    title: 'Precio justo sin sorpresas',
    desc: `Holded tiene planes de precio elevados pensados para PYMEs con módulos de CRM, RRHH e inventario que los autónomos navarros no necesitan. ${brandConfig.app.name} ofrece exactamente lo que necesita un autónomo navarro, sin pagar por lo que no usa.`,
  },
  {
    icon: BadgeCheck,
    title: 'Nos adaptaremos a NaTicket',
    desc: FORAL_FAQ.naticketReady.a,
  },
];

const TESTIMONIALS = [
  {
    name: 'Joseba Iriarte',
    role: 'Electricista autónomo',
    location: 'Tudela',
    initials: 'JI',
    text: `Probé Holded y era demasiado para lo que necesito. ${brandConfig.app.name} tiene exactamente lo que quiero: creo la factura, va a Hacienda Navarra, listo.`,
  },
  {
    name: 'Patricia Gurrea',
    role: 'Consultora de negocio',
    location: 'Pamplona',
    initials: 'PG',
    text: `Me ayudaron a migrar desde Holded y el soporte resolvió cualquier duda sobre la Hacienda Foral.`,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
export function NafacturaHoldedPage(): React.JSX.Element {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(comparisonTableJsonLd) }}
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
                <li className="font-medium text-slate-700">{brandConfig.app.name} vs Holded</li>
              </ol>
            </nav>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
              <Map className="h-4 w-4" />
              Solo para Navarra · Comparativa honesta
            </div>
            <h1
              data-speakable
              className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl"
            >
              ¿Por qué los autónomos navarros eligen{' '}
              <span className="text-red-600">{brandConfig.app.name}</span> antes que Holded?
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-500">
              Holded es un ERP potente para toda España. {brandConfig.app.name} es más sencillo y
              está pensado para autónomos navarros. Comparativa honesta, sin letra pequeña.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/registro"
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg transition hover:bg-red-700"
              >
                Empezar gratis
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/precios"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-base font-semibold text-slate-700 shadow-sm transition hover:border-slate-300"
              >
                Ver precios
                <ChevronRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Tabla comparativa */}
        <section className="border-y border-slate-100 bg-slate-50 py-16 md:py-24">
          <div className="mx-auto max-w-4xl px-6">
            <h2 className="mb-10 text-3xl font-bold text-slate-900">
              {brandConfig.app.name} vs Holded — Comparativa para autónomos navarros
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-4 py-3 text-left font-semibold text-slate-700">
                      Característica
                    </th>
                    <th className="px-4 py-3 text-center font-semibold text-red-700">
                      {brandConfig.app.name}
                    </th>
                    <th className="px-4 py-3 text-center font-semibold text-slate-500">Holded</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map(({ feature, nafactura, holded }, i) => (
                    <tr key={feature} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                      <td className="px-4 py-3 font-medium text-slate-800">{feature}</td>
                      <td className="px-4 py-3 text-center">
                        {nafactura === true ? (
                          <>
                            <CheckCircle2
                              aria-hidden="true"
                              className="mx-auto h-5 w-5 text-green-600"
                            />
                            <span className="sr-only">Sí</span>
                          </>
                        ) : nafactura === false ? (
                          <>
                            <X aria-hidden="true" className="mx-auto h-5 w-5 text-slate-300" />
                            <span className="sr-only">No</span>
                          </>
                        ) : (
                          <span className="font-semibold text-red-700">{nafactura}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {holded === true ? (
                          <>
                            <CheckCircle2
                              aria-hidden="true"
                              className="mx-auto h-5 w-5 text-green-600"
                            />
                            <span className="sr-only">Sí</span>
                          </>
                        ) : holded === false ? (
                          <>
                            <X aria-hidden="true" className="mx-auto h-5 w-5 text-slate-300" />
                            <span className="sr-only">No</span>
                          </>
                        ) : (
                          <span className="text-slate-500">{holded}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-slate-500">
              En resumen: Holded es un ERP completo para toda España, con más módulos y envío a la
              AEAT. {brandConfig.app.name} es más sencillo y está pensado para facturar en Navarra:
              gratis hasta el 30 de junio de 2027, sin permanencia y con migración asistida desde
              Holded bajo petición.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              * Datos de Holded consultados en mayo de 2026. Pueden haber cambiado.
            </p>
          </div>
        </section>

        {/* Ventajas */}
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-4xl px-6">
            <h2 className="mb-10 text-3xl font-bold text-slate-900">
              Qué ofrece {brandConfig.app.name} en Navarra
            </h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {ADVANTAGES.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="flex gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50">
                    <Icon className="h-6 w-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="mb-1 font-semibold text-slate-900">{title}</h3>
                    <p className="text-sm leading-relaxed text-slate-500">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonios */}
        <section className="border-y border-slate-100 bg-slate-50 py-16">
          <div className="mx-auto max-w-4xl px-6">
            <h2 className="mb-8 text-2xl font-bold text-slate-900">
              Autónomos navarros que migraron de Holded
            </h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {TESTIMONIALS.map(({ name, role, location, initials, text }) => (
                <div
                  key={name}
                  className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                >
                  <p className="text-slate-500 text-sm leading-relaxed mb-4">"{text}"</p>
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ backgroundColor: brandConfig.colors.highlight }}
                    >
                      {initials}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">{name}</p>
                      <p className="text-xs text-slate-400">
                        {role} · {location}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA migración */}
        <section className="py-20">
          <div className="mx-auto max-w-3xl px-6 text-center">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Cambia de Holded con la ayuda de nuestro equipo
            </h2>
            <p className="text-slate-500 mb-8">
              Tú importas clientes y productos desde Excel. Las facturas y demás datos de Holded los
              migra nuestro equipo, gratis y bajo petición.
            </p>
            <Link
              href="/registro"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-8 py-4 text-lg font-semibold text-white shadow-lg transition hover:bg-red-700"
            >
              Empezar gratis
              <ArrowRight className="h-5 w-5" />
            </Link>
            <p className="mt-4 text-sm text-slate-400">
              Sin tarjeta · Gratis hasta el 30 de junio de 2027 · Migración asistida y gratuita bajo
              petición
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="preguntas-frecuentes-holded"
          className="border-t border-slate-100 bg-slate-50 py-16 md:py-24"
        >
          <div className="mx-auto max-w-4xl px-6">
            <h2 className="mb-10 text-3xl font-bold text-slate-900">
              Preguntas frecuentes sobre {brandConfig.app.name} vs Holded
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
              href: '/verifactu',
              label: 'VeriFactu en Navarra',
              description: 'A quién se aplica y a quién no',
            },
            {
              href: '/mejor-software-facturacion-navarra',
              label: 'Comparativa de programas en Navarra',
              description: 'Comparativa completa de los 4 mejores programas',
            },
            {
              href: '/software-facturacion-pamplona',
              label: 'Software para Pamplona',
              description: 'Especializado para autónomos de la capital navarra',
            },
            {
              href: '/funcionalidades',
              label: 'Funcionalidades',
              description: 'Todo lo que incluye NaFactura para autónomos navarros',
            },
          ]}
        />

        <FooterLanding />
      </div>
    </>
  );
}
