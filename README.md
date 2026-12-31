# PharmaComply Public Website

The public-facing pharmacy disclosure website for **PharmaComply**, built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, and Supabase, and deployed to **Cloudflare Workers** using **OpenNext Cloudflare**.

| Property | Value |
| --- | --- |
| Project | PharmaComply Public Website |
| Package name | `pharmacomply-health` |
| Cloudflare Worker name | `pharmacomply-health` |
| Framework | Next.js 15 (App Router, `src/` directory) |
| Deployment platform | Cloudflare Workers |
| Adapter | `@opennextjs/cloudflare` |
| Package manager | `npm` |
| Production domain | `https://pharmacomply.health` |

## Overview

This repository serves the public pharmacy profile and published medicine stock pages backed by Supabase public views and tables:

- Path-based pharmacy profile: `/{slug}`
- Path-based medicine stock: `/{slug}/medicine-stock`
- Subdomain-based pharmacy profile: `{subdomain}.pharmacomply.health/`
- Subdomain-based medicine stock: `{subdomain}.pharmacomply.health/medicine-stock`
- Legacy redirects: `/p/:slug` and `/p/:slug/medicine-stock` permanently redirect (HTTP `308`) to `/:slug` and `/:slug/medicine-stock` (configured in `next.config.ts`).
- Root domain behavior: `/` redirects to `/krishna-medical` on non-subdomain hosts (`pharmacomply.health`, `localhost`, `*.workers.dev`, and reserved subdomains).

> **Compliance note:** The exact stock disclosure format, deadlines, and other obligations must be checked against the signed UP FSDA order and confirmed with the local Drug Inspector before production use.

---

## Cloudflare Architecture

PharmaComply separates the Public Website and Admin Portal into two independent Cloudflare Workers:

| Component | Cloudflare Worker | Domain / Routes |
| --- | --- | --- |
| **Public Website** (this repo) | `pharmacomply-health` | `pharmacomply.health`, `*.pharmacomply.health` |
| **Admin Portal** (separate repo) | `pharmacomply-admin` | `admin.pharmacomply.health` |

Key architectural notes:

- **One Worker for all public pharmacies:** Both path-based (`https://pharmacomply.health/{slug}`) and subdomain-based (`https://{subdomain}.pharmacomply.health`) pharmacies are served by the same `pharmacomply-health` Worker and read from the same Supabase project.
- **URL mode is driven by Supabase:** `pharmacy_settings.subdomain` determines whether a pharmacy uses path-based (`NULL`) or subdomain-based (non-`NULL`) URLs.
- **Reserved host protection:** `src/lib/hostname.ts` prevents the root domain (`pharmacomply.health`), `*.workers.dev`, plain `localhost`, multi-level subdomains, and reserved subdomains (`www`, `admin`, `api`, `app`, `assets`, `auth`, `cdn`, `dashboard`, `dev`, `docs`, `help`, `login`, `mail`, `preview`, `staging`, `static`, `status`, `support`) from being resolved as pharmacy subdomains.
- **Separate Admin Portal:** The Admin Portal (`pharmacomply-admin`) is a separate application in its own repository. **Never** deploy the Admin Portal using this repository's `npm run cf:deploy` command.
- **Static image serving:** `next.config.ts` sets `images: { unoptimized: true }` so images are served directly on Cloudflare Workers without native `sharp` optimization.

### Runtime Configuration Summary

From `wrangler.jsonc`:

- `name`: `"pharmacomply-health"`
- `main`: `".open-next/worker.js"`
- `compatibility_date`: `"2025-09-23"`
- `compatibility_flags`: `["nodejs_compat", "global_fetch_strictly_public"]`
- `assets`: `{ "directory": ".open-next/assets", "binding": "ASSETS" }`
- `observability`: `{ "enabled": true }`

From `open-next.config.ts`:

- Uses the default `defineCloudflareConfig()` from `@opennextjs/cloudflare`.

---

## Prerequisites

Before installing or deploying this project, make sure you have:

1. **Node.js** — Node.js **22 LTS or newer** is recommended. Both `@supabase/supabase-js` (`^2.114.0`) and `wrangler` (`^4.86.0` / `undici`) expect modern Node.js APIs; older Node 20.x releases can fail during the Cloudflare/OpenNext build.
   - *Windows tip:* OpenNext works on Windows, though WSL is recommended if you run into platform-specific build issues.
2. **npm** — Included with Node.js. This project uses `npm` and `package-lock.json`.
3. **Cloudflare account** — With access to the account that hosts the `pharmacomply-health` Worker and the `pharmacomply.health` DNS zone (required for deployment).
4. **Wrangler CLI authentication** — Wrangler is installed locally as a devDependency (`wrangler`). Log in before previewing remote resources or deploying:
   ```bash
   npx wrangler login
   ```
   Verify your active Cloudflare session with:
   ```bash
   npx wrangler whoami
   ```
5. **Required environment variables** — See the next section.

---

## Environment Variables

Copy `.env.example` to `.env.local` for local development (never commit `.env.local` or real credentials):

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | **Yes** | Your Supabase project URL (e.g. `https://<project-ref>.supabase.co`). |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Yes** | Your Supabase publishable (public) API key. Never use a service-role or secret key here. |
| `NEXT_PUBLIC_SITE_URL` | Optional | Public base URL for canonical links and QR fallback (e.g. `https://pharmacomply.health`). |
| `NEXT_PUBLIC_BASE_DOMAIN` | Optional | Base domain used for subdomain extraction in `src/lib/hostname.ts`. Defaults to `pharmacomply.health`. |

> **Security:** Only public Supabase variables are used by this website. Do **not** add or expose a `SUPABASE_SERVICE_ROLE_KEY` or secret key in client code or `.env.example`.

For **Cloudflare production builds/deployments**, ensure the required `NEXT_PUBLIC_*` environment variables are available in your build environment and/or configured in Cloudflare Workers variables & secrets as appropriate. Because `NEXT_PUBLIC_*` variables are inlined during the Next.js build, changes require rebuilding and redeploying the Worker.

---

## Installation

Install project dependencies from the repository root:

```bash
npm install
```

### When to reinstall dependencies

Run `npm install` again whenever:

- You clone the repository for the first time.
- `package.json` or `package-lock.json` changes (for example, after pulling updates).
- You switch branches with different dependency versions.
- You encounter missing module errors or deleted `node_modules/`.
- You upgrade Node.js to a new major version.

---

## Available Scripts

All scripts defined in `package.json`:

| Command | Script | Purpose |
| --- | --- | --- |
| `npm run dev` | `next dev` | Start local Next.js development server. |
| `npm run build` | `next build` | Create a standard Next.js production build (`.next/`). |
| `npm run start` | `next start` | Run the standard Next.js build locally on Node.js. |
| `npm run lint` | `next lint` | Run Next.js ESLint checks. |
| `npm run cf:build` | `opennextjs-cloudflare build` | Build Next.js and transform it for Cloudflare Workers (`.open-next/`). |
| `npm run cf:preview` | `opennextjs-cloudflare build && opennextjs-cloudflare preview` | Build OpenNext output and preview it locally in the Cloudflare Worker runtime. |
| `npm run cf:deploy` | `opennextjs-cloudflare build && opennextjs-cloudflare deploy` | Build OpenNext output and deploy to the `pharmacomply-health` Cloudflare Worker. |

---

## Local Development

Start the Next.js development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

- Visiting `http://localhost:3000/` redirects to `/krishna-medical` (path-based mode).
- Path-based pharmacy profile: `http://localhost:3000/{slug}`
- Path-based medicine stock: `http://localhost:3000/{slug}/medicine-stock`
- Local subdomain testing: `http://{subdomain}.localhost:3000` and `http://{subdomain}.localhost:3000/medicine-stock` (supported by `src/lib/hostname.ts` when the pharmacy has `pharmacy_settings.subdomain` set in Supabase).

> **Note:** Stop the `npm run dev` server before running `npm run build` on Windows to avoid `.next\trace` file-lock errors.

---

## TypeScript Check

Run TypeScript type-checking without emitting files:

```bash
npx tsc --noEmit
```

Resolve all TypeScript errors **before** running a production build or deploying to Cloudflare. A clean `npx tsc --noEmit` run exits with status code `0` and produces no output.

---

## Production Build

### Standard Next.js Build

```bash
npm run build
```

This runs `next build` and outputs the standard Next.js build into `.next/`. Use it to verify compilation, routing, metadata generation, and page bundling before building for Cloudflare.

### Cloudflare / OpenNext Build

```bash
npm run cf:build
```

This runs `opennextjs-cloudflare build` and prepares the app specifically for Cloudflare Workers.

### Difference Between `npm run build` and `npm run cf:build`

| Aspect | `npm run build` | `npm run cf:build` |
| --- | --- | --- |
| Command | `next build` | `opennextjs-cloudflare build` |
| Output directory | `.next/` | `.open-next/` (`.open-next/worker.js` and `.open-next/assets/`) |
| Target runtime | Node.js server (`npm run start`) | Cloudflare Workers runtime (`wrangler.jsonc`) |
| Purpose | Fast local verification of Next.js compilation, routes, and static/dynamic pages | Packages the Next.js app into a Cloudflare Worker bundle + static asset directory for preview/deploy |

Both `.next/` and `.open-next/` are ignored by Git.

---

## Cloudflare Preview

Build the OpenNext bundle and run it locally inside the Cloudflare Worker runtime:

```bash
npm run cf:preview
```

What this does:

1. Runs `opennextjs-cloudflare build` to generate `.open-next/worker.js` and `.open-next/assets/`.
2. Starts `opennextjs-cloudflare preview` using the local Workers runtime configured by `wrangler.jsonc`.

Before deploying, use the preview URL printed in the terminal to verify:

- Path-based pharmacy profile (`/{slug}`) and medicine stock (`/{slug}/medicine-stock`).
- Legacy `/p/{slug}` redirects return HTTP `308`.
- Supabase data loads without runtime or Workers compatibility errors.
- Logos, hero images, and favicon assets load from `.open-next/assets`.
- No console errors or unexpected 404/500 responses occur.

---

## Production Deployment

Deploy the Public Website to Cloudflare Workers using the project's npm script:

```bash
npm run cf:deploy
```

> **Important:** Always use `npm run cf:deploy` rather than calling `npx wrangler deploy` directly. `npx wrangler deploy` alone would skip the OpenNext build step and deploy stale or missing `.open-next/` output.

What `npm run cf:deploy` does step by step:

1. **OpenNext builds the application** (`opennextjs-cloudflare build`).
2. **Cloudflare Worker output is generated** (`.open-next/worker.js` and `.open-next/assets/`).
3. **The Worker is deployed to Cloudflare** (`opennextjs-cloudflare deploy` via Wrangler).
4. **Target Worker:** The configured Worker name in `wrangler.jsonc` is `pharmacomply-health`.

Confirm the deployment output reports a successful upload and active Worker version for `pharmacomply-health`.

---

## Post-Deployment Verification

After `npm run cf:deploy` completes, test all URL patterns:

| Route Type | URL Pattern |
| --- | --- |
| Root domain | `https://pharmacomply.health` |
| Path-based pharmacy | `https://pharmacomply.health/{slug}` |
| Subdomain-based pharmacy | `https://{subdomain}.pharmacomply.health` |
| Path-based medicine stock | `https://pharmacomply.health/{slug}/medicine-stock` |
| Subdomain medicine stock | `https://{subdomain}.pharmacomply.health/medicine-stock` |

Verify the following on the deployed site:

- [ ] Pharmacy profile loads correctly (name, address, drug licences, registered pharmacists, contact details).
- [ ] Supabase data loads live (no empty states or stale data).
- [ ] Published/public visibility rules work (inactive pharmacies return 404; unpublished medicines and unpublished stock do not appear publicly).
- [ ] Images and logos display properly (hero doctor image, pharmacist photos if uploaded, pharmacy logo or medical cross icon).
- [ ] Favicon and app icons load (`/icon.png`, `/apple-icon.png`, `/manifest.webmanifest`).
- [ ] Navigation links work in both path-based and subdomain-based modes.
- [ ] Medicine stock page works (search, category filter, availability filter, sorting, pagination, mobile layout, retail vs. hospital columns).
- [ ] Canonical URLs are correct (`https://pharmacomply.health/{slug}` for path mode; `https://{subdomain}.pharmacomply.health` for subdomain mode; `/medicine-stock` appended for stock pages).
- [ ] Legacy `/p/{slug}` URLs permanently redirect (`308`) to `/{slug}`.
- [ ] Admin Portal (`https://admin.pharmacomply.health`) remains accessible and unaffected.

Quick CLI header check example:

```bash
curl -I https://pharmacomply.health
curl -I https://pharmacomply.health/p/krishna-medical
```

---

## Troubleshooting

### `npm install` errors

- Check Node.js version (`node -v`). Use Node.js 22 LTS or newer.
- If peer dependency warnings/errors appear for Supabase packages, inspect the resolved tree:
  ```bash
  npm ls @supabase/ssr @supabase/supabase-js
  ```
- If `node_modules` is corrupted, delete `node_modules` and reinstall cleanly using `npm ci` (if `package-lock.json` is up to date) or `npm install`.

### TypeScript errors

- Run the full checker to see every error with file and line numbers:
  ```bash
  npx tsc --noEmit
  ```
- Fix all reported type errors before running `npm run build` or `npm run cf:deploy`.

### Next.js build errors

- Stop any running `npm run dev` server before running `npm run build` (prevents `.next\trace` `EPERM` lock errors on Windows).
- If you see stale manifest errors (such as `Invariant: no direct app page entry found for ...`), delete `.next` and rebuild:
  - PowerShell: `Remove-Item -Recurse -Force .next; npm run build`
  - macOS/Linux/WSL: `rm -rf .next && npm run build`
- Run `npm run lint` to catch lint issues if needed.

### OpenNext build failures

- Verify your Node.js version:
  ```bash
  node -v
  ```
  Older Node 20.x versions can fail inside `wrangler` / `undici` (for example, `TypeError: Cannot read properties of undefined (reading 'bind')` involving `createZstdDecompress`). Upgrade to Node.js 22 LTS or newer.
- Delete stale `.next` and `.open-next` directories and re-run `npm run cf:build`.
- Confirm `open-next.config.ts` and `wrangler.jsonc` have not been altered unexpectedly.
- On Windows, if native/path issues persist during OpenNext bundling, try running the build inside WSL.

### Wrangler authentication failures

- Check your current login status:
  ```bash
  npx wrangler whoami
  ```
- Re-authenticate if the session expired or points to the wrong account:
  ```bash
  npx wrangler logout
  npx wrangler login
  ```
- In CI/headless environments, ensure `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are set with Workers deployment permissions.

### Cloudflare deployment errors

- Always deploy with `npm run cf:deploy` (not `npx wrangler deploy`).
- Verify `wrangler.jsonc` still has `"name": "pharmacomply-health"` and `"main": ".open-next/worker.js"`.
- Confirm you have sufficient permissions on the Cloudflare account that owns the `pharmacomply-health` Worker.
- Check live Worker logs for runtime errors:
  ```bash
  npx wrangler tail pharmacomply-health
  ```

### Missing environment variables

- Confirm `.env.local` exists locally and contains both `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (compare keys with `.env.example`).
- Remember that `NEXT_PUBLIC_*` variables are embedded at build time — restart `npm run dev` or rebuild/redeploy after changing them.
- Never place real keys in `.env.example` or commit `.env.local`.

### Supabase connection errors

- Verify `NEXT_PUBLIC_SUPABASE_URL` is a valid HTTPS Supabase URL with no trailing slash or typos.
- Verify `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` matches the same Supabase project as the URL.
- Check whether the Supabase project is paused or unreachable from your network.
- Note that querying the root OpenAPI endpoint (`GET /rest/v1/`) with a publishable key may return `401 Unauthorized` when Supabase restricts root schema introspection; test a public view/table directly instead.

### Supabase RLS permission errors

- Because this website uses only the public/anonymous Supabase client (no service-role key), every queried table or view must allow `anon` `SELECT` access via RLS policies.
- **Symptom: 0 medicines / `Not Published` with no explicit error:** Check that `anon` has `SELECT` RLS policies for active pharmacies on `stock_publications` and `pharmacy_settings` (as well as the public views `public_pharmacy_profiles`, `public_medicines`, `public_drug_licences`, and `public_pharmacists`).
- **Symptom: `42501: permission denied for table pharmacy_settings`:** Some optional display/visibility columns on `pharmacy_settings` may not be granted to `anon`. Check column-level grants and RLS policies in Supabase. The repository (`src/lib/supabase/pharmacy-repository.ts`) isolates optional column queries so missing optional column grants do not crash the page, though those optional toggles won't take effect until granted.

### Pharmacy subdomain resolution problems

- Confirm the pharmacy exists, has `status = 'active'`, and has `pharmacy_settings.subdomain` set to the exact single-label subdomain (e.g. `abhishek-medical-store`, lowercase, no dots or protocol).
- Remember that reserved subdomains (`www`, `admin`, `api`, etc.), root `pharmacomply.health`, multi-level subdomains (`a.b.pharmacomply.health`), and `*.workers.dev` are intentionally **not** treated as pharmacy subdomains (see `src/lib/hostname.ts`).
- Verify `NEXT_PUBLIC_BASE_DOMAIN` is either unset (defaults to `pharmacomply.health`) or set to the exact base domain.
- Test locally using `http://<subdomain>.localhost:3000`.

### Cloudflare DNS and Worker route problems

- Confirm DNS records and Worker routes are configured in Cloudflare for:
  - `pharmacomply.health` → `pharmacomply-health` Worker
  - `*.pharmacomply.health/*` → `pharmacomply-health` Worker (wildcard DNS + Universal SSL)
  - `admin.pharmacomply.health/*` → `pharmacomply-admin` Worker (must remain routed separately from the wildcard route)
- Verify DNS resolution and HTTP response headers:
  ```bash
  nslookup pharmacomply.health
  nslookup <subdomain>.pharmacomply.health
  curl -I https://<subdomain>.pharmacomply.health
  ```
- Confirm SSL/TLS Universal SSL covers `pharmacomply.health` and `*.pharmacomply.health` (active status in Cloudflare Dashboard).

---

## Deployment Checklist

- [ ] Install dependencies.
- [ ] Run TypeScript checks.
- [ ] Run normal production build.
- [ ] Run Cloudflare preview.
- [ ] Verify environment variables.
- [ ] Deploy using npm run cf:deploy.
- [ ] Check Cloudflare deployment output.
- [ ] Open the production domain.
- [ ] Test path-based pharmacy URLs.
- [ ] Test subdomain-based pharmacy URLs.
- [ ] Test medicine-stock routes.
- [ ] Verify Admin Portal remains accessible.
