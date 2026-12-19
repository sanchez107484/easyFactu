# Fase 1: auditoría técnica y on-page de NaFactura

Fecha: 17 de diciembre de 2026. Alcance: solo www.nafactura.es y Navarra. Las líneas citadas son
del commit `a2bbd32`.

Método: rastreo de todas las URLs enlazadas y del sitemap, lectura del código, GA4 filtrado por `www.nafactura.es` (90 días) y
medición móvil con Playwright. Esfuerzo: S (horas), M (1-3 días), L (más de 3 días).

## Estado de las correcciones

A1, A2, A3, B4 y parte de M4 y M8 ya están en `main`. A4 está en el PR #10.

M2 está en la rama `feat/nafactura-single-agency-landing`. Ahora hay una sola página de asesorías, `/software-para-asesorias`,
centrada en Pamplona y Navarra. `/asesoria`, `/asesoria-facturas-clientes` y `/asesorias` redirigen a ella con un 301.
Es la URL que Search Console ya asociaba a las búsquedas de asesorías en Pamplona: posición 5-8 y 0 clics en 16 meses.

El resto sigue pendiente.
Los datos verificados y sus fuentes están en `apps/web/src/lib/navarra-foral.ts`. Excepción: los testimonios no se han tocado (A7).

## Conclusión

La base técnica es buena. El freno está en el contenido: la web explica mal la norma navarra y 27 de sus 41 páginas públicas de
contenido son genéricas de España. Corregirlo va antes que crear páginas nuevas.

## Situación real

| Entrada (90 días)                   | Sesiones |
| ----------------------------------- | -------: |
| `/partner`, `/login` y `/dashboard` |       57 |
| Buscadores (Google 9, Bing 2)       |       11 |
| Directo a la portada                |        2 |
| ChatGPT                             |        1 |
| Sin página de entrada               |        3 |
| **Total**                           |   **74** |

Registros medidos: 0. Clics en botones: 3. La captación real ronda las 14 sesiones en tres meses. Confianza media: GA4 solo
cuenta a quien acepta las cookies.

Páginas con entrada orgánica: portada (7), `/verifactu` (2), `/alternativa-holded-navarra` (1) y un artículo (1).
`/naticket` no recibió ninguna.

## Hallazgos de prioridad alta

### A1. La web dice que VeriFactu obliga a los autónomos navarros · Esfuerzo M · Confianza alta

La AEAT indica que, con carácter general, el RD 1007/2023 no es aplicable en Navarra a quien se somete a normativa foral
([FAQ](https://sede.agenciatributaria.gob.es/Sede/iva/sistemas-informaticos-facturacion-verifactu/preguntas-frecuentes/cuestiones-generales-ambitos-aplicacion.html)).
La web afirma lo contrario, también en los datos estructurados:

- `apps/web/src/landing/nafactura/naticket-page.tsx`: líneas 143, 151, 253, 324, 539, 701 y 779.
- `apps/web/src/landing/nafactura/verifactu-page.tsx`: líneas 245, 287, 394-396, 415-416 y 437-443.
- `apps/web/src/landing/nafactura/software-pamplona-page.tsx`: línea 177.
- `apps/web/src/app/llms.txt/route.ts`: lo repite para los buscadores con IA.

Además, `naticket-page.tsx:539` dice que VeriFactu "ya es obligatorio", y otras partes de la misma página dicen octubre de 2028.

### A2. Se venden funciones que no existen · Esfuerzo M · Confianza alta

- "NaTicket automático" en las tres páginas de asesorías (p. ej. `software-para-asesorias-page.tsx:214`).
- "Envío a Hacienda Navarra integrado" en `home-page.tsx:132`.
- El adaptador de Navarra lanza `NotImplementedException` en todos sus métodos
  (`apps/api/src/modules/verifactu/adapters/navarra/navarra-hacienda.adapter.ts`).
- NaTicket sigue en desarrollo según el [BON 138/2026](https://bon.navarra.es/es/anuncio/-/texto/2026/138/6), y no se ha
  localizado norma que lo regule.
- `llms.txt` se presenta como "único software garante" y habla de firma cualificada y sanciones de hasta 50.000 € en Navarra,
  sin fuente.

- "Envío directo a la AEAT" (`precios-page.tsx:70`): comprobado en el código, no funciona. La firma del XML está sin terminar y
  NaFactura no envía facturas a ninguna Hacienda. Tampoco hay firma electrónica ni homologación.
- "IVA e IRPF navarros preconfigurados" (`mejor-software-navarra-page.tsx`): no hay lógica fiscal propia de Navarra; los tipos los
  elige el usuario.
- "Agricultores exentos de NaTicket" (`reagyp-page.tsx`): no puede haber exención de una obligación que aún no está regulada.

### A3. TicketBAI "ya implantado en Navarra" · Esfuerzo S · Confianza media

`naticket-page.tsx` (líneas 113, 159, 167, 211, 223 y 328) lo da por operativo en el comercio navarro. La AEAT solo menciona
Álava, Bizkaia y Gipuzkoa. Falta confirmarlo con Hacienda Foral; mientras tanto, conviene retirarlo.

### A4. 13 páginas nacionales indexables y sin enlaces · Esfuerzo S · Confianza alta

Responden 200, con `index, follow` y canonical propio, pero no están en el sitemap ni en los menús:
`/facturas` y sus 6 subpáginas, `/factura-electronica` y sus 2 subpáginas, `/facturacion-online`, `/verifactu/sanciones` y
`/verifactu/cuando-es-obligatorio`. Las rutas no comprueban la marca, a diferencia de `/naticket`.

Propuesta: devolver 404 en NaFactura y recuperar solo las que tengan una versión navarra propia.

Hecho: Search Console confirma que ninguna tenía impresiones en 16 meses. Ahora devuelven 404 en NaFactura y siguen
igual en NovaFactura (`components/novafactura-only-layout.tsx`).

### A5. El blog no tiene contenido navarro · Esfuerzo M · Confianza alta

- 14 artículos, ninguno sobre Navarra. No son exclusivos: se publican iguales en otro dominio.
- 9 tratan de VeriFactu, que no es la norma general en Navarra.
- Uno explica el modelo 303. En Navarra la autoliquidación trimestral de IVA es el
  [F-69](https://www.navarra.es/es/tramites/on/-/line/Declaracion-del-IVA-Trimestral-mediante-firma-electronica-y-pago-on-line).
- 9 citan otra marca en el texto y uno enlaza a ella.
- Ningún artículo enlaza a `/naticket` ni a otra página navarra desde el cuerpo; solo a `/precios` y `/registro`.

Causa: la consulta de Sanity no filtra por marca (`apps/web/src/sanity/lib/queries.ts`, líneas 35-74).

### A6. No se puede medir el SEO de NaFactura · Esfuerzo S · Confianza alta

- Search Console de nafactura.es: ya disponible, ver `search-console.md`.
- No tiene contenedor GTM ni propiedad GA4 propios.
- `/partner` y `/dashboard` cuentan como visitas y tapan la captación.

### A7. Prueba social sin confirmar · Esfuerzo S

Testimonios con nombre y "237" usuarios escritos en el código (`home-page.tsx`, `software-pamplona-page.tsx`,
`precios-page.tsx`, `brand.config.ts`). Si no son reales y demostrables, hay que retirarlos: son riesgo legal y de confianza.

El propietario confirma que los testimonios son reales (17/12/2026) y que los nombres repetidos eran un error de copia. Corregido en
`/asesoria`: Laura Millán (asesoría) y Javier Martínez (gestoría). Sigue pendiente:

- Varias citas alaban un envío automático a Hacienda que no existe (`home-page.tsx`, `alternativa-holded-page.tsx`, `asesoria-page.tsx`).
- También están escritos a mano "4,9/5 · 214 valoraciones" (`precios-page.tsx`) y "10.420+ facturas procesadas" (`home-client.tsx`).

## Hallazgos de prioridad media

| ID  | Hallazgo                                                                                                                          | Evidencia                                                       | Esfuerzo | Confianza |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | -------- | --------- |
| M1  | Ninguna página trata F-69, 715 ni IVA de Navarra, que sí tienen búsquedas.                                                        | Rastreo: 0 menciones a F-69 y 715                               | L        | Alta      |
| M2  | Tres páginas de asesorías con la misma intención: `/asesoria`, `/software-para-asesorias` y `/asesoria-facturas-clientes`.        | Títulos y H1                                                    | M        | Alta      |
| M3  | Portada, Pamplona y "mejor software" compiten por "software de facturación para autónomos".                                       | Títulos y H1                                                    | M        | Media     |
| M4  | El título de `/verifactu` no contiene "VeriFactu", y el de `/naticket` sugiere 2027 sin fecha oficial.                            | Rastreo                                                         | S        | Alta      |
| M5  | Las páginas legales identifican al titular como proyecto "en proceso de constitución legal". Resta confianza en contenido fiscal. | `/aviso-legal`                                                  | M        | Alta      |
| M6  | Mucho JavaScript en móvil: entre 0,8 y 1,9 s de bloqueo con CPU limitada 4x. Puede perjudicar el INP.                             | Playwright                                                      | M        | Media     |
| M7  | Artículos y página agraria con fechas de 2027 por revisar.                                                                        | `/blog/multas-y-sanciones...`, `/facturacion-autonomo-agricola` | S        | Media     |
| M8  | "Mejor software en Navarra" evalúa a competidores y gana la propia marca. Necesita criterios y fuentes verificables.              | `mejor-software-navarra-page.tsx`                               | M        | Media     |

## Hallazgos de prioridad baja

| ID  | Hallazgo                                                                                                      | Esfuerzo |
| --- | ------------------------------------------------------------------------------------------------------------- | -------- |
| B1  | 12 de las 13 páginas fijas tienen descripciones de más de 150 caracteres (hasta 208); Google puede cortarlas. | S        |
| B2  | 9 de las 13 páginas fijas tienen títulos de más de 60 caracteres.                                             | S        |
| B3  | `/contacto` solo recibe un enlace interno, desde `/precios`.                                                  | S        |
| B4  | `/facturacion-autonomo-agricola` declara dos veces `FAQPage`.                                                 | S        |
| B5  | `/registro` repite la marca en el título y tiene dos H1. Es `noindex`, sin impacto SEO.                       | S        |
| B6  | En cuatro H1 se pegan palabras al leer el texto ("facturasde", "Navarra0€").                                  | S        |
| B7  | Un artículo dice 2025 en el título y 2026 en el H1.                                                           | S        |

## Lo que ya funciona

- HTML servido completo, HTTPS, redirección a `www` y 404 correctos.
- Robots, sitemap y canonicals coherentes en las 28 URLs del sitemap.
- Todas las imágenes rastreadas tienen atributo `alt`.
- Sin saltos de diseño (CLS 0) ni desbordes en móvil.
- LCP móvil simulado de 1,3 a 2,3 s en 11 de 12 mediciones. La otra dio 4,1 s por una respuesta lenta del servidor (2,7 s).

## No comprobado

- Páginas indexadas: falta revisar el informe de indexación de Search Console.
- Core Web Vitals de usuarios reales: PageSpeed no respondió por cuota agotada.
- Enlaces entrantes: no hay herramienta conectada.
- Accesibilidad completa: solo se ha revisado el texto alternativo y la estructura.
- Retenciones, REAGYP (incluidos los tipos de IVA de `reagyp-page.tsx`) y sanciones en Navarra: requieren fuente foral.
- Precios y funciones de Holded, Billin y Quipu: son los que ya había en la web, de mayo de 2026. Se comprobarán en la fase 2.
- El enlace a la Ley 11/2021 de `lib/verifactu-deadlines.ts` apunta a otro documento del BOE (`BOE-A-2021-9433`; el correcto es
  `BOE-A-2021-11473`). Es código compartido y no se ha cambiado.

## Orden recomendado

1. A1, A2, A3 y A7: dejar de publicar afirmaciones falsas o sin demostrar.
2. A6: medir NaFactura por separado.
3. A4 y A5: quitar el contenido nacional.
4. M2, M3 y M4: una página por intención.
5. M1: contenido fiscal navarro.
