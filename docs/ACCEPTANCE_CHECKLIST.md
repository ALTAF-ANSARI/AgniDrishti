# Quality Assurance & Acceptance Checklist: AgniDrishti

## 1. Functional System Requirements

- [ ] **1.1 Authentication & Role Selection**
  - [ ] Login screen supports authentication for Admin, District Officer, Field Officer, and Reviewer.
  - [ ] One-click "Demo Role Switcher" works reliably for rapid academic evaluation.
  - [ ] Logged-in session displays user designation, name, and jurisdiction.
  - [ ] Logout invalidates the active session.

- [ ] **1.2 Satellite Hotspot Ingestion**
  - [ ] System connects to NASA FIRMS API (VIIRS 375m Suomi NPP / NOAA-20) server-side.
  - [ ] Bounding box coordinates enclose Punjab, India (`[73.8, 29.5, 76.9, 32.5]`).
  - [ ] On-demand sync trigger (`POST /api/observations/sync`) fetches and saves active hotspots.
  - [ ] Composite deduplication ensures re-syncing does not duplicate existing observations.
  - [ ] If NASA API key is absent or unreachable, system automatically activates the historical benchmark dataset with prominent `DEMO DATA` UI labels.
  - [ ] Raw observation coordinates and timestamps are never fabricated or hallucinated.

- [ ] **1.3 Interactive Geospatial Map**
  - [ ] Leaflet map loads centered on Punjab, India (`[31.1471, 75.3412]`).
  - [ ] Map renders properly without server-side rendering errors (`window is not defined`).
  - [ ] Hotspot markers are color-coded based on Fire Radiative Power (FRP): Red (High > 20MW), Orange (Nominal 5-20MW), Yellow (Low < 5MW).
  - [ ] Clicking a hotspot opens a detailed popup showing: Latitude, Longitude, Acquisition Date/Time, Satellite Sensor, FRP (MW), Brightness (K), Confidence.
  - [ ] Popup includes an active "Escalate to Incident" button.
  - [ ] Filter controls dynamically filter map markers by Date, FRP threshold, and Confidence.

- [ ] **1.4 Incident Management & Escalation**
  - [ ] Hotspot observations can be escalated into formal incidents with a title, description, and priority level.
  - [ ] System generates a standardized incident tracking number (e.g., `INC-2026-XXXX`).
  - [ ] Newly created incident appears in the Incidents Registry in `REPORTED` status.
  - [ ] Incidents table supports filtering by status (Reported, Assigned, Under Investigation, Verified, Resolved) and district.

- [ ] **1.5 Field Assignment Workflow**
  - [ ] District Officer can assign a reported incident to a designated Field Flying Squad officer.
  - [ ] Assignment modal captures target Field Officer, due date, and inspection instructions.
  - [ ] Submitting assignment updates incident status to `ASSIGNED` and creates an `IncidentAssignment` record.
  - [ ] Assigned officer's task queue (`/assignments`) displays the newly assigned case.

- [ ] **1.6 Ground Investigation & Verification**
  - [ ] Field Officer can update case status to `UNDER_INVESTIGATION` upon site arrival.
  - [ ] Ground Verification Form captures verification outcome: `CONFIRMED_STUBBLE_BURNING`, `FALSE_ALARM`, `CONTROLLED_FARM_BURN`, `INDUSTRIAL_HEAT_SOURCE`, `OTHER`.
  - [ ] Form records qualitative field findings, active fire status, penalty amount (INR), and enforcement action taken.
  - [ ] Submitting verification updates incident status to `VERIFIED_BURNING` or `VERIFIED_FALSE_ALARM`.

- [ ] **1.7 Case Resolution & Audit Trail**
  - [ ] District Officer or Admin can mark a verified incident as `RESOLVED`.
  - [ ] Every status mutation, assignment, and verification action writes an immutable record to `AuditLog`.
  - [ ] Incident detail page displays the chronological audit timeline.

---

## 2. Technical & Architectural Requirements

- [ ] **2.1 Strict Technology Compliance**
  - [ ] Codebase uses exclusively **JavaScript (ES6+) and JSX** (`.js`, `.jsx`).
  - [ ] **NO TypeScript** files (`.ts`, `.tsx`) or TypeScript configurations exist.
  - [ ] **NO Docker** containers or Docker Compose files are utilized.
  - [ ] Application runs natively on Next.js App Router with Node.js and PostgreSQL.

- [ ] **2.2 Database & Prisma Integrity**
  - [ ] PostgreSQL is the primary database.
  - [ ] Prisma schema reflects all entities: `User`, `District`, `SatelliteObservation`, `Incident`, `IncidentAssignment`, `InvestigationReview`, `AuditLog`.
  - [ ] Relational foreign keys and cascade rules are properly enforced.
  - [ ] Spatiotemporal indexes on coordinates and dates are created.
  - [ ] Seed script executes cleanly (`npx prisma db seed`), populating 23 Punjab districts, evaluation users, and benchmark observations.

- [ ] **2.3 Security & Credential Isolation**
  - [ ] NASA FIRMS `MAP_KEY` and database credentials exist only in server-side `.env`.
  - [ ] No private secrets are prefixed with `NEXT_PUBLIC_`.
  - [ ] Passwords stored in database are hashed with bcrypt.
  - [ ] All database queries utilize Prisma parameterized methods, preventing SQL injection.

- [ ] **2.4 Analytics & Visualizations**
  - [ ] Executive dashboard displays summary KPI cards with live aggregated counts.
  - [ ] Recharts displays Bar Chart comparing hotspot density across Punjab districts.
  - [ ] Recharts displays 7-day trend line comparing detected hotspots to verified incidents.
  - [ ] Reports page allows downloading filtered incidents as a CSV file.

---

## 3. Academic Evaluation & Demonstration Readiness

- [ ] **3.1 Demo Script Compliance**
  - [ ] Demonstration scenario can be executed end-to-end within 5 to 7 minutes.
  - [ ] Evaluators can witness the entire lifecycle: Satellite Ingestion $\rightarrow$ Map View $\rightarrow$ Incident Promotion $\rightarrow$ Field Assignment $\rightarrow$ Ground Verification $\rightarrow$ Resolution.
  - [ ] Ready responses for anticipated evaluator questions regarding sensor latency, cloud cover, false alarms, and fake data rules.
