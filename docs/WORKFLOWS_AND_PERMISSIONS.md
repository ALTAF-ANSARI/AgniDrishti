# Workflows, State Transitions & Role Permissions: AgniDrishti

## 1. System Role Definitions

| Role Identifier | Title | Primary Mandate |
| :--- | :--- | :--- |
| `ADMIN` | State Board Administrator | Full system configuration, state-wide data monitoring, trigger satellite syncs, manage user accounts, oversee inter-district performance, access full audit logs. |
| `DISTRICT_OFFICER` | District Magistrate / Agriculture Officer | Jurisdictional authority over a specific Punjab district (e.g., Sangrur). Promotes satellite hotspots to incidents, delegates cases to flying squads, reviews ground verification reports, resolves cases. |
| `FIELD_OFFICER` | Field Flying Squad / Agricultural Inspector | Physical ground inspection operative. Receives dispatched incidents, travels to GPS coordinates, inspects farm fields, records verification findings (burning confirmed vs false alarm), and notes regulatory actions. |
| `REVIEWER` | Environmental Compliance Auditor | Independent compliance officer auditing verification accuracy, penalty consistency, and unresolved backlogs. |

---

## 2. Finite State Machine for Incident Lifecycle

```mermaid
stateDiagram-v2
    [*] --> REPORTED: Promoted from Satellite Hotspot
    REPORTED --> ASSIGNED: District Officer delegates to Field Squad
    REPORTED --> REJECTED: Dismissed as duplicate or invalid
    
    ASSIGNED --> UNDER_INVESTIGATION: Field Officer acknowledges & visits site
    ASSIGNED --> ASSIGNED: Reassigned to different officer
    
    UNDER_INVESTIGATION --> VERIFIED_BURNING: Ground inspection confirms stubble fire
    UNDER_INVESTIGATION --> VERIFIED_FALSE_ALARM: Ground inspection finds no fire
    UNDER_INVESTIGATION --> VERIFIED_OTHER: Ground inspection finds other heat source
    
    VERIFIED_BURNING --> RESOLVED: Challan paid / action completed / case closed
    VERIFIED_FALSE_ALARM --> RESOLVED: Closed with false alarm sign-off
    VERIFIED_OTHER --> RESOLVED: Closed with alternate source logged
    
    RESOLVED --> [*]
    REJECTED --> [*]
```

---

## 3. Detailed Step-by-Step Operational Workflows

### 3.1 Satellite Ingestion & Hotspot Detection
1. **Trigger:** Automated scheduled sync or manual admin trigger hits `POST /api/observations/sync`.
2. **Ingestion:** VIIRS 375m active fire data for Punjab is retrieved from NASA FIRMS API.
3. **Classification:** Every record is entered as a `SatelliteObservation` with initial status: **"Suspected Thermal Anomaly / Hotspot"**.
4. **Attribution:** Spatial algorithm assigns coordinates to one of the 23 Punjab districts.
5. **Deduplication:** Composite key ensures repeated runs update rather than duplicate points.

### 3.2 Incident Promotion Workflow
1. **Selection:** A District Officer reviews the interactive map or observations list.
2. **Criteria Evaluation:** High-confidence detections, high FRP (> 15MW), or clusters near sensitive zones are prioritized.
3. **Promotion Action:** Officer clicks "Escalate to Incident".
4. **Record Creation:** System creates an `Incident` in `REPORTED` status with unique identifier `INC-2026-XXXX`.
5. **Audit:** System creates an `AuditLog` entry documenting the promotion action.

### 3.3 Assignment Workflow
1. **Delegation:** District Officer selects the reported incident and opens the Assignment dialog.
2. **Assignee Selection:** Officer selects a designated Field Flying Squad operative assigned to that sub-division or tehsil.
3. **Parameters:** Due date (e.g., within 24 hours) and specific field instructions are logged.
4. **Transition:** Incident status moves to `ASSIGNED`.
5. **Notification:** The assigned field officer's task queue (`/assignments`) reflects the new case.

### 3.4 Ground Investigation Workflow
1. **Mobilization:** Field Officer receives GPS coordinates on their task queue.
2. **Site Visit:** Officer arrives on-site to inspect the exact coordinates.
3. **Status Update:** Officer marks case as `UNDER_INVESTIGATION`.
4. **Physical Verification:** Officer verifies whether:
   - Paddy residue was actively burning or recently burned.
   - The heat source was a legal brick kiln, industrial chimney, or biomass plant.
   - The hotspot was a false reflection or cleared ground with no fire.

### 3.5 Review, Verification & Penalty Workflow
1. **Form Submission:** Field Officer submits the Ground Verification Report:
   - `verificationStatus`: `CONFIRMED_STUBBLE_BURNING` | `FALSE_ALARM` | `CONTROLLED_FARM_BURN` | `INDUSTRIAL_HEAT_SOURCE` | `OTHER`
   - `findings`: Detailed descriptive notes.
   - `isFireActive`: Boolean.
   - `penaltyImposed`: Boolean.
   - `penaltyAmount`: Challan amount in INR (e.g., ₹2,500 for < 2 acres, ₹5,000 for 2–5 acres, ₹15,000 for > 5 acres per NGT norms).
   - `actionTaken`: Warning issued, fine levied, or FIR filed.
2. **Transition:** Incident transitions to `VERIFIED_BURNING` or `VERIFIED_FALSE_ALARM`.

### 3.6 Case Resolution Workflow
1. **Administrative Sign-Off:** District Officer reviews the submitted verification report and penalty status.
2. **Resolution:** If all enforcement actions are complete, status transitions to `RESOLVED`.
3. **Archived Audit:** Case file is archived with permanent audit records for legal and NGT compliance reporting.

---

## 4. Role-Based Permissions Matrix (RBAC)

| Resource / Action | State Admin (`ADMIN`) | District Officer (`DISTRICT_OFFICER`) | Field Officer (`FIELD_OFFICER`) | Reviewer (`REVIEWER`) |
| :--- | :---: | :---: | :---: | :---: |
| **Trigger NASA FIRMS Sync** | Full Access | Full Access | No Access | No Access |
| **View Satellite Observations** | All Districts | Assigned District | Assigned District | All Districts |
| **Promote Hotspot to Incident** | Full Access | Assigned District | No Access | No Access |
| **View Incidents List** | All Districts | Assigned District | Assigned Cases Only | All Districts |
| **Assign / Reassign Officer** | Full Access | Assigned District | No Access | No Access |
| **Submit Ground Verification** | Full Access | Full Access | Assigned Cases Only | No Access |
| **Mark Incident Resolved** | Full Access | Assigned District | No Access | Full Access |
| **Export Compliance Reports** | Full Access | Assigned District | No Access | Full Access |
| **Manage Users & Flying Squads**| Full Access | View Only | No Access | No Access |
| **View System Audit Logs** | Full Access | Assigned District | No Access | Full Access |

---

## 5. Security & Multi-Tenancy Boundary Rules
1. **District Tenancy Isolation:** District Officers and Field Officers are strictly bound to their assigned `districtId`. Queries executed by a District Officer automatically include a `WHERE districtId = user.districtId` filter unless the user holds the `ADMIN` role.
2. **State Machine Integrity:** Status transitions must follow valid legal edges (e.g., an incident cannot transition directly from `REPORTED` to `RESOLVED` without a ground verification review).
