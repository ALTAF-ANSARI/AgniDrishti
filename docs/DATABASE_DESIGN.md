# Relational Database Design & Schema: AgniDrishti

## 1. Database Architecture & Principles
AgniDrishti uses **PostgreSQL** as its single source of truth, managed via **Prisma ORM**. 

### Core Design Rules:
1. **Scientific Separation of Concerns:**
   - `SatelliteObservation` stores raw, immutable satellite sensor data.
   - `Incident` stores administrative cases created by promoting observations.
   - `InvestigationReview` stores ground truth gathered by physical human inspection.
2. **Spatiotemporal Indexing:** Optimized indexing on coordinates (`latitude`, `longitude`) and time (`acqDate`, `createdAt`) to ensure rapid geospatial and historical querying.
3. **Data Integrity & Deduplication:** Composite unique constraint on satellite observations preventing duplicate entries during NASA FIRMS ingestion.
4. **Audit Trail:** Dedicated `AuditLog` table capturing every state mutation, assignment change, and verification action.

---

## 2. Complete Prisma Schema (`prisma/schema.prisma`)

> [!NOTE]
> In **Prisma 7**, the datasource connection URL is managed via `prisma.config.mjs` using `defineConfig({ datasource: { url: env("DATABASE_URL") } })`. At runtime, the connection uses the `@prisma/adapter-pg` driver adapter with a Node `pg.Pool`.

```prisma
datasource db {
  provider = "postgresql"
}

generator client {
  provider = "prisma-client-js"
}

// -------------------------------------------------------------
// 1. ENUMS
// -------------------------------------------------------------

enum Role {
  ADMIN
  DISTRICT_OFFICER
  FIELD_OFFICER
  REVIEWER
}

enum SatelliteSource {
  VIIRS_SNPP_NRT
  VIIRS_NOAA20_NRT
  DEMO_BENCHMARK
}

enum DayNight {
  D  // Day
  N  // Night
}

enum ConfidenceLevel {
  LOW
  NOMINAL
  HIGH
}

enum IncidentStatus {
  REPORTED              // Newly promoted from satellite hotspot
  ASSIGNED              // Allocated to a field flying squad
  UNDER_INVESTIGATION   // Officer is physically inspecting the ground
  VERIFIED_BURNING      // Ground confirmed active or recent stubble burn
  VERIFIED_FALSE_ALARM  // Ground inspection found no fire (e.g. brick kiln, reflection)
  VERIFIED_OTHER        // Confirmed other heat source (forest, trash, industrial)
  RESOLVED              // Case closed with final administrative action
  REJECTED              // Administratively dismissed as non-actionable
}

enum PriorityLevel {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

enum AssignmentStatus {
  ACTIVE
  COMPLETED
  REASSIGNED
  CANCELLED
}

enum VerificationOutcome {
  CONFIRMED_STUBBLE_BURNING
  FALSE_ALARM
  CONTROLLED_FARM_BURN
  INDUSTRIAL_HEAT_SOURCE
  FOREST_OR_BRUSH_FIRE
  OTHER
}

// -------------------------------------------------------------
// 2. CORE MODELS
// -------------------------------------------------------------

/// Administrative District (e.g., Sangrur, Bathinda, Ludhiana)
model District {
  id           String   @id @default(uuid())
  name         String   @unique
  state        String   @default("Punjab")
  code         String   @unique // e.g., "PB-SNG", "PB-LDH"
  latitude     Float    // Centroid latitude
  longitude    Float    // Centroid longitude
  areaSqKm     Float?
  headquarters String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  // Relations
  users        User[]
  observations SatelliteObservation[]
  incidents    Incident[]

  @@index([latitude, longitude])
}

/// System Users: State Admins, District Officers, Field Squads, Reviewers
model User {
  id           String    @id @default(uuid())
  name         String
  email        String    @unique
  passwordHash String
  role         Role      @default(DISTRICT_OFFICER)
  phone        String?
  badgeNumber  String?
  isActive     Boolean   @default(true)
  districtId   String?
  district     District? @relation(fields: [districtId], references: [id], onDelete: SetNull)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  // Relations
  reportedIncidents   Incident[]           @relation("ReportedByUser")
  assignedIncidents   Incident[]           @relation("AssignedToUser")
  createdAssignments  IncidentAssignment[] @relation("AssignedByUser")
  receivedAssignments IncidentAssignment[] @relation("AssignedToUser")
  conductedReviews    InvestigationReview[]
  auditActions        AuditLog[]

  @@index([email])
  @@index([districtId])
  @@index([role])
}

/// Raw Thermal Anomalies Ingested from NASA FIRMS VIIRS Sensors
model SatelliteObservation {
  id          String          @id @default(uuid())
  source      SatelliteSource @default(VIIRS_SNPP_NRT)
  satellite   String          @default("N") // N = Suomi NPP, 1 = NOAA-20
  latitude    Float
  longitude   Float
  brightness  Float           // Brightness temperature 21 (Kelvin)
  scan        Float           // Spatial resolution along scan (km)
  track       Float           // Spatial resolution along track (km)
  acqDate     DateTime        // Acquisition date (UTC)
  acqTime     String          // Acquisition time (HHMM UTC)
  confidence  ConfidenceLevel @default(NOMINAL)
  version     String?         @default("2.0NRT")
  brightT31   Float?          // Channel I-5 brightness temp (Kelvin)
  frp         Float           // Fire Radiative Power (Megawatts)
  dayNight    DayNight        @default(D)
  isDemo      Boolean         @default(false) // Tagged if loaded as offline fallback benchmark
  rawPayload  Json?           // Full original CSV row parsed as JSON

  // District Attribution
  districtId  String?
  district    District?       @relation(fields: [districtId], references: [id], onDelete: SetNull)

  createdAt   DateTime        @default(now())

  // Relations
  incidents   Incident[]

  // Deduplication constraint: A sensor observation at exact lat/lon/date/time is unique
  @@unique([latitude, longitude, acqDate, acqTime, satellite], name: "observation_unique_composite")
  
  // Geospatial and Temporal Indexes
  @@index([latitude, longitude])
  @@index([acqDate])
  @@index([districtId, acqDate])
  @@index([frp])
  @@index([isDemo])
}

/// Administrative Case Escalated from an Observation for Field Investigation
model Incident {
  id                 String         @id @default(uuid())
  incidentNumber     String         @unique // Format: "INC-2026-XXXX"
  title              String
  description        String?
  latitude           Float
  longitude          Float
  status             IncidentStatus @default(REPORTED)
  priority           PriorityLevel  @default(MEDIUM)
  
  // Associated Satellite Observation
  observationId      String?
  observation        SatelliteObservation? @relation(fields: [observationId], references: [id], onDelete: SetNull)

  // District
  districtId         String
  district           District       @relation(fields: [districtId], references: [id], onDelete: Restrict)

  // Reporting Authority
  reportedById       String
  reportedBy         User           @relation("ReportedByUser", fields: [reportedById], references: [id])

  // Current Assignee
  assignedToId       String?
  assignedTo         User?          @relation("AssignedToUser", fields: [assignedToId], references: [id], onDelete: SetNull)

  // Ground Farm Context
  villageName        String?
  tehsilName         String?
  farmerName         String?
  estimatedAreaAcres Float?

  createdAt          DateTime       @default(now())
  updatedAt          DateTime       @updatedAt

  // Relations
  assignments        IncidentAssignment[]
  reviews            InvestigationReview[]

  @@index([incidentNumber])
  @@index([status])
  @@index([districtId, status])
  @@index([assignedToId])
  @@index([latitude, longitude])
  @@index([createdAt])
}

/// Assignment Records Delegating Incidents to Field Flying Squads
model IncidentAssignment {
  id           String           @id @default(uuid())
  incidentId   String
  incident     Incident         @relation(fields: [incidentId], references: [id], onDelete: Cascade)
  assignedById String
  assignedBy   User             @relation("AssignedByUser", fields: [assignedById], references: [id])
  assignedToId String
  assignedTo   User             @relation("AssignedToUser", fields: [assignedToId], references: [id])
  assignedAt   DateTime         @default(now())
  dueDate      DateTime?
  instructions String?
  status       AssignmentStatus @default(ACTIVE)
  createdAt    DateTime         @default(now())
  updatedAt    DateTime         @updatedAt

  @@index([incidentId])
  @@index([assignedToId, status])
}

/// Ground Truth Inspection & Verification Report Submitted by Field Officer
model InvestigationReview {
  id                 String              @id @default(uuid())
  incidentId         String
  incident           Incident            @relation(fields: [incidentId], references: [id], onDelete: Cascade)
  reviewerId         String
  reviewer           User                @relation(fields: [reviewerId], references: [id])
  verificationStatus VerificationOutcome
  findings           String
  evidenceImageUrls  String[]            @default([]) // URLs or base64 paths to on-site photos
  isFireActive       Boolean             @default(false)
  fireExtinguished   Boolean             @default(false)
  penaltyImposed     Boolean             @default(false)
  penaltyAmount      Float?              // In Indian Rupees (INR)
  actionTaken        String?             // e.g. "Warning issued", "Challan #491 filed", "FIR lodged"
  reviewedAt         DateTime            @default(now())
  createdAt          DateTime            @default(now())

  @@index([incidentId])
  @@index([reviewerId])
  @@index([verificationStatus])
}

/// Immutable System-Wide Audit Log for Accountability and Legal Governance
model AuditLog {
  id            String   @id @default(uuid())
  entityType    String   // "INCIDENT", "ASSIGNMENT", "REVIEW", "OBSERVATION", "USER"
  entityId      String
  action        String   // "CREATE", "STATUS_CHANGE", "ASSIGN", "REVIEW_SUBMITTED", "SYNC_TRIGGERED"
  performedById String?
  performedBy   User?    @relation(fields: [performedById], references: [id], onDelete: SetNull)
  details       Json?    // Detailed diff or context
  ipAddress     String?
  createdAt     DateTime @default(now())

  @@index([entityType, entityId])
  @@index([performedById])
  @@index([createdAt])
}
```

---

## 3. Entity Relationships Diagram

```mermaid
erDiagram
    DISTRICT ||--o{ USER : "employs"
    DISTRICT ||--o{ SATELLITE_OBSERVATION : "encompasses"
    DISTRICT ||--o{ INCIDENT : "governs"

    USER ||--o{ INCIDENT : "reports / manages"
    USER ||--o{ INCIDENT_ASSIGNMENT : "issues / receives"
    USER ||--o{ INVESTIGATION_REVIEW : "conducts"
    USER ||--o{ AUDIT_LOG : "triggers"

    SATELLITE_OBSERVATION ||--o{ INCIDENT : "promoted to"

    INCIDENT ||--o{ INCIDENT_ASSIGNMENT : "delegated via"
    INCIDENT ||--o{ INVESTIGATION_REVIEW : "verified through"
```

---

## 4. Key Constraints & Data Integrity Safeguards

1. **Composite Deduplication:** `@@unique([latitude, longitude, acqDate, acqTime, satellite])` guarantees that subsequent syncs from NASA FIRMS will never insert duplicate observation points into the database.
2. **Referential Integrity:**
   - Deleting an `Incident` cascades to delete its `IncidentAssignment` and `InvestigationReview` records.
   - Deleting a `District` is restricted (`onDelete: Restrict`) if active incidents exist within it.
   - Removing a `User` sets `assignedToId` to `null` on incidents without destroying case history.
3. **Audit Immutability:** The `AuditLog` table has no `update` or `delete` routes in the API layer, functioning as an append-only transaction ledger.
