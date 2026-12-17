# Fase 0: punto de partida y datos necesarios (NaFactura)

Fecha: 17 de diciembre de 2026. Estado: pendiente de respuestas. No se ha modificado código.

Alcance: solo NaFactura y Navarra.

## 1. Línea base

En 90 días, www.nafactura.es registró 74 sesiones, 11 de buscadores y ningún registro medido. De ellas, 57 entraron por
`/partner`, `/login` o `/dashboard`. Detalle en [auditoria.md](auditoria.md).

### Demanda en Navarra (Google Keyword Planner, búsquedas al mes)

Fuente: Google Keyword Planner vía Supermetrics, media de 12 meses. Es dato de mercado, no de una web concreta.
Confianza media: Google redondea y agrupa variantes, y con volúmenes tan bajos el error es grande.

| Keyword                        | Navarra | España | Intención             |
| ------------------------------ | ------: | -----: | --------------------- |
| holded                         |     880 |      - | Marca competidora     |
| hacienda foral navarra         |     320 |      - | Navegacional          |
| verifactu                      |     210 |      - | Informacional         |
| gestoria pamplona              |     210 |      - | Local (otro servicio) |
| iva navarra                    |     170 |      - | Informacional         |
| modelo 715 navarra             |      90 |      - | Informacional         |
| asesoria pamplona              |      90 |      - | Local (otro servicio) |
| naticket                       |      70 |    170 | Informacional         |
| ayudas autonomos navarra       |      70 |      - | Informacional         |
| factura proforma               |      70 |      - | Informacional         |
| modelo f69                     |      50 |     70 | Informacional         |
| verifactu navarra              |      50 |     70 | Informacional         |
| autonomos navarra              |      40 |     50 | Informacional         |
| plantilla factura              |      40 |      - | Informacional         |
| naticket navarra               |      30 |     50 | Informacional         |
| factura electronica navarra    |      30 |     50 | Informacional         |
| factura rectificativa          |      30 |      - | Informacional         |
| ticketbai navarra              |      20 |     50 | Informacional         |
| modelo 390 navarra             |      20 |      - | Informacional         |
| alta autonomos navarra         |      20 |      - | Informacional         |
| programa facturacion autonomos |      10 |      - | Transaccional         |
| programa de facturacion        |      10 |      - | Transaccional         |
| software para asesorias        |      10 |      - | Transaccional         |

Sin volumen registrado: `programa facturacion navarra`, `software facturacion navarra`, `programa facturacion pamplona`
(tampoco en el conjunto de España), `software naticket` y `naticket obligatorio`.

Estacionalidad en España: `modelo f69` sube a 140-170 en enero, abril y octubre, y a 90 en julio.
`naticket` ha bajado de 260 (diciembre de 2025) a 110 (noviembre de 2026).

**Lectura:** la búsqueda directa de software con apellido navarro es casi inexistente. El crecimiento tendrá que venir de
fiscalidad foral, NaTicket, comparativas con marcas y asesorías, no de más landings de "software + ciudad".

## 2. Hallazgos

Desarrollados en [auditoria.md](auditoria.md).

## 3. Datos que hacen falta

1. Acceso a la propiedad de Search Console de nafactura.es, o exportación de consultas, páginas e indexación (16 meses).
2. Altas reales de NaFactura por mes, desde la base de datos de producción.
3. Lista de competidores que mencionan los clientes o las asesorías.
4. Contactos existentes en Navarra: asesorías, asociaciones, colegios, prensa.

## 4. Preguntas abiertas

1. Fecha de inicio y horizonte (propuesta: lunes 11 de enero de 2027, 12 semanas).
2. Horas por semana y quién ejecuta código, contenido y enlaces.
3. Acceso a Search Console de nafactura.es.
4. Si los testimonios y las 237 plazas son reales y demostrables.
5. Conversión principal y objetivo a 90 días.
6. Si las asesorías son canal prioritario.
7. Si se adelanta la corrección de los hallazgos A1, A2, A3 y A6 antes de la fase 5.
