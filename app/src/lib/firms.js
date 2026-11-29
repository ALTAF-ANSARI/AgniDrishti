import { parse } from "csv-parse/sync";
import crypto from "crypto";
import { prisma } from "./prisma.js";

// Concurrency mutex lock to prevent overlapping synchronizations
let isSyncInProgress = false;

// Default Punjab bounding box (West, South, East, North)
export const PUNJAB_BBOX = "73.8,29.5,76.9,32.6";

/**
 * Validates and returns a day-range integer strictly between 1 and 5.
 * Throws a descriptive ValidationError if an invalid explicit value is passed.
 * @param {number|string} [val]
 * @returns {number} 1 to 5
 */
export function getValidatedDayRange(val) {
  const raw = val !== undefined && val !== null ? val : process.env.FIRMS_DAY_RANGE;
  if (raw === undefined || raw === null || String(raw).trim() === "") {
    return 1; // Default validated day-range is 1
  }
  const parsed = parseInt(String(raw).trim(), 10);
  if (isNaN(parsed) || parsed < 1 || parsed > 5) {
    throw new Error(
      `Invalid dayRange: "${raw}". NASA FIRMS Area API accepts only integers between 1 and 5 days.`
    );
  }
  return parsed;
}

/**
 * Formats a 4-digit HHMM acquisition time string into HH:MM UTC.
 * Avoids timezone drift and handles edge cases like 0000 and 2359.
 * @param {string} acqTime - e.g. "2027", "805", "0000", "2359"
 * @returns {string} e.g. "20:27 UTC", "08:05 UTC", "00:00 UTC", "23:59 UTC"
 */
export function formatUtcTime(acqTime) {
  if (!acqTime) return "00:00 UTC";
  const padded = String(acqTime).trim().padStart(4, "0");
  const hh = padded.substring(0, 2);
  const mm = padded.substring(2, 4);
  return `${hh}:${mm} UTC`;
}

/**
 * Formats date and acquisition time into a unified UTC string: YYYY-MM-DD HH:MM UTC
 */
export function formatObservationDateTimeUtc(date, acqTime) {
  if (!date) return null;
  const isoDate = date instanceof Date ? date.toISOString().substring(0, 10) : String(date).substring(0, 10);
  return `${isoDate} ${formatUtcTime(acqTime)}`;
}

/**
 * Checks NASA FIRMS data availability for a given instrument source.
 * @param {string} source - e.g. "VIIRS_NOAA20_NRT", "VIIRS_SNPP_NRT"
 * @returns {Promise<{ available: boolean, minDate?: string, maxDate?: string, raw?: string }>}
 */
export async function checkFirmsDataAvailability(source = "VIIRS_NOAA20_NRT") {
  const mapKey = process.env.FIRMS_MAP_KEY;
  if (!mapKey) {
    return { available: false, error: "FIRMS_MAP_KEY is not configured." };
  }

  const endpoint = `https://firms.modaps.eosdis.nasa.gov/api/data_availability/csv/${mapKey}/${source}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(endpoint, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) {
      return { available: false, status: res.status, error: `NASA API returned HTTP ${res.status}` };
    }

    const text = await res.text();
    const lines = text.trim().split("\n");
    if (lines.length > 1) {
      const parts = lines[1].split(",");
      return {
        available: true,
        source: parts[0]?.trim() || source,
        minDate: parts[1]?.trim(),
        maxDate: parts[2]?.trim(),
      };
    }

    return { available: false, error: "Empty data availability response." };
  } catch (err) {
    return {
      available: false,
      error: err.name === "AbortError" ? "NASA API request timed out." : err.message,
    };
  }
}

/**
 * Normalizes confidence string to schema ConfidenceLevel enum ('LOW', 'NOMINAL', 'HIGH')
 */
export function normalizeConfidence(rawConfidence) {
  if (!rawConfidence) return "NOMINAL";
  const val = String(rawConfidence).trim().toLowerCase();
  if (val === "l" || val === "low") return "LOW";
  if (val === "h" || val === "high") return "HIGH";
  if (val === "n" || val === "nominal") return "NOMINAL";

  // Numeric fallback if MODIS-style percentages are passed
  const num = Number(val);
  if (!isNaN(num)) {
    if (num < 30) return "LOW";
    if (num >= 80) return "HIGH";
    return "NOMINAL";
  }

  return "NOMINAL";
}

/**
 * Computes deterministic SHA-256 fingerprint for satellite observation deduplication.
 */
export function generateObservationFingerprint({ satellite, instrument, acqDate, acqTime, latitude, longitude }) {
  const normLat = Number(latitude).toFixed(4);
  const normLon = Number(longitude).toFixed(4);
  const normDate = String(acqDate).substring(0, 10);
  const normTime = String(acqTime).padStart(4, "0");
  const rawKey = `${satellite || "VIIRS"}_${instrument || "VIIRS"}_${normDate}_${normTime}_${normLat}_${normLon}`;
  return crypto.createHash("sha256").update(rawKey).digest("hex");
}

/**
 * Matches coordinates to closest Punjab district if within approximate radius (~0.4 degrees).
 */
export async function findClosestDistrict(lat, lon, districtsCache) {
  if (!districtsCache || districtsCache.length === 0) return null;
  let closest = null;
  let minDistance = Infinity;

  for (const d of districtsCache) {
    const dLat = d.latitude - lat;
    const dLon = d.longitude - lon;
    const distSq = dLat * dLat + dLon * dLon;
    if (distSq < minDistance) {
      minDistance = distSq;
      closest = d;
    }
  }

  // ~0.4 deg squared is approx 0.16 (roughly 45km radius from district centroid)
  if (minDistance <= 0.16 && closest) {
    return closest.id;
  }
  return null;
}

/**
 * Fetches raw CSV data from NASA FIRMS Area API.
 */
export async function fetchFirmsAreaCsv({
  source = process.env.FIRMS_SOURCE || "VIIRS_NOAA20_NRT",
  bbox = process.env.FIRMS_AREA_BBOX || PUNJAB_BBOX,
  dayRange,
}) {
  const mapKey = process.env.FIRMS_MAP_KEY;
  if (!mapKey) {
    throw new Error("FIRMS_MAP_KEY environment variable is not configured.");
  }

  const boundedDays = getValidatedDayRange(dayRange);
  const endpoint = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${mapKey}/${source}/${bbox}/${boundedDays}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000); // 20s timeout

  try {
    const res = await fetch(endpoint, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`NASA FIRMS API error: HTTP ${res.status} ${res.statusText}`);
    }

    const csvText = await res.text();
    return {
      success: true,
      csvText,
      source,
      bbox,
      dayRange: boundedDays,
    };
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === "AbortError") {
      throw new Error("NASA FIRMS Area API request timed out after 20 seconds.");
    }
    throw err;
  }
}

/**
 * Parses and validates CSV rows from NASA FIRMS Area API.
 */
export function parseAndValidateFirmsCsv(csvText, sourceName = "VIIRS_NOAA20_NRT") {
  if (!csvText || typeof csvText !== "string") {
    return { validRows: [], invalidCount: 0 };
  }

  const trimmed = csvText.trim();
  if (trimmed.length === 0) {
    return { validRows: [], invalidCount: 0 };
  }

  let records;
  try {
    records = parse(trimmed, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });
  } catch (parseErr) {
    throw new Error(`Failed to parse NASA FIRMS CSV response: ${parseErr.message}`);
  }

  const validRows = [];
  let invalidCount = 0;

  for (const row of records) {
    const lat = parseFloat(row.latitude);
    const lon = parseFloat(row.longitude);
    const brightness = parseFloat(row.bright_ti4 || row.brightness || "0");
    const frp = parseFloat(row.frp || "0");
    const acqDateStr = row.acq_date?.trim();
    const acqTimeStr = (row.acq_time || "0000").trim().padStart(4, "0");

    // Coordinate & Value Validations
    if (
      isNaN(lat) ||
      lat < -90 ||
      lat > 90 ||
      isNaN(lon) ||
      lon < -180 ||
      lon > 180 ||
      !acqDateStr ||
      isNaN(Date.parse(acqDateStr))
    ) {
      invalidCount++;
      continue;
    }

    const satellite = row.satellite?.trim() || (sourceName.includes("NOAA20") ? "N20" : "N");
    const instrument = row.instrument?.trim() || "VIIRS";
    const fingerprint = generateObservationFingerprint({
      satellite,
      instrument,
      acqDate: acqDateStr,
      acqTime: acqTimeStr,
      latitude: lat,
      longitude: lon,
    });

    const parsedDate = new Date(`${acqDateStr}T00:00:00.000Z`);

    validRows.push({
      sourceFingerprint: fingerprint,
      source: sourceName,
      satellite,
      instrument,
      latitude: lat,
      longitude: lon,
      brightness: isNaN(brightness) ? 300.0 : brightness,
      scan: row.scan ? parseFloat(row.scan) : null,
      track: row.track ? parseFloat(row.track) : null,
      acqDate: parsedDate,
      acqTime: acqTimeStr,
      confidence: normalizeConfidence(row.confidence),
      version: row.version || "2.0NRT",
      brightT31: row.bright_ti5 ? parseFloat(row.bright_ti5) : null,
      frp: isNaN(frp) ? 0.0 : frp,
      dayNight: (row.daynight || "D").toUpperCase() === "N" ? "N" : "D",
      isDemo: false,
      rawPayload: row,
    });
  }

  return { validRows, invalidCount };
}

/**
 * High-level orchestration for NASA FIRMS satellite data ingestion and database synchronization.
 * Supports live ingestion with automatic fallback to historical benchmark data if API key is missing or fails.
 */
export async function syncSatelliteObservations({
  source = process.env.FIRMS_SOURCE || "VIIRS_NOAA20_NRT",
  bbox = process.env.FIRMS_AREA_BBOX || PUNJAB_BBOX,
  dayRange,
  forceDemo = false,
} = {}) {
  if (isSyncInProgress) {
    throw new Error("A satellite synchronization job is already running. Overlapping runs are prohibited.");
  }

  const validatedDayRange = getValidatedDayRange(dayRange);
  isSyncInProgress = true;
  const startTime = Date.now();

  try {
    // 1. Fetch District Geometries for Spatial Association
    const districts = await prisma.district.findMany({
      select: { id: true, name: true, code: true, latitude: true, longitude: true },
    });

    let rawCsv = null;
    let isDemoMode = forceDemo;
    let actualSource = source;
    let fetchError = null;

    if (!forceDemo && process.env.FIRMS_MAP_KEY) {
      try {
        const fetchResult = await fetchFirmsAreaCsv({ source, bbox, dayRange: validatedDayRange });
        rawCsv = fetchResult.csvText;
      } catch (err) {
        fetchError = err.message;
        console.warn(`NASA FIRMS API request failed (${err.message}). Activating benchmark fallback.`);
        isDemoMode = true;
      }
    } else {
      isDemoMode = true;
    }

    let parsedObservations = [];
    let invalidCount = 0;

    // 2. Process Live or Demo Benchmark Data
    if (!isDemoMode && rawCsv) {
      const parsed = parseAndValidateFirmsCsv(rawCsv, actualSource);
      parsedObservations = parsed.validRows;
      invalidCount = parsed.invalidCount;
    } else {
      // Benchmark Fallback Dataset
      actualSource = "DEMO_BENCHMARK";
      parsedObservations = getHistoricalBenchmarkObservations(districts);
    }

    // 3. Ingest into PostgreSQL with Deduplication
    let insertedCount = 0;
    let duplicateCount = 0;

    for (const obs of parsedObservations) {
      // In accordance with Geospatial Integrity Rules:
      // Official verified polygon boundaries for Punjab districts are not yet present in the repo.
      // We do NOT guess administrative boundaries via nearest centroid approximation.
      // For live satellite data, leave districtId unassigned (null) until official polygons are introduced.
      // Demo benchmark observations preserve their assigned demo district reference.
      if (!isDemoMode) {
        obs.districtId = null;
      }

      try {
        // Upsert ensures duplicate runs do not fail or duplicate records
        const existing = await prisma.satelliteObservation.findUnique({
          where: { sourceFingerprint: obs.sourceFingerprint },
        });

        if (existing) {
          duplicateCount++;
        } else {
          await prisma.satelliteObservation.create({
            data: obs,
          });
          insertedCount++;
        }
      } catch (dbErr) {
        // Check for race condition unique violation
        if (dbErr.code === "P2002") {
          duplicateCount++;
        } else {
          console.error("Database insert error:", dbErr.message);
          invalidCount++;
        }
      }
    }

    const durationMs = Date.now() - startTime;

    // 4. Log Immutable Audit Record
    try {
      await prisma.auditLog.create({
        data: {
          entityType: "OBSERVATION",
          entityId: `SYNC-${Date.now()}`,
          action: "SYNC",
          details: {
            source: actualSource,
            isDemo: isDemoMode,
            fetched: parsedObservations.length,
            inserted: insertedCount,
            duplicatesSkipped: duplicateCount,
            invalidCount,
            durationMs,
            fetchError: fetchError || undefined,
          },
        },
      });
    } catch (auditErr) {
      console.warn("Failed to write audit log:", auditErr.message);
    }

    return {
      success: true,
      source: actualSource,
      isDemo: isDemoMode,
      totalFetched: parsedObservations.length,
      insertedCount,
      duplicateCount,
      invalidCount,
      durationMs,
      fetchError: fetchError || null,
    };
  } finally {
    isSyncInProgress = false;
  }
}

/**
 * Benchmark fallback observations for Punjab evaluation
 */
function getHistoricalBenchmarkObservations(districts) {
  const sangrur = districts.find((d) => d.code === "PB-SNG");
  const bathinda = districts.find((d) => d.code === "PB-BTI");
  const firozpur = districts.find((d) => d.code === "PB-FZP");
  const ludhiana = districts.find((d) => d.code === "PB-LDH");

  const benchmarks = [
    {
      sourceFingerprint: "BENCHMARK_VIIRS_20261126_0742_302451_758234",
      source: "DEMO_BENCHMARK",
      satellite: "N20",
      instrument: "VIIRS",
      latitude: 30.2451,
      longitude: 75.8234,
      brightness: 341.2,
      acqDate: new Date("2026-11-26T00:00:00.000Z"),
      acqTime: "0742",
      confidence: "HIGH",
      version: "2.0NRT",
      frp: 28.4,
      dayNight: "D",
      isDemo: true,
      districtId: sangrur?.id || null,
      rawPayload: { demo: true, location: "Sangrur Agricultural Circle" },
    },
    {
      sourceFingerprint: "BENCHMARK_VIIRS_20261126_0715_302110_749455",
      source: "DEMO_BENCHMARK",
      satellite: "N20",
      instrument: "VIIRS",
      latitude: 30.2110,
      longitude: 74.9455,
      brightness: 348.9,
      acqDate: new Date("2026-11-26T00:00:00.000Z"),
      acqTime: "0715",
      confidence: "HIGH",
      version: "2.0NRT",
      frp: 34.6,
      dayNight: "D",
      isDemo: true,
      districtId: bathinda?.id || null,
      rawPayload: { demo: true, location: "Bathinda Talwandi Sabo" },
    },
    {
      sourceFingerprint: "BENCHMARK_VIIRS_20261126_0720_309237_746139",
      source: "DEMO_BENCHMARK",
      satellite: "N20",
      instrument: "VIIRS",
      latitude: 30.9237,
      longitude: 74.6139,
      brightness: 326.4,
      acqDate: new Date("2026-11-26T00:00:00.000Z"),
      acqTime: "0720",
      confidence: "NOMINAL",
      version: "2.0NRT",
      frp: 18.2,
      dayNight: "D",
      isDemo: true,
      districtId: firozpur?.id || null,
      rawPayload: { demo: true, location: "Firozpur Rural" },
    },
    {
      sourceFingerprint: "BENCHMARK_VIIRS_20261126_0735_309010_758573",
      source: "DEMO_BENCHMARK",
      satellite: "N20",
      instrument: "VIIRS",
      latitude: 30.9010,
      longitude: 75.8573,
      brightness: 318.0,
      acqDate: new Date("2026-11-26T00:00:00.000Z"),
      acqTime: "0735",
      confidence: "NOMINAL",
      version: "2.0NRT",
      frp: 12.5,
      dayNight: "D",
      isDemo: true,
      districtId: ludhiana?.id || null,
      rawPayload: { demo: true, location: "Ludhiana Samrala" },
    },
  ];

  return benchmarks;
}
