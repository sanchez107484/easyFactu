import type { FaqItem } from '@/lib/navarra-foral';

/**
 * Single source of truth for the Navarra quarterly VAT return (modelo F-69) guide.
 *
 * Every figure here comes from navarra.es (Orden Foral 280/2006, the F-69 online
 * procedure page and the 2026 tax calendar). Review them again before each quarter:
 * Hacienda Foral moves a deadline when it falls on a weekend or holiday.
 */

/** Last time the sources below were checked. */
export const VAT_RETURN_REVIEWED_AT = {
  iso: '2026-12-19',
  label: '19 de diciembre de 2026',
} as const;

export const VAT_RETURN_SOURCES = {
  order: {
    name: 'Orden Foral 280/2006, que aprueba los modelos F-69 y F-66 (BON n.º 117, de 29 de septiembre de 2006)',
    url: 'https://www.navarra.es/es/web/normativa-hacienda/-/modelos-de-declaraci%C3%B3n-liquidaci%C3%B3n-trimestral-y-declaraci%C3%B3n-liquidaci%C3%B3n-mensual-de-iva-modelos-f-69-y-f-66-of-280/2006-de-15-de-septiembre-',
  },
  procedure: {
    name: 'Gobierno de Navarra: trámite de la declaración trimestral del IVA (F-69)',
    url: 'https://www.navarra.es/es/tramites/on/-/line/Declaracion-del-IVA-Trimestral-mediante-firma-electronica-y-pago-on-line',
  },
  calendar: {
    name: 'Hacienda Foral de Navarra: calendario fiscal',
    url: 'https://www.navarra.es/es/hacienda/calendario-fiscal',
  },
} as const;

/** Turnover limit above which VAT is filed monthly (F-66) instead of quarterly (F-69). */
export const MONTHLY_FILING_THRESHOLD = '6.010.121,04 €';

export const QUARTER_DEADLINES = [
  { quarter: '1.er trimestre (enero-marzo)', deadline: 'Del 1 al 20 de abril' },
  { quarter: '2.º trimestre (abril-junio)', deadline: 'Del 1 de julio al 5 de agosto' },
  { quarter: '3.er trimestre (julio-septiembre)', deadline: 'Del 1 al 20 de octubre' },
  {
    quarter: '4.º trimestre (octubre-diciembre)',
    deadline: 'Del 1 al 31 de enero del año siguiente',
  },
] as const;

export const DEADLINE_SHIFT_NOTE =
  'Si el último día cae en fin de semana o festivo, Hacienda Foral lo traslada en su calendario fiscal. Por ejemplo, el F-69 del cuarto trimestre de 2025 se pudo presentar hasta el 2 de febrero de 2026.';

export const VAT_RETURN_FAQ: Record<string, FaqItem> = {
  what: {
    q: '¿Qué es el modelo F-69?',
    a: 'Es la declaración-liquidación trimestral del IVA en Navarra. La presentan ante la Hacienda Foral los autónomos y empresas con domicilio fiscal en Navarra cuyo volumen de operaciones no supera 6.010.121,04 euros. Sirve tanto para el régimen general como para el simplificado.',
  },
  vs303: {
    q: '¿Es lo mismo que el modelo 303?',
    a: 'Cumple la misma función, pero el 303 se presenta ante la Agencia Tributaria y el F-69 ante la Hacienda Foral de Navarra. Si tu domicilio fiscal está en Navarra y te corresponde la Hacienda Foral, presentas el F-69, no el 303.',
  },
  deadline: {
    q: '¿Cuándo se presenta el F-69?',
    a: 'Durante los 20 primeros días naturales del mes siguiente a cada trimestre. Hay dos excepciones: el segundo trimestre se puede presentar hasta el 5 de agosto y el cuarto, hasta el 31 de enero. Si el último día es inhábil, el calendario fiscal de Hacienda Foral indica la nueva fecha.',
  },
  how: {
    q: '¿Cómo se presenta?',
    a: 'Por internet, en la web de Hacienda Foral de Navarra, con certificado digital, DNI electrónico o Cl@ve. Puedes rellenar el formulario web o usar el programa de ayuda de Hacienda Tributaria de Navarra. El pago va con la carta de pago 713.',
  },
  annual: {
    q: '¿Hay que presentar un resumen anual del IVA, como el 390?',
    a: 'No como modelo aparte. En Navarra el resumen anual se rellena en un apartado de la última declaración del año: el F-69 del cuarto trimestre o, si declaras cada mes, el F-66 de diciembre.',
  },
  refund: {
    q: '¿Y si me sale a devolver?',
    a: 'Si a 31 de diciembre tienes saldo a tu favor y derecho a la devolución, la pides en la última declaración del año. Para tu caso concreto, consulta con tu asesoría o con Hacienda Foral.',
  },
  monthly: {
    q: '¿Quién presenta el IVA cada mes en lugar de cada trimestre?',
    a: 'Las empresas con un volumen de operaciones de más de 6.010.121,04 euros y quienes están en el régimen de devolución mensual. Ellos presentan el modelo F-66.',
  },
};
