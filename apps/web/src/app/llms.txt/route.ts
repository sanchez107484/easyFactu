import { brandConfig, PRICING, formatPrice } from '@easyfactura/brand-config';
import { NextResponse } from 'next/server';
import {
  BASIC_PLAN_FEATURES,
  PLAN_NAMES,
  PRO_ONLY_AVAILABLE_FEATURES,
  PRO_ONLY_FEATURES,
} from '@/lib/plan-features';
import { VERIFACTU_ANNOUNCED_DEADLINE } from '@/lib/verifactu-deadlines';

// Force static generation at build time — brand is determined by NEXT_PUBLIC_BRAND
export const dynamic = 'force-static';
export const revalidate = 86400; // 24h

const BRAND = process.env.NEXT_PUBLIC_BRAND ?? 'novafactura';
const BASE = brandConfig.app.url;
const STARTER_MONTHLY = formatPrice(PRICING.starter.monthly);
const STARTER_ANNUAL = formatPrice(PRICING.starter.annualMonthly);
const PRO_MONTHLY = formatPrice(PRICING.pro.monthly);
const PRO_ANNUAL = formatPrice(PRICING.pro.annualMonthly);
const FREE_SLOTS = PRICING.freePeriodSlots.toLocaleString('es-ES');
const UPCOMING_PRO_FEATURES = PRO_ONLY_FEATURES.filter((feature) =>
  feature.endsWith('(pronto)'),
).map((feature) => {
  const name = feature.replace(' (pronto)', '');
  return name.charAt(0).toLowerCase() + name.slice(1);
});

function toMarkdownList(items: readonly string[]): string {
  return items.map((item) => `- ${item}`).join('\n');
}

function buildNafacturaContent(): string {
  return `# NaFactura — Software garante de facturación para autónomos de Navarra

> Software garante de facturación diseñado exclusivamente para la Comunidad Foral de Navarra. Cumplimiento automático con Hacienda Foral de Navarra, VeriFactu (AEAT) y preparado para NaTicket. Gratis hasta el 30 de junio de 2027 sin tarjeta.

NaFactura es el único software de facturación especializado para autónomos y pymes navarros. Automatiza el hash encadenado SHA-256, la firma electrónica cualificada, el código QR normativo y el envío directo a la Hacienda Foral de Navarra. Preparado para NaTicket desde el primer día.

## ¿Qué es NaFactura?

- **URL**: [${BASE}](${BASE})
- **Tipo**: Software garante de facturación electrónica para Navarra
- **Mercado**: Comunidad Foral de Navarra — autónomos, pymes y asesorías navarras
- **Normativa**: Hacienda Foral de Navarra · Convenio Económico · VeriFactu (AEAT) · NaTicket (en desarrollo)
- **Precio autónomos/pymes**: Gratis hasta el 30 de junio de 2027 (${FREE_SLOTS} plazas totales). Después Plan Starter desde ${STARTER_MONTHLY}€/mes (mensual) o ${STARTER_ANNUAL}€/mes (anual). Plan PRO desde ${PRO_MONTHLY}€/mes (mensual) o ${PRO_ANNUAL}€/mes (anual). Sin permanencia.
- **Precio asesorías navarras**: Gratis para siempre

## ¿Para quién es NaFactura?

Autónomos y pymes navarros en estimación directa que tributan ante la Hacienda Foral de Navarra: profesionales de Pamplona, Tudela, Estella, Barañáin y toda la Comunidad Foral. También asesorías y gestorías navarras que gestionan la facturación de varios clientes.

## Software garante para Navarra

El software garante de facturación es el que cumple los requisitos técnicos de la Hacienda Foral de Navarra: hash encadenado SHA-256 en cada factura, firma electrónica cualificada, código QR normativo y envío automático a la administración foral. Sin software garante, las facturas pueden no ser válidas fiscalmente en Navarra (sanciones de hasta 50.000€). NaFactura es el único software garante diseñado exclusivamente para el régimen foral navarro.

## VeriFactu y NaTicket para autónomos navarros

- **VeriFactu** (AEAT): ${VERIFACTU_ANNOUNCED_DEADLINE.summary} como fecha de obligación para todos los autónomos españoles en estimación directa. Los autónomos navarros también deben cumplir con VeriFactu aunque tributen ante Hacienda Foral.
- **NaTicket** (Hacienda Foral de Navarra): Sistema de registro de facturas en desarrollo específico para el Convenio Económico navarro. Se espera su implantación progresiva desde 2027.
- NaFactura gestiona ambos automáticamente. La actualización a NaTicket está incluida en el plan, sin coste adicional.

## Convenio Económico de Navarra

El Convenio Económico establece el régimen tributario especial de Navarra. Los autónomos navarros tributan ante la Hacienda Foral de Navarra (no ante la AEAT estatal) y están sujetos a la normativa tributaria foral, que exige requisitos de facturación específicos que los programas nacionales genéricos no cubren correctamente.

## Funcionalidades principales

- Cumplimiento automático con Hacienda Foral de Navarra
- VeriFactu (AEAT) y preparación para NaTicket incluidos
- Facturación en menos de 60 segundos
- Hash encadenado SHA-256, firma electrónica y código QR automáticos
- Gestión de facturas, presupuestos, clientes y productos
- Facturas recurrentes y cobros parciales
- Panel centralizado para asesorías y gestorías navarras (gratis para siempre)
- Importación de clientes y productos desde Excel
- Migración gratuita de facturas y otros datos desde otros programas: asistida por el equipo, bajo petición
- Informes y estadísticas de facturación
- Acceso multiplataforma: web, móvil y tablet

## Páginas principales

- [Inicio](${BASE}): Software garante de facturación para autónomos navarros · Hacienda Foral de Navarra
- [Funcionalidades](${BASE}/funcionalidades): Todas las funcionalidades del software de facturación para Navarra
- [VeriFactu en Navarra](${BASE}/verifactu): Qué es VeriFactu, cuándo es obligatorio para autónomos navarros y cómo cumplir automáticamente
- [Precios](${BASE}/precios): Planes y precios de NaFactura · Gratis hasta el 30 de junio de 2027
- [Para asesorías navarras](${BASE}/asesoria): Panel centralizado para asesorías y gestorías de Navarra · Gratis para siempre
- [Registro gratuito](${BASE}/registro): Crear cuenta sin tarjeta · Activación inmediata

## Guías especializadas para Navarra

- [NaTicket — qué es y cuándo será obligatorio en Navarra](${BASE}/naticket): Guía completa sobre NaTicket, el sistema de Hacienda Foral de Navarra para el registro de facturas. Diferencias con VeriFactu, plazos y cómo prepararse desde ya.
- [Alternativa a Holded para autónomos navarros](${BASE}/alternativa-holded-navarra): Comparativa honesta entre NaFactura y Holded para autónomos y pymes de Navarra. Por qué NaFactura está especializado en el régimen foral y Holded no.
- [Mejor software de facturación para autónomos navarros 2027](${BASE}/mejor-software-facturacion-navarra): Comparativa actualizada de los 4 mejores programas de facturación para autónomos navarros: NaFactura, Holded, Billin y Quipu. Valorados por cumplimiento foral, precio, soporte y preparación para NaTicket.
- [Software de facturación para autónomos en Pamplona](${BASE}/software-facturacion-pamplona): Programa de facturación especializado para autónomos y pymes de Pamplona y la Comunidad Foral de Navarra. Hacienda Foral, VeriFactu y NaTicket incluidos.

## Preguntas frecuentes

- **¿Qué es el software garante?** El programa que cumple los requisitos técnicos de Hacienda Foral de Navarra: hash encadenado, firma electrónica, código QR y envío automático a la administración foral.
- **¿Cuándo es obligatorio VeriFactu para autónomos navarros?** ${VERIFACTU_ANNOUNCED_DEADLINE.summary}. Los autónomos navarros deben cumplir con VeriFactu (AEAT) y además prepararse para NaTicket (Hacienda Foral).
- **¿Qué es NaTicket?** El sistema de registro de facturas que está desarrollando la Hacienda Foral de Navarra. NaFactura está preparado para su integración desde el primer día.
- **¿Cuánto cuesta NaFactura?** Gratis hasta el 30 de junio de 2027 (${FREE_SLOTS} plazas). Después desde ${STARTER_MONTHLY}€/mes sin permanencia.
- **¿Puedo migrar desde Holded?** Sí. Clientes y productos se importan desde Excel; facturas y otros datos, con migración gratuita y asistida bajo petición.
- **¿Es NaFactura diferente a NovaFactura?** Sí. NaFactura es la versión del software diseñada exclusivamente para autónomos y pymes de Navarra, con cumplimiento específico de Hacienda Foral y preparación para NaTicket.
`;
}

function buildNovafacturaContent(): string {
  return `# NovaFactura — Programa de facturación sencillo para autónomos y pymes en España

> Programa de facturación para autónomos, pymes y asesorías: haces una factura en un minuto y el IVA y el IRPF se calculan solos. Gratis hasta el 30 de junio de 2027 para autónomos y pymes, sin tarjeta. Gratis para siempre para asesorías y gestorías. Ya preparado para VeriFactu: hash encadenado y código QR de verificación en cada factura.

NovaFactura es un programa de facturación para autónomos, pymes y asesorías en España. Rellenas cliente y conceptos, y el programa calcula el IVA y el IRPF, numera la factura y genera el PDF. También genera el hash encadenado SHA-256 y un código QR de verificación en cada factura (VeriFactu). La firma y el envío de los registros a la AEAT están en desarrollo y se incluirán sin coste.

## ¿Qué es NovaFactura?

- **URL**: [${BASE}](${BASE})
- **Tipo**: SaaS de facturación electrónica VeriFactu
- **Mercado**: España (autónomos, pymes, asesorías, gestorías)
- **Normativa**: Ley Antifraude 11/2021, Reglamento VeriFactu, AEAT
- **Precio autónomos/pymes**: Gratis hasta el 30 de junio de 2027. Después Plan ${PLAN_NAMES.basic} desde ${STARTER_MONTHLY}€/mes (mensual) o ${STARTER_ANNUAL}€/mes (anual) y Plan ${PLAN_NAMES.pro} desde ${PRO_MONTHLY}€/mes (mensual) o ${PRO_ANNUAL}€/mes (anual). Los dos planes tienen facturas ilimitadas y VeriFactu; se diferencian por funcionalidades (ver «Planes»). Sin permanencia.
- **Precio asesorías**: Gratis para siempre, con todas las funcionalidades del plan ${PLAN_NAMES.pro}

## Para autónomos y pymes

NovaFactura permite crear facturas legales en menos de 60 segundos, con el IVA y el IRPF calculados. No hace falta tarjeta para empezar. El programa ya genera el hash encadenado y el código QR de verificación de VeriFactu; el envío del registro a la Agencia Tributaria se incluirá sin coste.

## Para asesorías y gestorías

Panel centralizado para gestionar la facturación VeriFactu de múltiples clientes. Cada factura emitida queda registrada bajo el NIF fiscal de cada cliente. Cambio de contexto entre clientes en un clic. Sin coste para la asesoría.

La conexión funciona en los dos sentidos: la asesoría puede dar de alta o invitar a sus clientes, y un autónomo que ya usa NovaFactura puede invitar a su asesor desde Ajustes. Una vez conectados, el asesor ve las facturas del cliente al día sin pedir ficheros.

## ¿Qué es VeriFactu?

VeriFactu es el sistema de verificación de facturas de la Agencia Tributaria española, creado por la Ley Antifraude 11/2021. Exige que cada factura emitida con un programa informático incluya un hash encadenado SHA-256 y un código QR verificable, y que sus registros puedan enviarse a la AEAT. Fecha de obligación: ${VERIFACTU_ANNOUNCED_DEADLINE.summary} (${VERIFACTU_ANNOUNCED_DEADLINE.source.url}), la misma fecha que la factura electrónica obligatoria entre empresas. La AEAT no homologa ni certifica programas: cada fabricante emite una declaración responsable.

## Planes

### Plan ${PLAN_NAMES.basic}

${toMarkdownList(BASIC_PLAN_FEATURES)}

### Plan ${PLAN_NAMES.pro}

Todo lo del Plan ${PLAN_NAMES.basic}, más:

${toMarkdownList(PRO_ONLY_AVAILABLE_FEATURES)}

Próximamente en el Plan ${PLAN_NAMES.pro}: ${UPCOMING_PRO_FEATURES.join(' y ')}.

## Funcionalidades principales

- Hash encadenado y código QR de verificación automáticos en cada factura (VeriFactu)
- Envío de registros a la AEAT: en desarrollo, se incluirá sin coste
- Gestión de facturas, presupuestos, clientes y productos
- Facturas recurrentes y control de cobros (totales o parciales)
- Gastos, gastos recurrentes con justificantes adjuntos y proveedores (Plan ${PLAN_NAMES.pro})
- Análisis de rentabilidad: ingresos, gastos y beneficio de tu actividad (Plan ${PLAN_NAMES.pro})
- Informes profesionales de ventas, gastos, cobros y antigüedad de deuda, exportables a Excel (Plan ${PLAN_NAMES.pro})
- Panel de gestión para asesorías y gestorías (gratis para siempre)
- Importación de clientes y productos desde Excel
- Migración asistida de facturas, gastos y otros datos desde otros programas: bajo petición, la hace el equipo de NovaFactura (contactar antes de darse de alta)
- Plantillas PDF personalizables con logo

## Páginas de referencia

- [Inicio](${BASE}): Programa de facturación gratis para autónomos y pymes
- [Programa de facturación para autónomos](${BASE}/facturacion-online): Presupuestos que pasan a factura, facturas recurrentes, control de cobros y uso desde el móvil
- [Funcionalidades](${BASE}/funcionalidades): Cada función del programa explicada una a una, con enlace a su guía
- [VeriFactu — qué es y cómo funciona](${BASE}/verifactu): Guía completa sobre el sistema de verificación de facturas de la AEAT
- [Precios](${BASE}/precios): Planes y precios de NovaFactura
- [Para asesorías y gestorías](${BASE}/asesoria): Panel centralizado para gestionar múltiples clientes, gratis para siempre
- [Blog (recursos VeriFactu)](${BASE}/blog): Artículos sobre VeriFactu, facturación y fiscalidad en España
- [Contacto](${BASE}/contacto): Contactar con el equipo de NovaFactura
- [Registro gratuito](${BASE}/registro): Crear cuenta gratuita

## Páginas VeriFactu

- [¿Cuándo es obligatorio VeriFactu?](${BASE}/verifactu/cuando-es-obligatorio): ${VERIFACTU_ANNOUNCED_DEADLINE.summary}, con fuente oficial y calendario actualizado
- [Cómo saber si tu software cumple VeriFactu](${BASE}/blog/como-saber-si-tu-software-cumple-con-verifactu): Checklist actualizada al calendario de 2028 y prueba gratuita de un programa adaptado
- [Sanciones de VeriFactu](${BASE}/verifactu/sanciones): Qué dice el artículo 201 bis de la Ley General Tributaria y cuándo se aplica

## Guías de facturación

- [Guías de facturación en España](${BASE}/facturas): Índice de todos los tipos de facturas y cómo emitirlas correctamente
- [Cómo hacer una factura](${BASE}/facturas/como-hacer-una-factura): Datos obligatorios, número de serie, cálculo de IVA e IRPF, errores comunes
- [Factura con IRPF](${BASE}/facturas/con-irpf): Cuándo aplicar retención, porcentajes (7% o 15%), quién está obligado
- [Factura rectificativa](${BASE}/facturas/rectificativa): Cómo corregir o anular una factura incorrecta según la normativa española
- [Factura proforma](${BASE}/facturas/proforma): Qué es, para qué sirve y diferencias con la factura ordinaria
- [Factura simplificada](${BASE}/facturas/simplificada): Cuándo se puede emitir, límites de importe y requisitos legales
- [Factura intracomunitaria](${BASE}/facturas/intracomunitaria): Modelo gratis en Excel, Word y PDF, ejemplos con y sin IVA, mención de inversión del sujeto pasivo y VIES
- [Factura electrónica](${BASE}/factura-electronica): Qué es, calendario (octubre de 2028 para empresas de menos de 8 M€) y test para saber si te afecta
- [Qué es Facturae](${BASE}/factura-electronica/facturae): Formato XML oficial, firma, FACe y códigos DIR3
- [Ejemplos de factura electrónica](${BASE}/factura-electronica/ejemplos): La misma factura en PDF y en XML Facturae

## Artículos del blog

- [Qué debe tener una factura válida con VeriFactu](${BASE}/blog/que-debe-tener-una-factura-valida-con-verifactu) — Requisitos obligatorios: QR, hash encadenado, trazabilidad y comunicación a la AEAT.
- [¿Cómo saber si tu software cumple con VeriFactu?](${BASE}/blog/como-saber-si-tu-software-cumple-con-verifactu) — Cómo comprobar si tu programa de facturación está adaptado a VeriFactu.
- [¿Excel dejará de ser válido con VeriFactu?](${BASE}/blog/excel-dejara-de-ser-valido-con-verifactu) — Qué pasará con Excel cuando VeriFactu sea obligatorio y qué alternativas existen.
- [Multas y sanciones de VeriFactu: lo que puedes llegar a pagar si no cumples](${BASE}/blog/multas-y-sanciones-de-verifactu-lo-que-puedes-llegar-a-pagar-si-no-cumples) — Qué sanciones prevé la ley y cuándo se aplican.
- [VeriFactu en 2026: lo que nadie te está explicando (y cómo prepararte sin complicarte)](${BASE}/blog/verifactu-en-2026-lo-que-nadie-te-esta-explicando-y-como-prepararte-sin-complicarte) — Guía práctica para autónomos y pymes sobre los cambios de VeriFactu en 2026.

## Para autónomos del Régimen Especial Agrario (REAGYP)

NovaFactura soporta la facturación de autónomos acogidos al Régimen Especial de la Agricultura, Ganadería y Pesca (REAGYP). Las operaciones acogidas a este régimen quedan fuera de VeriFactu, pero el autónomo sigue necesitando facturas correctas y un registro ordenado ante cualquier requerimiento de Hacienda. NovaFactura gestiona los tipos de IVA del régimen agrario y la compensación, e identifica correctamente cada factura.

- [Facturación para autónomos agrícolas y ganaderos](${BASE}/facturacion-autonomo-agricola): guía para agricultores, ganaderos y pescadores

## Para Navarra (nafactura.es)

NaFactura es la versión del software para autónomos y pymes navarros, con cumplimiento de Hacienda Foral de Navarra y preparada para NaTicket, el sistema que Hacienda Foral está desarrollando de forma complementaria a VeriFactu. Disponible en [nafactura.es](https://www.nafactura.es).
`;
}

export async function GET() {
  const content = BRAND === 'nafactura' ? buildNafacturaContent() : buildNovafacturaContent();

  return new NextResponse(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=3600',
    },
  });
}
