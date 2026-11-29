# Evaluator Demonstration Script & Q&A Defense: AgniDrishti

## 1. Demonstration Scenario Overview
- **Duration:** 5 to 7 Minutes
- **Evaluator Audience:** Academic project evaluators, software architecture examiners, environmental informatics panel.
- **Presenter Role:** Senior Architect / Full Stack Engineer presenting **AgniDrishti** (Satellite-Based Stubble Burning Detection & Monitoring Dashboard).
- **Primary Demonstration Region:** State of Punjab, India.

---

## 2. Step-by-Step Walkthrough Script

### Act 1: The Context & Problem Statement (00:00 – 01:00)
- **Presenter Dialogue:**
  > *"Good morning/afternoon, esteemed evaluators. Every year during October and November, open-field burning of paddy residue across Northwest India releases immense volumes of particulate smog, triggering acute public health emergencies.*
  >
  > *While NASA's Earth observation satellites detect thermal anomalies daily, district magistrates have lacked a closed-loop digital governance system to translate raw orbital pixels into verifiable field action. Raw heat signatures are not confirmed stubble fires—they could be brick kilns, industrial boilers, or legal controlled burns.*
  >
  > *Today, I present **AgniDrishti**—an administrative command platform built on Next.js, PostgreSQL, Prisma, Leaflet, and the NASA FIRMS VIIRS satellite feed that enables authorities to ingest hotspots, promote suspected incidents, assign field flying squads, record physical ground verifications, and enforce legal accountability."*

---

### Act 2: Role-Based Entry & Executive Command Center (01:00 – 02:00)
- **Action:** Open browser at `http://localhost:3000/login`.
- **Demo Action:** Click the quick demo switcher: **"Log in as District Officer - Sangrur"** (`sangrur.dc@agnidrishti.gov.in`).
- **Presenter Dialogue:**
  > *"We log into the platform as the District Officer of Sangrur—historically one of the highest-density crop burning districts in Punjab.*
  >
  > *On our Executive Dashboard (`/dashboard`), we immediately see our operational command center: active satellite hotspots detected today, open cases awaiting field assignment, verified stubble fires, and total environmental compensation penalties levied.*
  >
  > *Our live analytics bar chart highlights district-wise hotspot distribution, while our trend lines track daily enforcement velocity."*

---

### Act 3: Satellite Geospatial Intelligence & Hotspot Ingestion (02:00 – 03:30)
- **Action:** Navigate to `/map` (Fullscreen Satellite Map).
- **Demo Action:**
  1. Show the Leaflet map centered on Punjab with OpenStreetMap tiles.
  2. Point out color-coded VIIRS 375m active fire markers (Red: High FRP > 20MW, Orange: Nominal, Yellow: Low).
  3. Click the **"Sync Satellite Feed"** button. Point out the server-side ingestion from NASA FIRMS API (or benchmark fallback if offline) that safely attributes each coordinate to its respective Punjab district without duplicating records.
  4. Click on an intense red hotspot in Sangrur (e.g., Lat: 30.2451, Lon: 75.8234, FRP: 28.4 MW).
- **Presenter Dialogue:**
  > *"Here on the Geospatial Map, we observe near-real-time thermal anomalies detected by the VIIRS 375m sensor onboard NASA's Suomi NPP and NOAA-20 satellites.*
  >
  > *Crucially, in accordance with scientific integrity rules, our system labels this point strictly as a **'Suspected Thermal Anomaly / Hotspot'**—NOT confirmed stubble burning. The Fire Radiative Power is 28.4 Megawatts with high sensor confidence.*
  >
  > *To initiate administrative governance, the District Officer clicks **'Escalate to Incident'**."*

---

### Act 4: Closed-Loop Governance: Assignment & Verification (03:30 – 05:00)
- **Demo Action:**
  1. In the Incident Modal, enter Title: *"Suspected Stubble Burning near Bhawanigarh Tehsil"*, Priority: `HIGH`. Click **"Create Incident"**.
  2. Show the newly minted incident: `INC-2026-8841`.
  3. Click **"Assign Field Officer"**. Select *"Flying Squad 1 (Inspector Harpreet Singh)"*, set Due Date: *"Today, 18:00"*, Instructions: *"Inspect field coordinates, confirm stubble burn, and collect evidence"*. Click **"Confirm Assignment"**. Status changes to `ASSIGNED`.
  4. Now simulate field verification: Click **"Submit Ground Verification"** (representing the field squad's on-site inspection).
  5. Select Outcome: `CONFIRMED_STUBBLE_BURNING`.
  6. Enter Findings: *"Ground inspection verified illegal burning of 4 acres of paddy residue. Fire extinguished by team."*
  7. Set Penalty: `₹5,000` (National Green Tribunal standard tariff for 2–5 acres). Action: *"Environmental Compensation Challan #PB-SNG-491 issued."*
  8. Click **"Submit Verification"**. Status updates immediately to `VERIFIED_BURNING`.
  9. Click **"Resolve Incident"** to complete administrative case closure. Status transitions to `RESOLVED`.
- **Presenter Dialogue:**
  > *"Notice what we just accomplished in under two minutes: an orbital heat signature detected 800 kilometers above the Earth was transformed into a legally defensible case, dispatched to a physical officer, verified on the ground, penalized under environmental regulations, and sealed in an immutable audit ledger."*

---

### Act 5: Executive Audit, Compliance Reports & Conclusion (05:00 – 06:00)
- **Action:** Navigate to `/reports` and `/analytics`.
- **Demo Action:** Click **"Export Incidents CSV"** to demonstrate instant data download for NGT and CPCB regulatory compliance.
- **Presenter Dialogue:**
  > *"Every action—from satellite ingestion timestamp to officer dispatch and penalty submission—is recorded in our PostgreSQL `AuditLog`. Authorities can generate instant CSV compliance reports for the National Green Tribunal.*
  >
  > *To summarize: AgniDrishti strictly abides by architectural purity—zero TypeScript, zero Docker, zero fake data, full PostgreSQL and Prisma integrity, dynamic Leaflet mapping, and complete role-based governance. Thank you, and I welcome your questions."*

---

## 3. Anticipated Evaluator Questions & Architect Defense Answers

### Q1: "Why do you label satellite points as 'Suspected Hotspots' instead of confirmed stubble burning?"
**Architect Answer:**
> *"Satellite thermal sensors (such as VIIRS I-4 channel) measure mid-infrared radiation emitted by surface heat. A hotspot detection simply means a surface pixel temperature exceeds the background threshold. In agricultural zones, high-heat sources frequently include legal brick kilns, biomass energy plants, sugar mill boilers, or municipal trash burning. Labeling an unverified satellite pixel as illegal stubble burning risks penalizing innocent farmers. AgniDrishti enforces scientific governance: satellite observations remain 'Suspected Hotspots' until physical ground inspection by an administrative flying squad confirms stubble residue combustion."*

### Q2: "What happens if it is cloudy or hazy over Punjab? Will the system miss fires?"
**Architect Answer:**
> *"Yes, and this is an inherent scientific constraint of optical and infrared Earth observation. Thick cloud cover, dense fog, or heavy particulate smog attenuates infrared thermal radiation, preventing the sensor from detecting the fire below. Additionally, polar-orbiting satellites like Suomi NPP and NOAA-20 revisit Punjab only 2 to 4 times a day (~13:30 and ~01:30 local time). A fire lit and extinguished between satellite passes will not be captured. In AgniDrishti, we document these limitations explicitly in our architecture and rely on multi-tier reporting."*

### Q3: "How does the system prevent duplicate satellite observations if you sync multiple times a day?"
**Architect Answer:**
> *"We enforce a composite unique constraint at the PostgreSQL database level via Prisma: `@@unique([latitude, longitude, acqDate, acqTime, satellite])`. When our ingestion service runs, it performs a Prisma `upsert`. If an observation with the exact same coordinates, satellite sensor, acquisition date, and UTC acquisition time already exists, the database updates the sensor reading (e.g. FRP or brightness) rather than creating a duplicate row. This guarantees data idempotency."*

### Q4: "How do you protect your NASA API key and sensitive government data?"
**Architect Answer:**
> *"Our NASA FIRMS `MAP_KEY` and PostgreSQL connection string are strictly isolated on the server side in `.env`. They are never prefixed with `NEXT_PUBLIC_`, meaning they are never bundled into client-side JavaScript. All FIRMS HTTP requests are dispatched exclusively from Next.js server Route Handlers. Furthermore, database operations use Prisma's parameterized queries, neutralizing SQL injection vectors, and district officers are restricted by tenant filters to view only cases within their administrative jurisdiction."*

### Q5: "What if the NASA FIRMS API is down or the network is offline during an evaluation?"
**Architect Answer:**
> *"AgniDrishti contains an automated, transparent fallback mechanism. If the NASA FIRMS API returns an HTTP 403, 429, or network timeout, our `firmsService` smoothly loads a pre-packaged historical Punjab VIIRS benchmark dataset from `public/demo/punjab_viirs_sample.csv`. Crucially, every fallback record is explicitly flagged with `isDemo = true` and clearly marked with an amber badge in the UI. We never fabricate or hallucinate satellite data."*
