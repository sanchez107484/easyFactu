import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Shield,
  Zap,
  Download,
  CheckCircle2,
  Clock,
  Lock,
  Smartphone,
  ArrowRight,
  Star,
  Sparkles,
  CreditCard,
  X,
  FileText,
  BadgeCheck,
  TrendingUp,
  Headphones,
  Building2,
  Layers,
} from 'lucide-react';
import { brandConfig, PLAZAS_CONFIG, PRICING, formatPrice } from '@easyfactura/brand-config';
import RelatedLinksSection from '@/components/RelatedLinksSection';
import SiteHeader from '@/components/site-header';
import FooterLanding from '@/components/FooterLanding';
import { FORAL_FAQ, INVOICE_RECORD_TODAY } from '@/lib/navarra-foral';
import { faqPageJsonLd } from '@/lib/structured-data';
import { buildSignupSlots } from '@/lib/signup-slots';
import {
  HomeStickyCtaBanner,
  HomeAnimatedStats,
  HomeFaqAccordion,
} from '@/components/home/home-client';

// ─────────────────────────────────────────────────────────────────────────────
// Data — NaFactura (Hacienda Foral de Navarra)
// ─────────────────────────────────────────────────────────────────────────────
const testimonials = [
  {
    name: 'Mikel Iraizoz',
    role: 'Asesor freelance',
    location: 'Pamplona',
    text: `Llevaba tiempo preocupado por cumplir con Hacienda Navarra. Con ${brandConfig.app.name} me despreocupé en minutos. Envío automático, sin complicaciones. Y encima gratis hasta el 30 de junio de 2027.`,
    stars: 5,
    initials: 'MI',
  },
  {
    name: 'Ana Barricarte',
    role: 'Fotógrafa autónoma',
    location: 'Tudela',
    text: `Perfecta para autónomos navarros. Fácil, rápida y adaptada a la Hacienda Foral. En 60 segundos tengo la factura lista, firmada y enviada.`,
    stars: 5,
    initials: 'AB',
  },
  {
    name: 'Jon Elizondo',
    role: 'Electricista autónomo',
    location: 'Estella',
    text: `No tengo tiempo para complicaciones fiscales. Con ${brandConfig.app.name} creo la factura y se envía a Hacienda Navarra automáticamente. Sin dolores de cabeza.`,
    stars: 5,
    initials: 'JE',
  },
];

const steps = [
  {
    num: '01',
    title: 'Crea tu factura',
    desc: 'Introduce los datos básicos: cliente, concepto e importe. Menos de 60 segundos.',
    icon: FileText,
  },
  {
    num: '02',
    title: 'Procesamiento automático',
    desc: 'El programa calcula IVA e IRPF, asigna el número y añade la huella digital encadenada y el código QR.',
    icon: Zap,
  },
  {
    num: '03',
    title: 'Factura lista',
    desc: 'Descarga el PDF o envíalo por email. Tus facturas quedan ordenadas y siempre localizables.',
    icon: BadgeCheck,
  },
];

const features = [
  {
    icon: Shield,
    title: 'Huella digital y código QR',
    description:
      'Cada factura confirmada queda enlazada con la anterior y lleva un QR para comprobarla. Todo automático.',
    highlight: true,
  },
  {
    icon: Zap,
    title: 'Facturación en 60 segundos',
    description: 'Interfaz diseñada para profesionales sin conocimientos contables.',
    highlight: false,
  },
  {
    icon: Download,
    title: 'Importación y migración asistida',
    description:
      'Importa clientes y productos desde Excel. Facturas y otros datos: migración asistida bajo petición.',
    highlight: false,
  },
  {
    icon: Lock,
    title: 'Seguridad de tus datos',
    description: 'Servidores europeos, cifrado SSL de 256 bits, cumplimiento RGPD.',
    highlight: false,
  },
  {
    icon: Smartphone,
    title: 'Acceso multiplataforma',
    description: 'Compatible con web, móvil y tablet. Sin instalaciones.',
    highlight: false,
  },
  {
    icon: Headphones,
    title: 'Soporte profesional',
    description: 'Atención personalizada en español. Respuesta en menos de 2 horas.',
    highlight: false,
  },
];

const comparisonRows = [
  { feature: 'Pensado para autónomos y pymes de Navarra', them: false, us: true },
  { feature: 'Huella digital encadenada en cada factura', them: 'Según programa', us: true },
  { feature: 'Código QR de verificación', them: 'Según programa', us: true },
  { feature: 'Gratis hasta el 30 de junio de 2027 (plazas limitadas)', them: false, us: true },
  { feature: 'Sin instalación requerida', them: false, us: true },
  { feature: 'Migración asistida desde otros programas (bajo petición)', them: false, us: true },
  { feature: 'Soporte técnico incluido', them: 'Coste adicional', us: true },
];

// Machine-readable version of the comparison table — the visual cells use
// icons, so crawlers get this plus the sr-only text in each cell.
const comparisonTableJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Table',
  name: `Comparativa: ${brandConfig.app.name} frente a software tradicional`,
  about:
    'Comparativa de programas de facturación para Navarra: huella digital encadenada, código QR, instalación, migración, soporte y precio.',
  description: `${brandConfig.app.name} está pensado para autónomos y pymes de Navarra e incluye huella digital encadenada y código QR en cada factura, sin instalación y gratis hasta el 30 de junio de 2027.`,
};

const faqs = [
  {
    q: '¿El acceso gratuito tiene plazas limitadas?',
    a: `Sí. Ofrecemos acceso gratuito hasta el 30 de junio de 2027 a las primeras ${PLAZAS_CONFIG.total.toLocaleString('es-ES')} inscripciones. Una vez alcanzado el límite, el período gratuito dejará de estar disponible para nuevos usuarios.`,
  },
  {
    q: '¿Qué obligaciones fiscales tienen los autónomos en Navarra?',
    a: 'Con carácter general, si tributas en Navarra presentas tus impuestos ante la Hacienda Foral y no ante la AEAT. Por ejemplo, el IVA trimestral se declara con el modelo F-69. Además, debes emitir facturas con todos sus datos, numerarlas de forma correlativa y conservarlas.',
  },
  {
    q: `¿Cuánto cuesta ${brandConfig.app.name} después del 30 de junio de 2027?`,
    a: `Plan Starter (hasta 60 facturas/año): ${formatPrice(PRICING.starter.monthly)}€/mes o ${formatPrice(PRICING.starter.annualMonthly)}€/mes anual. Plan PRO (facturas ilimitadas): ${formatPrice(PRICING.pro.monthly)}€/mes o ${formatPrice(PRICING.pro.annualMonthly)}€/mes anual. Sin permanencia.`,
  },
  {
    q: '¿Necesito un software certificado para facturar en Navarra?',
    a: 'No hemos localizado ninguna norma foral en vigor que lo exija. NaTicket está en desarrollo y sin fecha oficial, y VeriFactu no se aplica, con carácter general, a quien tributa en Navarra.',
  },
  {
    q: `¿${brandConfig.app.name} está adaptado a la Hacienda Foral de Navarra?`,
    a: `${brandConfig.app.name} está pensado para autónomos y pymes de Navarra: tú eliges el IVA y la retención de cada factura y el programa calcula los totales. ${INVOICE_RECORD_TODAY}`,
  },
  {
    q: '¿Es posible migrar facturas desde otro software?',
    a: 'Sí. Tú mismo importas clientes y productos desde una plantilla de Excel. Las facturas y demás datos de Holded u otros programas los migra nuestro equipo bajo petición y sin coste: escríbenos y nos encargamos.',
  },
  {
    q: '¿Se requieren conocimientos de contabilidad?',
    a: `No. ${brandConfig.app.name} está diseñado para profesionales sin formación contable. Creas la factura en menos de 60 segundos y el programa calcula los totales y asigna la numeración.`,
  },
  FORAL_FAQ.verifactu,
  FORAL_FAQ.naticketWhat,
  FORAL_FAQ.naticketWhen,
  FORAL_FAQ.naticketReady,
];

const trustBadges = [
  { icon: CreditCard, text: 'Sin tarjeta al registrarte' },
  { icon: Clock, text: 'Activación inmediata' },
  { icon: Shield, text: 'Hecho para Navarra' },
  { icon: Lock, text: 'RGPD compliant' },
];

// ─────────────────────────────────────────────────────────────────────────────
// SEO — JSON-LD structured data
// ─────────────────────────────────────────────────────────────────────────────
const homepageFaqJsonLd = faqPageJsonLd(faqs);

const homepageOrganizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: brandConfig.app.name,
  url: brandConfig.app.url,
  description: 'Programa de facturación para autónomos y pymes de la Comunidad Foral de Navarra.',
  areaServed: [
    { '@type': 'AdministrativeArea', name: 'Comunidad Foral de Navarra' },
    { '@type': 'City', name: 'Pamplona' },
    { '@type': 'City', name: 'Tudela' },
    { '@type': 'City', name: 'Estella' },
    { '@type': 'City', name: 'Barañáin' },
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    availableLanguage: 'Spanish',
    areaServed: 'ES-NC',
  },
  knowsAbout: [
    'Hacienda Foral de Navarra',
    'Facturación para autónomos',
    'VeriFactu',
    'NaTicket',
    'Facturación electrónica',
    'Convenio Económico de Navarra',
  ],
};

const homepageSoftwareJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: brandConfig.app.name,
  applicationCategory: 'BusinessApplication',
  applicationSubCategory: 'Accounting',
  operatingSystem: 'Web, iOS, Android',
  description: brandConfig.app.description,
  url: brandConfig.app.url,
  inLanguage: 'es',
  offers: [
    {
      '@type': 'Offer',
      name: 'Plan Gratuito — hasta el 30 de junio de 2027',
      price: '0',
      priceCurrency: 'EUR',
      availability: 'https://schema.org/LimitedAvailability',
      url: `${brandConfig.app.url}/registro`,
    },
    {
      '@type': 'Offer',
      name: 'Plan Starter',
      price: String(PRICING.starter.monthly),
      priceCurrency: 'EUR',
      availability: 'https://schema.org/InStock',
      url: `${brandConfig.app.url}/precios`,
    },
    {
      '@type': 'Offer',
      name: 'Plan PRO',
      price: String(PRICING.pro.monthly),
      priceCurrency: 'EUR',
      availability: 'https://schema.org/InStock',
      url: `${brandConfig.app.url}/precios`,
    },
  ],
  featureList: [
    'Huella digital encadenada en cada factura',
    'Código QR de verificación',
    'Facturación en menos de 60 segundos',
    'Gestión de clientes y presupuestos',
    'PDF profesional personalizable',
    'Acceso multiplataforma (web, móvil, tablet)',
    'Importación de clientes y productos desde Excel y migración asistida bajo petición',
    'Soporte en español en menos de 2 horas',
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// SEO — Metadata
// ─────────────────────────────────────────────────────────────────────────────
export const nafacturaHomeMetadata: Metadata = {
  title: `Software de facturación Navarra 2027 | Gratis | ${brandConfig.app.name}`,
  description:
    'Programa de facturación para autónomos y pymes de Navarra: facturas en un minuto, IVA e IRPF calculados y código QR. Gratis hasta el 30 de junio de 2027, sin tarjeta.',
  alternates: {
    canonical: brandConfig.app.url,
  },
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    url: brandConfig.app.url,
    title: `Software de facturación Navarra 2027 | Gratis | ${brandConfig.app.name}`,
    description:
      'Programa de facturación para autónomos y pymes de Navarra: facturas en un minuto, IVA e IRPF calculados y código QR. Gratis hasta el 30 de junio de 2027, sin tarjeta.',
    siteName: brandConfig.app.name,
    images: [
      {
        url: `${brandConfig.app.url}${brandConfig.app.ogImage}`,
        width: 1200,
        height: 630,
        alt: `${brandConfig.app.name} — Software de facturación para autónomos navarros`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Software de facturación Navarra 2027 | Gratis | ${brandConfig.app.name}`,
    description:
      'Programa de facturación para autónomos y pymes de Navarra: facturas en un minuto, IVA e IRPF calculados y código QR. Gratis hasta el 30 de junio de 2027, sin tarjeta.',
    images: [`${brandConfig.app.url}${brandConfig.app.ogImage}`],
  },
  robots: { index: true, follow: true },
};

// ─────────────────────────────────────────────────────────────────────────────
// Small UI helpers
// ─────────────────────────────────────────────────────────────────────────────
function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white ${className}`}>{children}</div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page Component
// ─────────────────────────────────────────────────────────────────────────────
// NaFactura keeps its own launch counter from brand config (out of scope of the real counter).
const launchSlots = buildSignupSlots(PLAZAS_CONFIG.ocupadas);

export function NafacturaHomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageOrganizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageFaqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageSoftwareJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(comparisonTableJsonLd) }}
      />
      <SiteHeader />

      <main className="flex-1">
        {/* ══ SECTION 1 — HERO ══ */}
        <div className="flex min-h-[calc(100vh-4rem)] flex-col">
          <section className="flex flex-1 items-center bg-white">
            <div className="mx-auto w-full max-w-4xl px-4 py-12 text-center">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                </span>
                Hecho para Navarra
              </div>
              <div className="mb-7 ml-2 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700">
                <Layers className="h-4 w-4" />
                Guía de NaTicket
              </div>

              <h1
                data-speakable
                className="mb-6 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl md:text-6xl"
              >
                Software de facturación para{' '}
                <span className="relative whitespace-nowrap text-red-600">
                  autónomos navarros
                  <svg
                    className="absolute -bottom-2 left-0 w-full"
                    viewBox="0 0 300 12"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 9 C75 3, 225 3, 298 9"
                      stroke="#dc2626"
                      strokeWidth="3"
                      strokeLinecap="round"
                      opacity="0.4"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mx-auto mb-8 max-w-2xl text-lg text-slate-500 sm:text-xl">
                Crea tus facturas en menos de un minuto, con el IVA y el IRPF calculados, numeración
                automática y código QR. Pensado para quien tributa en la{' '}
                <strong className="text-slate-800">Hacienda Foral de Navarra</strong>.
              </p>

              <div
                className="mx-auto mb-8 max-w-md rounded-2xl px-6 py-5"
                style={{
                  backgroundColor: brandConfig.colors.highlight,
                  border: `1px solid ${brandConfig.colors.highlightBorder}`,
                }}
              >
                <div className="flex items-center justify-center gap-2">
                  <Sparkles className="h-5 w-5 text-white" />
                  <span className="text-base font-bold text-white">
                    Gratis hasta el 30 de junio de 2027
                  </span>
                </div>
              </div>

              <div className="mb-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/registro"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-8 text-base font-bold text-white shadow-lg transition-all hover:bg-red-700 hover:shadow-xl sm:w-auto"
                >
                  Empezar gratis ahora
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#como-funciona"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-8 text-base font-semibold text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 sm:w-auto"
                >
                  Ver cómo funciona
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500">
                {trustBadges.map(({ icon: Icon, text }) => (
                  <span key={text} className="flex items-center gap-1.5">
                    <Icon className="h-4 w-4 text-red-500" />
                    {text}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* ══ AGENCY BANNER ══ */}
          <section className="py-6" style={{ backgroundColor: brandConfig.colors.highlight }}>
            <div className="mx-auto max-w-5xl px-4">
              <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
                <div className="flex items-start gap-4">
                  <div
                    className="flex-shrink-0 rounded-xl p-3"
                    style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
                  >
                    <Building2 className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <p
                      className="text-xs font-bold uppercase tracking-widest"
                      style={{ color: 'rgba(255,255,255,0.6)' }}
                    >
                      Para asesorías y gestorías navarras
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                      ¿Gestionas la facturación de varios clientes navarros?
                    </h3>
                    <p className="mt-1 text-sm" style={{ color: 'rgba(255,255,255,0.8)' }}>
                      Panel centralizado para facturar en nombre de cada uno de tus autónomos, con
                      su NIF y su serie. Completamente gratis para asesorías.
                    </p>
                  </div>
                </div>
                <Link
                  href="/software-para-asesorias"
                  className="inline-flex flex-shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3 text-base font-bold shadow-lg transition-all hover:bg-slate-100 hover:shadow-xl"
                  style={{ color: brandConfig.colors.highlight }}
                >
                  Ver solución para asesorías
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>
        </div>

        {/* ══ SECTION 2 — STATS ══ */}
        <HomeAnimatedStats slots={launchSlots} />

        {/* ══ SECTION 3 — VERIFACTU AND NATICKET TODAY ══ */}
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-4xl px-4">
            <h2 className="mb-10 text-center text-3xl font-bold text-slate-900 sm:text-4xl">
              VeriFactu y NaTicket: qué te afecta hoy en Navarra
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              {[
                { ...FORAL_FAQ.verifactu, href: '/verifactu', cta: 'VeriFactu en Navarra' },
                { ...FORAL_FAQ.naticketWhen, href: '/naticket', cta: 'Guía de NaTicket' },
              ].map(({ q, a, href, cta }) => (
                <Card key={href} className="p-6">
                  <h3 className="mb-3 text-lg font-bold text-slate-900">{q}</h3>
                  <p className="mb-4 text-sm leading-relaxed text-slate-500">{a}</p>
                  <Link href={href} className="text-sm font-semibold text-red-600 hover:underline">
                    {cta} →
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* ══ SECTION 4 — HOW IT WORKS ══ */}
        <section
          id="como-funciona"
          className="border-y border-slate-100 bg-slate-50 py-16 md:py-24"
        >
          <div className="mx-auto max-w-5xl px-4">
            <div className="mb-4 text-center">
              <span className="mb-4 inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                Proceso simplificado
              </span>
              <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
                Tu factura lista en tres pasos
              </h2>
            </div>
            <p className="mx-auto mb-12 max-w-2xl text-center text-slate-500">
              Sin conocimientos técnicos. Sin configuraciones complejas.
            </p>
            <div className="relative grid gap-8 md:grid-cols-3">
              <div
                className="absolute left-[16.67%] right-[16.67%] top-10 hidden h-px bg-slate-200 md:block"
                aria-hidden="true"
              />
              {steps.map((step) => (
                <div key={step.num} className="relative flex flex-col items-center text-center">
                  <div className="relative z-10 mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white shadow-sm">
                    <step.icon className="h-8 w-8 text-red-600" />
                    <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
                      {step.num.replace('0', '')}
                    </span>
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-slate-900">{step.title}</h3>
                  <p className="text-sm text-slate-500">{step.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-12 text-center">
              <Link
                href="/registro"
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-8 py-3.5 text-base font-bold text-white shadow-sm transition-all hover:bg-red-700 hover:shadow-md"
              >
                Empezar gratis ahora
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ══ SECTION 5 — FEATURES ══ */}
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mb-4 text-center">
              <span className="mb-4 inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                Funcionalidades
              </span>
              <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
                Todo lo que necesitas para facturar
              </h2>
            </div>
            <p className="mx-auto mb-12 max-w-2xl text-center text-slate-500">
              Diseñado para autónomos y pymes navarros.
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => (
                <Card
                  key={f.title}
                  className={`border-2 p-6 transition-all duration-200 hover:shadow-md ${
                    f.highlight
                      ? 'border-red-200 bg-red-50/30 ring-1 ring-red-100'
                      : 'hover:border-slate-300'
                  }`}
                >
                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${
                      f.highlight ? 'bg-red-100' : 'bg-slate-100'
                    }`}
                  >
                    <f.icon
                      className={`h-6 w-6 ${f.highlight ? 'text-red-600' : 'text-slate-600'}`}
                    />
                  </div>
                  <h3 className="mb-2 font-bold text-slate-900">{f.title}</h3>
                  <p className="text-sm text-slate-500">{f.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* ══ SECTION 6 — HACIENDA NAVARRA CONTEXT ══ */}
        <section className="border-y border-slate-100 bg-slate-50 py-16 md:py-24">
          <div className="mx-auto max-w-4xl px-4">
            <div className="mb-8 text-center">
              <span className="mb-4 inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                Información normativa
              </span>
              <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
                ¿Qué obligaciones fiscales tienen los autónomos navarros?
              </h2>
            </div>
            <div className="space-y-4 text-slate-500">
              <p>
                Navarra gestiona sus propios impuestos en virtud del{' '}
                <strong className="text-slate-800">Convenio Económico</strong>. Con carácter
                general, si tributas en Navarra presentas el IVA y el IRPF ante la{' '}
                <strong className="text-slate-800">Hacienda Foral</strong>, no ante la AEAT.
              </p>
              <p>
                En tus facturas, lo importante es lo de siempre: todos los datos fiscales,
                numeración correlativa, los impuestos correctos y conservarlas ordenadas.{' '}
                {brandConfig.app.name} te ayuda con la numeración, los cálculos y el archivo.
              </p>
            </div>
            <div className="mt-10 space-y-6">
              <div>
                <h3 className="mb-2 text-lg font-bold text-slate-900">{FORAL_FAQ.sending.q}</h3>
                <p className="text-sm leading-relaxed text-slate-500">{FORAL_FAQ.sending.a}</p>
              </div>
              <div>
                <h3 className="mb-2 text-lg font-bold text-slate-900">
                  {FORAL_FAQ.naticketReady.q}
                </h3>
                <p className="text-sm leading-relaxed text-slate-500">
                  {FORAL_FAQ.naticketReady.a}
                </p>
              </div>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/naticket"
                  className="text-sm font-semibold text-red-600 hover:underline"
                >
                  Guía NaTicket →
                </Link>
                <Link
                  href="/verifactu"
                  className="text-sm font-semibold text-red-600 hover:underline"
                >
                  VeriFactu en Navarra →
                </Link>
                <Link
                  href="/mejor-software-facturacion-navarra"
                  className="text-sm font-semibold text-red-600 hover:underline"
                >
                  Comparativa software Navarra →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ══ SECTION 7 — OFFER ══ */}
        <section id="registro" className="py-16 md:py-24">
          <div className="mx-auto max-w-3xl px-4">
            <Card className="overflow-hidden border-2 border-red-200">
              <div className="bg-gradient-to-br from-red-50 via-white to-transparent p-8 text-center md:p-12">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800">
                  <Clock className="h-4 w-4" />
                  Oferta limitada a {PLAZAS_CONFIG.total.toLocaleString('es-ES')} inscripciones
                </div>
                <h2 className="mb-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                  Gratis hasta el 30 de junio de 2027
                </h2>
                <p className="mb-2 text-lg font-bold text-red-600">Sin tarjeta al registrarte</p>
                <p className="mb-6 text-slate-500">
                  Accede a todas las funcionalidades sin coste. Reservado para los primeros{' '}
                  {PLAZAS_CONFIG.total.toLocaleString('es-ES')} profesionales navarros.
                </p>
                <div className="mb-8 grid gap-4 sm:grid-cols-3">
                  {[
                    { icon: Clock, value: '30 junio 2027', label: 'Acceso completo gratis hasta' },
                    { icon: CreditCard, value: '0€', label: 'Sin tarjeta al registrarte' },
                    {
                      icon: TrendingUp,
                      value: `desde ${formatPrice(PRICING.starter.annualMonthly)}€`,
                      label: 'Starter o PRO · por mes (pago anual)',
                    },
                  ].map(({ icon: Icon, value, label }) => (
                    <div
                      key={label}
                      className="rounded-xl border border-slate-100 bg-white p-4 text-center"
                    >
                      <Icon className="mx-auto mb-2 h-5 w-5 text-red-600" />
                      <div className="text-2xl font-extrabold text-slate-900">{value}</div>
                      <p className="text-xs text-slate-400">{label}</p>
                    </div>
                  ))}
                </div>
                <div className="mb-4 grid gap-3 text-left sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-800">Plan Starter</p>
                      <span className="text-base font-extrabold text-slate-700">
                        {formatPrice(PRICING.starter.monthly)}€
                        <span className="text-xs font-normal text-slate-400">/mes</span>
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {[
                        { text: 'Hasta 60 facturas al año', ok: true },
                        { text: 'PDF, envío por email y app móvil', ok: true },
                        { text: 'Importación de clientes y productos desde Excel', ok: true },
                        { text: 'Huella digital y código QR en cada factura', ok: true },
                      ].map(({ text, ok }) => (
                        <li key={text} className="flex items-center gap-2 text-xs">
                          {ok ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green-500" />
                          ) : (
                            <X className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                          )}
                          <span className={ok ? 'text-slate-600' : 'text-slate-400'}>{text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border-2 border-red-200 bg-red-50/50 p-4">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-800">Plan PRO</p>
                        <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          Sin límite de facturas
                        </span>
                      </div>
                      <span className="text-base font-extrabold text-slate-700">
                        {formatPrice(PRICING.pro.monthly)}€
                        <span className="text-xs font-normal text-slate-400">/mes</span>
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {[
                        'Todo lo del plan Starter',
                        'Facturas ilimitadas',
                        'Gestión de gastos',
                        'Informes',
                      ].map((text) => (
                        <li key={text} className="flex items-center gap-2 text-xs">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-red-600" />
                          <span className="text-slate-600">{text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <p className="mb-8 text-center text-xs text-slate-400">
                  Puedes elegir o cambiar de plan en cualquier momento.{' '}
                  <Link href="/precios" className="font-semibold text-red-600 hover:underline">
                    Ver precios completos →
                  </Link>
                </p>
                <Link
                  href="/registro"
                  className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-10 text-base font-bold text-white shadow-lg transition-all hover:bg-red-700 hover:shadow-xl sm:w-auto"
                >
                  Empezar gratis ahora
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <p className="mt-4 text-sm text-slate-400">
                  Registro en 2 minutos · Solo se requiere email · Sin compromiso
                </p>
              </div>
            </Card>
          </div>
        </section>

        {/* ══ SECTION 8 — COMPARISON ══ */}
        <section className="border-y border-slate-100 bg-slate-50 py-16 md:py-24">
          <div className="mx-auto max-w-3xl px-4">
            <div className="mb-4 text-center">
              <span className="mb-4 inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                Comparativa
              </span>
              <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
                ¿En qué se diferencia de un programa tradicional?
              </h2>
            </div>
            <p className="mx-auto mb-10 max-w-xl text-center text-slate-500">
              Compara lo que incluye {brandConfig.app.name} con un programa de facturación de los de
              instalar en el ordenador.
            </p>
            <Card className="overflow-hidden border-2 border-slate-200">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-4 py-4 text-left font-bold text-slate-700">
                        Característica
                      </th>
                      <th className="px-4 py-4 text-center font-bold text-slate-400">
                        Software tradicional
                      </th>
                      <th className="px-4 py-4 text-center font-bold text-red-600">
                        {brandConfig.app.name}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonRows.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-slate-100 last:border-0 ${i % 2 === 0 ? '' : 'bg-slate-50/50'}`}
                      >
                        <td className="px-4 py-3 font-medium text-slate-700">{row.feature}</td>
                        <td className="px-4 py-3 text-center">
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
                              <X aria-hidden="true" className="mx-auto h-5 w-5 text-slate-300" />
                              <span className="sr-only">No</span>
                            </>
                          )}
                        </td>
                        <td className="bg-red-50/30 px-4 py-3 text-center">
                          <CheckCircle2
                            aria-hidden="true"
                            className="mx-auto h-5 w-5 text-red-600"
                          />
                          <span className="sr-only">Sí</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <p className="mx-auto mt-6 max-w-2xl text-center text-sm leading-relaxed text-slate-500">
              En síntesis: {brandConfig.app.name} incluye huella digital encadenada y código QR en
              cada factura, sin instalación, con migración asistida bajo petición y soporte técnico
              sin coste adicional, y gratis hasta el 30 de junio de 2027.
            </p>
          </div>
        </section>

        {/* ══ SECTION 9 — TESTIMONIALS ══ */}
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mb-4 text-center">
              <span className="mb-4 inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                Testimonios
              </span>
              <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
                Lo que dicen autónomos navarros
              </h2>
            </div>
            <p className="mx-auto mb-12 max-w-xl text-center text-slate-500">
              Profesionales de Navarra confían en {brandConfig.app.name}
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <Card key={t.name} className="border-2 border-slate-200 p-6">
                  <div className="mb-4 flex">
                    {Array.from({ length: t.stars }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <blockquote className="mb-6 text-sm leading-relaxed text-slate-500">
                    &ldquo;{t.text}&rdquo;
                  </blockquote>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-red-700">
                      {t.initials}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{t.name}</div>
                      <div className="text-xs text-slate-400">
                        {t.role} · {t.location}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* ══ SECTION 10 — FAQ ══ */}
        <section className="border-y border-slate-100 bg-slate-50 py-16 md:py-24">
          <div className="mx-auto max-w-3xl px-4">
            <div className="mb-4 text-center">
              <span className="mb-4 inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                Preguntas frecuentes
              </span>
              <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
                Dudas habituales sobre {brandConfig.app.name} y Hacienda Navarra
              </h2>
            </div>
            <p className="mx-auto mb-10 max-w-xl text-center text-slate-500">
              Resolvemos las consultas más frecuentes de autónomos y pymes navarros
            </p>
            <HomeFaqAccordion faqs={faqs} />
          </div>
        </section>

        {/* ══ SECTION 11 — FINAL CTA ══ */}
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-2xl px-4 text-center">
            <h2 className="mb-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Reserva tu acceso gratuito ahora
            </h2>
            <p className="mb-8 text-lg text-slate-500">
              Únete a los primeros profesionales navarros que facturan con {brandConfig.app.name}.
              <br />
              Gratis hasta el 30 de junio de 2027. Sin tarjeta al registrarte. Sin compromiso.
            </p>
            <Link
              href="/registro"
              className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-10 text-base font-bold text-white shadow-lg transition-all hover:bg-red-700 hover:shadow-xl sm:w-auto"
            >
              Empezar gratis ahora
              <ArrowRight className="h-4 w-4" />
            </Link>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-red-600" />
                Gratis hasta el 30 de junio de 2027
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-red-600" />
                Sin tarjeta al registrarte
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-red-600" />
                Activación inmediata
              </span>
            </div>
          </div>
        </section>
      </main>

      <RelatedLinksSection
        title="Guías para autónomos navarros"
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
            href: '/alternativa-holded-navarra',
            label: 'Alternativa a Holded',
            description: 'Por qué los autónomos navarros prefieren NaFactura a Holded',
          },
          {
            href: '/mejor-software-facturacion-navarra',
            label: 'Mejor software Navarra 2027',
            description: 'Comparativa de los 4 mejores programas para autónomos navarros',
          },
          {
            href: '/software-facturacion-pamplona',
            label: 'Software para Pamplona',
            description: 'Especializado para autónomos de la capital de Navarra',
          },
          {
            href: '/funcionalidades',
            label: 'Todas las funcionalidades',
            description: 'Facturación, clientes, presupuestos, PDF y dashboard para navarros',
          },
        ]}
      />

      <FooterLanding />
      <HomeStickyCtaBanner slots={launchSlots} />
    </div>
  );
}
