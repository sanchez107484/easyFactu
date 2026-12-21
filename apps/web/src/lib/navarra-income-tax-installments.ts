import type { FaqItem } from '@/lib/navarra-foral';

/**
 * Single source of truth for the Navarra quarterly income tax payment (modelo 130) guide.
 *
 * Every figure here comes from navarra.es: the modelo 130 online procedure page,
 * Orden Foral 40/2009 (the form), Orden Foral 41/2009 (Hacienda's payment proposals),
 * articles 92 and 93 of the IRPF regulation (DF 174/1999) and the tax calendar.
 * Navarra's rules differ from the State's: never mix in AEAT figures.
 */

/** Last time the sources below were checked. */
export const INSTALLMENTS_REVIEWED_AT = {
  iso: '2026-12-21',
  label: '21 de diciembre de 2026',
} as const;

export const INSTALLMENTS_SOURCES = {
  procedure: {
    name: 'Gobierno de Navarra: trámite de los pagos fraccionados del IRPF (modelo 130)',
    url: 'https://www.navarra.es/es/tramites/on/-/line/Pagos-fraccionados-IRPF-y-pagos-on-line',
  },
  order: {
    name: 'Orden Foral 40/2009, que aprueba el modelo 130',
    url: 'https://www.navarra.es/es/web/normativa-hacienda/-/modelo-130.-autoliquidaci%C3%B3n-pagos-fraccionados-of-40/2009-de-18-de-marzo-',
  },
  regulation: {
    name: 'Reglamento del IRPF de Navarra (Decreto Foral 174/1999), artículos 92 y 93',
    url: 'https://www.navarra.es/es/web/normativa-hacienda/-/reglamento-del-impuesto-sobre-la-renta-de-las-personas-f%C3%ADsicas-df-174/1999-de-24-de-mayo-',
  },
  proposalOrder: {
    name: 'Orden Foral 41/2009, sobre las propuestas de pagos fraccionados',
    url: 'https://www.navarra.es/es/web/normativa-hacienda/-/env%C3%ADo-y-domiciliaci%C3%B3n-de-propuesta-de-autoliquidaci%C3%B3n-pago-fraccionado-of-41/2009-de-18-de-marzo-',
  },
  proposalRejection: {
    name: 'Gobierno de Navarra: rechazo y revocación del rechazo de la propuesta',
    url: 'https://www.navarra.es/es/tramites/on/-/line/Rechazo-y-revocacion-de-rechazo-de-propuesta-de-autoliquidacion-del-pago-fraccionado-a-cuenta-del-IRPF',
  },
  calendar: {
    name: 'Hacienda Foral de Navarra: calendario fiscal',
    url: 'https://www.navarra.es/es/hacienda/calendario-fiscal',
  },
} as const;

/** Rate scale of article 92 of the regulation, the same for both modalities. */
export const INSTALLMENT_RATE_SCALE = [
  { netIncome: 'De 6.500 a 12.000 €', rate: '6 %' },
  { netIncome: 'De 12.000,01 a 24.000 €', rate: '12 %' },
  { netIncome: 'De 24.000,01 a 36.000 €', rate: '18 %' },
  { netIncome: 'Más de 36.000 €', rate: '24 %' },
] as const;

export const INSTALLMENT_MODALITIES = [
  {
    name: 'Primera modalidad',
    base: 'Los rendimientos netos de tus actividades del penúltimo año.',
    payment:
      'Se aplica el porcentaje de la escala, se restan las retenciones de ese año y el resultado se paga en cuatro partes iguales.',
    when: 'Se aplica sola desde el tercer año de actividad, salvo que elijas la segunda.',
  },
  {
    name: 'Segunda modalidad',
    base: 'Los rendimientos netos del año en curso, desde el 1 de enero hasta el final del trimestre.',
    payment:
      'Se aplica el porcentaje de la escala y se restan las retenciones del año y lo pagado en los trimestres anteriores.',
    when: 'Es obligatoria el año en que empiezas y el siguiente. Después, solo si la eliges en el 130 del primer trimestre.',
  },
] as const;

export const INSTALLMENT_QUARTER_DEADLINES = [
  { quarter: '1.er trimestre (enero-marzo)', deadline: 'Del 1 al 20 de abril' },
  { quarter: '2.º trimestre (abril-junio)', deadline: 'Del 1 de julio al 5 de agosto' },
  { quarter: '3.er trimestre (julio-septiembre)', deadline: 'Del 1 al 20 de octubre' },
  {
    quarter: '4.º trimestre (octubre-diciembre)',
    deadline: 'Del 1 al 31 de enero del año siguiente',
  },
] as const;

export const INSTALLMENT_DEADLINE_SHIFT_NOTE =
  'Si el último día es sábado o festivo, el plazo acaba el siguiente día hábil. Por ejemplo, el 130 del cuarto trimestre de 2025 se pudo presentar hasta el 2 de febrero de 2026.';

export const INSTALLMENTS_FAQ = {
  what: {
    q: '¿Qué es el modelo 130 en Navarra?',
    a: 'Es la autoliquidación del pago fraccionado del IRPF: un adelanto del impuesto sobre la renta que los autónomos con actividad empresarial o profesional pagan cada trimestre a la Hacienda Foral de Navarra. Lo que adelantas se descuenta después en tu declaración de la renta.',
  },
  who: {
    q: '¿Quién tiene que presentar el 130 en Navarra?',
    a: 'Las personas que tributan en Navarra y ejercen actividades empresariales o profesionales. Si la actividad se hace a través de una comunidad de bienes o una sociedad civil sin personalidad jurídica, cada socio paga por la parte de rendimientos que le corresponde.',
  },
  notObliged: {
    q: '¿Quién no tiene que presentarlo?',
    a: 'Con la primera modalidad no se presenta si tus rendimientos netos del penúltimo año no superaron 6.500 euros, si el pago trimestral sale por debajo de 100 euros o si no sale nada a ingresar. Además, no tienen que hacer pagos fraccionados las actividades agrícolas, ganaderas o forestales, de transporte de mercancías por carretera ni de mudanzas que estén sujetas a retención.',
  },
  rate: {
    q: '¿Qué porcentaje se paga en el 130 en Navarra?',
    a: 'Navarra no usa un porcentaje fijo, sino una escala según el rendimiento neto: el 6 % de 6.500 a 12.000 euros, el 12 % hasta 24.000, el 18 % hasta 36.000 y el 24 % por encima. Al resultado se le restan las retenciones que te han practicado. Puedes aplicar un porcentaje mayor si lo prefieres.',
  },
  modalities: {
    q: '¿Qué diferencia hay entre la primera y la segunda modalidad?',
    a: 'La primera se calcula con los rendimientos del penúltimo año y se paga en cuatro partes iguales. La segunda se calcula cada trimestre con lo que llevas ganado en el año. La primera se aplica sola desde el tercer año de actividad; para usar la segunda hay que marcarlo en el 130 del primer trimestre, y vale para todo el año.',
  },
  newBusiness: {
    q: 'Acabo de darme de alta como autónomo, ¿qué modalidad me toca?',
    a: 'La segunda, de forma obligatoria, el año en que empiezas y el siguiente. En esos dos años tienes que presentar el 130 cada trimestre aunque el resultado sea cero o negativo.',
  },
  deadline: {
    q: '¿Cuándo se presenta el 130 en Navarra?',
    a: 'En los 20 primeros días naturales del mes siguiente a cada trimestre, salvo el segundo, que se presenta hasta el 5 de agosto, y el cuarto, hasta el 31 de enero. Si el último día es sábado o festivo, el plazo pasa al siguiente día hábil.',
  },
  proposal: {
    q: '¿Qué es la propuesta de pagos fraccionados de Hacienda Foral?',
    a: 'Si puedes usar la primera modalidad, Hacienda Foral puede enviarte antes del 31 de marzo una propuesta con lo que te toca pagar en los cuatro trimestres. Si estás de acuerdo, no presentas el 130: se cobra el 25 % en tu cuenta el último día de cada plazo. Si la rechazas o presentas el 130, sales de ese sistema para ese trimestre, los siguientes y los años posteriores.',
  },
  how: {
    q: '¿Cómo se presenta el 130?',
    a: 'Solo por internet, en el trámite del modelo 130 de navarra.es, con certificado digital, DNI electrónico o Cl@ve. Si sale a pagar, puedes pagar en línea, domiciliarlo, hacer una transferencia o usar la carta de pago 717 en una entidad colaboradora.',
  },
} as const satisfies Record<string, FaqItem>;
