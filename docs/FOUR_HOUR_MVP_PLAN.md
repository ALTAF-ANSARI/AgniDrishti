# Four-Hour Academic MVP Implementation Plan: AgniDrishti

## 1. Timebox Allocation Overview (240 Minutes)

Building an operational, full-stack satellite monitoring and incident tracking platform in four hours requires rigorous scope discipline. Every hour is partitioned into distinct milestones with immediate verification.

```
+-----------------------------------------------------------------------------------------+
|                                4-HOUR IMPLEMENTATION TIMELINE                           |
|                                                                                         |
|  HOUR 1: 00:00 - 01:00  | Setup, Environment, Database Models & Seeding                 |
|  HOUR 2: 01:00 - 02:00  | NASA FIRMS Ingestion Engine & Backend REST APIs               |
|  HOUR 3: 02:00 - 03:00  | Interactive Leaflet Map & Incident Case Management UI        |
|  HOUR 4: 03:00 - 04:00  | Verification Desk, Recharts Analytics, Polish & Demo Rehearsal|
+-----------------------------------------------------------------------------------------+
```

---

## 2. Granular Hourly Execution Plan

### Hour 1: Foundation, Environment & Database (00:00 – 01:00)
- **Min 00–15: Project Initialization**
  - Initialize Next.js project with JavaScript, JSX, Tailwind CSS, App Router (NO TypeScript, NO Docker).
  - Install core runtime dependencies: `@prisma/client`, `prisma`, `lucide-react`, `recharts`, `leaflet`, `react-leaflet`, `bcryptjs`.
- **Min 15–35: Database Schema & Migration**
  - Implement `prisma/schema.prisma` with models: `User`, `District`, `SatelliteObservation`, `Incident`, `IncidentAssignment`, `InvestigationReview`, `AuditLog`.
  - Execute `npx prisma migrate dev --name init` against PostgreSQL.
- **Min 35–60: Database Seeding (`prisma/seed.js`)**
  - Seed 23 administrative districts of Punjab with GPS centroids.
  - Seed 4 primary evaluation users (Admin, Sangrur District Officer, Field Squad Officer, Reviewer).
  - Seed offline fallback benchmark VIIRS observations (`isDemo: true`) from Punjab harvest.
  - **Milestone 1 Verification:** Run `npx prisma studio` or verify row counts in database.

---

### Hour 2: Satellite Pipeline & Backend Route Handlers (01:00 – 02:00)
- **Min 60–85: NASA FIRMS Ingestion Service (`lib/services/firmsService.js`)**
  - Implement secure server-side HTTP fetcher for NASA FIRMS CSV API.
  - Implement CSV parser and coordinate validator (Punjab Bounding Box: `[73.8, 29.5, 76.9, 32.5]`).
  - Implement spatial district attribution algorithm linking coordinates to nearest Punjab district.
  - Implement Prisma `upsert` with composite unique constraint `[lat, lon, acqDate, acqTime, satellite]` to prevent duplicates.
  - Implement offline fallback loader reading `public/demo/punjab_viirs_sample.csv` if NASA API key is missing or blocked.
- **Min 85–110: Core API Route Handlers**
  - `GET /api/observations` & `POST /api/observations/sync`
  - `GET /api/incidents` & `POST /api/incidents`
  - `GET /api/incidents/[id]`, `POST /api/incidents/[id]/assign`, `POST /api/incidents/[id]/review`
  - `GET /api/districts` & `GET /api/analytics/summary`
- **Min 110–120: API Route Testing & Validation**
  - Test ingestion endpoint via curl or browser to verify real records are stored in PostgreSQL.
  - **Milestone 2 Verification:** Ingested hotspot rows queryable via `GET /api/observations`.

---

### Hour 3: Geospatial Map & Core Incident Management UI (02:00 – 03:00)
- **Min 120–145: Leaflet Satellite Map Component**
  - Implement SSR-safe dynamic wrapper (`components/map/SatelliteMap.jsx`) with `ssr: false`.
  - Render OpenStreetMap tiles centered on Punjab with boundary bounds.
  - Render color-coded hotspot markers: Red (High FRP > 20MW), Orange (Nominal 5-20MW), Yellow (Low < 5MW).
  - Implement interactive popups displaying acquisition time, FRP, brightness, and direct "Escalate to Incident" button.
- **Min 145–170: Incident Management Workflows**
  - Implement Incident Creation Modal (`components/incidents/IncidentCreateModal.jsx`).
  - Implement Incidents List Table (`app/incidents/page.jsx`) with status filter tabs (Reported, Assigned, Verified, Resolved).
  - Implement Incident Detail Page (`app/incidents/[id]/page.jsx`) displaying case timeline, mini GPS map, and status workflow.
- **Min 170–180: Officer Assignment Modal**
  - Implement Assignment Modal allowing District Officers to assign field flying squad officers with deadlines.
  - **Milestone 3 Verification:** Full UI flow: Select Hotspot on Map $\rightarrow$ Escalate to Incident $\rightarrow$ Assign Officer.

---

### Hour 4: Review Workflow, Analytics, Polish & Demo Rehearsal (03:00 – 04:00)
- **Min 180–205: Field Verification & Review Desk**
  - Implement Ground Verification Form (`components/incidents/GroundReviewForm.jsx`) to submit verification outcomes (`CONFIRMED_STUBBLE_BURNING`, `FALSE_ALARM`), findings, penalty amounts, and actions taken.
  - Wire status transition to update incident status and append `AuditLog`.
  - Implement Resolution button for District Officers to close verified cases.
- **Min 205–225: Executive Dashboard & Recharts Analytics**
  - Implement KPI summary cards (Total Hotspots, Active Cases, Verified Stubble Fires, Penalties Levied).
  - Implement District Hotspot Comparison Bar Chart and 7-day trend chart with Recharts.
  - Implement Quick Demo Role Switcher on login page.
- **Min 225–240: End-to-End Demo Rehearsal & Verification**
  - Walk through full demo scenario: Login as Sangrur District Officer $\rightarrow$ View Live Map $\rightarrow$ Ingest Hotspots $\rightarrow$ Escalate Incident $\rightarrow$ Assign Field Squad $\rightarrow$ Submit Ground Verification $\rightarrow$ Inspect Executive Analytics.
  - **Milestone 4 Verification:** Zero console errors, responsive UI, 100% functional academic MVP.

---

## 3. Scope Management: Essential MVP vs. Deferred Features

| Feature Area | In Scope (4-Hour MVP) | Deferred (Post-MVP / Future) |
| :--- | :--- | :--- |
| **Mapping** | Leaflet + OpenStreetMap + Punjab boundary + Colored FRP markers | Custom Mapbox vector tiles, Sentinel-2 false-color infrared rasters |
| **Satellite Data** | NASA FIRMS VIIRS 375m active fire CSV API + Fallback demo benchmark | Multi-satellite fusion (MODIS + INSAT-3D + European Sentinel-3) |
| **Authentication** | Demo role switcher + Session cookie auth + Role-based views | OAuth2, Enterprise SAML SSO, Aadhaar biometric verification |
| **Incident Flow** | Complete state machine: Create $\rightarrow$ Assign $\rightarrow$ Verify $\rightarrow$ Resolve | Mobile PWA with native device camera integration and offline sync |
| **District Match** | Approximate centroid distance matching across 23 Punjab districts | Detailed sub-district revenue cadastral (*Patwar Circle*) shapefiles |
| **Alerting** | In-app dashboard notifications | Automated WhatsApp / SMS gateway dispatch to farmers and squads |
| **Reporting** | Summary KPI cards, Recharts visualizations, CSV export | Multi-page PDF compliance dossier generation with digital signatures |

---

## 4. Risk Matrix & Contingency Protocols

| Risk Event | Severity | Probability | Built-In Contingency Protocol |
| :--- | :---: | :---: | :--- |
| **NASA FIRMS API Key Blocked or Rate-Limited** | High | Medium | Application immediately loads bundled real-world historical Punjab harvest VIIRS dataset from `public/demo/punjab_viirs_sample.csv`, clearly labeled with `isDemo: true` and amber banner in UI. Never fabricate fake data. |
| **Next.js SSR Crash on Leaflet (`window is not defined`)** | Critical | Low | Leaflet components strictly wrapped with `dynamic(() => import('./LeafletMapInner'), { ssr: false })` and mounted inside `useEffect` guards. |
| **PostgreSQL Connection Pool Exhaustion** | High | Low | Global singleton pattern implemented in `lib/prisma.js` preventing connection spawning during Next.js hot module reloading. |
| **Scope Creep Exceeding 4 Hours** | High | Medium | Strictly adhere to 15-minute milestones. If a secondary page (e.g. Settings or Reports) is taking time, replace with streamlined administrative view and preserve core Ingest $\rightarrow$ Map $\rightarrow$ Assign $\rightarrow$ Verify $\rightarrow$ Resolve workflow. |
