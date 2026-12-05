/**
 * Single source of truth for VeriFactu legal deadlines (YMYL content).
 *
 * Every page that mentions VeriFactu deadlines MUST use these values — never
 * hardcode dates in prose. Internal contradictions in legal/fiscal content
 * degrade quality rankings and erode user trust.
 *
 * Canonical status (updated 2026-12-05): software adaptado 29-jul-2025 ·
 * obligación para empresas y autónomos aplazada al 6-oct-2028 por el
 * Real Decreto-ley publicado en el BOE del 25-nov-2026, que la hace coincidir
 * con la factura electrónica obligatoria entre empresas.
 */
export interface VerifactuDeadline {
  /** ISO date or month, used in <time dateTime> */
  iso: string;
  /** Human-readable Spanish date */
  label: string;
  /** Who the deadline applies to */
  audience: string;
  /** What becomes mandatory on that date */
  description: string;
}

/** Date this calendar was last reviewed; shown as "Actualizado" on legal pages. */
export const VERIFACTU_CALENDAR_UPDATED_AT = { iso: '2026-12-05', label: '5 de diciembre de 2026' };

export const VERIFACTU_ANNOUNCED_DEADLINE = {
  iso: '2028-10-06',
  /** Month only, for prose like "obligatorio en octubre de 2028". */
  label: 'octubre de 2028',
  /** Exact day, for prose like "desde el 6 de octubre de 2028". */
  dateLabel: '6 de octubre de 2028',
  /** Short sentence reused across pages. */
  summary: 'El BOE del 25 de noviembre de 2026 fija el 6 de octubre de 2028',
  source: {
    name: 'Boletín Oficial del Estado del 25 de noviembre de 2026',
    url: 'https://www.boe.es/boe/dias/2026/11/25/',
  },
} as const;

export const VERIFACTU_DEADLINES: readonly VerifactuDeadline[] = [
  {
    iso: '2025-07-29',
    label: '29 de julio de 2025',
    audience: 'Productores y comercializadores de software',
    description:
      'El software de facturación solo puede comercializarse adaptado al Reglamento VeriFactu.',
  },
  {
    iso: VERIFACTU_ANNOUNCED_DEADLINE.iso,
    label: '6 de octubre de 2028',
    audience: 'Sociedades y autónomos',
    description:
      'Obligación de facturar con software adaptado a VeriFactu, aplazada por un Real Decreto-ley publicado en el BOE del 25 de noviembre de 2026 para que coincida con la factura electrónica obligatoria entre empresas.',
  },
];

export interface VerifactuLaw {
  name: string;
  url: string;
}

export const VERIFACTU_LEGISLATION: readonly VerifactuLaw[] = [
  {
    name: 'Ley 11/2021, de 9 de julio (Ley Antifraude)',
    url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2021-9433',
  },
  {
    name: 'Real Decreto 1007/2023, de 5 de diciembre (Reglamento VeriFactu)',
    url: 'https://www.boe.es/eli/es/rd/2023/12/05/1007',
  },
  {
    name: 'Real Decreto-ley 15/2025, de 2 de diciembre (plazos vigentes en el BOE)',
    url: 'https://www.boe.es/eli/es/rdl/2025/12/02/15',
  },
];
