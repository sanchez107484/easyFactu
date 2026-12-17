import { VERIFACTU_ANNOUNCED_DEADLINE } from '@/lib/verifactu-deadlines';

/**
 * Single source of truth for Navarra fiscal claims (YMYL content, NaFactura brand).
 *
 * Every NaFactura page that mentions VeriFactu, NaTicket or what the product does
 * with invoice records MUST use these values. Never claim that invoices are sent to
 * a tax agency, that the software is certified, or that NaTicket is mandatory
 * unless an official source and the code both support it.
 */
export interface FaqItem {
  q: string;
  a: string;
}

/** Last time the sources below were checked. */
export const FORAL_REVIEWED_AT = { iso: '2026-12-17', label: '17 de diciembre de 2026' } as const;

export const FORAL_SOURCES = {
  verifactuScope: {
    name: 'Agencia Tributaria: ámbito de aplicación de VeriFactu',
    url: 'https://sede.agenciatributaria.gob.es/Sede/iva/sistemas-informaticos-facturacion-verifactu/preguntas-frecuentes/cuestiones-generales-ambitos-aplicacion.html',
  },
  naticket: {
    name: 'Boletín Oficial de Navarra n.º 138, de 16 de julio de 2026 (Resolución 52/2026)',
    url: 'https://bon.navarra.es/es/anuncio/-/texto/2026/138/6',
  },
} as const;

/** What the product does today with each confirmed invoice. */
export const INVOICE_RECORD_TODAY =
  'Cada factura confirmada lleva una huella digital encadenada con la anterior (SHA-256) y un código QR que abre la página de verificación de NaFactura. Hoy NaFactura no envía facturas a Hacienda Foral de Navarra ni a la AEAT.';

/**
 * Business decision: commit to adapting to NaTicket, but never promise a date or that the
 * price stays the same for freelancers and SMEs. Agencies are free forever.
 */
export const NATICKET_STATUS =
  'Hoy NaFactura no incluye NaTicket, porque no hemos localizado requisitos técnicos publicados por Hacienda Foral. Cuando los publique, adaptaremos NaFactura a NaTicket. El precio para autónomos y pymes puede cambiar con esa adaptación; para las asesorías seguirá siendo gratis.';

export const FORAL_FAQ = {
  verifactu: {
    q: '¿Es obligatorio VeriFactu en Navarra?',
    a: `Con carácter general, no. La Agencia Tributaria indica que el reglamento de VeriFactu (Real Decreto 1007/2023) no se aplica en la Comunidad Foral de Navarra a quienes están sujetos a la normativa foral. Sí obliga a quienes tienen su domicilio fiscal en territorio común, desde el ${VERIFACTU_ANNOUNCED_DEADLINE.dateLabel}.`,
  },
  naticketWhat: {
    q: '¿Qué es NaTicket?',
    a: 'NaTicket es el sistema que prepara la Hacienda Foral de Navarra para recibir de forma telemática e inmediata la información de las facturas. Forma parte del Plan de Lucha contra el Fraude Fiscal 2025-2027 del Gobierno de Navarra.',
  },
  naticketWhen: {
    q: '¿Cuándo será obligatorio NaTicket?',
    a: `Todavía no hay fecha oficial. Según el Boletín Oficial de Navarra de julio de 2026, NaTicket está en desarrollo y tendrá un período informativo transitorio y una implantación progresiva. A ${FORAL_REVIEWED_AT.label} no hemos localizado una norma que fije quién estará obligado ni desde cuándo.`,
  },
  naticketReady: {
    q: '¿NaFactura funciona con NaTicket?',
    a: NATICKET_STATUS,
  },
  sending: {
    q: '¿NaFactura envía mis facturas a Hacienda?',
    a: INVOICE_RECORD_TODAY,
  },
} as const satisfies Record<string, FaqItem>;
