# AgniDrishti (अग्निदृष्टि)
### Satellite-Based Stubble Burning Detection & Monitoring Dashboard

[![Tech Stack](https://img.shields.io/badge/Stack-Next.js%20%7C%20React%20%7C%20Tailwind%20%7C%20Prisma%20%7C%20PostgreSQL-blue)](https://github.com/ALTAF-ANSARI/AgniDrishti)
[![Data Source](https://img.shields.io/badge/Satellite%20Data-NASA%20FIRMS%20VIIRS-red)](https://firms.modaps.eosdis.nasa.gov/)
[![Focus Region](https://img.shields.io/badge/Region-Punjab%2C%20India-green)](#)

---

## 1. Overview
**AgniDrishti** is an administrative monitoring and incident management dashboard engineered for state pollution control boards and district authorities in Punjab, India. It ingests near-real-time satellite thermal anomaly observations from NASA's VIIRS sensors, displays them on an interactive geospatial map, and provides a closed-loop governance workflow for incident promotion, field officer assignment, ground verification, and case resolution.

### The Problem It Solves
Seasonal agricultural residue burning (paddy stubble / *parali*) in Northwest India releases intense concentrations of particulate matter, deteriorating air quality across northern states. District administrations traditionally struggle with disjointed satellite feeds, unverified field dispatches, and lack of accountability. AgniDrishti bridges this gap by transforming raw satellite heat detections into auditable administrative workflows.

---

## 2. Core Features
- 🛰️ **Near-Real-Time Satellite Ingestion:** Automated ingestion and deduplication of NASA FIRMS VIIRS 375m active fire data (`VIIRS_SNPP_NRT` and `VIIRS_NOAA20_NRT`).
- 🗺️ **Interactive Geospatial Map:** Custom Leaflet map centered on Punjab, featuring dynamic hotspot markers categorized by Fire Radiative Power (FRP) and confidence levels.
- ⚖️ **Scientific Three-Tier Data Taxonomy:** Strict separation between raw **Satellite Observations** (thermal hotspots), escalated **Suspected Incidents**, and **Human-Verified Incidents** (ground-inspected by field squads).
- 📋 **Closed-Loop Incident Lifecycle:** Formal state machine tracking incidents from `REPORTED` through `ASSIGNED`, `UNDER_INVESTIGATION`, `VERIFIED_BURNING`, `FALSE_ALARM`, to `RESOLVED`.
- 👥 **Role-Based Governance:** Tailored workspaces for State Administrators, District Officers (e.g., Sangrur, Ludhiana, Bathinda), and Field Verification Officers.
- 📊 **Executive Analytics:** Recharts visualizations displaying hotspot frequency by district, daily burning trends, and ground verification ratios.
- 🔒 **Enterprise-Grade Security:** Server-side credential isolation for NASA API keys, bcrypt password hashing, and parameterized database access via Prisma ORM.

---

## 3. Technology Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js (App Router)** & **React.js** | Production-ready full-stack framework with fast Server Components and SSR. |
| **Programming Language** | **JavaScript (ES6+) & JSX** | Standard, maintainable codebase adhering to strict project constraints (no TypeScript). |
| **Styling** | **Tailwind CSS** | Utility-first CSS for rapid development of clean, responsive administrative UIs. |
| **Database** | **PostgreSQL** | Robust relational database with transactional integrity and indexing for geospatial coordinates. |
| **ORM** | **Prisma ORM** | Type-safe query building, migrations, and schema modeling. |
| **Mapping** | **Leaflet** & **OpenStreetMap** | Lightweight, open-source geospatial visualization without expensive proprietary API tokens. |
| **Satellite Feed** | **NASA FIRMS API** | Gold-standard global active fire detection system providing VIIRS 375m sensor data. |
| **Analytics & Icons** | **Recharts**, **Lucide React** | Performant SVG-based charting and clean modern iconography. |

---

## 4. System Architecture at a Glance

```
       +---------------------------------------------+
       |           NASA FIRMS VIIRS Satellite        |
       |  (Suomi NPP / NOAA-20 375m Active Fire API) |
       +---------------------------------------------+
                              |
                              v [Server-side Ingestion Service]
       +---------------------------------------------+
       |            Next.js Route Handlers           |
       |  - API Key Kept Secure in Server Env        |
       |  - CSV Parser & Bounding Box Filter         |
       |  - Deduplication & District Spatial Match   |
       +---------------------------------------------+
                              |
                              v [Prisma ORM]
       +---------------------------------------------+
       |             PostgreSQL Database             |
       |  - SatelliteObservations (Raw Hotspots)     |
       |  - Incidents (Escalated Cases)              |
       |  - IncidentAssignments (Field Delegations)  |
       |  - InvestigationReviews (Ground Proof)      |
       |  - AuditLogs (Immutable Action History)     |
       +---------------------------------------------+
                              |
                              v [Next.js App Router Client Pages]
       +---------------------------------------------+
       |           AgniDrishti Web Portal            |
       |  - Leaflet Map (Punjab Hotspots)            |
       |  - Incident Management & Review Desk        |
       |  - Executive KPI Cards & Recharts Trends    |
       +---------------------------------------------+
```

---

## 5. Quick Start & Local Setup

### Prerequisites
1. **Node.js** (v18.17.0 or later recommended)
2. **PostgreSQL** instance running locally or via a cloud provider (e.g., Supabase, Neon, AWS RDS)
3. **NASA FIRMS Map Key** (Free registration at [firms.modaps.eosdis.nasa.gov](https://firms.modaps.eosdis.nasa.gov/api/map_key/))

### Installation Steps

1. **Navigate to App Directory:**
   ```bash
   cd app
   ```

2. **Configure Environment Variables:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Set your local PostgreSQL connection string (e.g. `postgresql://postgres:password@localhost:5432/Agnidristi?schema=public`).

3. **Install Dependencies:**
   ```bash
   npm install
   ```

4. **Initialize Database Schema & Seeds:**
   ```bash
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```

5. **Run the Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.
   To verify database connectivity, visit [http://localhost:3000/api/health/database](http://localhost:3000/api/health/database).

---

## 6. Project Documentation Index
Detailed technical blueprints and operational guides are organized inside the [`docs/`](./docs/) directory:

- [System Architecture Specification](./docs/ARCHITECTURE.md)
- [4-Hour MVP Implementation Plan](./docs/FOUR_HOUR_MVP_PLAN.md)
- [Relational Database Design & Schema](./docs/DATABASE_DESIGN.md)
- [Page Layouts & Backend API Specification](./docs/PAGES_AND_API.md)
- [NASA FIRMS Satellite Pipeline & Limitations](./docs/SATELLITE_DATA_PIPELINE.md)
- [User Roles, Workflows & Permissions](./docs/WORKFLOWS_AND_PERMISSIONS.md)
- [System Security & Data Protection](./docs/SECURITY_REQUIREMENTS.md)
- [Quality Assurance & Acceptance Checklist](./docs/ACCEPTANCE_CHECKLIST.md)
- [Evaluator Demonstration Script](./docs/DEMO_SCRIPT.md)
- [Subsequent Prompt Execution Sequence](./prompts/README.md)

---

## 7. License & Academic Disclaimer
Developed as an academic minimum viable product (MVP) demonstration under the Google Antigravity development workflow. Satellite observation feeds are sourced from NASA FIRMS under open data sharing policies.
