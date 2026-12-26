-- PharmaComply: Prepare public views for stock publication metadata & website settings.
-- STATUS: PREPARED ONLY — NOT YET EXECUTED against `pharmacomply-dev`.
--
-- IMPORTANT:
-- Before executing, run the pre-flight inspection queries below in the Supabase SQL Editor
-- to confirm:
--   1. The base pharmacy table name and active-status column (assumed below as
--      `public.pharmacies` with `status = 'active'` — adjust if different).
--   2. How existing `public_*` views (`public_pharmacy_profiles`, `public_medicines`,
--      `public_drug_licences`, `public_pharmacists`) are configured (`security_invoker`).
--   3. Existing RLS policies on `public.pharmacies`, `public.pharmacy_settings`, and
--      `public.stock_publications`.

-- ============================================================================
-- STEP 0: READ-ONLY PRE-FLIGHT INSPECTION (run first in SQL Editor)
-- ============================================================================
-- SELECT c.relname AS view_name, c.reloptions
-- FROM pg_class c
-- JOIN pg_namespace n ON n.oid = c.relnamespace
-- WHERE n.nspname = 'public'
--   AND c.relkind = 'v'
--   AND c.relname IN (
--     'public_pharmacy_profiles',
--     'public_medicines',
--     'public_drug_licences',
--     'public_pharmacists'
--   );
--
-- SELECT schemaname, tablename, policyname, roles, cmd, qual
-- FROM pg_policies
-- WHERE schemaname = 'public'
--   AND tablename IN ('pharmacies', 'pharmacy_settings', 'stock_publications')
-- ORDER BY tablename, policyname;

-- ============================================================================
-- STEP 1: CREATE PUBLIC-SAFE VIEWS (strictly verified columns only)
-- ============================================================================
-- Choose ONE of the two security models below to match how your existing
-- `public_*` views are configured:
--
--   OPTION A (security_invoker = true + narrow RLS policies on base tables):
--     - Views execute with the caller's (`anon`) privileges and respect RLS.
--     - REQUIRES `anon` to have SELECT privilege + a narrow `FOR SELECT TO anon`
--       policy on `stock_publications` and `pharmacy_settings` (otherwise the
--       views will still return 0 rows!).
--     - Note: if `anon` has SELECT on the base table, PostgREST allows `anon`
--       to query ALL columns of active rows on the base table directly (even
--       columns omitted from the view). Revoking base-table column access or
--       using Option B prevents exposing future private columns.
--
--   OPTION B (security_invoker = false, base tables remain fully closed to anon):
--     - Keep `stock_publications` and `pharmacy_settings` completely inaccessible
--       to `anon` (no base-table RLS policy change or GRANT needed).
--     - Views explicitly project ONLY public-safe columns and filter to active
--       pharmacies. Note: Supabase Advisor flags views without `security_invoker`
--       so manual review of column lists and WHERE filters is required.
--
-- Below is OPTION A (as requested: `security_invoker = true`):

CREATE OR REPLACE VIEW public.public_stock_publications
WITH (security_invoker = true) AS
SELECT
  sp.pharmacy_id,
  sp.is_published,
  sp.last_published_at,
  sp.publish_source_note
FROM public.stock_publications AS sp
INNER JOIN public.public_pharmacy_profiles AS p
  ON p.id = sp.pharmacy_id;

CREATE OR REPLACE VIEW public.public_pharmacy_settings
WITH (security_invoker = true) AS
SELECT
  ps.pharmacy_id,
  ps.announcement_text,
  ps.show_stock_status,
  ps.show_category_filters,
  ps.show_mrp_disclosure,
  ps.show_hospital_price_disclosure,
  ps.stock_update_frequency,
  ps.disclosure_mode_label,
  ps.public_base_url,
  ps.custom_domain,
  ps.subdomain,
  ps.theme
FROM public.pharmacy_settings AS ps
INNER JOIN public.public_pharmacy_profiles AS p
  ON p.id = ps.pharmacy_id;

REVOKE ALL ON public.public_stock_publications FROM PUBLIC;
REVOKE ALL ON public.public_pharmacy_settings FROM PUBLIC;

GRANT SELECT ON public.public_stock_publications TO anon, authenticated;
GRANT SELECT ON public.public_pharmacy_settings TO anon, authenticated;

-- NOTE FOR OPTION A ONLY:
-- Because `security_invoker = true` checks RLS on the underlying base tables as `anon`,
-- these views will STILL return 0 rows unless `anon` has a matching SELECT policy on
-- `public.stock_publications` and `public.pharmacy_settings` (scoped to active pharmacies).
-- Joining `public.public_pharmacy_profiles` already restricts rows to active pharmacies
-- returned by that view; verify with the policy check query in STEP 0 before adding:
--
-- GRANT SELECT (pharmacy_id, is_published, last_published_at, publish_source_note)
--   ON public.stock_publications TO anon;
-- CREATE POLICY "anon_read_active_stock_publications"
--   ON public.stock_publications
--   FOR SELECT
--   TO anon
--   USING (
--     EXISTS (
--       SELECT 1
--       FROM public.public_pharmacy_profiles p
--       WHERE p.id = stock_publications.pharmacy_id
--     )
--   );
--
-- GRANT SELECT (
--   pharmacy_id,
--   announcement_text,
--   show_stock_status,
--   show_category_filters,
--   show_mrp_disclosure,
--   show_hospital_price_disclosure,
--   stock_update_frequency,
--   disclosure_mode_label,
--   public_base_url,
--   custom_domain,
--   subdomain,
--   theme
-- ) ON public.pharmacy_settings TO anon;
-- CREATE POLICY "anon_read_active_pharmacy_settings"
--   ON public.pharmacy_settings
--   FOR SELECT
--   TO anon
--   USING (
--     EXISTS (
--       SELECT 1
--       FROM public.public_pharmacy_profiles p
--       WHERE p.id = pharmacy_settings.pharmacy_id
--     )
--   );
--
-- NOTE FOR OPTION B INSTEAD (if you want zero base-table policies for `anon`):
-- Replace `WITH (security_invoker = true)` above with `WITH (security_invoker = false)`
-- and omit the base-table GRANT/CREATE POLICY statements.

-- ============================================================================
-- STEP 2: POST-EXECUTION VERIFICATION QUERIES (read-only)
-- ============================================================================
-- SELECT p.slug, sp.is_published, sp.last_published_at
-- FROM public.public_pharmacy_profiles p
-- LEFT JOIN public.public_stock_publications sp ON sp.pharmacy_id = p.id
-- ORDER BY p.slug;
--
-- SELECT p.slug, ps.stock_update_frequency, ps.show_mrp_disclosure, ps.theme
-- FROM public.public_pharmacy_profiles p
-- LEFT JOIN public.public_pharmacy_settings ps ON ps.pharmacy_id = p.id
-- ORDER BY p.slug;
--
-- SELECT p.slug, count(m.id) AS published_medicine_count
-- FROM public.public_pharmacy_profiles p
-- LEFT JOIN public.public_medicines m ON m.pharmacy_id = p.id
-- GROUP BY p.slug
-- ORDER BY p.slug;
