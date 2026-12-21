import { ArrowRight, CheckCircle2, Info, MailCheck, XCircle } from 'lucide-react';
import {
  INSTALLMENT_DEADLINE_SHIFT_NOTE,
  INSTALLMENT_MODALITIES,
  INSTALLMENT_QUARTER_DEADLINES,
  INSTALLMENT_RATE_SCALE,
  INSTALLMENTS_SOURCES,
} from '@/lib/navarra-income-tax-installments';

const MUST_FILE = [
  'Autónomos que tributan en Navarra con una actividad empresarial o profesional.',
  'Socios de comunidades de bienes y sociedades civiles sin personalidad jurídica, cada uno por su parte.',
  'Quien empieza su actividad: el primer año y el siguiente, aunque salga a cero.',
];

const NEED_NOT_FILE = [
  'Con la primera modalidad, si tus rendimientos netos del penúltimo año no superaron 6.500 €.',
  'Con la primera modalidad, si el pago del trimestre sale por debajo de 100 € o no sale nada a ingresar.',
  'Actividades agrícolas, ganaderas o forestales, de transporte de mercancías por carretera o de mudanzas sujetas a retención: no hacen pagos fraccionados.',
];

const FILING_STEPS = [
  'Suma los ingresos de tus facturas y resta tus gastos deducibles para saber tu rendimiento neto.',
  'Ten a mano las retenciones de IRPF que te han practicado tus clientes: se restan del pago.',
  'Entra en el trámite del 130 en navarra.es con certificado digital, DNI electrónico o Cl@ve.',
  'Rellena el formulario web. Si eliges la segunda modalidad, márcalo en el 130 del primer trimestre.',
  'Si sale a pagar, paga en línea, domicilia el pago, haz una transferencia o usa la carta de pago 717.',
];

const SECTION_TITLE = 'mb-8 text-3xl font-bold text-slate-900';
const CARD = 'rounded-2xl border border-slate-100 bg-white p-6 shadow-sm';

function CheckList({ items, isNegative }: { items: string[]; isNegative?: boolean }) {
  const Icon = isNegative ? XCircle : CheckCircle2;
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 text-slate-600">
          <Icon
            className={`mt-0.5 h-5 w-5 shrink-0 ${isNegative ? 'text-slate-400' : 'text-green-600'}`}
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

export function WhoFilesSection() {
  return (
    <section id="quien-presenta-130" className="border-y border-slate-100 bg-slate-50 py-16">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className={SECTION_TITLE}>¿Quién presenta el 130 en Navarra y quién no?</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div className={CARD}>
            <h3 className="mb-4 font-semibold text-slate-900">Lo presentan</h3>
            <CheckList items={MUST_FILE} />
          </div>
          <div className={CARD}>
            <h3 className="mb-4 font-semibold text-slate-900">No lo presentan</h3>
            <CheckList items={NEED_NOT_FILE} isNegative />
          </div>
        </div>
      </div>
    </section>
  );
}

export function ModalitiesSection() {
  return (
    <section id="modalidades-130" className="py-16">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className={SECTION_TITLE}>Las dos modalidades y el porcentaje que se paga</h2>
        <div className="mb-10 grid gap-6 md:grid-cols-2">
          {INSTALLMENT_MODALITIES.map((modality) => (
            <div key={modality.name} className={CARD}>
              <h3 className="mb-3 text-lg font-bold text-slate-900">{modality.name}</h3>
              <dl className="space-y-3 text-sm text-slate-600">
                <div>
                  <dt className="font-semibold text-slate-800">Se calcula con</dt>
                  <dd>{modality.base}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-800">Cómo se paga</dt>
                  <dd>{modality.payment}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-800">Cuándo se aplica</dt>
                  <dd>{modality.when}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
        <h3 className="mb-4 text-xl font-bold text-slate-900">
          Escala de porcentajes en Navarra (las dos modalidades)
        </h3>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-700">
                <th className="px-4 py-3 font-semibold">Rendimiento neto anual</th>
                <th className="px-4 py-3 font-semibold">Porcentaje</th>
              </tr>
            </thead>
            <tbody>
              {INSTALLMENT_RATE_SCALE.map((row) => (
                <tr key={row.netIncome} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 text-slate-600">{row.netIncome}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{row.rate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-slate-500">
          En la segunda modalidad, en los tres primeros trimestres lo que llevas ganado se eleva al
          año para saber qué porcentaje te toca. Del resultado se restan las retenciones y, en la
          segunda modalidad, lo pagado en los trimestres anteriores.
        </p>
      </div>
    </section>
  );
}

export function DeadlinesSection() {
  return (
    <section id="plazos-130" className="border-y border-slate-100 bg-slate-50 py-16">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="mb-4 text-3xl font-bold text-slate-900">Plazos del 130 por trimestre</h2>
        <p className="mb-8 text-slate-500">
          Son los mismos que los del IVA trimestral (F-69): los 20 primeros días del mes siguiente,
          con más margen en el segundo y el cuarto trimestre.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2">
          {INSTALLMENT_QUARTER_DEADLINES.map(({ quarter, deadline }) => (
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
          {INSTALLMENT_DEADLINE_SHIFT_NOTE}
        </p>
      </div>
    </section>
  );
}

export function ProposalSection() {
  return (
    <section id="propuesta-pagos-fraccionados" className="py-16">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className={SECTION_TITLE}>
          La propuesta de Hacienda Foral: el 130 que no tienes que presentar
        </h2>
        <div className={`${CARD} flex gap-4`}>
          <MailCheck className="mt-1 h-6 w-6 shrink-0 text-red-600" />
          <div className="space-y-3 text-slate-600">
            <p>
              Si puedes usar la primera modalidad, Hacienda Foral puede enviarte antes del 31 de
              marzo una propuesta con lo que te toca pagar en cada trimestre del año.
            </p>
            <p>
              <strong className="text-slate-900">Si estás de acuerdo, no presentas el 130.</strong>{' '}
              Se cobra el 25 % en tu cuenta el último día de cada plazo, y ese cobro cuenta como tu
              autoliquidación.
            </p>
            <p>
              Si la rechazas, presentas tú el 130 o el banco no hace el cargo, sales del sistema
              para ese trimestre, los siguientes y los años posteriores. Puedes pedir volver: si lo
              haces en enero o febrero, vale para ese mismo año.
            </p>
            <a
              href={INSTALLMENTS_SOURCES.proposalRejection.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-semibold text-red-600 hover:text-red-700"
            >
              Rechazar la propuesta o volver al sistema en navarra.es
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HowToSection() {
  return (
    <section id="como-presentar-130" className="border-y border-slate-100 bg-slate-50 py-16">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className={SECTION_TITLE}>Cómo presentar el 130, paso a paso</h2>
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
          href={INSTALLMENTS_SOURCES.procedure.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center gap-2 font-semibold text-red-600 hover:text-red-700"
        >
          Ir al trámite oficial del 130 en navarra.es
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
