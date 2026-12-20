# N-HIP Dashboard

Next.js + TypeScript dashboard for the Nigeria Humanitarian Intelligence Platform. A modern, live alternative to the Power BI report: same seven views, reading the Supabase REST API directly, with no Power BI licence and no direct Postgres connection.

## Pages

- `/` Overview — executive briefing
- `/needs` Needs & Vulnerability
- `/displacement` Displacement & IDPs
- `/presence` 3W Operational Presence
- `/gaps` Gap Analysis (PIN ≥ 50,000 and fewer than 10 partners)
- `/pipeline` Pipeline Health (verified snapshot — audit tables are not exposed via REST)
- `/command` Command Center
- `/embed/[page]` minimal-chrome embed versions for iframes
- `/api/health` conditional-loading endpoint: returns `{status:"ok",live:true}` only when Supabase is reachable. A portfolio page should fetch this first and only show the iframe when it is ok.

## Stack

Next.js 14 App Router, TypeScript, Tailwind CSS, shadcn/ui-style components, Recharts, lucide-react, Leaflet (maps, Mapbox Streets v12 basemap).

## Data

Supabase REST API only: `https://fusxxjppszljvwfgcfhr.supabase.co/rest/v1/`, header `Accept-Profile: core`, anon key from env. Server-side fetch, paginated at 1,000 rows per request, cached/revalidated for 1 hour. Tables in schema `core`: `dim_location`, `dim_admin1`, `dim_admin2`, `dim_organization`, `dim_sector`, `fact_population`, `fact_humanitarian_needs`, `fact_idps`, `fact_operational_presence`. Geometry columns are left out; maps use latitude/longitude.

Verified figures (19 Dec 2026): people in need 7,847,048 in 2025 across 65 LGAs (Borno 3,751,949; Adamawa 2,053,334; Yobe 2,041,765); 2024 same slice 16,028,952. IDPs Round 52: 2,368,731 across 107 LGAs, 31 Mar 2026. Partners: 214 across 61 LGAs. Gap LGAs 2025: 21 affecting 1,861,589. The stale card figure 32 / 2.96M is not used as a current figure.

## Setup

1. Run the RLS SQL in `../sql/006_enable_rls_core_readonly.sql` in the Supabase SQL Editor (enables RLS on the 9 core tables with a read-only SELECT policy for anon). The ETL connects as `postgres` and bypasses RLS.
2. In Supabase Dashboard > Project Settings > API > Exposed schemas, add `core`. Do not expose `audit`.
3. Copy the **anon public** key (never the service_role key) into Vercel as `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Locally, copy `.env.example` to `.env.local` and fill it in.
4. Copy your Mapbox **public** token (`pk.`, never a secret token) into Vercel as `NEXT_PUBLIC_MAPBOX_TOKEN`, and into `.env.local` for local development. The maps use Mapbox Streets v12 tiles; without this variable the maps show a message saying the token is not set, instead of tiles.
5. `npm install && npm run dev` — or deploy on Vercel with Root Directory set to `dashboard/`.

Until the anon key is set and `core` is exposed, pages show the labelled verified snapshot instead of live data.
