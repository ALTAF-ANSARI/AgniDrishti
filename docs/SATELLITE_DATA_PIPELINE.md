# Satellite Data Pipeline & FIRMS Integration: AgniDrishti

## 1. Overview & Data Source
The primary scientific intelligence driving AgniDrishti originates from NASA's **Fire Information for Resource Management System (FIRMS)**. FIRMS provides global near-real-time active fire / thermal anomaly detections derived from the **Visible Infrared Imaging Radiometer Suite (VIIRS)** sensor onboard the Suomi NPP and NOAA-20 polar-orbiting satellites.

---

## 2. VIIRS Active Fire Instrument Specifications
- **Sensor:** VIIRS (Visible Infrared Imaging Radiometer Suite)
- **Satellites:**
  - `VIIRS_SNPP_NRT`: Suomi National Polar-orbiting Partnership (NPP)
  - `VIIRS_NOAA20_NRT`: Joint Polar Satellite System (JPSS-1 / NOAA-20)
- **Spatial Resolution:** 375 meters at nadir (superior to legacy MODIS 1km, enabling detection of small agricultural fires).
- **Temporal Revisit:** Approx. twice daily per satellite (overpass at ~13:30 local time in day, ~01:30 local time in night). Together, the two satellites provide morning and afternoon coverage.
- **Key Sensor Metrics:**
  - **Brightness Temperature (I-4 channel, 3.75 $\mu m$):** Expressed in Kelvin. Sensitive to high-temperature active combustion.
  - **Fire Radiative Power (FRP):** Expressed in Megawatts (MW). Quantifies the radiant heat energy emitted by the fire, directly proportional to the rate of biomass consumed.
  - **Confidence:** Categorized as `low`, `nominal`, or `high`.

---

## 3. NASA FIRMS API Specifications

### 3.1 Endpoint Structure
NASA FIRMS provides a RESTful CSV feed queried by spatial bounding box:
```
https://firms.modaps.eosdis.nasa.gov/api/area/csv/[MAP_KEY]/[SOURCE]/[AREA_BBOX]/[DAY_RANGE]/[DATE]
```

### 3.2 Parameter Definitions:
- `MAP_KEY`: 32-character authentication token issued by NASA EOSDIS. (Strictly kept server-side in `.env`).
- `SOURCE`: `VIIRS_SNPP_NRT` (or `VIIRS_NOAA20_NRT`).
- `AREA_BBOX`: Coordinate bounding box formatted as `minLon,minLat,maxLon,maxLat`.
- `DAY_RANGE`: Number of days to retrieve (1 to 10). Default for daily ingestion is `1`.
- `DATE`: Target date in `YYYY-MM-DD` (UTC).

### 3.3 Punjab India Geographical Bounding Box
Punjab's administrative territory is enclosed within:
- **Min Longitude (West):** `73.80° E`
- **Min Latitude (South):** `29.50° N`
- **Max Longitude (East):** `76.90° E`
- **Max Latitude (North):** `32.50° N`

**Sample Production URL (Server-Side Only):**
```
https://firms.modaps.eosdis.nasa.gov/api/area/csv/YOUR_MAP_KEY/VIIRS_SNPP_NRT/73.8,29.5,76.9,32.5/1/2026-11-26
```

---

## 4. Pipeline Architecture & Ingestion Flow

```
   +--------------------------------------------------------+
   |            NASA FIRMS VIIRS Active Fire Feed           |
   +--------------------------------------------------------+
                               |
                               | HTTPS GET (Server-Side Only)
                               v
   +--------------------------------------------------------+
   |              firmsService.js Ingestion Engine          |
   |  - Reads NASA_FIRMS_MAP_KEY from process.env           |
   |  - Streams / buffers response CSV text                 |
   +--------------------------------------------------------+
                               |
                               v
   +--------------------------------------------------------+
   |             Validation & Parsing Layer                 |
   |  - Parse CSV rows to typed objects                     |
   |  - Verify coordinates within Punjab bounds             |
   |  - Coerce types: Float(lat, lon, frp, bright_ti4)      |
   |  - Normalize Confidence: 'l'->LOW, 'n'->NOMINAL,       |
   |    'h'->HIGH                                           |
   +--------------------------------------------------------+
                               |
                               v
   +--------------------------------------------------------+
   |          Spatial District Attribution (geoService)     |
   |  - Computes distance to 23 Punjab district centroids   |
   |  - Links observation to nearest District (districtId)  |
   +--------------------------------------------------------+
                               |
                               v
   +--------------------------------------------------------+
   |            Prisma Upsert & Deduplication               |
   |  - Composite Key: [lat, lon, acqDate, acqTime, sat]    |
   |  - Avoids duplicate records on re-sync                 |
   |  - Sets isDemo = false                                 |
   +--------------------------------------------------------+
                               |
                               v
   +--------------------------------------------------------+
   |              PostgreSQL (Source of Truth)              |
   +--------------------------------------------------------+
```

---

## 5. CSV Schema & Field Transformation

| FIRMS CSV Header | Sample Value | Prisma Field | Data Type | Transformation Logic |
| :--- | :--- | :--- | :--- | :--- |
| `latitude` | `30.2451` | `latitude` | `Float` | `parseFloat(row.latitude)` |
| `longitude` | `75.8234` | `longitude` | `Float` | `parseFloat(row.longitude)` |
| `bright_ti4` | `335.8` | `brightness` | `Float` | `parseFloat(row.bright_ti4)` |
| `scan` | `0.38` | `scan` | `Float` | `parseFloat(row.scan)` |
| `track` | `0.36` | `track` | `Float` | `parseFloat(row.track)` |
| `acq_date` | `2026-11-26` | `acqDate` | `DateTime` | `new Date(row.acq_date)` |
| `acq_time` | `0745` | `acqTime` | `String` | `row.acq_time.padStart(4, '0')` |
| `satellite` | `N` | `satellite` | `String` | `row.satellite` |
| `confidence` | `nominal` / `n` | `confidence` | `Enum` | `l` $\rightarrow$ `LOW`, `n` $\rightarrow$ `NOMINAL`, `h` $\rightarrow$ `HIGH` |
| `version` | `2.0NRT` | `version` | `String` | `row.version` |
| `bright_ti5` | `294.2` | `brightT31` | `Float` | `parseFloat(row.bright_ti5)` |
| `frp` | `18.4` | `frp` | `Float` | `parseFloat(row.frp)` |
| `daynight` | `D` | `dayNight` | `Enum` | `'D'` or `'N'` |

---

## 6. Deduplication & Database Persistence
To prevent duplicate records when syncing overlapping day ranges, Prisma executes an `upsert`:
```javascript
await prisma.satelliteObservation.upsert({
  where: {
    observation_unique_composite: {
      latitude: parsed.latitude,
      longitude: parsed.longitude,
      acqDate: parsed.acqDate,
      acqTime: parsed.acqTime,
      satellite: parsed.satellite,
    },
  },
  update: {
    frp: parsed.frp,
    brightness: parsed.brightness,
    confidence: parsed.confidence,
  },
  create: {
    ...parsed,
    districtId: assignedDistrictId,
    isDemo: false,
    rawPayload: row,
  },
});
```

---

## 7. Resilient Offline & Fallback Mechanism (Demo Benchmark)
To ensure the application remains demonstrable under network failure, invalid API key, or NASA FIRMS rate limiting:

1. **Pre-Packaged Historical Benchmark Data:**
   - A verified real-world VIIRS dataset from the peak Punjab burning window (e.g., November 2024 / 2025) is bundled in `public/demo/punjab_viirs_sample.csv`.
2. **Transparent Demo Tagging:**
   - When the fallback is invoked, every record is stored with `isDemo = true` and `source = DEMO_BENCHMARK`.
   - The UI displays an amber notification: **"Showing Historical Demo Benchmark Data (NASA API Unreachable / Key Not Configured)"**.
3. **No Hallucinated Data:**
   - Coordinates and timestamps are real scientific records from past satellite passes, preserving academic credibility.

---

## 8. Inherent Scientific Limitations of Satellite Observations
All administrators and system users must understand the physical constraints of orbital Earth observation:

1. **Cloud & Smog Obscuration:** Dense cloud decks, fog, or heavy particulate smog attenuate infrared emissions. A fire burning beneath heavy overcast may not trigger a thermal anomaly.
2. **Orbit Revisit Frequency:** VIIRS orbits the poles ~14 times a day, but passes over Punjab only 2 to 4 times within a 24-hour cycle. Fires ignited and extinguished between passes will not be detected.
3. **Sensor Spatial Threshold:** Agricultural burns smaller than approximately 0.5–1 acre with low heat output may fall below the 375m detection threshold.
4. **Thermal Anomaly $\neq$ Stubble Burning:** Hotspot detections reflect surface temperatures exceeding ambient background. Brick kilns, industrial boilers, sugar mills, forest fires, or open trash burning also produce thermal anomalies. **Human ground verification is mandatory before penalization.**
