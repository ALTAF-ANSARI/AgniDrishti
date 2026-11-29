# AGENTS.md: Developer & Agent Operational Instructions

## 1. Project Identity & Purpose
- **Project Name:** AgniDrishti (अग्निदृष्टि)
- **Project Title:** Satellite-Based Stubble Burning Detection and Monitoring Dashboard
- **Problem Statement:** "Build an administrative dashboard displaying satellite observations of suspected crop-burning locations on an interactive map. Allow incidents to be stored, assigned, reviewed, and tracked by district authorities."
- **Primary Geographical Focus:** Punjab, India (Approx. Bounding Box: 29.5°N - 32.5°N, 73.8°E - 76.9°E).
- **Core Mission:** Provide district and state environmental authorities with near-real-time satellite hotspot intelligence, enable field assignment, enforce human verification, and maintain an immutable audit trail of agricultural burning incidents.

---

## 2. Strict Technology Restrictions
All agents and developers working on this project MUST strictly adhere to the following technology constraints:

| Category | Allowed Technologies | STRICTLY PROHIBITED |
| :--- | :--- | :--- |
| **Language** | **JavaScript (ES6+) and JSX only** (`.js`, `.jsx`) | **NO TypeScript** (`.ts`, `.tsx`). Do not install `@types/*` or create `tsconfig.json`. |
| **Frontend Framework** | **Next.js (App Router)**, React.js (JavaScript) | No Vite, CRA, Angular, Vue, Svelte. |
| **Styling** | **Tailwind CSS** with PostCSS | No styled-components, Sass, Less, Emotion. |
| **Backend & APIs** | **Next.js Route Handlers** (`app/api/**/route.js`) | No standalone Express server, Fastify, NestJS, Python/Flask backends. |
| **Database** | **PostgreSQL** | No MongoDB, MySQL, SQLite, Firebase, DynamoDB. |
| **ORM** | **Prisma ORM** (`prisma/schema.prisma`) | No TypeORM, Drizzle, Sequelize, raw unparameterized SQL drivers. |
| **Mapping Engine** | **Leaflet** with **OpenStreetMap** tiles (`react-leaflet` or dynamic Leaflet) | No Mapbox GL (proprietary tokens), Google Maps JS API. |
| **Satellite Data** | **NASA FIRMS API** (`VIIRS_SNPP_NRT` / `VIIRS_NOAA20_NRT`) | No arbitrary commercial satellite APIs or fabricated mock APIs. |
| **Containerization** | None (Run natively with Node.js and local/cloud PostgreSQL) | **NO Docker**, `docker-compose`, Kubernetes, or container daemons. |
| **Icons & Charts** | `lucide-react`, `recharts` | Do not pull in heavy conflicting design systems. |

---

## 3. Strict Rules Against Fake Satellite Data
1. **Never Fabricate Satellite Data:** Satellite records represent scientific measurements from orbital instruments. Agents must never invent fake coordinates or pretend real-time satellite data was received if the external API call fails.
2. **Three-Tier Taxonomy Distinction:**
   - **Tier 1: Satellite Observation (Hotspot / Thermal Anomaly):** Raw sensor data from VIIRS (latitude, longitude, brightness, FRP, acquisition date/time, confidence). Must ALWAYS be labeled as a **"Suspected Thermal Anomaly / Hotspot"**, NEVER as confirmed stubble burning.
   - **Tier 2: Suspected Incident:** An administrative case record created when an observation (or cluster of observations) is escalated for field investigation.
   - **Tier 3: Human-Verified Incident:** Established ONLY after a district field official inspects the ground location and logs verified findings (e.g., `CONFIRMED_STUBBLE_BURNING`, `FALSE_ALARM`, `CONTROLLED_BURN`, `INDUSTRIAL_HEAT`).
3. **Demo Data Transparency:**
   - If NASA FIRMS credentials are unavailable or rate-limited during evaluation, pre-packaged historical Punjab VIIRS benchmark data may be loaded.
   - Any seeded or fallback data MUST have `isDemo: true` in the database and be explicitly labeled with a visible **"DEMO DATA / BENCHMARK"** badge in the UI.
   - Live satellite records must retain their immutable raw payload, original acquisition timestamp, and satellite source identifier (`VIIRS_SNPP_NRT` or `VIIRS_NOAA20_NRT`).

---

## 4. Coding & Architecture Standards
- **File Extensions:** Use `.js` for utility/backend files and `.jsx` for React components.
- **Client vs. Server Components:** 
  - Next.js App Router defaults to React Server Components (RSC).
  - Leaflet maps and interactive UI components (forms, filters, modals) MUST begin with `'use client';`.
  - Leaflet relies on browser `window` and `document` APIs. Always import Leaflet dynamically with `{ ssr: false }` or render map components inside client-side mounting guards (`useEffect`).
- **Prisma Client Singleton:**
  - Instantiate `PrismaClient` in `lib/prisma.js` using the global singleton pattern to prevent connection exhaustion during development hot-reloads.
- **API Response Format:**
  - Standardize all API route responses:
    ```javascript
    // Success:
    return Response.json({ success: true, data: result, message: "Operation completed successfully" }, { status: 200 });

    // Error:
    return Response.json({ success: false, error: "Validation failed", details: [...] }, { status: 400 });
    ```
- **Error Handling:** Every route handler and asynchronous service must use `try...catch` blocks and return appropriate HTTP status codes (200, 201, 400, 401, 403, 404, 500).

---

## 5. Security & Credential Hygiene
- **Zero Client-Side Secret Leakage:**
  - NASA FIRMS `MAP_KEY` and PostgreSQL connection strings MUST NEVER be prefixed with `NEXT_PUBLIC_`.
  - External API calls to NASA FIRMS must ONLY be executed inside server-side Route Handlers (`app/api/**`) or server services.
- **Database Safety:**
  - Never concatenate unescaped strings into SQL queries. Always utilize Prisma's parameterized queries and relational query builder.
- **Authentication & Authorization:**
  - Use password hashing via `bcryptjs`.
  - Protect district data: District Officers can only view and assign incidents within their designated administrative district (unless assigned `ADMIN` role).

---

## 6. Development Workflow & Constraint Management
- **Timebox:** 4 Hours for Academic MVP.
- **Pragmatic Implementation:** Focus on a demonstrable, functional core rather than sprawling unfinished features. Build working end-to-end flows: Ingest Hotspots -> Render on Map -> Create Incident -> Assign Officer -> Submit Review -> View Analytics.
- **Destructive Operation Ban:** Never delete existing workspace files, configurations, or database tables without prior inspection and user approval.
- **Verification First:** Test every API endpoint and client component before reporting completion.
