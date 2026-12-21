import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { brandConfig } from '@easyfactura/brand-config';
import { FORAL_FAQ } from '@/lib/navarra-foral';

/**
 * Homepage section that links to the Navarra tax guides.
 * Each link text is the search its page targets (docs/seo, task T3): keep them aligned
 * with the page titles.
 */
const TAX_GUIDES = [
  {
    href: '/iva-trimestral-navarra-f69',
    label: 'IVA trimestral en Navarra (F-69)',
    description:
      'Quién lo presenta, plazos de cada trimestre y cómo presentarlo en Hacienda Foral.',
  },
  {
    href: '/modelo-130-navarra',
    label: 'Modelo 130 en Navarra',
    description: 'El IRPF trimestral del autónomo: quién lo presenta, porcentajes y plazos.',
  },
  {
    href: '/naticket',
    label: 'NaTicket en Navarra',
    description: 'Qué se sabe del sistema que prepara la Hacienda Foral y qué falta por concretar.',
  },
  {
    href: '/verifactu',
    label: 'VeriFactu en Navarra',
    description: 'A quién se aplica y por qué, en general, no obliga si tributas en Navarra.',
  },
] as const;

const FORAL_ANSWERS = [FORAL_FAQ.sending, FORAL_FAQ.naticketReady] as const;

export function NavarraTaxGuidesSection() {
  return (
    <section className="border-y border-slate-100 bg-slate-50 py-16 md:py-24">
      <div className="mx-auto max-w-4xl px-4">
        <div className="mb-8 text-center">
          <span className="mb-4 inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
            Información normativa
          </span>
          <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
            Tus impuestos en Navarra
          </h2>
        </div>
        <TaxIntro />
        <TaxGuideLinks />
        <div className="mt-10 space-y-6">
          {FORAL_ANSWERS.map(({ q, a }) => (
            <div key={q}>
              <h3 className="mb-2 text-lg font-bold text-slate-900">{q}</h3>
              <p className="text-sm leading-relaxed text-slate-500">{a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TaxIntro() {
  return (
    <div className="space-y-4 text-slate-500">
      <p>
        Navarra gestiona sus propios impuestos en virtud del{' '}
        <strong className="text-slate-800">Convenio Económico</strong>. Con carácter general, si
        tributas en Navarra presentas el IVA y el IRPF ante la{' '}
        <strong className="text-slate-800">Hacienda Foral</strong>, no ante la AEAT.
      </p>
      <p>
        En tus facturas, lo importante es lo de siempre: todos los datos fiscales, numeración
        correlativa, los impuestos correctos y conservarlas ordenadas. {brandConfig.app.name} te
        ayuda con la numeración, los cálculos y el archivo.
      </p>
    </div>
  );
}

function TaxGuideLinks() {
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2">
      {TAX_GUIDES.map(({ href, label, description }) => (
        <li key={href}>
          <Link
            href={href}
            className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-red-200 hover:shadow-md"
          >
            <span className="mb-2 flex items-start justify-between gap-2 font-bold text-slate-900 group-hover:text-red-600">
              {label}
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            </span>
            <span className="text-sm leading-relaxed text-slate-500">{description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
