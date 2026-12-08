-- Localiza registros que pudieron guardarse mal por el fallo al leer importes con punto
-- de miles (1.234,56 se guardaba como 1,234) y por el IVA 0 % que pasaba a 21 %.
-- Solo lectura: no modifica nada. Ejecutar en el SQL editor de Supabase, una vez en
-- NovaFactura y otra en Nafactura (son bases de datos distintas).
--
-- Son SOSPECHOSOS, no errores confirmados: hay que comprobar cada uno con el documento real.
--   ALTA  · El dato guardado es incoherente o equivale a otro importe conocido dividido entre 1000.
--   MEDIA · Tiene la forma que deja el fallo, pero también puede ser un precio legítimo.
--   BAJA  · Solo llama la atención por ser muy inferior a lo habitual en esa empresa.
-- Una factura emitida (emitida = true) no se edita: se corrige con una rectificativa.
--
-- No detecta: un IVA que pasó de 0 % a 21 % recalculando también el total, ni importes
-- mal guardados en empresas con muy pocos registros con los que comparar.

WITH lines AS (
  SELECT
    'Línea de factura' AS tipo, l.id, l.tenant_id, l.product_id, l.description,
    ABS(l.unit_price) AS price, l.tax_rate, i.id AS parent_id,
    COALESCE(i.number, '(sin número)') AS referencia, i.status::text AS estado,
    i.status IN ('CONFIRMED', 'SENT', 'PAID', 'RECTIFIED') AS emitida,
    i.issue_date AS fecha, i.customer_id
  FROM invoice_lines l
  JOIN invoices i ON i.id = l.invoice_id AND i.tenant_id = l.tenant_id
  UNION ALL
  SELECT
    'Línea de factura recurrente', l.id, l.tenant_id, l.product_id, l.description,
    ABS(l.unit_price), l.tax_rate, r.id,
    '(recurrente)', r.status::text, false, r.start_date, r.customer_id
  FROM recurring_invoice_lines l
  JOIN recurring_invoices r ON r.id = l.recurring_invoice_id AND r.tenant_id = l.tenant_id
),
all_expenses AS (
  SELECT
    'Gasto' AS tipo, id, tenant_id, supplier_id, description, date AS fecha,
    base_amount, vat_rate, vat_amount, total_amount
  FROM expenses
  UNION ALL
  SELECT
    'Gasto recurrente', id, tenant_id, supplier_id, description, start_date,
    base_amount, vat_rate, vat_amount, total_amount
  FROM recurring_expenses
),
-- Every price known for a product: the catalog one and those already invoiced
known_prices AS (
  SELECT tenant_id, id AS product_id, unit_price AS price FROM products
  UNION
  SELECT tenant_id, product_id, price FROM lines WHERE product_id IS NOT NULL
),
typical_line AS (
  SELECT tenant_id, PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY price) AS median
  FROM lines WHERE price > 0 GROUP BY tenant_id HAVING COUNT(*) >= 5
),
typical_expense AS (
  SELECT tenant_id, supplier_id, PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY total_amount) AS median
  FROM all_expenses WHERE supplier_id IS NOT NULL
  GROUP BY tenant_id, supplier_id HAVING COUNT(*) >= 3
),
suspects AS (
  -- Lines: same product invoiced at 1000 times this price
  SELECT 1 AS nivel, 'Otro precio del mismo producto es 1000 veces mayor' AS motivo,
    l.tipo, l.tenant_id, l.parent_id AS registro_id, l.id AS detalle_id, l.referencia, l.estado,
    l.emitida, l.fecha, l.description AS descripcion, l.price AS importe_guardado,
    MAX(k.price) AS importe_de_referencia, l.tax_rate AS iva
  FROM lines l
  JOIN known_prices k ON k.tenant_id = l.tenant_id AND k.product_id = l.product_id
    AND k.price >= 1000 AND FLOOR(k.price) / 1000 = l.price
  GROUP BY l.tipo, l.tenant_id, l.parent_id, l.id, l.referencia, l.estado, l.emitida, l.fecha,
    l.description, l.price, l.tax_rate

  UNION ALL
  -- Lines: exactly three decimals, what "1.234,56" turns into
  SELECT 2, 'Precio con 3 decimales exactos', tipo, tenant_id, parent_id, id, referencia, estado,
    emitida, fecha, description, price, price * 1000, tax_rate
  FROM lines
  WHERE price >= 1 AND price < 1000 AND price = ROUND(price, 3) AND price <> ROUND(price, 2)

  UNION ALL
  -- Lines: far below what the tenant usually invoices
  SELECT 3, 'Precio muy inferior al habitual de la empresa', l.tipo, l.tenant_id, l.parent_id, l.id,
    l.referencia, l.estado, l.emitida, l.fecha, l.description, l.price,
    ROUND(t.median::numeric, 2), l.tax_rate
  FROM lines l
  JOIN typical_line t ON t.tenant_id = l.tenant_id
  WHERE l.price >= 1 AND l.price < 1000 AND l.price * 50 <= t.median

  UNION ALL
  -- Catalog: invoiced before at 1000 times the current price
  SELECT 1, 'Se ha facturado a un precio 1000 veces mayor', 'Producto', p.tenant_id, p.id, p.id,
    COALESCE(p.reference, '(sin referencia)'), NULL, false, p.updated_at::date, p.name, p.unit_price,
    MAX(k.price), p.tax_rate
  FROM products p
  JOIN known_prices k ON k.tenant_id = p.tenant_id AND k.product_id = p.id
    AND k.price >= 1000 AND FLOOR(k.price) / 1000 = p.unit_price
  GROUP BY p.id

  UNION ALL
  SELECT 2, 'Precio con 3 decimales exactos', 'Producto', tenant_id, id, id,
    COALESCE(reference, '(sin referencia)'), NULL, false, updated_at::date, name, unit_price,
    unit_price * 1000, tax_rate
  FROM products
  WHERE unit_price >= 1 AND unit_price < 1000
    AND unit_price = ROUND(unit_price, 3) AND unit_price <> ROUND(unit_price, 2)

  UNION ALL
  -- Catalog: 21 % now, but invoiced at 0 % to Spanish customers (foreign ones are always at 0 %)
  SELECT 2, 'IVA al 21 %, pero se ha facturado al 0 % a clientes españoles', 'Producto', p.tenant_id,
    p.id, p.id, COALESCE(p.reference, '(sin referencia)'), NULL, false, p.updated_at::date, p.name,
    p.unit_price, NULL, p.tax_rate
  FROM products p
  JOIN tenants t ON t.id = p.tenant_id AND t.tax_regime = 'GENERAL'
  WHERE p.tax_rate = 21
    AND EXISTS (
      SELECT 1 FROM lines l
      JOIN customers c ON c.id = l.customer_id AND c.tenant_id = l.tenant_id
      WHERE l.tenant_id = p.tenant_id AND l.product_id = p.id AND l.tax_rate = 0
        AND c.type NOT IN ('INTRACOMMUNITY', 'FOREIGN')
    )

  UNION ALL
  -- Expenses: the stored VAT does not match base and rate (5 cents of rounding allowed)
  SELECT 1, 'El IVA guardado no cuadra con la base y el tipo', tipo, tenant_id, id, id, NULL, NULL,
    false, fecha, description, total_amount, ROUND(base_amount * (1 + vat_rate / 100), 2), vat_rate
  FROM all_expenses
  WHERE ABS(vat_amount - base_amount * vat_rate / 100) > 0.05

  UNION ALL
  -- Expenses: another one from the same supplier is 1000 times this amount
  SELECT 1, 'Otro gasto del mismo proveedor es 1000 veces mayor', e.tipo, e.tenant_id, e.id, e.id,
    NULL, NULL, false, e.fecha, e.description, e.total_amount, MAX(o.total_amount), e.vat_rate
  FROM all_expenses e
  JOIN all_expenses o ON o.tenant_id = e.tenant_id AND o.supplier_id = e.supplier_id
    AND (
      (o.total_amount >= 1000 AND ROUND(FLOOR(o.total_amount) / 1000, 2) = e.total_amount)
      OR (o.base_amount >= 1000 AND ROUND(FLOOR(o.base_amount) / 1000, 2) = e.base_amount)
    )
  GROUP BY e.tipo, e.tenant_id, e.id, e.fecha, e.description, e.total_amount, e.vat_rate

  UNION ALL
  SELECT 3, 'Importe muy inferior al habitual de ese proveedor', e.tipo, e.tenant_id, e.id, e.id, NULL,
    NULL, false, e.fecha, e.description, e.total_amount, ROUND(t.median::numeric, 2), e.vat_rate
  FROM all_expenses e
  JOIN typical_expense t ON t.tenant_id = e.tenant_id AND t.supplier_id = e.supplier_id
  WHERE e.total_amount >= 1 AND e.total_amount * 50 <= t.median
),
-- One row per record, with its strongest level and every reason found
grouped AS (
  SELECT
    MIN(nivel) AS nivel, tipo, tenant_id, registro_id, detalle_id, referencia, estado, emitida,
    fecha, descripcion, importe_guardado, iva,
    (ARRAY_AGG(importe_de_referencia ORDER BY nivel))[1] AS importe_de_referencia,
    STRING_AGG(motivo, ' · ' ORDER BY nivel) AS motivos
  FROM suspects
  GROUP BY tipo, tenant_id, registro_id, detalle_id, referencia, estado, emitida, fecha,
    descripcion, importe_guardado, iva
)
SELECT
  CASE g.nivel WHEN 1 THEN 'ALTA' WHEN 2 THEN 'MEDIA' ELSE 'BAJA' END AS sospecha,
  g.emitida,
  g.tipo,
  t.business_name AS empresa,
  g.referencia,
  g.estado,
  g.fecha,
  LEFT(g.descripcion, 80) AS descripcion,
  g.importe_guardado,
  g.importe_de_referencia,
  g.iva,
  g.motivos,
  g.registro_id,
  g.tenant_id
FROM grouped g
JOIN tenants t ON t.id = g.tenant_id
ORDER BY g.nivel, g.emitida DESC, empresa, g.fecha DESC;
