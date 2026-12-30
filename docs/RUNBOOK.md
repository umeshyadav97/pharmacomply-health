# PharmaComply Project Runbook

Operational notes, known issues, and verification checklists for the `pharmacomply-health` Next.js 15 + Supabase + Cloudflare OpenNext codebase.

---

## 1. Environment & Runtime Constraints

- **Framework:** Next.js `15.5.31` (App Router, `src/` directory), React 19, TypeScript.
- **Hosting target:** Cloudflare Workers via `@opennextjs/cloudflare` (`^1.21.2`) and `wrangler` (`^4.86.0`, lockfile `4.177.0`).
- **Supabase packages:** `@supabase/ssr@0.12.7` + `@supabase/supabase-js@2.114.0`.
- **Environment variables (`.env.local`, gitignored):**
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  - Never expose secret or service-role keys in browser code or public routes.
- **Known local runtime issues (Node `v20.20.1`):**
  - `npm run cf:build` fails before bundling because `wrangler@4.177.0` bundles `undici@8.13.1` (requires Node `>=22.19.0`; `createZstdDecompress` is undefined on Node 20).
  - Running `@supabase/supabase-js@2.114.0` directly in Node 20 scripts fails unless a WebSocket transport is provided (Node 22+ includes native WebSocket).
  - Running `npm run build` while `npm run dev` is active fails or hangs on `.next\trace` (`EPERM` file lock). Stop `next dev` before running a production build.

---

## 2. Public Data Flow Architecture

- **Routes (both `dynamic = "force-dynamic"`):**
  - `/` redirects to `/krishna-medical` (`src/app/page.tsx`).
  - `/[slug]` (`src/app/[slug]/page.tsx`) → `<PharmacySite />`.
  - `/[slug]/medicine-stock` (`src/app/[slug]/medicine-stock/page.tsx`) → `<MedicineStockPage />`.
  - Legacy `/p/:slug` and `/p/:slug/medicine-stock` permanently redirect (`308`) via `next.config.ts` `redirects()`.
  - `src/lib/supabase/pharmacy-repository.ts` validates slugs (`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`) and blocks reserved paths (`admin`, `login`, `api`, `p`, `images`, etc.) before querying Supabase.
- **Server-only repository:** `src/lib/supabase/pharmacy-repository.ts`
  - Uses `src/lib/supabase/server.ts` (`createServerClient` + `await cookies()`).
  - Wrapped in React `cache()` so `generateMetadata()` and the page component share one lookup per request.
  - Queries 4 public views (`public_pharmacy_profiles`, `public_drug_licences`, `public_pharmacists`, `public_medicines`) and 2 base tables (`pharmacy_settings`, `stock_publications`).
- **Pure/isomorphic helpers:** `src/lib/pharmacy-resolver.ts` (safe to import from Client Components; do not import server Supabase clients here).

---

## 3. Incident: Public Website Shows 0 Medicines & "Not Published" (2026-12-26)

### Symptoms
For both `krishna-medical` and `balaji-medical-store` (confirmed in Supabase DB to have 12 published medicines each, `stock_publications.is_published = true`, and a valid `last_published_at`):
- Public website displays `0` medicine records.
- Stock freshness badge displays `Not Published`.
- Last updated date displays `Not published yet`.

### Verified Read-Only Query Results (Publishable Key / `anon` Role)

| Relation | Type | `krishna-medical` | `balaji-medical-store` | Error |
| --- | --- | --- | --- | --- |
| `public_pharmacy_profiles` | View | 1 row | 1 row | `null` |
| `public_drug_licences` | View | 1 row | 1 row | `null` |
| `public_pharmacists` | View | 1 row | 1 row | `null` |
| `public_medicines` | View | **12 rows** | **12 rows** | `null` |
| `pharmacy_settings` | Base table | **`null` (0 rows)** | **`null` (0 rows)** | `null` |
| `stock_publications` | Base table | **`null` (0 rows)** | **`null` (0 rows)** | `null` |

### Root Cause
1. **RLS silent filtering on base tables:** `stock_publications` and `pharmacy_settings` are queried as base tables (not `public_*` views). With the publishable key (`anon` role), PostgreSQL RLS returns **0 rows with `error: null`** instead of a permission error.
2. **Fail-closed gating in `pharmacy-repository.ts`:**
   - Because `publicationRow` is `null`, `mapStockMeta()` sets `isPublished: false`, `lastPublishedAtIso: null`, and `lastPublishedDisplayDate: "Not published yet"`.
   - `const stock = stockMeta.isPublished ? medicineRows.map(mapMedicine) : [];` then **discards all 12 rows** returned by `public_medicines`.
   - Downstream, `getPublishedStockRecords(pharmacy)` and `computeStockFreshness(pharmacy)` also check `pharmacy.stockMeta.isPublished`, producing the `0 records / Not Published` UI state.
3. **Side effect on settings & theming:** Because `pharmacy_settings` also returns `null`, `announcement_text`, `show_mrp_disclosure`, `show_hospital_price_disclosure`, `stock_update_frequency`, `custom_domain`, `subdomain`, and `theme` JSONB overrides silently fall back to defaults.

### Resolution Applied (2026-12-26)
Both database permission fixes were applied directly in Supabase and verified using the publishable key (`anon` role):
1. **`stock_publications`:** Anonymous `SELECT` enabled for active pharmacies.
2. **`pharmacy_settings`:** Anonymous `SELECT` enabled for approved public columns on active pharmacies.

*(Note: The unapplied draft file `supabase/migrations/20261226084000_create_public_settings_and_publication_views.sql` was superseded by these base-table permission fixes and was not executed. `src/lib/supabase/pharmacy-repository.ts` continues querying `stock_publications` and `pharmacy_settings` directly with explicit public-safe column lists and fail-closed `stockMeta.isPublished` gating.)*

### Verified Post-Fix Results (2026-12-26)

**Direct Supabase `anon` query verification (publishable key):**

| Relation | `krishna-medical` | `balaji-medical-store` | Error |
| --- | --- | --- | --- |
| `public_pharmacy_profiles` | 1 row | 1 row | `null` |
| `public_drug_licences` | 1 row | 1 row | `null` |
| `public_pharmacists` | 1 row | 1 row | `null` |
| `pharmacy_settings` | 1 row (camelCase `theme` keys, `Weekly`, `show_mrp_disclosure: false`, `show_hospital_price_disclosure: false`) | 1 row (camelCase `theme` keys, `Weekly`, `show_mrp_disclosure: false`, `show_hospital_price_disclosure: false`) | `null` |
| `stock_publications` | `is_published: true`, `last_published_at: 2026-12-25T04:30:00+00:00` | `is_published: true`, `last_published_at: 2026-12-25T04:30:00+00:00` | `null` |
| `public_medicines` | **12 rows** | **12 rows** | `null` |

Negative check: `public_pharmacy_profiles` query for `slug = 'does-not-exist-check'` returned `{ data: null, error: null }`.

**Live SSR route verification (`http://localhost:3000`):**

| Route | HTTP | Result |
| --- | --- | --- |
| `/p/krishna-medical` | `200` | `12` published records, `25 Dec 2026`, announcement text & theme `#166534` rendered; no `"Not published yet"` banner |
| `/p/balaji-medical-store` | `200` | `12` published records, `25 Dec 2026`, announcement text & theme `#1D4ED8` rendered; no `"Not published yet"` banner |
| `/p/krishna-medical/medicine-stock` | `200` | `12` medicines (including `Amlodipine`), `25 Dec 2026`, announcement text & theme rendered |
| `/p/balaji-medical-store/medicine-stock` | `200` | `12` medicines (including `Atorvastatin`), `25 Dec 2026`, announcement text & theme rendered |
| `/p/does-not-exist-check` | `404` | Properly returns 404 |

### Diagnostics Cleanup & Files Changed (2026-12-26)
- `src/lib/supabase/pharmacy-repository.ts` — removed the temporary `[pharmacy-repository][diag]` `console.info` block after successful verification. Error logging and throwing on query errors remain intact.
- `docs/RUNBOOK.md` — recorded both completed permission fixes, post-fix verification results, and remaining work.

### Minor Data Observations (No Changes Made)
- `pharmacy_settings.public_base_url` is set to `https://pharmacomply.health` (without `/{slug}`). `buildPublicBaseUrl()` appends `/{slug}` (and strips any legacy `/p/{slug}`), and `PharmacyQRCode.tsx` uses `window.location.origin + /${slug}` when `custom_domain` is `null`.
- Verify the separate Admin Portal repository generates QR codes and preview links without the legacy `/p/` prefix.
- `pharmacy_settings.theme` uses exact camelCase keys matching `PharmacyTheme`. Note that `mint` is `#34D399` (`krishna-medical`) and `#60A5FA` (`balaji-medical-store`) — slightly more saturated than the default soft mint `#EAF5ED` (kept untouched).

### Remaining Work & Risks
- Local Node is `v20.20.1`; upgrade to Node 22 LTS (and use WSL if needed on Windows) to unblock `npm run cf:build` (`wrangler@4.177.0` / `undici@8.13.1` requirement).
- Stop `next dev` before running `npm run build` locally to avoid the `.next\trace` lock.
- Confirm Supabase Storage bucket name/URL resolution for `logo_path` and `photo_path` when pharmacy logos and pharmacist photos are uploaded.
- Wire `src/middleware.ts` to `updateSession` from `src/lib/supabase/middleware.ts` when authentication / admin routes are added.
- Decide whether to remove or archive the unused draft migration file `supabase/migrations/20261226084000_create_public_settings_and_publication_views.sql` so it is not run by mistake later.
- Keep `src/data/pharmacies.ts` untouched until mock fallback / `DEFAULT_PHARMACY_THEME` extraction is scheduled.

### Temporary Diagnostics Added (2026-12-26)
- `src/lib/supabase/pharmacy-repository.ts` now:
  - Throws on Supabase errors from `pharmacy_settings` and `stock_publications` (no longer hides query errors by degrading to `null`).
  - Logs `[pharmacy-repository][diag]` with row counts, `hasSettingsRow`, `hasPublicationRow`, `publicationIsPublished`, `hasLastPublishedAt`, `mappedStockIsPublished`, and `mappedStockCount` (no secrets or PII).

---

## 4. Open Schema/Model Gaps
- `is_demo_data` is absent from `public_pharmacy_profiles`, `public_drug_licences`, and `public_pharmacists` (mapped to `false`).
- `licence_holder_name` is absent from `public_pharmacy_profiles` (derived from first non-empty `holder_name` in `public_drug_licences`).
- `logo_path` / `photo_path` Storage bucket name is not yet configured (only absolute `http(s)://` URLs or `/` paths are passed through).
- `quantity` and `stock_unit` exist in `public_medicines` and are typed in `src/types/database.ts`, not yet rendered in `MedicineStock` UI.
- `theme` JSONB expects camelCase keys matching `PharmacyTheme` (`primary`, `primaryDark`, etc.). Confirm casing once `pharmacy_settings` is readable.
- `PharmacistProfile` expects a single `PharmacistInfo`; `public_pharmacists` selects the primary (`is_primary DESC, sort_order ASC`) row with a safe `"Not published yet"` fallback if empty.
