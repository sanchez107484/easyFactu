-- HU-04 · Registros de Google Ads y su primera factura, por campaña, grupo y palabra clave.
-- Mide la activación con nuestros datos, sin depender de las conversiones de Google.
--
-- Registro   = usuario dueño de su empresa con signup_utm_source = 'google'
--              (utm_campaign = ID de campaña, utm_content = ID de grupo, utm_term = palabra clave).
-- Activado   = su empresa emite la primera factura en los 7 días siguientes al registro
--              (mismos estados que la HU-01: CONFIRMED, SENT, PAID, RECTIFIED; borradores,
--              proformas y presupuestos no cuentan). Momento de emisión = chained_at
--              (se fija al confirmar); las filas antiguas sin él usan issue_date.
-- La tasa solo cuenta registros con la ventana de 7 días ya cerrada; los más recientes
-- salen aparte en «en_ventana» para que no bajen el porcentaje.
--
-- Ejecutar en Supabase (SQL editor, solo lectura).

WITH ad_groups (ad_group_id, ad_group_name) AS (
  -- Nombres a 11-dic-2026; un grupo nuevo sale con su ID hasta que se añada aquí.
  VALUES
    ('202004180105', 'Programa autónomos'),
    ('205132461960', 'Gratis'),
    ('201373188926', 'IRPF')
),
signups AS (
  SELECT
    u.id AS user_id,
    u.created_at AS signed_up_at,
    COALESCE(u.signup_utm_campaign, '(sin dato)') AS campaign_id,
    COALESCE(u.signup_utm_content, '(sin dato)') AS ad_group_id,
    COALESCE(u.signup_utm_term, '(sin dato)') AS keyword,
    tu.tenant_id
  FROM users u
  JOIN tenant_users tu ON tu.user_id = u.id AND tu.is_owner
  WHERE u.signup_utm_source = 'google'
),
first_invoices AS (
  SELECT
    i.tenant_id,
    MIN(COALESCE(i.chained_at, i.issue_date::timestamp)) AS first_invoice_at
  FROM invoices i
  WHERE i.status IN ('CONFIRMED', 'SENT', 'PAID', 'RECTIFIED')
  GROUP BY i.tenant_id
),
signup_outcomes AS (
  SELECT
    s.*,
    s.signed_up_at > now() - INTERVAL '7 days' AS is_window_open,
    f.first_invoice_at IS NOT NULL
      AND f.first_invoice_at <= s.signed_up_at + INTERVAL '7 days' AS is_activated_7d
  FROM signups s
  LEFT JOIN first_invoices f ON f.tenant_id = s.tenant_id
)
SELECT
  o.campaign_id,
  o.ad_group_id,
  COALESCE(g.ad_group_name, o.ad_group_id) AS grupo,
  o.keyword,
  COUNT(*) AS registros,
  COUNT(*) FILTER (WHERE o.is_activated_7d) AS primeras_facturas_7d,
  COUNT(*) FILTER (WHERE o.is_window_open) AS en_ventana,
  ROUND(
    100.0 * COUNT(*) FILTER (WHERE o.is_activated_7d AND NOT o.is_window_open)
      / NULLIF(COUNT(*) FILTER (WHERE NOT o.is_window_open), 0),
    1
  ) AS activacion_7d_pct
FROM signup_outcomes o
LEFT JOIN ad_groups g ON g.ad_group_id = o.ad_group_id
GROUP BY o.campaign_id, o.ad_group_id, g.ad_group_name, o.keyword
ORDER BY registros DESC, o.ad_group_id, o.keyword;
