# Estudio SEO de NaFactura (Navarra)

Empezado el 17 de diciembre de 2026. Solo NaFactura y Navarra, sin Novafactura.

## En qué punto está

| Fase | Qué es                                                    | Estado    | Documento                              |
| ---- | --------------------------------------------------------- | --------- | -------------------------------------- |
| 0    | Datos de partida: tráfico, demanda y preguntas pendientes | Hecha     | [fase-0.md](fase-0.md)                 |
| 1    | Auditoría técnica y de contenido de la web                | Hecha     | [auditoria.md](auditoria.md)           |
| 1b   | Datos reales de Google (Search Console, 16 meses)         | Hecha     | [search-console.md](search-console.md) |
| 2    | Mercado y competencia en Navarra                          | Hecha     | [competencia.md](competencia.md)       |
| 3    | Palabras clave                                            | En curso  | [keywords.csv](keywords.csv)           |
| 4    | Estrategia                                                | Pendiente | `estrategia.md`                        |
| 5    | Lista de tareas priorizada (ICE)                          | Pendiente | `estrategia.md`                        |
| 6    | Calendario con fichas de cada tarea                       | Pendiente | `calendario.md` y `calendario.csv`     |
| 7    | Medición                                                  | Pendiente | `calendario.md`                        |

## Lo que ya se ha cambiado en la web

Hechos antes del calendario porque eran errores graves o mejoras evidentes de la auditoría:

1. **Textos fiscales falsos (A1-A3, B4):** la web decía que VeriFactu obliga en Navarra y que NaFactura envía facturas a
   Hacienda. Corregido con fuentes oficiales en `apps/web/src/lib/navarra-foral.ts`.
2. **Páginas nacionales (A4):** 13 guías genéricas de España, sin ninguna impresión en Google, ahora dan 404 en NaFactura.
3. **Páginas de asesorías (M2):** tres páginas competían entre sí. Ahora hay una, `/software-para-asesorias`, centrada en
   Pamplona y Navarra.

## Lo que dicen los datos, en resumen

- La web tiene poco tráfico: 208 clics de Google en 16 meses, casi todos a la portada.
- "factura electronica navarra" es la búsqueda que funciona (31 clics).
- La mayor oportunidad son las asesorías de Pamplona: más de 1.000 impresiones en posición 5-10 y casi ningún clic.
- NaTicket y "verifactu navarra" tienen demanda, pero la web aparece lejos (posición 20-37).
- Google Ads: lo que más se busca en Navarra es el IVA foral (F-69), con picos de 590 búsquedas al mes cada trimestre.
  "Programa de facturación" apenas se busca (10 al mes) y es caro en anuncios.

## Siguiente paso

Terminar la fase 3: asignar cada palabra clave a una página de NaFactura y decidir las páginas nuevas (la primera, la guía
del F-69, antes del pico de enero de 2027).
