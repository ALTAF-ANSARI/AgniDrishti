# AgniDrishti: Project Brief & System Requirements

## 1. Project Identification
- **Project Name:** AgniDrishti (अग्निदृष्टि — "The Fire-Observing Vision")
- **Project Subtitle:** Satellite-Based Stubble Burning Detection and Monitoring Dashboard
- **Geographical Focus:** State of Punjab, India (Primary pilot region with 23 administrative districts)
- **Primary Sponsor / End-Users:** Punjab Pollution Control Board (PPCB), District Magistrates / Deputy Commissioners, Sub-Divisional Magistrates (SDMs), District Agriculture Officers, Tehsildars, and Field Flying Squads.

---

## 2. Official Problem Statement
> *"Build an administrative dashboard displaying satellite observations of suspected crop-burning locations on an interactive map. Allow incidents to be stored, assigned, reviewed, and tracked by district authorities."*

---

## 3. Background & Real-World Context
In Northern India, specifically the post-monsoon harvest window (October–November), the paddy crop residues (paddy stubble / *parali*) are cleared rapidly by farmers to prepare fields for wheat sowing. The resulting open-field fires produce acute air pollution episodes across the Indo-Gangetic Plain, triggering severe particulate matter ($PM_{2.5}$ and $PM_{10}$) spikes and national public health crises.

While Earth observation satellites (e.g., NASA VIIRS / MODIS) capture thermal anomalies over India daily, district authorities face operational bottlenecks:
1. **Data Inaccessibility:** Raw thermal anomaly CSVs are difficult for field administrators to interpret without GIS tools.
2. **False Assumptions:** Satellite detections represent heat signatures (thermal anomalies); they are not automatically confirmed stubble fires (they could be brick kilns, industrial boilers, trash fires, or forest fires).
3. **Lack of Closed-Loop Governance:** Ground teams are dispatched ad-hoc without formal digital assignment, verification reporting, evidence collection, or audit tracking.

---

## 4. Project Objectives
1. **Near-Real-Time Hotspot Visualization:** Automatically ingest and map VIIRS 375m active fire data onto a responsive Leaflet-based map of Punjab's districts.
2. **Scientific Separation of Hotspots vs. Incidents:** Prevent false penalization by treating satellite points strictly as "Suspected Hotspots" until promoted to formal cases.
3. **Closed-Loop Administrative Workflow:**
   - **Ingest:** Pull satellite thermal observations into a centralized PostgreSQL repository.
   - **Escalate:** Promote high-confidence hotspots into formal "Suspected Incidents".
   - **Assign:** Delegate ground investigations to specific sub-divisional / field officers with deadlines.
   - **Verify:** Field officers log on-site verification findings (Confirmed Stubble Fire, False Alarm, Controlled Fire, Industrial Source) with notes and challan/action records.
   - **Track & Resolve:** District executives monitor resolution velocity, compliance rates, and hotspot density trends.
4. **Transparent Audit Logging:** Maintain timestamped records of every assignment, status change, and verification note.

---

## 5. User Personas & Target Roles

| Persona | Role Identifier | Operational Responsibilities |
| :--- | :--- | :--- |
| **State Administrator** | `ADMIN` | System configuration, district management, user provisioning, global satellite sync triggering, cross-district analytics and audit review. |
| **District Officer** | `DISTRICT_OFFICER` | Supervises a designated district (e.g., Sangrur, Ludhiana, Bathinda); reviews incoming district hotspots; promotes hotspots to incidents; assigns field officers; reviews ground verification reports; closes cases. |
| **Field Verification Officer** | `FIELD_OFFICER` | Receives field assignments; navigates to GPS coordinates; conducts on-site physical inspection; submits verification status, notes, and enforcement actions. |
| **Compliance Reviewer** | `REVIEWER` | Independent auditor or environmental inspector reviewing incident logs, challan collections, and disputed verification reports. |

---

## 6. Core Functional Scope

### A. Satellite Hotspot Ingestion
- Ingestion of NASA FIRMS active fire data (`VIIRS_SNPP_NRT` / `VIIRS_NOAA20_NRT`).
- Punjab spatial bounding box filtering: Latitude `[29.5°, 32.5°N]`, Longitude `[73.8°, 76.9°E]`.
- Composite key deduplication preventing re-ingestion of previously recorded observations.
- Automatic spatial assignment to the nearest Punjab district.

### B. Interactive Geospatial Dashboard
- High-performance Leaflet map centered on Punjab, India.
- Visual distinction of hotspots based on Fire Radiative Power (FRP in Megawatts) and confidence rating (Low, Nominal, High).
- Layer toggles: Unassigned Hotspots, Active Incidents, Resolved Incidents, District Boundaries.
- Clickable popups displaying GPS coordinates, acquisition time, satellite sensor, brightness temperature, and direct "Create Incident" action.

### C. Incident Management Lifecycle
- **Incident Escalation:** One-click conversion of a satellite observation into a trackable incident.
- **Workflow State Machine:**
  `REPORTED` $\rightarrow$ `ASSIGNED` $\rightarrow$ `UNDER_INVESTIGATION` $\rightarrow$ `VERIFIED_BURNING` / `VERIFIED_FALSE_ALARM` / `VERIFIED_OTHER` $\rightarrow$ `RESOLVED`.
- **Assignment System:** District Officer assigns designated Field Officer with instructions and completion target.
- **Ground Verification Reporting:** Field findings capture verification outcome, farmer information (if applicable), stubble acreage estimate, action taken (Warning, Challan, Fire Extinguished, None).

### D. Analytics & Executive Reporting
- High-level KPI summary cards: Total Hotspots Today, Open Incidents, Verified Stubble Fires, False Alarm Rate, Average Resolution Time.
- Visual charts: Hotspots by District, Daily Ingestion Trend (7-day timeline), Verification Distribution.
- Tabular reports with filtering and CSV export capability.

---

## 7. 4-Hour Academic MVP Delivery Cutline

To guarantee delivery within the 4-hour window, features are classified into Essential MVP vs. Post-MVP:

| Module | In 4-Hour MVP (Essential) | Post-MVP / Future Roadmap |
| :--- | :--- | :--- |
| **Map Engine** | Leaflet + OpenStreetMap + Punjab boundary view + Marker clustering | Offline vector tiles, Sentinel-2 optical imagery overlays |
| **Satellite Data** | NASA FIRMS VIIRS API ingestion + Historical demo fallback benchmark | Multi-satellite fusion (MODIS + INSAT-3D + Sentinel-3) |
| **Auth** | Role-based session login (Admin, District Officer, Field Officer) | OAuth2 / SSO / Aadhaar biometric login |
| **Incident Flow** | Complete state machine: Create $\rightarrow$ Assign $\rightarrow$ Verify $\rightarrow$ Resolve | Mobile PWA with native GPS camera capture and offline sync |
| **District Matching** | Point-in-polygon / distance-based approximation for 23 Punjab districts | Complex government revenue village (*Patwar Circle*) shapefiles |
| **Analytics** | Recharts bar/line charts + Summary KPI metric cards | Predictive fire spread models, wind trajectory dispersion |

---

## 8. Expected Project Outcomes
1. A fully functional, demonstrable web application showing real satellite observations of Punjab.
2. A clear administrative workflow demonstrating effective governance of environmental violations.
3. An academically robust foundation adhering to sound software engineering principles.
