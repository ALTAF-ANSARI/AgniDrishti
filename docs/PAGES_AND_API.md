# Pages Layout & Backend API Specification: AgniDrishti

## 1. Frontend Pages Specification (15 Required Pages)

This section documents all 15 administrative dashboard pages. For the 4-Hour Academic MVP, core workflow pages are fully interactive, while auxiliary pages provide streamlined, functional administrative views.

---

### Page 1: Login (`/login`)
- **Purpose:** Secure portal entry with role selection and authentication.
- **Access:** Public / Unauthenticated.
- **Key UI Components:**
  - Login form (Email, Password).
  - Quick "Demo Role Switcher" buttons (Log in as: Admin, Sangrur District Officer, Bathinda Field Officer) for rapid demonstration during academic evaluations.
  - Institutional logo and government portal banner.
- **Data Dependencies:** `POST /api/auth/login`.

---

### Page 2: Executive Dashboard (`/dashboard`)
- **Purpose:** High-level operational command center for district executives and state boards.
- **Access:** All authenticated roles.
- **Key UI Components:**
  - 4 Key Metric KPI Cards: Active Hotspots Today, Pending Field Assignments, Verified Stubble Fires, Resolved Cases.
  - Mini Satellite Map Preview (Punjab hotspots with FRP color coding).
  - Quick Action Buttons: "Trigger Satellite Sync", "Promote Top Hotspot", "Export Daily Report".
  - Recent Incident Activity Feed with real-time status badges.
- **Data Dependencies:** `GET /api/analytics/summary`, `GET /api/incidents?limit=5`.

---

### Page 3: Satellite Geospatial Map (`/map`)
- **Purpose:** Fullscreen interactive GIS visualization of satellite thermal detections across Punjab.
- **Access:** All authenticated roles.
- **Key UI Components:**
  - Full-viewport Leaflet Map with OpenStreetMap tiles, centered at `[31.1471, 75.3412]` (Punjab).
  - Dynamic Hotspot Markers: Red (High FRP > 20MW), Orange (Nominal 5-20MW), Yellow (Low < 5MW).
  - Filter Sidebar: Date Selector, FRP Slider, Confidence Filter (High, Nominal, Low), District Dropdown.
  - Hotspot Click Popup: Coordinates, Acquisition Time, Sensor, FRP, Brightness, and "Escalate to Incident" button.
- **Data Dependencies:** `GET /api/observations`, `GET /api/districts`.

---

### Page 4: Satellite Observations Browser (`/observations`)
- **Purpose:** Tabular audit browser for raw satellite observations directly ingested from NASA FIRMS.
- **Access:** `ADMIN`, `DISTRICT_OFFICER`.
- **Key UI Components:**
  - Paginated table showing: Source Satellite, Date/Time, Lat/Long, FRP (MW), Brightness (K), Confidence, District, Status (Unprocessed / Promoted).
  - Search and filter bar (filter by date range and district).
  - Action button: "Promote to Incident" per row.
  - "Sync Satellite Data" button with progress indicator.
- **Data Dependencies:** `GET /api/observations`, `POST /api/observations/sync`.

---

### Page 5: Incidents Registry (`/incidents`)
- **Purpose:** Master incident repository displaying all escalated crop-burning cases.
- **Access:** All authenticated roles.
- **Key UI Components:**
  - Status Filter Tabs: All, Reported, Assigned, Under Investigation, Verified, Resolved.
  - Search input (by Incident ID, Village, or District).
  - Data table with columns: Incident #, District, Village/Tehsil, Coordinates, Status Badge, Priority, Assignee, Created Date.
  - Row click navigates to Incident Detail page.
- **Data Dependencies:** `GET /api/incidents`.

---

### Page 6: Incident Detail & Case Management (`/incidents/[id]`)
- **Purpose:** Dedicated case file displaying the complete lifecycle, ground evidence, and action history.
- **Access:** All authenticated roles (Mutations restricted by role).
- **Key UI Components:**
  - Case Header: Incident Number (`INC-2026-XXXX`), Status Badge, Priority Tag.
  - Location Panel: Embedded mini Leaflet map pinned to hotspot GPS coordinates.
  - Sensor Metadata: Satellite Source, Acquisition Time, FRP, Brightness.
  - Assignment Section: Assigned Field Officer details, due date, instructions.
  - Ground Verification Panel: Field findings, verification outcome, penalty amount, action taken.
  - Interactive Action Modals: "Assign Officer", "Submit Ground Verification", "Close Incident".
  - Timestamped Audit History Timeline.
- **Data Dependencies:** `GET /api/incidents/[id]`, `POST /api/incidents/[id]/assign`, `POST /api/incidents/[id]/review`, `PATCH /api/incidents/[id]`.

---

### Page 7: Assignments Queue (`/assignments`)
- **Purpose:** Field squad task queue displaying assigned physical investigations.
- **Access:** `FIELD_OFFICER`, `DISTRICT_OFFICER`, `ADMIN`.
- **Key UI Components:**
  - Task cards grouped by: Pending Inspection, In Progress, Overdue.
  - Due date countdown timer.
  - Quick action: "Launch Ground Verification Form" or "Get Navigation Coordinates".
- **Data Dependencies:** `GET /api/incidents?status=ASSIGNED`.

---

### Page 8: Reviews & Verification Desk (`/reviews`)
- **Purpose:** Quality control desk for district magistrates and environmental reviewers to audit field reports.
- **Access:** `REVIEWER`, `DISTRICT_OFFICER`, `ADMIN`.
- **Key UI Components:**
  - Verification Summary Table: Incident ID, Field Officer, Finding (Confirmed Stubble / False Alarm), Penalty Imposed, Review Date.
  - Disputed / High-Penalty Case filter.
  - Administrative Action buttons: "Approve Resolution", "Request Re-Inspection".
- **Data Dependencies:** `GET /api/incidents?status=VERIFIED_BURNING,VERIFIED_FALSE_ALARM`.

---

### Page 9: District Management (`/districts`)
- **Purpose:** State-wide geographical administrative overview across Punjab's 23 districts.
- **Access:** `ADMIN`, `DISTRICT_OFFICER`.
- **Key UI Components:**
  - District Cards Grid (Sangrur, Firozpur, Bathinda, Ludhiana, Patiala, etc.).
  - Per-district statistics: Total Hotspots Ingested, Open Incidents, Compliance Rate.
  - District Officer contact and flying squad count.
- **Data Dependencies:** `GET /api/districts`.

---

### Page 10: Analytics & Trend Intelligence (`/analytics`)
- **Purpose:** In-depth visual analytics for environmental researchers and policy makers.
- **Access:** All authenticated roles.
- **Key UI Components:**
  - Hotspot Frequency by District (Recharts Bar Chart).
  - 7-Day Ingestion Trend vs. Verification Trend (Recharts Dual Line Chart).
  - Verification Outcome Breakdown (Recharts Pie Chart: Confirmed vs. False Alarm vs. Industrial).
  - Fire Radiative Power (FRP) Intensity Distribution.
- **Data Dependencies:** `GET /api/analytics/summary`.

---

### Page 11: Reports & Compliance Export (`/reports`)
- **Purpose:** Generation and download of compliance reports for the National Green Tribunal (NGT) and Central Pollution Control Board (CPCB).
- **Access:** `ADMIN`, `DISTRICT_OFFICER`.
- **Key UI Components:**
  - Report Generator form (Select District, Date Range, Include Penalties checkbox).
  - One-click "Export Incidents CSV" button.
  - Formatted daily summary view.
- **Data Dependencies:** `GET /api/reports/export`.

---

### Page 12: Notifications Center (`/notifications`)
- **Purpose:** System alerts regarding high-FRP clusters, new assignments, and urgent escalations.
- **Access:** All authenticated roles.
- **Key UI Components:**
  - Notification list with read/unread markers.
  - Priority alert tags: "Critical Hotspot Detected (FRP > 40MW)", "Assignment Overdue".
- **Data Dependencies:** Derived from recent `AuditLog` and `Incident` records.

---

### Page 13: User & Squad Management (`/users`)
- **Purpose:** Administrative user management for district staff and field flying squads.
- **Access:** `ADMIN` only.
- **Key UI Components:**
  - User Directory Table: Name, Email, Role Badge, Assigned District, Active Status.
  - "Add New Official" modal.
- **Data Dependencies:** `GET /api/users`, `POST /api/users`.

---

### Page 14: System Settings (`/settings`)
- **Purpose:** Configuration of NASA FIRMS API sync intervals, bounding box coordinates, and thresholds.
- **Access:** `ADMIN` only.
- **Key UI Components:**
  - NASA FIRMS Status Indicator (Key Valid / Fallback Benchmark Active).
  - Coordinate Bounding Box Display (`[73.8, 29.5, 76.9, 32.5]`).
  - Auto-promotion FRP threshold setting (e.g., Flag hotspots > 25MW).
- **Data Dependencies:** `GET /api/settings`, `PATCH /api/settings`.

---

### Page 15: User Profile (`/profile`)
- **Purpose:** Personal officer credentials, designated district, and assigned badge number.
- **Access:** Authenticated user.
- **Key UI Components:**
  - Officer Profile Card (Name, Designation, Jurisdiction, Contact).
  - Activity log showing incidents verified or assigned by the current user.
- **Data Dependencies:** `GET /api/auth/me`.

---

## 2. Backend REST API Specification

### 2.1 Authentication Endpoints

#### `POST /api/auth/login`
- **Description:** Authenticates a user and issues a secure session cookie or token.
- **Request Body:**
  ```json
  {
    "email": "district.sangrur@agnidrishti.gov.in",
    "password": "Password123!"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "user": {
      "id": "u-101",
      "name": "Dr. Manpreet Singh",
      "email": "district.sangrur@agnidrishti.gov.in",
      "role": "DISTRICT_OFFICER",
      "districtId": "dist-sangrur"
    }
  }
  ```

#### `GET /api/auth/me`
- **Description:** Returns the currently authenticated user's session profile.
- **Response (200 OK):** User object or 401 if unauthenticated.

#### `POST /api/auth/logout`
- **Description:** Clears the authentication session.

---

### 2.2 Satellite Observation Endpoints

#### `GET /api/observations`
- **Description:** Queries ingested satellite thermal anomalies with filtering.
- **Query Parameters:**
  - `districtId` (string, optional)
  - `date` (YYYY-MM-DD, optional)
  - `confidence` (`LOW` | `NOMINAL` | `HIGH`, optional)
  - `minFrp` (float, optional)
  - `page` (number, default: 1)
  - `limit` (number, default: 50)
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "count": 48,
    "page": 1,
    "data": [
      {
        "id": "obs-001",
        "source": "VIIRS_SNPP_NRT",
        "latitude": 30.2451,
        "longitude": 75.8234,
        "brightness": 338.4,
        "frp": 24.6,
        "confidence": "HIGH",
        "acqDate": "2026-11-26T00:00:00.000Z",
        "acqTime": "0745",
        "district": { "id": "dist-sangrur", "name": "Sangrur" },
        "isDemo": false
      }
    ]
  }
  ```

#### `POST /api/observations/sync`
- **Description:** Initiates on-demand ingestion from NASA FIRMS API (or falls back to historical benchmark).
- **Access:** `ADMIN`, `DISTRICT_OFFICER`.
- **Request Body (Optional):**
  ```json
  {
    "source": "VIIRS_SNPP_NRT",
    "days": 1
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Satellite synchronization completed successfully",
    "metrics": {
      "ingested": 112,
      "skippedDuplicates": 45,
      "source": "VIIRS_SNPP_NRT",
      "isDemoFallback": false,
      "timestamp": "2026-11-26T12:00:00.000Z"
    }
  }
  ```

---

### 2.3 Incident Management Endpoints

#### `GET /api/incidents`
- **Description:** Lists incidents with relational joins (district, reporter, assignee, reviews).
- **Query Parameters:** `status`, `districtId`, `assignedToId`, `priority`, `page`, `limit`.
- **Response (200 OK):** Array of Incident objects with pagination metadata.

#### `POST /api/incidents`
- **Description:** Creates an administrative incident (typically promoted from a satellite observation).
- **Request Body:**
  ```json
  {
    "observationId": "obs-001",
    "title": "Suspected Stubble Burning near Village Bhawanigarh",
    "description": "High FRP observation detected during afternoon VIIRS overpass.",
    "districtId": "dist-sangrur",
    "latitude": 30.2451,
    "longitude": 75.8234,
    "priority": "HIGH",
    "villageName": "Bhawanigarh",
    "estimatedAreaAcres": 4.5
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "data": {
      "id": "inc-8841",
      "incidentNumber": "INC-2026-8841",
      "status": "REPORTED",
      "createdAt": "2026-11-26T12:15:00.000Z"
    }
  }
  ```

#### `GET /api/incidents/[id]`
- **Description:** Returns full incident details, including associated observation, assignments, ground verification reviews, and audit logs.

#### `PATCH /api/incidents/[id]`
- **Description:** Updates incident fields (status, priority, administrative notes).
- **Request Body:**
  ```json
  {
    "status": "RESOLVED",
    "notes": "Case reviewed and fine paid. Field confirmed cleared."
  }
  ```

#### `POST /api/incidents/[id]/assign`
- **Description:** Assigns an incident to a designated Field Officer.
- **Request Body:**
  ```json
  {
    "assignedToId": "u-204",
    "dueDate": "2026-11-27T18:00:00.000Z",
    "instructions": "Visit GPS location, verify stubble burning, and report within 24 hours."
  }
  ```
- **Response (200 OK):** Updates incident status to `ASSIGNED` and creates `IncidentAssignment`.

#### `POST /api/incidents/[id]/review`
- **Description:** Submits physical ground investigation findings and verification proof.
- **Request Body:**
  ```json
  {
    "verificationStatus": "CONFIRMED_STUBBLE_BURNING",
    "findings": "Paddy stubble burned across approx 3 acres. Fire extinguished on arrival.",
    "isFireActive": false,
    "fireExtinguished": true,
    "penaltyImposed": true,
    "penaltyAmount": 5000,
    "actionTaken": "Environmental Compensation Challan #491 issued to landowner.",
    "evidenceImageUrls": ["/demo/evidence_sample_01.jpg"]
  }
  ```
- **Response (201 Created):** Updates incident status to `VERIFIED_BURNING` (or `VERIFIED_FALSE_ALARM`) and stores `InvestigationReview`.

---

### 2.4 District & Analytics Endpoints

#### `GET /api/districts`
- **Description:** Lists all 23 districts of Punjab with centroid coordinates and active hotspot counts.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "dist-sangrur",
        "name": "Sangrur",
        "code": "PB-SNG",
        "latitude": 30.2458,
        "longitude": 75.8421,
        "activeHotspotCount": 28,
        "openIncidents": 12
      }
    ]
  }
  ```

#### `GET /api/analytics/summary`
- **Description:** Aggregates dashboard KPI counts and time-series charts.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "summary": {
      "totalHotspotsToday": 142,
      "reportedIncidents": 38,
      "assignedIncidents": 19,
      "verifiedBurning": 14,
      "verifiedFalseAlarms": 3,
      "resolvedIncidents": 11,
      "totalPenaltiesCollected": 45000
    },
    "byDistrict": [
      { "district": "Sangrur", "hotspots": 32, "incidents": 12 },
      { "district": "Bathinda", "hotspots": 26, "incidents": 9 },
      { "district": "Firozpur", "hotspots": 21, "incidents": 6 }
    ],
    "dailyTrend": [
      { "date": "2026-11-20", "hotspots": 85, "verified": 22 },
      { "date": "2026-11-26", "hotspots": 142, "verified": 38 }
    ]
  }
  ```

#### `GET /api/reports/export`
- **Description:** Exports filtered incidents as a downloadable CSV stream.
- **Headers:** `Content-Type: text/csv`, `Content-Disposition: attachment; filename=incidents_export.csv`.
