# PharmaComply — public pharmacy website starter

A responsive Next.js App Router + TypeScript + Tailwind starter for a pharmacy's public information website.

## Run locally
1. Install Node.js 20+
2. `npm install`
3. `npm run dev`
4. Open http://localhost:3000

## Included
- Light, responsive public pharmacy website inspired by the supplied ecommerce visual reference.
- Dynamic pharmacy content in `src/data/pharmacies.ts`.
- Dynamic theme tokens through CSS variables in `src/app/globals.css`.
- Reusable sections for pharmacy profile, licence, pharmacist, published stock and update timestamp.
- Dynamic route: `/[slug]` (demo: `/krishna-medical`).
- Legacy `/p/[slug]` and `/p/[slug]/medicine-stock` URLs permanently redirect (HTTP `308`) to `/[slug]` and `/[slug]/medicine-stock`.

## Important
This is a **frontend demo with sample data**, not a production compliance system. It does not yet have authentication, Supabase, tenant isolation, audit logs, Excel upload, stock publishing workflow, domain mapping or legal validation. Do not publish sample details as real pharmacy information.

The exact stock disclosure format, deadlines and other obligations must be checked against the signed UP FSDA order and confirmed with the local Drug Inspector before production.
