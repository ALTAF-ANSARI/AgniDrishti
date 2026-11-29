# System Architecture Specification: AgniDrishti

## 1. Architectural Philosophy & Constraints
AgniDrishti is designed as a high-reliability, rapid-deployment administrative system tailored for real-world environmental monitoring under a strict 4-hour development timebox. 

### Fundamental Tenets:
1. **Single Full-Stack Runtime:** Built on **Next.js (App Router)** with **JavaScript (ES6+) and JSX** to avoid multi-repo or multi-service overhead.
2. **Server-Side Security Isolation:** All external API communications with NASA FIRMS and direct database queries via Prisma occur strictly on the server.
3. **No Containerization Overhead:** Direct native execution with Node.js and PostgreSQL. No Docker or virtual networks.
4. **Resilient Data Separation:** Strict architectural separation between raw sensory feeds (Satellite Observations), actionable cases (Incidents), and investigative conclusions (Reviews).

---

## 2. High-Level Architecture Overview

```
 +-----------------------------------------------------------------------------------+
 |                                   CLIENT LAYER                                    |
 |                                                                                   |
 |  +-----------------------+  +-----------------------+  +-----------------------+  |
 |  |    Interactive Map    |  |  Incident Management  |  |  Analytics & Reports  |  |
 |  |  (Leaflet / OSM tiles |  | (Data Tables, Modals, |  | (Recharts SVG Graphs, |  |
 |  |  Dynamic Client SSR)  |  |  Assignment Forms)    |  |  KPI Stat Cards)      |  |
 |  +-----------------------+  +-----------------------+  +-----------------------+  |
 |                             Tailwind CSS UI Component Layer                       |
 +-----------------------------------------------------------------------------------+
                                          |
                                          | HTTPS JSON API Requests
                                          v
 +-----------------------------------------------------------------------------------+
 |                              NEXT.JS ROUTE HANDLERS                               |
 |                                                                                   |
 |  +-----------------------+  +-----------------------+  +-----------------------+  |
 |  |   /api/observations   |  |     /api/incidents    |  |     /api/analytics    |  |
 |  |  - Ingest & Filter    |  |  - Case Lifecycle     |  |  - District Metrics   |  |
 |  |  - FIRMS Sync Trigger |  |  - Assignment & Review|  |  - Historical Trends  |  |
 |  +-----------------------+  +-----------------------+  +-----------------------+  |
 |  +-----------------------+  +-----------------------+  +-----------------------+  |
 |  |      /api/districts   |  |       /api/users      |  |       /api/auth       |  |
 |  +-----------------------+  +-----------------------+  +-----------------------+  |
 |                                                                                   |
 |  +-----------------------------------------------------------------------------+  |
 |  |                         CORE APPLICATION SERVICES                           |  |
 |  |   - firmsService.js (NASA Ingestion, CSV Parser, Deduplication)             |  |
 |  |   - incidentService.js (State Machine, Workflow Transitions, Audit)         |  |
 |  |   - geoService.js (Punjab Bounding Box, District Spatial Matcher)           |  |
 |  +-----------------------------------------------------------------------------+  |
 +-----------------------------------------------------------------------------------+
              |                                                   |
              | Server-Side HTTP                                  | Prisma Client (lib/prisma.js)
              v                                                   v
 +-----------------------------+                     +-------------------------------+
 |       NASA FIRMS API        |                     |      POSTGRESQL DATABASE      |
 |  (VIIRS 375m SNPP/NOAA20)   |                     |  - SatelliteObservation       |
 |  - Near Real-Time Active    |                     |  - Incident                   |
 |    Fire Data for Punjab     |                     |  - IncidentAssignment         |
 +-----------------------------+                     |  - InvestigationReview        |
                                                     |  - District, User, AuditLog   |
                                                     +-------------------------------+
```

---

## 3. Frontend Architecture

### 3.1 Next.js App Router Structure
The frontend utilizes the Next.js App Router (`app/` directory).
- **Server Components (Default):** Static layouts, server-side data fetching for non-interactive pages, role verification.
- **Client Components (`'use client';`):**
  - **Map Views:** Leaflet instances require browser DOM (`window`, `navigator`, `L`).
  - **Interactive Forms:** Incident promotion modals, assignment dropdowns, review submission forms.
  - **Dynamic Visualizations:** Recharts rendering dynamic SVG charts based on client-side filter state.

### 3.2 Dynamic Leaflet Integration (SSR Safe)
Leaflet breaks Next.js server-side rendering if imported directly because it accesses `window`. To guarantee stability:
```javascript
// components/map/SatelliteMap.jsx
'use client';

import dynamic from 'next/dynamic';

const MapContainer = dynamic(
  () => import('./LeafletMapInner'),
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-[600px] flex items-center justify-center bg-slate-900 text-slate-400">
        <span className="animate-pulse">Loading Satellite Map & Thermal Hotspots...</span>
      </div>
    )
  }
);

export default function SatelliteMap(props) {
  return <MapContainer {...props} />;
}
```

### 3.3 State Management & Filtering
- Local component state via React `useState` and `useReducer` for UI state (selected filters, active map layer, open modals).
- URL Search Parameters (`useSearchParams`, `useRouter`) for shareable, bookmarkable filter views (e.g., `?district=Sangrur&date=2026-11-26&status=ASSIGNED`).
- Lightweight SWR or native `fetch` polling with mutate triggers upon status transitions.

---

## 4. Backend Architecture

### 4.1 Next.js Route Handlers (`app/api/**/route.js`)
All backend operations are structured into lightweight, idempotent Route Handlers following REST conventions.

- `GET /api/observations`: Query satellite observations with filters (district, date range, confidence, FRP threshold).
- `POST /api/observations/sync`: Admin-triggered on-demand sync from NASA FIRMS API.
- `GET /api/incidents`: Fetch incidents with relational joins (district, assigned officer, observation).
- `POST /api/incidents`: Promote an observation to a formal incident.
- `PATCH /api/incidents/[id]`: Update incident details or status.
- `POST /api/incidents/[id]/assign`: Assign or reassign incident to a field officer.
- `POST /api/incidents/[id]/review`: Submit physical ground investigation findings and evidence.
- `GET /api/districts`: Retrieve district list with active hotspot counts and coordinate centroids.
- `GET /api/analytics/summary`: Aggregate statistics (counts by status, district comparisons, daily trends).

### 4.2 Service Layer Pattern (`lib/services/`)
To prevent fat route handlers and code duplication:
- `firmsService.js`: Encapsulates NASA FIRMS HTTP fetching, CSV parsing, deduplication, and database upserts.
- `incidentService.js`: Encapsulates business logic, state transitions, validation, and audit trail creation.
- `geoService.js`: Punjab coordinate verification, bounding-box checks, and point-to-district attribution.
- `authService.js`: Password hashing, token signing, session verification.

### 4.3 Database Client Singleton (`lib/prisma.js`)
To avoid connection pool exhaustion during development hot-reloads:
```javascript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

---

## 5. Complete System Data Flow

### 5.1 Satellite Ingestion & Hotspot Detection Flow

```mermaid
sequenceDiagram
    autonumber
    actor Admin as District / State Admin
    participant Route as Next.js API (/api/observations/sync)
    participant Service as firmsService.js
    participant NASA as NASA FIRMS API (VIIRS)
    participant DB as PostgreSQL (Prisma)

    Admin->>Route: Trigger Hotspot Ingestion (or Scheduled Cron)
    Route->>Service: syncFirmsData(area='Punjab', source='VIIRS_SNPP_NRT')
    Service->>NASA: GET /api/area/csv/{MAP_KEY}/VIIRS_SNPP_NRT/{PUNJAB_BBOX}/1
    alt NASA API Success
        NASA-->>Service: 200 OK (CSV Stream of Active Fires)
        Service->>Service: Parse CSV, Filter Bounds & Attribute Districts
        Service->>DB: Upsert SatelliteObservations (Unique Key: lat+lon+date+time+sat)
        DB-->>Service: Inserted / Updated Rows Count
        Service-->>Route: Return Sync Summary ({ inserted, skipped, timestamp })
    else NASA API Fails (403/Timeout/Quota)
        NASA-->>Service: Error / Timeout
        Service->>DB: Load Fallback Historical Benchmark Data (isDemo = true)
        Service-->>Route: Return Fallback Summary with DEMO Flag
    end
    Route-->>Admin: Display Sync Notification on Dashboard
```

### 5.2 Incident Escalation, Assignment & Verification Flow

```mermaid
sequenceDiagram
    autonumber
    actor DO as District Officer
    actor FO as Field Flying Squad (Officer)
    participant UI as AgniDrishti Portal
    participant API as Next.js Route Handlers
    participant DB as PostgreSQL (Prisma)

    DO->>UI: Select High-FRP Hotspot on Map
    DO->>UI: Click "Escalate to Incident"
    UI->>API: POST /api/incidents (observationId, priority, notes)
    API->>DB: Create Incident (status: REPORTED) & AuditLog
    DB-->>UI: Incident #INC-2026-XXXX Created

    DO->>UI: Assign Incident to Field Officer
    UI->>API: POST /api/incidents/{id}/assign (assignedToId, dueDate)
    API->>DB: Update Incident (status: ASSIGNED) & Create IncidentAssignment
    DB-->>UI: Assignment Confirmed

    FO->>UI: Login & View Assigned Tasks
    FO->>UI: Visit GPS Coordinates on Ground
    FO->>UI: Submit Ground Verification Form (Status, Findings, Penalty)
    UI->>API: POST /api/incidents/{id}/review (findings, verificationStatus, actionTaken)
    API->>DB: Create InvestigationReview & Update Incident Status (VERIFIED_BURNING / FALSE_ALARM)
    DB-->>UI: Review Recorded & Audit Trail Updated

    DO->>UI: Review Field Findings & Mark Incident "RESOLVED"
    UI->>API: PATCH /api/incidents/{id} (status: RESOLVED)
    API->>DB: Update Incident & Write AuditLog
    DB-->>UI: Incident Case Formally Closed
```

---

## 6. Project Directory Structure

```
AgniDrishti/
├── AGENTS.md                          # Mandatory agent guidelines and constraints
├── PROJECT_BRIEF.md                   # Problem statement, scope, and objectives
├── README.md                          # Repository overview and setup guide
├── package.json                       # Dependencies (JS/JSX only, no TS)
├── tailwind.config.js                 # Tailwind CSS configuration
├── postcss.config.js                  # PostCSS plugins
├── next.config.js                     # Next.js runtime configuration
├── .env.example                       # Template for environment variables
├── .gitignore                         # Git exclusion rules
│
├── prisma/
│   ├── schema.prisma                  # Full relational database schema
│   └── seed.js                        # Seeds: 23 Punjab districts, admin & demo users, sample hotspots
│
├── docs/                              # Complete engineering documentation
│   ├── ARCHITECTURE.md                # This document
│   ├── FOUR_HOUR_MVP_PLAN.md          # 4-hour timeboxed development roadmap
│   ├── DATABASE_DESIGN.md             # Schema, relations, keys, indexes
│   ├── PAGES_AND_API.md               # 15 page specifications and REST endpoints
│   ├── SATELLITE_DATA_PIPELINE.md     # NASA FIRMS VIIRS pipeline & limitations
│   ├── WORKFLOWS_AND_PERMISSIONS.md   # Role responsibilities and state transitions
│   ├── SECURITY_REQUIREMENTS.md       # Security, authorization, and audit rules
│   ├── ACCEPTANCE_CHECKLIST.md        # QA criteria and demo evaluation checks
│   └── DEMO_SCRIPT.md                 # 5-minute evaluator demonstration walkthrough
│
├── prompts/
│   └── README.md                      # Sequential prompt guide for Antigravity
│
├── public/
│   ├── markers/                       # Leaflet map pins (hotspot, incident, resolved)
│   └── demo/
│       └── punjab_viirs_sample.csv    # Offline fallback benchmark dataset
│
├── lib/
│   ├── prisma.js                      # Prisma client singleton
│   ├── auth.js                        # JWT / Session authentication helper
│   ├── constants.js                   # Punjab bounding box, district centroids, enums
│   └── services/
│       ├── firmsService.js            # NASA FIRMS API fetcher and CSV parser
│       ├── incidentService.js         # Incident lifecycle & state machine logic
│       └── geoService.js              # Geographic calculations & district mapping
│
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx                 # Top navigation with role badge and sync button
│   │   ├── Sidebar.jsx                # Navigation menu links
│   │   └── Footer.jsx                 # System metadata and disclaimer
│   ├── map/
│   │   ├── SatelliteMap.jsx           # Dynamic client wrapper (SSR-safe)
│   │   ├── LeafletMapInner.jsx        # Core Leaflet map implementation
│   │   ├── HotspotMarker.jsx          # Custom marker with popup details
│   │   └── MapFilters.jsx             # FRP slider, date picker, confidence filter
│   ├── incidents/
│   │   ├── IncidentTable.jsx          # Incident list with status badges
│   │   ├── IncidentCreateModal.jsx    # Promote hotspot to incident dialog
│   │   ├── AssignmentModal.jsx        # Assign officer modal
│   │   └── GroundReviewForm.jsx       # Physical investigation verification form
│   ├── analytics/
│   │   ├── KpiStatCard.jsx            # Metric summary card
│   │   ├── DistrictBarChart.jsx       # Recharts district comparison
│   │   └── DailyTrendLineChart.jsx    # 7-day burning trend
│   └── ui/
│       ├── Badge.jsx                  # Status badges (Reported, Assigned, Verified)
│       ├── Button.jsx                 # Reusable styled button
│       └── Modal.jsx                  # Base accessible dialog modal
│
└── app/
    ├── layout.jsx                     # Root application layout
    ├── page.jsx                       # Public landing / redirect to login
    ├── login/
    │   └── page.jsx                   # Role-based authentication page
    ├── dashboard/
    │   └── page.jsx                   # Executive dashboard overview
    ├── map/
    │   └── page.jsx                   # Fullscreen interactive satellite map
    ├── observations/
    │   └── page.jsx                   # Raw satellite observations data table
    ├── incidents/
    │   ├── page.jsx                   # Incidents list and filter view
    │   └── [id]/
    │       └── page.jsx               # Incident detail, timeline, assignment, review
    ├── assignments/
    │   └── page.jsx                   # Field squad task queue
    ├── reviews/
    │   └── page.jsx                   # Completed ground verification desk
    ├── districts/
    │   └── page.jsx                   # Punjab 23 districts status overview
    ├── analytics/
    │   └── page.jsx                   # Deep-dive analytics and trend charts
    ├── reports/
    │   └── page.jsx                   # Exportable compliance reports
    ├── notifications/
    │   └── page.jsx                   # System alerts and hotspot notifications
    ├── users/
    │   └── page.jsx                   # User and role administration
    ├── settings/
    │   └── page.jsx                   # System configuration & FIRMS API settings
    ├── profile/
    │   └── page.jsx                   # Logged-in user profile
    │
    └── api/                           # Backend Route Handlers
        ├── auth/
        │   ├── login/route.js
        │   ├── logout/route.js
        │   └── me/route.js
        ├── observations/
        │   ├── route.js               # Query satellite observations
        │   └── sync/route.js          # Trigger NASA FIRMS API sync
        ├── incidents/
        │   ├── route.js               # List and create incidents
        │   └── [id]/
        │       ├── route.js           # Get and update incident
        │       ├── assign/route.js    # Assign to officer
        │       └── review/route.js    # Submit verification review
        ├── districts/
        │   └── route.js               # Districts list with hotspot metrics
        ├── analytics/
        │   └── summary/route.js       # Aggregate dashboard stats
        └── users/
            └── route.js               # User management
```
