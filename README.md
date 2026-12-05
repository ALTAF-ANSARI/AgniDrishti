<div align="center">

![AgniDrishti Banner](./assets/README-banner.svg)

<br />

<img src="./assets/project-logo.svg" alt="AgniDrishti Logo" width="84" height="84" />

### *Satellite-Based Stubble Burning Detection, Environmental Monitoring & Incident Management*

<p align="center">
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-16.4.6-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16.4.6" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19.3.0-087EA4?style=for-the-badge&logo=react&logoColor=white" alt="React 19" /></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript"><img src="https://img.shields.io/badge/JavaScript-ES6%2B%20%2F%20JSX-F7DF1E?style=for-the-badge&logo=javascript&logoColor=000000" alt="JavaScript ES6+" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind%20CSS-4.3.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" /></a>
</p>

<p align="center">
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-18-336791?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL 18" /></a>
  <a href="https://www.prisma.io/"><img src="https://img.shields.io/badge/Prisma-7.10.1-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma 7" /></a>
  <a href="https://leafletjs.com/"><img src="https://img.shields.io/badge/Leaflet-1.9.4%20%2B%20OSM-199900?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet & OpenStreetMap" /></a>
  <a href="https://firms.modaps.eosdis.nasa.gov/"><img src="https://img.shields.io/badge/NASA%20FIRMS-VIIRS%20375m-B42318?style=for-the-badge&logo=nasa&logoColor=white" alt="NASA FIRMS VIIRS" /></a>
</p>

<p align="center">
  <a href="https://github.com/ALTAF-ANSARI/AgniDrishti"><img src="https://img.shields.io/badge/GitHub-ALTAF--ANSARI%2FAgniDrishti-181717?style=flat-square&logo=github" alt="GitHub Repository" /></a>
  <a href="./docs/ARCHITECTURE.md"><img src="https://img.shields.io/badge/Docs-Architecture%20%26%20Specs-07558A?style=flat-square&logo=readthedocs&logoColor=white" alt="Documentation" /></a>
  <a href="./docs/STEP_7_QA_AND_RENDER_READINESS_REPORT.md"><img src="https://img.shields.io/badge/QA%20Audit-32%20Checks%20Passed-16845B?style=flat-square&logo=checkmarx&logoColor=white" alt="QA Audit" /></a>
  <a href="./render.yaml"><img src="https://img.shields.io/badge/Deploy-Render%20%2F%20Vercel%20Ready-46E3B7?style=flat-square&logo=render&logoColor=000000" alt="Render Ready" /></a>
  <img src="https://img.shields.io/badge/Status-Academic%20Prototype-D97706?style=flat-square" alt="Academic Prototype" />
</p>

<p align="center">
  <a href="#-project-overview">Overview</a> •
  <a href="#-key-features">Features</a> •
  <a href="#%EF%B8%8F-system-architecture">Architecture</a> •
  <a href="#-screenshot-gallery">Screenshots</a> •
  <a href="#%EF%B8%8F-database-architecture">Database</a> •
  <a href="#-api-documentation">API</a> •
  <a href="#%EF%B8%8F-installation--setup">Setup</a> •
  <a href="#-deployment">Deploy</a>
</p>

</div>

> [!NOTE]
> **Academic Disclaimer:** AgniDrishti (अग्निदृष्टि) is an academic project prototype engineered for satellite-based environmental monitoring and incident management across **Punjab, India** (`29.5°N–32.5°N, 73.8°E–76.9°E`). It is **not** an official government portal.

<br />

![Divider](./assets/section-divider.svg)

## 🚀 Project Overview

**AgniDrishti (अग्निदृष्टि)** transforms raw orbital thermal anomaly feeds from **NASA FIRMS VIIRS (375m)** into an institutional, geospatial monitoring and incident-governance portal tailored for **Punjab's 23 administrative districts**.

During post-monsoon paddy harvesting (*parali* season), raw satellite CSVs are difficult for district teams to interpret without GIS tools, and unverified heat signatures (brick kilns, industrial boilers, controlled burns) can be mistakenly treated as confirmed stubble fires. **AgniDrishti** solves this by enforcing a **Three-Tier Scientific Data Taxonomy**:

1. **Tier 1 — Satellite Observation (Thermal Anomaly / Suspected Hotspot):** Immutable orbital sensor data (`VIIRS_NOAA20_NRT` / `VIIRS_SNPP_NRT`) with brightness temperature, Fire Radiative Power (FRP in MW), and UTC acquisition timestamps.
2. **Tier 2 — Suspected Incident:** Administrative case escalated from high-priority observations for field investigation.
3. **Tier 3 — Human-Verified Incident:** Ground-truth outcome (`CONFIRMED_STUBBLE_BURNING`, `FALSE_ALARM`, `CONTROLLED_FARM_BURN`, `INDUSTRIAL_HEAT_SOURCE`) established only after physical field inspection.

![Divider](./assets/section-divider.svg)

## ✨ Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./assets/feature-icons/satellite.svg" width="44" align="left" />
      <h4>&nbsp; NASA FIRMS Orbital Ingestion</h4>
      <p>Server-side ingestion of <code>VIIRS_NOAA20_NRT</code> thermal detections filtered to Punjab's bounding box, deduplicated via deterministic <strong>SHA-256 <code>sourceFingerprint</code></strong> hashing, with live feed availability probing.</p>
    </td>
    <td width="50%" valign="top">
      <img src="./assets/feature-icons/map.svg" width="44" align="left" />
      <h4>&nbsp; Interactive Leaflet + OSM GIS Map</h4>
      <p>Dynamic OpenStreetMap overlay distinguishing <strong>Live Satellite</strong> circle markers (color-coded by FRP MW) from square <strong>DEMO</strong> benchmark markers, with instant multi-criteria filtering and detail popups.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./assets/feature-icons/shield.svg" width="44" align="left" />
      <h4>&nbsp; Strict Data Integrity &amp; Isolation</h4>
      <p>Mathematical separation of live NASA records (<code>86</code>) from benchmark records (<code>6 DEMO DATA</code>), live-only latest observation queries, and explicit <code>District Unverified</code> tagging where boundary polygons are pending.</p>
    </td>
    <td width="50%" valign="top">
      <img src="./assets/feature-icons/analytics.svg" width="44" align="left" />
      <h4>&nbsp; Live Telemetry &amp; Recharts Analytics</h4>
      <p>Database-driven KPI cards, FRP intensity histograms, sensor confidence donut charts, dynamic monitoring bulletin ticker, and paginated observation tables with one-click <strong>CSV export</strong>.</p>
    </td>
  </tr>
</table>

![Divider](./assets/section-divider.svg)

## 🏗️ System Architecture

![AgniDrishti System Architecture Overview](./assets/architecture-overview.svg)

### End-to-End Component & Data Flow

```mermaid
flowchart LR
    NASA["NASA FIRMS API\n(VIIRS_NOAA20_NRT CSV)"] -->|"Server-Side Fetch\n(20s Timeout)"| SYNC["POST /api/satellite/sync\n(CRON_SECRET Guard)"]
    NASA -->|"Availability Probe\n(10s Timeout)"| STATUS["GET /api/satellite/status"]
    SYNC -->|"CSV Parse + SHA-256\nFingerprint"| PG[("PostgreSQL 18\nPrisma 7 + pg Pool")]
    STATUS -->|"groupBy source\nisDemo = false"| PG
    OBS_API["GET /api/satellite/observations\n(Filter & Paginate)"] <-->|"Parameterized\nQueries"| PG
    PG -->|"force-dynamic SSR"| DASH["Institutional Dashboard\n& Recharts"]
    OBS_API -->|"Client Fetch"| MAP["Leaflet + OpenStreetMap\nGIS & Observations Table"]
    STATUS -->|"Independent Feed &\nSync Badges"| SHELL["PortalMasthead &\nPortalTicker"]

    classDef external fill:#B42318,stroke:#7F1D1D,color:#FFFFFF,font-weight:bold
    classDef api fill:#07558A,stroke:#082D4D,color:#FFFFFF,font-weight:bold
    classDef db fill:#16845B,stroke:#064E3B,color:#FFFFFF,font-weight:bold
    classDef ui fill:#061443,stroke:#F4C542,color:#FFFFFF,font-weight:bold

    class NASA external
    class SYNC,STATUS,OBS_API api
    class PG db
    class DASH,MAP,SHELL ui
```

### NASA FIRMS Ingestion & Telemetry Sequence

```mermaid
sequenceDiagram
    autonumber
    participant Cron as Authorized Trigger / Cron
    participant SyncAPI as POST /api/satellite/sync
    participant FirmsLib as src/lib/firms.js
    participant NASA as NASA FIRMS EOSDIS
    participant DB as PostgreSQL (Prisma 7)

    Cron->>SyncAPI: POST with Bearer CRON_SECRET
    SyncAPI->>SyncAPI: Validate CRON_SECRET (401 if invalid)
    SyncAPI->>FirmsLib: Acquire sync mutex & validate dayRange (1..5)
    FirmsLib->>NASA: GET /api/area/csv/{MAP_KEY}/{SOURCE}/{BBOX}/{DAYS}
    alt NASA Feed Available
        NASA-->>FirmsLib: Raw VIIRS CSV rows
        FirmsLib->>FirmsLib: Validate coords & generate SHA-256 sourceFingerprint
        FirmsLib->>DB: Insert unique rows (isDemo = false) + AuditLog SYNC
    else NASA Unavailable / Timeout
        FirmsLib->>DB: Load isolated DEMO_BENCHMARK (isDemo = true) + AuditLog
    end
    SyncAPI-->>Cron: 200 JSON { insertedCount, duplicateCount, isDemo }
```

![Divider](./assets/section-divider.svg)

## 🛠️ Technology Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :---: | :--- |
| **Framework** | Next.js (App Router) | `16.4.6` | Full-stack SSR, Route Handlers, dynamic GIS portal |
| **UI Library** | React (JavaScript / JSX) | `19.3.0` | Component architecture (strictly zero TypeScript) |
| **Styling** | Tailwind CSS + PostCSS | `4.3.3` | Institutional navy/blue/gold responsive design system |
| **Database** | PostgreSQL | `18` | Relational & spatial coordinate storage |
| **ORM & Driver** | Prisma ORM + `@prisma/adapter-pg` + `pg` | `7.10.1` | Parameterized queries, migrations, connection pooling |
| **Mapping** | Leaflet + OpenStreetMap | `1.9.4` | Open-source interactive GIS map (client-side `ssr: false`) |
| **Charts & Icons** | Recharts + Lucide React | `3.11.2` / `1.81.0` | FRP/confidence visualizations and crisp iconography |
| **CSV & Testing** | `csv-parse` + `puppeteer-core` | `7.0.3` / `25.19.0` | NASA FIRMS CSV parsing & headless browser QA |

![Divider](./assets/section-divider.svg)

## 📸 Screenshot Gallery

All screenshots below were captured directly from the live production build (`next start`) during **Step 7 End-to-End QA**:

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Institutional Dashboard (Desktop 1440px)</strong><br /><br />
      <img src="./docs/qa-screenshots/01_dashboard_desktop.png" alt="AgniDrishti Dashboard Desktop" />
    </td>
    <td width="50%" align="center">
      <strong>Interactive Satellite GIS Map (Desktop 1440px)</strong><br /><br />
      <img src="./docs/qa-screenshots/02_satellite_map_desktop.png" alt="Satellite GIS Map Desktop" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Observations Registry &amp; Filters</strong><br /><br />
      <img src="./docs/qa-screenshots/03_observations_desktop.png" alt="Satellite Observations Table" />
    </td>
    <td width="50%" align="center">
      <strong>Demo Incident Detail (<code>INC-2026-8841</code>)</strong><br /><br />
      <img src="./docs/qa-screenshots/05_incident_detail_demo_desktop.png" alt="Demonstration Incident Details" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Analytics &amp; Enforcement Prototype</strong><br /><br />
      <img src="./docs/qa-screenshots/06_analytics_desktop.png" alt="Analytics Page" />
    </td>
    <td width="50%" align="center">
      <strong>Institutional Access Sign In</strong><br /><br />
      <img src="./docs/qa-screenshots/07_login_desktop.png" alt="Login Page" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Mobile Dashboard (390px)</strong><br /><br />
      <img src="./docs/qa-screenshots/08_dashboard_mobile.png" alt="Mobile Dashboard" width="240" />
    </td>
    <td width="50%" align="center">
      <strong>Mobile Satellite Map (390px)</strong><br /><br />
      <img src="./docs/qa-screenshots/09_satellite_map_mobile.png" alt="Mobile Satellite Map" width="240" />
    </td>
  </tr>
</table>

![Divider](./assets/section-divider.svg)

## 🗄️ Database Architecture

PostgreSQL 18 schema managed via **Prisma 7** (`app/prisma/schema.prisma`) with 7 relational models and 8 domain enums:

```mermaid
erDiagram
    District ||--o{ User : "assigned_to"
    District ||--o{ SatelliteObservation : "optional_match"
    District ||--o{ Incident : "jurisdiction"
    SatelliteObservation ||--o{ Incident : "escalated_to"
    User ||--o{ Incident : "reports_or_assigned"
    Incident ||--o{ IncidentAssignment : "delegated_via"
    Incident ||--o{ IncidentReview : "verified_by"
    User ||--o{ IncidentAssignment : "executes"
    User ||--o{ IncidentReview : "submits"
    User ||--o{ AuditLog : "performs"

    SatelliteObservation {
        string id PK
        string sourceFingerprint UK
        SatelliteSource source
        string satellite
        float latitude
        float longitude
        float frp
        float brightness
        datetime acqDate
        string acqTime
        ConfidenceLevel confidence
        boolean isDemo
        string districtId FK
    }

    Incident {
        string id PK
        string incidentNumber UK
        IncidentStatus status
        PriorityLevel priority
        string observationId FK
        string districtId FK
        string reportedById FK
        string assignedToId FK
    }
```

### Three-Tier Taxonomy & Incident State Machine

```mermaid
flowchart LR
    T1["Tier 1: SatelliteObservation\n(Thermal Anomaly / Suspected Hotspot)"] -->|"Escalate"| REP["REPORTED"]
    REP -->|"Assign Officer"| ASN["ASSIGNED"]
    ASN -->|"Field Dispatch"| INV["UNDER_INVESTIGATION"]
    INV -->|"Ground Inspection"| V1["VERIFIED_BURNING"]
    INV -->|"Brick Kiln / Other"| V2["VERIFIED_FALSE_ALARM /\nVERIFIED_OTHER"]
    V1 -->|"Action & Challan"| RES["RESOLVED"]
    V2 -->|"Close Case"| RES

    classDef tier1 fill:#07558A,stroke:#082D4D,color:#FFFFFF
    classDef active fill:#D97706,stroke:#92400E,color:#FFFFFF
    classDef verified fill:#B42318,stroke:#7F1D1D,color:#FFFFFF
    classDef done fill:#16845B,stroke:#064E3B,color:#FFFFFF

    class T1 tier1
    class REP,ASN,INV active
    class V1,V2 verified
    class RES done
```

![Divider](./assets/section-divider.svg)

## 📂 Project Structure

```text
AgniDristi/
├── assets/                          # Custom SVG banners, logo, dividers & feature icons
├── docs/                            # Architecture, DB design, QA report & screenshots
│   └── qa-screenshots/              # Verified desktop & mobile QA captures
├── render.yaml                      # Render Blueprint (Web Service + PostgreSQL)
├── README.md                        # Project overview & technical guide
└── app/                             # Next.js 16 Application Root
    ├── .env.example                 # Sanitized environment variable template
    ├── next.config.mjs              # Next.js webpack & React Compiler config
    ├── prisma.config.mjs            # Prisma 7 datasource & seed configuration
    ├── prisma/
    │   ├── schema.prisma            # 7 models, 8 enums, geospatial indexes
    │   ├── seed.js                  # 23 Punjab districts + demo benchmark seed
    │   └── migrations/              # Versioned PostgreSQL migrations
    ├── public/
    │   ├── favicon.svg              # AgniDrishti orbital-flame favicon
    │   └── videos/                  # Hero showcase video media
    └── src/
        ├── app/
        │   ├── layout.js            # Root metadata & favicon configuration
        │   ├── (dashboard)/         # Portal pages: /dashboard, /map, /observations, /incidents, ...
        │   ├── login/page.js        # Institutional access prototype sign-in
        │   └── api/
        │       ├── health/database/ # GET PostgreSQL connectivity check
        │       └── satellite/       # GET status, GET observations, POST sync
        ├── components/
        │   ├── portal/              # UtilityBar, Masthead, Navbar, Ticker, Footer
        │   ├── dashboard/           # DashboardCharts (Recharts), DashboardMapPreview
        │   ├── map/                 # SatelliteMap (ssr: false), LeafletMapInner
        │   └── ui/                  # Badge (Demo/Live/DemoCase), DataTable, MetricCard, Modal
        └── lib/
            ├── prisma.js            # Global PrismaClient singleton + pg.Pool
            ├── database.js          # Safe DB diagnostics
            ├── firms.js             # NASA FIRMS CSV fetch, SHA-256 fingerprint, sync
            ├── satelliteTelemetry.js# Source distribution & feed/sync status helpers
            └── demoData.js          # Isolated prototype benchmark data
```

![Divider](./assets/section-divider.svg)

## ⚙️ Installation & Setup

### Prerequisites
- **Node.js** v20+ (tested on v24.22.1)
- **PostgreSQL** 16 or 18
- **NASA FIRMS `MAP_KEY`** ([Request free key](https://firms.modaps.eosdis.nasa.gov/api/area/))

### 1. Clone & Install
```bash
git clone https://github.com/ALTAF-ANSARI/AgniDrishti.git
cd AgniDristi/app
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` inside `app/` and populate your credentials:
```bash
cp .env.example .env
```
| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/agnidrishti?schema=public` |
| `FIRMS_MAP_KEY` | Server-side NASA FIRMS API key | *(Never prefix with `NEXT_PUBLIC_`)* |
| `FIRMS_SOURCE` | Active VIIRS sensor feed | `VIIRS_NOAA20_NRT` |
| `FIRMS_AREA_BBOX` | Punjab bounding box (`W,S,E,N`) | `73.8,29.5,76.9,32.6` |
| `FIRMS_DAY_RANGE` | Lookback days (`1` to `5`) | `1` |
| `CRON_SECRET` | Bearer secret for `POST /api/satellite/sync` | Strong random string |

### 3. Initialize Database & Run
```bash
npx prisma generate
npx prisma migrate deploy
npm run seed          # Optional: seeds 23 Punjab districts & demo benchmark data
npm run dev           # Starts development server at http://localhost:3000
```

![Divider](./assets/section-divider.svg)

## 🔌 API Documentation

| Endpoint | Method | Auth | Description |
| :--- | :---: | :---: | :--- |
| `/api/health/database` | `GET` | Public | Executes `SELECT 1`; returns HTTP `200` (`connected` + `latencyMs`) or `503`. |
| `/api/satellite/status` | `GET` | Public | Returns live/demo counts, `sourceDistribution` (`isDemo: false`), live-only `latestObservationTime`, `lastSyncStatus`, and live NASA `sensorAvailability`. |
| `/api/satellite/observations` | `GET` | Public | Paginated & filtered observations (`isDemo`, `source`, `confidence`, `districtId`, `minFrp`, `startDate`, `endDate`, `search`, `all=true`). |
| `/api/satellite/sync` | `POST` | `CRON_SECRET` | Triggers NASA FIRMS CSV ingestion into PostgreSQL (`Authorization: Bearer <CRON_SECRET>` or `x-cron-secret`). Returns `401` if unauthorized. |

![Divider](./assets/section-divider.svg)

## 🔐 Security & Data Integrity

- **Zero Client-Side Secret Leakage:** `DATABASE_URL`, `FIRMS_MAP_KEY`, and `CRON_SECRET` are strictly confined to server-side Route Handlers and `src/lib/*`.
- **Parameterized SQL:** `100%` of database operations use Prisma ORM's parameterized query builder.
- **Sync Endpoint Guard:** Unauthenticated `POST /api/satellite/sync` requests are rejected with HTTP `401`.
- **No Fabricated Data:** Live counts, source distributions, and availability indicators come strictly from PostgreSQL and live NASA API probes—unavailable states display neutral `STATUS UNKNOWN` / `FEED UNAVAILABLE` rather than fake green indicators.

![Divider](./assets/section-divider.svg)

## 🧪 Testing & Quality Verification

Verified in **Step 7 End-to-End QA** ([full report](./docs/STEP_7_QA_AND_RENDER_READINESS_REPORT.md)):

```bash
cd app
npx prisma validate      # Schema valid (Exit 0)
npx prisma migrate status # Database schema up to date (Exit 0)
npm run lint             # ESLint: 0 errors, 0 warnings (Exit 0)
npm run build            # Next.js 16 webpack build: 21/21 routes (Exit 0)
```
- **Live Browser & API QA:** `18/18` desktop (`1440px`) and mobile (`390px`) route checks + `4/4` API endpoint tests passed with `0` console errors, `0` hydration errors, `0` broken images, and `0` horizontal overflow.

![Divider](./assets/section-divider.svg)

## 🌍 Deployment

### Option A: Render (Blueprint Included via `render.yaml`)
- **Root Directory:** `app`
- **Build Command:** `npm install && npx prisma generate && npm run build`
- **Start Command:** `npx prisma db push && npm start`
- **Health Check Path:** `/api/health/database`
- **Post-Deploy Seed (once):** Run `npm run seed` in Render Shell to populate the 23 Punjab districts and benchmark dataset.

### Option B: Vercel
- **Root Directory:** `app`
- **Build Command:** `npx prisma generate && npm run build`
- **Database:** Attach a cloud PostgreSQL instance (Neon / Supabase / Render Postgres) with `?sslmode=require`, then run `npx prisma migrate deploy` and `npm run seed`.

![Divider](./assets/section-divider.svg)

## 🗺️ Roadmap

| Status | Milestone | Details |
| :---: | :--- | :--- |
| ✅ | **Core Portal & NASA FIRMS Pipeline** | Next.js 16 portal, `VIIRS_NOAA20_NRT` ingestion, SHA-256 deduplication, PostgreSQL 18 + Prisma 7. |
| ✅ | **Interactive GIS Map & Telemetry** | Leaflet + OpenStreetMap tiles, FRP markers, dynamic `PortalMasthead` & `PortalTicker` status badges, CSV export. |
| ✅ | **End-to-End QA & Render Blueprint** | 32 QA checks passed, React 19 hydration verified, `render.yaml` configured. |
| 🚧 | **Backend Incident CRUD & RBAC Auth** | Convert prototype `/incidents`, `/assignments`, `/reviews`, and `/login` views to full PostgreSQL mutations & session auth. |
| 📋 | **Official District Polygon Matching** | Spatial point-in-polygon joins using verified Punjab administrative shapefiles to replace `District Unverified`. |
| 📋 | **Multi-Sensor Fusion & Alerts** | Combine `VIIRS_NOAA20_NRT`, `VIIRS_SNPP_NRT`, and `MODIS_NRT` with automated SMS/email district dispatches. |

![Divider](./assets/section-divider.svg)

## 🤝 Contributing

Contributions, bug reports, and academic extensions are welcome!
1. Fork the repository (`ALTAF-ANSARI/AgniDrishti`).
2. Create a feature branch (`git checkout -b feature/your-feature`).
3. Follow the project constraints in [`AGENTS.md`](./AGENTS.md) (JavaScript/JSX only, no TypeScript, no Docker, no fabricated satellite data).
4. Run `npm run lint` and `npm run build` inside `app/` before opening a Pull Request.

<div align="center">
  <br />
  <img src="./assets/section-divider.svg" width="100%" />
  <p><strong>AgniDrishti (अग्निदृष्टि)</strong> — Built for Punjab Environmental Intelligence Research</p>
</div>
