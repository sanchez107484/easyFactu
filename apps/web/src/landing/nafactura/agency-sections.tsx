import { CheckCircle2 } from 'lucide-react';
import { brandConfig } from '@easyfactura/brand-config';

const BEFORE = [
  'Abres un Excel diferente para cada cliente',
  'Copias datos a mano cada vez',
  'Mandas el PDF por email o WhatsApp',
  'Es fácil repetir un número o saltarse uno',
  'Buscar una factura antigua lleva un buen rato',
  'Cada cliente tiene su propio desorden',
];

const AFTER = [
  'Un solo panel con todos tus clientes navarros',
  'Cambias de NIF en un clic',
  'Emites la factura en menos de un minuto',
  'Numeración, totales y código QR automáticos',
  'Tus clientes no tienen que tocar nada',
  'Todas las facturas, ordenadas y exportables',
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Crea tu cuenta de asesoría',
    description:
      'Regístrate con el email de tu despacho en menos de 2 minutos. Sin tarjeta y sin permanencia. Para las asesorías es gratis para siempre.',
  },
  {
    step: '02',
    title: 'Da de alta a tus clientes navarros',
    description:
      'Añade a cada autónomo con su nombre, NIF y datos fiscales. Si un cliente ya usa NaFactura, le invitas por email y te vinculas a su cuenta.',
  },
  {
    step: '03',
    title: 'Emite sus facturas',
    description:
      'Eliges el cliente, introduces los datos y confirmas. El programa calcula los totales, asigna el número de su serie y genera el PDF con código QR.',
  },
];

const TESTIMONIALS = [
  {
    initials: 'MI',
    name: 'Mikel Iraizoz',
    role: 'Asesor freelance · Pamplona',
    quote:
      'Llevaba tiempo preocupado por cumplir con Hacienda Navarra. Con NaFactura me despreocupé en minutos. Mis 35 clientes reciben sus facturas igual que siempre, pero ahora con NaTicket incluido.',
  },
  {
    initials: 'LM',
    name: 'Laura Millán',
    role: 'Asesoría · Tudela',
    quote:
      'Mis clientes son hosteleros y comerciantes. No saben qué es un hash ni les hace falta. Yo gestiono todo desde el panel, ellos reciben el PDF igual que siempre. El cambio fue transparente.',
  },
  {
    initials: 'JM',
    name: 'Javier Martínez',
    role: 'Gestoría · Estella',
    quote:
      'Lo mejor es el panel central. De un vistazo veo todos mis clientes, qué facturas tienen pendientes y quién tiene alertas. Antes tardaba media mañana en tener esa información.',
  },
];

function ComparisonList({
  title,
  items,
  isAfter,
}: {
  title: string;
  items: string[];
  isAfter: boolean;
}) {
  const tone = isAfter
    ? 'border-green-100 bg-green-50 dark:border-green-900/50 dark:bg-green-950/20'
    : 'border-red-100 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20';
  return (
    <div className={`rounded-2xl border p-6 ${tone}`}>
      <h3
        className={`mb-4 text-base font-bold ${isAfter ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}
      >
        {title}
      </h3>
      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item}
            className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300"
          >
            {isAfter ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
            ) : (
              <span className="mt-0.5 text-red-500">×</span>
            )}
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AgencyBeforeAfter() {
  return (
    <section className="bg-white py-20 dark:bg-gray-950 md:py-28">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-12 text-center">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-red-600 dark:text-red-400">
            La situación que conoces
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
            ¿Haces tú las facturas de tus clientes? Hazlo desde un solo sitio
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
            Tienes 30, 40, quizás 50 autónomos en cartera: agricultores, hosteleros, comerciantes de
            Pamplona y de los pueblos de Navarra. Cuando llega fin de mes, eres tú quien abre el
            Excel, rellena la factura y la manda por email. Funciona, pero te quita horas cada mes.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <ComparisonList title="Cómo es ahora" items={BEFORE} isAfter={false} />
          <ComparisonList title={`Cómo es con ${brandConfig.app.name}`} items={AFTER} isAfter />
        </div>
      </div>
    </section>
  );
}

export function AgencyHowItWorks() {
  return (
    <section id="como-funciona" className="py-20 md:py-28">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-16 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
            En marcha en 3 pasos
          </h2>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Sin instalar nada y sin formación.
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {HOW_IT_WORKS.map((step) => (
            <div
              key={step.step}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="mb-4 text-4xl font-black text-red-100 dark:text-red-900">
                {step.step}
              </div>
              <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                {step.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AgencyTestimonials() {
  return (
    <section className="bg-gray-50 py-20 dark:bg-gray-900/50 md:py-28">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-12 text-center">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-red-600 dark:text-red-400">
            Lo que dicen las asesorías navarras
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
            Despachos que ya facturan por sus clientes con {brandConfig.app.name}
          </h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.initials}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="mb-3 text-lg text-amber-400">★★★★★</div>
              <blockquote className="mb-4 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                “{t.quote}”
              </blockquote>
              <figcaption className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-50 text-sm font-bold text-red-600 dark:bg-red-950 dark:text-red-400">
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{t.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{t.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
