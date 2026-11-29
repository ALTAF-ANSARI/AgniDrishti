# STEP 7 — AGNIDRISHTI END-TO-END QA & RENDER DEPLOYMENT READINESS REPORT

**Project:** AgniDrishti (अग्निदृष्टि) — Satellite-Based Environmental Monitoring & Incident Management  
**Application Root:** `G:\AgniDristi\app`  
**Audit Date:** 2026-11-29  
**Tech Stack:** Next.js 16.4.6 (App Router, JS/JSX), React 19.3.0, Tailwind CSS 4, PostgreSQL 18, Prisma 7.10.1 (`@prisma/adapter-pg`), Leaflet 1.9.4, Recharts 3.11.2  
**Final Readiness Decision:** **`READY WITH MINOR ISSUES`**

---

## 1. Executive Summary

An end-to-end QA and Render deployment-readiness audit was conducted across all Next.js App Router pages, backend Route Handlers, PostgreSQL/Prisma integration, NASA FIRMS satellite ingestion & telemetry logic, security/secret hygiene, and production build behavior.

### Audit Scorecard Summary
- **PASS:** 32 checks
- **WARNING:** 5 checks (non-blocking for academic prototype deployment; documented with exact remediation steps)
- **FAIL:** 0 unresolved checks (1 hydration/streaming defect on `/dashboard` was discovered during live browser testing, fixed cleanly, and re-verified as **PASS**)
- **NOT TESTED:** 1 check (Live `POST /api/satellite/sync` execution with valid `CRON_SECRET` was intentionally **not** triggered to obey Safety Rule 7 and avoid consuming NASA API quota or mutating database records; unauthenticated `401` rejection and code paths were tested).

---

## 2. Actual Routes Tested (Phase 1 & Phase 2)

All 16 discovered App Router user-facing routes (plus 2 mobile viewport checks = 18 browser checks) were executed in headless Chrome against the production `next start` server (`http://localhost:3001`):

| Route | View / Viewport | HTTP Status | Overflow | Broken Imgs | Console / Page Errors | Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `/` | Root Redirect -> `/dashboard` (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/dashboard` | Dashboard (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/map` | Satellite Map (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/observations` | Satellite Observations (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/incidents` | Incidents Registry (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/incidents/INC-2026-8841` | Demo Incident Detail (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/analytics` | Analytics (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/assignments` | Assignments (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/reviews` | Reviews (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/districts` | Districts (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/reports` | Reports (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/notifications` | Notifications (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/users` | Users (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/settings` | Settings (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/profile` | Profile (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/login` | Login (1440px) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/dashboard` | Dashboard Mobile (390x844) | 200 | No | 0 | 0 / 0 | **PASS** |
| `/map` | Satellite Map Mobile (390x844) | 304 | No | 0 | 0 / 0 | **PASS** |

---

## 3. API Endpoints Tested (Phase 3 & Phase 4)

| Endpoint | Method | Test Executed | Observed Result | Status |
| :--- | :---: | :--- | :--- | :---: |
| `/api/health/database` | `GET` | Live HTTP request | HTTP 200, `{"success":true,"database":"connected","latencyMs":152}` | **PASS** |
| `/api/satellite/status` | `GET` | Live HTTP request | HTTP 200, `liveObservations: 86`, `demoBenchmarkObservations: 6`, `totalStoredObservations: 92`, `sourceDistribution: {VIIRS_NOAA20_NRT: 86, VIIRS_SNPP_NRT: 0}`, `latestObservationTime: "2026-11-26 20:27 UTC"`, `sensorAvailability.available: true` | **PASS** |
| `/api/satellite/observations` | `GET` | Live pagination, `isDemo=false`, `isDemo=true`, `source`, `confidence`, `minFrp` | HTTP 200; pageSize=15/92; `isDemo=false` returned 86 (all `districtId: null`); `isDemo=true` returned 6; `VIIRS_NOAA20_NRT`=86; `VIIRS_SNPP_NRT`=0; `confidence=HIGH`=4; `minFrp=25`=5 | **PASS** |
| `/api/satellite/sync` | `POST` | Unauthenticated & invalid `Bearer` token requests | Both returned HTTP 401 (`Unauthorized: Invalid or missing authorization token.`) | **PASS** |
| `/api/satellite/sync` | `POST` | Live authorized NASA FIRMS ingestion | Intentionally skipped per Safety Rule 7 (quota/DB preservation); verified via source inspection in `src/lib/firms.js` | **NOT TESTED** |

---

## 4. Institutional Portal UI & Responsiveness Results (Phase 2)

- **AgniDrishti Branding & Disclaimers:** **PASS** — Verified in [PortalMasthead.jsx](file:///g:/AgniDristi/app/src/components/portal/PortalMasthead.jsx), [PortalFooter.jsx](file:///g:/AgniDristi/app/src/components/portal/PortalFooter.jsx), [layout.js](file:///g:/AgniDristi/app/src/app/layout.js), [login/page.js](file:///g:/AgniDristi/app/src/app/login/page.js), and [profile/page.js](file:///g:/AgniDristi/app/src/app/(dashboard)/profile/page.js). Uses `"Satellite-Based Environmental Monitoring & Incident Management"` and explicitly displays `"AgniDrishti is an academic project prototype and is not an official government portal."`
- **No Unauthorized Affiliation:** **PASS** — No ISRO logo, government emblem, or official government department claim is present.
- **Navigation, Ticker, and Responsive Layout:** **PASS** — `scrollWidth === innerWidth` (`1440 === 1440` on desktop; `390 === 390` on mobile) across all tested routes.

---

## 5. Database & Prisma Integrity Results (Phase 3)

Read-only PostgreSQL 18 inspection via `src/lib/prisma.js` (`@prisma/adapter-pg`):
- **Database Connectivity:** **PASS** — `SELECT 1` and Prisma queries succeeded against PostgreSQL 18 (`localhost:5432`).
- **Observed Baseline Counts:**
  - Total `SatelliteObservation`: **92**
  - Live (`isDemo: false`): **86** (100% `VIIRS_NOAA20_NRT`)
  - Demo (`isDemo: true`): **6** (`DEMO_BENCHMARK`)
  - Live observations with `districtId != null`: **0** (verified: centroid attribution remains removed)
  - `District` records: **23**
  - `Incident` records: **1** (`INC-2026-8841`, `status: UNDER_INVESTIGATION`, linked `observation.isDemo: true`)
  - `User` records: **3**
- **Prisma Singleton & Pool:** **PASS** — `src/lib/prisma.js` uses `globalThis` singleton and `pg.Pool({ max: 10, idleTimeoutMillis: 30000, connectionTimeoutMillis: 5000 })`.

---

## 6. NASA FIRMS Integration Results (Phase 4)

Inspected [firms.js](file:///g:/AgniDristi/app/src/lib/firms.js), [status/route.js](file:///g:/AgniDristi/app/src/app/api/satellite/status/route.js), [observations/route.js](file:///g:/AgniDristi/app/src/app/api/satellite/observations/route.js), [sync/route.js](file:///g:/AgniDristi/app/src/app/api/satellite/sync/route.js), and [satelliteTelemetry.js](file:///g:/AgniDristi/app/src/lib/satelliteTelemetry.js):
- **Source Attribution & Separation:** **PASS** — Configured NASA feed (`VIIRS_NOAA20_NRT`) and stored `sourceDistribution` (`VIIRS_NOAA20_NRT: 86, VIIRS_SNPP_NRT: 0`) are computed dynamically via `groupBy` with `where: { isDemo: false }`.
- **Latest Live Observation Isolation:** **PASS** — `latestLiveObservation` filters strictly by `where: { isDemo: false }`, returning `2026-11-26 20:27 UTC`.
- **Independent Feed & Sync Indicators:** **PASS** — `PortalTicker.jsx` renders separate `FEED AVAILABLE` and `LAST SYNC SUCCESSFUL` badges without hardcoding counts or availability.
- **Scientific Taxonomy:** **PASS** — UI labels detections as unverified thermal anomalies, never as confirmed stubble burning.

---

## 7. Map & Observations Results (Phase 5)

- **Leaflet & OpenStreetMap:** **PASS** — Loaded dynamically with `ssr: false` in [SatelliteMap.jsx](file:///g:/AgniDristi/app/src/components/map/SatelliteMap.jsx); renders 86 live circular markers and 6 square `DEMO` markers; popups display coordinates, FRP, brightness, sensor, UTC timestamp, and `District Unverified` for live records.
- **Observations Table:** **PASS** — Tested `/api/satellite/observations` pagination, search, confidence, source, FRP, and `isDemo` filtering.

---

## 8. Incident & Workflow Audit Results (Phase 6)

- **Demo Incident Classification (`INC-2026-8841`):** **PASS** — Visibly labeled with `<DemoCaseBadge />` (`DEMO CASE`) and amber warning banner on `/dashboard`, `/incidents`, and `/incidents/INC-2026-8841`.
- **Dashboard Operational vs. Demo Metrics:** **PASS** — `Operational Incidents: 0`, `Demonstration Cases: 1`, `Pending Triage: 0`, `Confirmed Burning: 0`.
- **Backend Incident CRUD & Auth Persistence:** **WARNING** — `/incidents`, `/assignments`, `/reviews`, `/users`, `/districts`, `/reports`, and `/login` currently operate as client-side prototype views backed by [demoData.js](file:///g:/AgniDristi/app/src/lib/demoData.js) rather than persisted PostgreSQL mutation APIs (`/api/incidents`, `/api/auth`, etc.). All such views are visibly tagged with `DEMO DATA` / `DEMO CASE` badges.

---

## 9. Analytics & Dashboard Audit Results (Phase 7)

- **Dashboard (`/dashboard`):** **PASS** — All 6 metric cards, `DashboardCharts`, `DashboardMapPreview`, bulletins, and recent tables are driven dynamically by PostgreSQL queries.
- **Analytics Page (`/analytics`):** **WARNING** — Displays prototype benchmark figures (`1,482`, `68.4%`, `14.2%`, `₹3.25 Lakh`) from `demoData.js`, visibly badged with `<DemoBadge />` (`DEMO DATA`).

---

## 10. Security Findings (Phase 8)

- **Server-Side Secret Hygiene:** **PASS** — Scanned `src/**`: zero `NEXT_PUBLIC_` secrets; `FIRMS_MAP_KEY`, `DATABASE_URL`, and `CRON_SECRET` are strictly accessed server-side.
- **CRON_SECRET Protection:** **PASS** — `POST /api/satellite/sync` rejects missing or invalid `Authorization: Bearer` / `x-cron-secret` headers with HTTP 401.
- **SQL Injection / XSS:** **PASS** — Prisma parameterized queries used throughout; zero `dangerouslySetInnerHTML` or `eval(` calls found in `src/**`.
- **`.gitignore` & `.env.example`:** **PASS** — `.gitignore` excludes `.env`, `.env*.local`, `.env.production`, and `scratch/`; `.env.example` contains only placeholder values (note: `.env.example` lists `FIRMS_SOURCE="VIIRS_SNPP_NRT"` whereas active `.env` uses `VIIRS_NOAA20_NRT`).
- **Git Repository Status:** **WARNING** — `G:\AgniDristi` and `G:\AgniDristi\app` are not yet initialized as a Git repository (`git ls-files` returned `not a git repository`). Initialize Git and verify `.gitignore` before pushing to GitHub/Render.
- **UI Route Authentication:** **WARNING** — `/login` is a prototype sign-in screen that navigates to `/dashboard` without server-side session cookies or middleware route protection; acceptable for an academic prototype, but real RBAC/session auth is required before multi-user production enforcement.

---

## 11. Automated Quality Checks (Phase 9)

| Command | Working Directory | Exit Code | Output Summary | Status |
| :--- | :--- | :---: | :--- | :---: |
| `npx prisma validate` | `G:\AgniDristi\app` | `0` | `The schema at prisma\schema.prisma is valid` | **PASS** |
| `npx prisma migrate status` | `G:\AgniDristi\app` | `0` | `1 migration found in prisma/migrations — Database schema is up to date!` | **PASS** |
| `npm run lint` | `G:\AgniDristi\app` | `0` | `eslint` passed with 0 errors, 0 warnings | **PASS** |
| `npm run build` | `G:\AgniDristi\app` | `0` | `next build --webpack` compiled in `5.3s`, generated `21/21` routes cleanly (0 DB errors at build time) | **PASS** |

---

## 12. Render Deployment-Readiness Checklist (Phase 10)

| Item | Configuration / Finding |
| :--- | :--- |
| **A. Render Service Type** | **Web Service** (Node.js runtime) + **Render PostgreSQL** managed database |
| **B. Root Directory** | `app` |
| **C. Build Command** | `npm install && npx prisma generate && npm run build` *(Important: `package.json` does not have a `postinstall` script, so `npx prisma generate` must be included in Render's Build Command)* |
| **D. Start Command** | `npm run start` *(runs `next start`, which automatically binds to Render's `PORT` env var)* |
| **E. Required Env Var NAMES** | `DATABASE_URL`, `FIRMS_MAP_KEY`, `FIRMS_SOURCE`, `FIRMS_AREA_BBOX`, `FIRMS_DAY_RANGE`, `CRON_SECRET`, `NODE_ENV` |
| **F. PostgreSQL Configuration** | Managed PostgreSQL 16/18 compatible. Ensure `DATABASE_URL` includes `?sslmode=require` if connecting externally to Render PostgreSQL. |
| **G. Migration / Deploy Procedure** | Run `npx prisma migrate deploy` as a Pre-Deploy Command (or at start of release) before starting traffic; run `npm run seed` once on initial empty DB if baseline districts/demo records are desired. |
| **H. Health-Check Endpoint** | `/api/health/database` (returns HTTP 200 when connected, HTTP 503 when unavailable) |
| **I. Remaining Blockers / Warnings** | 1. Initialize Git repository before connecting to Render (`git init` + verify `.env` is ignored).<br>2. Include `npx prisma generate` in Render Build Command.<br>3. Set `FIRMS_SOURCE=VIIRS_NOAA20_NRT` in Render env vars to match live observations.<br>4. Secondary pages (`/incidents`, `/analytics`, `/login`) are `DEMO DATA` prototype views without backend session auth. |

---

## 13. Screenshots of Working Pages

All screenshots saved in `G:\AgniDristi\docs\qa-screenshots\`:
- [01_dashboard_desktop.png](file:///G:/AgniDristi/docs/qa-screenshots/01_dashboard_desktop.png)
- [02_satellite_map_desktop.png](file:///G:/AgniDristi/docs/qa-screenshots/02_satellite_map_desktop.png)
- [03_observations_desktop.png](file:///G:/AgniDristi/docs/qa-screenshots/03_observations_desktop.png)
- [04_incidents_desktop.png](file:///G:/AgniDristi/docs/qa-screenshots/04_incidents_desktop.png)
- [05_incident_detail_demo_desktop.png](file:///G:/AgniDristi/docs/qa-screenshots/05_incident_detail_demo_desktop.png)
- [06_analytics_desktop.png](file:///G:/AgniDristi/docs/qa-screenshots/06_analytics_desktop.png)
- [07_login_desktop.png](file:///G:/AgniDristi/docs/qa-screenshots/07_login_desktop.png)
- [08_dashboard_mobile.png](file:///G:/AgniDristi/docs/qa-screenshots/08_dashboard_mobile.png)
- [09_satellite_map_mobile.png](file:///G:/AgniDristi/docs/qa-screenshots/09_satellite_map_mobile.png)

---

## 14. Issues Discovered & Fixes Applied During Step 7

1. **FIXED — Dashboard Hydration & Streaming Error (`$RS` `parentNode` + React Error #418):**
   - *Discovery:* Live Puppeteer inspection of `/dashboard` caught 21 `TypeError: Cannot read properties of null (reading 'parentNode')` errors at `$RS` and `Minified React error #418 (HTML)`, caused by experimental `cacheComponents: true` and `partialPrefetching: true` in `next.config.mjs` combined with Recharts SSR/hydration.
   - *Fix:* Removed experimental `cacheComponents` and `partialPrefetching` from [next.config.mjs](file:///g:/AgniDristi/app/next.config.mjs), added `export const dynamic = 'force-dynamic'` in [dashboard/page.js](file:///g:/AgniDristi/app/src/app/(dashboard)/dashboard/page.js), and added a React 19 `useSyncExternalStore` client-mount guard plus dynamic `{totalObs}` count in [DashboardCharts.jsx](file:///g:/AgniDristi/app/src/components/dashboard/DashboardCharts.jsx).
   - *Verification:* Rebuilt (`npm run build`), restarted production server, and re-ran `step7_qa_runner.mjs` — `/dashboard` and `/` now pass with **0 console errors and 0 page errors**.
2. **FIXED — Root Metadata Wording:**
   - *Discovery:* [layout.js](file:///g:/AgniDristi/app/src/app/layout.js) metadata description still contained `"Official administrative portal"`.
   - *Fix:* Updated metadata title and description to `"AgniDrishti — Satellite-Based Environmental Monitoring & Incident Management"` and `"Academic project prototype..."`.

---

## 15. Unresolved Issues (Non-Blocking Warnings)

1. **`prisma generate` not in `package.json` build/postinstall:** Render Build Command must run `npm install && npx prisma generate && npm run build`.
2. **No Git Repository Initialized Yet:** Workspace is not yet a Git repository; must initialize and push before Render deployment.
3. **Prototype-Only Secondary Modules & Login:** `/incidents`, `/assignments`, `/reviews`, `/districts`, `/analytics`, `/reports`, `/users`, and `/login` use `demoData.js` (visibly badged `DEMO DATA`/`DEMO CASE`) without real session cookies or DB mutation endpoints.
4. **`.env.example` Default Sensor Difference:** `.env.example` lists `VIIRS_SNPP_NRT`, whereas active data uses `VIIRS_NOAA20_NRT`.

---

## 16. Final Readiness Decision

**`READY WITH MINOR ISSUES`** — The AgniDrishti Next.js 16 + PostgreSQL 18 + NASA FIRMS application builds cleanly, passes all lint and Prisma checks, serves all 16 routes and 4 API endpoints with zero runtime or hydration errors, preserves all 92 satellite observations and 23 districts with strict demo/live isolation, and is ready for Render Web Service deployment once Git is initialized and the Render Build Command includes `npx prisma generate`.
