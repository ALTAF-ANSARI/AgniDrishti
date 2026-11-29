# Antigravity Sequential Prompting Roadmap: AgniDrishti

## 1. Overview & Strategy
This document guides developers and agents through the recommended sequential execution of prompts to construct the **AgniDrishti** 4-Hour Academic MVP inside Google Antigravity.

Each prompt is self-contained, atomic, testable, and builds upon the preceding step without violating any technical constraints (JavaScript/JSX only, no TypeScript, no Docker, PostgreSQL with Prisma).

---

## 2. Prompt Execution Roadmap

```
  +--------------------------------------------------------------------------+
  |                   PROMPT SEQUENCE FOR 4-HOUR MVP                         |
  |                                                                          |
  |   PROMPT 01: Next.js Project Initialization & Tailwind Setup             |
  |                            |                                             |
  |   PROMPT 02: PostgreSQL Prisma Schema & Database Seeding                 |
  |                            |                                             |
  |   PROMPT 03: NASA FIRMS Satellite Ingestion Engine & Fallback Benchmark  |
  |                            |                                             |
  |   PROMPT 04: Interactive Leaflet Geospatial Map of Punjab                |
  |                            |                                             |
  |   PROMPT 05: Closed-Loop Incident Management & Officer Assignment UI     |
  |                            |                                             |
  |   PROMPT 06: Ground Truth Verification Desk & Status Transition Engine   |
  |                            |                                             |
  |   PROMPT 07: Executive Dashboard, Recharts Analytics & Final Demo Run    |
  +--------------------------------------------------------------------------+
```

---

## 3. Detailed Prompt Specifications

### Prompt 01: Next.js Project Initialization & Environment Setup
- **Objective:** Initialize the Next.js full-stack application with JavaScript, JSX, and Tailwind CSS.
- **Key Tasks:**
  - Initialize Next.js in the workspace root with App Router (JavaScript/JSX, no TypeScript, no Docker).
  - Configure `tailwind.config.js` and `postcss.config.js`.
  - Install dependencies: `@prisma/client`, `prisma`, `lucide-react`, `recharts`, `leaflet`, `react-leaflet`, `bcryptjs`.
  - Create `.env.example` and `.env` with `DATABASE_URL`, `NASA_FIRMS_MAP_KEY`, and `JWT_SECRET`.
- **Verification:** Run `npm run build` or start dev server to verify clean startup.

---

### Prompt 02: PostgreSQL Prisma Schema & Database Seeding
- **Objective:** Deploy the relational database schema and seed essential Punjab data.
- **Key Tasks:**
  - Create `prisma/schema.prisma` matching `docs/DATABASE_DESIGN.md`.
  - Run `npx prisma migrate dev --name init`.
  - Create `prisma/seed.js` to seed:
    - 23 Administrative Districts of Punjab with GPS centroids.
    - 4 Pre-configured evaluation users (Admin, Sangrur District Officer, Field Officer, Reviewer).
    - Sample historical VIIRS benchmark observations (`isDemo: true`) from Punjab harvest.
  - Run `npx prisma db seed`.
- **Verification:** Verify seeded rows in database using `npx prisma studio` or database query.

---

### Prompt 03: NASA FIRMS Satellite Pipeline & Backend Ingestion API
- **Objective:** Build the server-side ingestion service and route handlers.
- **Key Tasks:**
  - Create `lib/services/firmsService.js` to fetch and parse VIIRS 375m active fire data.
  - Create `lib/services/geoService.js` for Punjab bounding box checks and district attribution.
  - Create `public/demo/punjab_viirs_sample.csv` with historical Punjab benchmark data.
  - Implement Route Handlers:
    - `GET /api/observations` (query with filters)
    - `POST /api/observations/sync` (trigger NASA sync or fallback)
    - `GET /api/districts` (districts with active hotspot counts)
- **Verification:** Execute `POST /api/observations/sync` and query `GET /api/observations` to verify stored hotspots.

---

### Prompt 04: Interactive Leaflet Geospatial Map of Punjab
- **Objective:** Build the SSR-safe interactive map visualization.
- **Key Tasks:**
  - Create `components/map/LeafletMapInner.jsx` and dynamic client wrapper `components/map/SatelliteMap.jsx` (`ssr: false`).
  - Render OpenStreetMap tiles centered on Punjab (`[31.1471, 75.3412]`).
  - Render color-coded hotspot markers based on Fire Radiative Power (FRP).
  - Implement popup dialog showing acquisition details and direct "Escalate to Incident" button.
  - Build `app/map/page.jsx` with FRP and Date filter controls.
- **Verification:** Load `/map` in browser; ensure zero SSR hydration errors and verify markers render on Punjab.

---

### Prompt 05: Closed-Loop Incident Management & Officer Assignment UI
- **Objective:** Implement incident creation, registry table, and assignment workflows.
- **Key Tasks:**
  - Create Incident Promotion Modal (`components/incidents/IncidentCreateModal.jsx`).
  - Implement Route Handlers: `POST /api/incidents`, `GET /api/incidents`, `GET /api/incidents/[id]`, `POST /api/incidents/[id]/assign`.
  - Create Incidents Table Page (`app/incidents/page.jsx`) with status filter tabs.
  - Create Incident Detail Page (`app/incidents/[id]/page.jsx`) with case timeline and embedded GPS mini-map.
  - Create Assignment Modal (`components/incidents/AssignmentModal.jsx`).
- **Verification:** Escalate a hotspot from map $\rightarrow$ verify incident appears in `/incidents` $\rightarrow$ assign to Field Officer $\rightarrow$ verify status changes to `ASSIGNED`.

---

### Prompt 06: Ground Truth Verification Desk & Status Transition Engine
- **Objective:** Build the field verification submission and administrative case resolution flow.
- **Key Tasks:**
  - Create Ground Verification Form (`components/incidents/GroundReviewForm.jsx`).
  - Implement Route Handler: `POST /api/incidents/[id]/review`.
  - Wire status update: Move incident from `UNDER_INVESTIGATION` to `VERIFIED_BURNING` or `VERIFIED_FALSE_ALARM`.
  - Log penalty amount (INR), field findings, and write immutable record to `AuditLog`.
  - Add "Resolve Incident" action for District Officer to transition status to `RESOLVED`.
  - Build Assignments task queue (`app/assignments/page.jsx`) and Verification Desk (`app/reviews/page.jsx`).
- **Verification:** Complete the verification form on an assigned incident; verify status updates to `VERIFIED_BURNING` and penalty is recorded.

---

### Prompt 07: Executive Dashboard, Recharts Analytics & Final Demo Run
- **Objective:** Assemble executive KPI cards, charts, demo role switcher, and conduct end-to-end rehearsal.
- **Key Tasks:**
  - Build Executive Dashboard (`app/dashboard/page.jsx`) with 4 KPI summary cards.
  - Implement Recharts Bar Chart (District Hotspot Comparison) and Line Chart (7-day trend).
  - Implement quick "Demo Role Switcher" on `/login` (`app/login/page.jsx`).
  - Implement CSV export route (`GET /api/reports/export`) on Reports page (`app/reports/page.jsx`).
  - Execute the full Evaluator Demonstration Script (`docs/DEMO_SCRIPT.md`).
- **Verification:** Run through all 7 minutes of the demo scenario with zero errors.
