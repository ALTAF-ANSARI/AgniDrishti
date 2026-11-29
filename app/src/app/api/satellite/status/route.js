import { prisma } from "@/lib/prisma";
import {
  checkFirmsDataAvailability,
  getValidatedDayRange,
  formatObservationDateTimeUtc,
  PUNJAB_BBOX,
} from "@/lib/firms";
import {
  buildSourceDistribution,
  deriveLastSyncStatusFromLog,
} from "@/lib/satelliteTelemetry";

/**
 * GET /api/satellite/status
 * Provides health, ingestion telemetry, source distribution, and sensor availability status.
 * Never leaks API keys, secrets, or internal connection parameters.
 * Strictly separates live observations (isDemo = false) from demo benchmark records (isDemo = true).
 */
export async function GET() {
  try {
    const isApiKeyConfigured = Boolean(
      process.env.FIRMS_MAP_KEY && process.env.FIRMS_MAP_KEY.trim().length > 0
    );
    const selectedSource = process.env.FIRMS_SOURCE || "VIIRS_NOAA20_NRT";
    const areaBbox = process.env.FIRMS_AREA_BBOX || PUNJAB_BBOX;
    let dayRange = 1;
    try {
      dayRange = getValidatedDayRange();
    } catch {
      dayRange = 1;
    }

    // Database counts, source distribution (isDemo = false only), latest live observation, and latest sync log
    const [
      totalObservations,
      liveObservations,
      demoObservations,
      liveSourceGroups,
      latestSyncLog,
      latestLiveObservation,
    ] = await Promise.all([
      prisma.satelliteObservation.count(),
      prisma.satelliteObservation.count({ where: { isDemo: false } }),
      prisma.satelliteObservation.count({ where: { isDemo: true } }),
      prisma.satelliteObservation.groupBy({
        by: ["source"],
        where: { isDemo: false },
        _count: { id: true },
      }),
      prisma.auditLog.findFirst({
        where: { action: "SYNC" },
        orderBy: { createdAt: "desc" },
      }),
      prisma.satelliteObservation.findFirst({
        where: { isDemo: false },
        orderBy: [{ acqDate: "desc" }, { acqTime: "desc" }],
        select: {
          acqDate: true,
          acqTime: true,
          source: true,
          satellite: true,
          isDemo: true,
        },
      }),
    ]);

    const sourceDistribution = buildSourceDistribution(liveSourceGroups);
    const lastSyncStatus = deriveLastSyncStatusFromLog(latestSyncLog);

    // Check NASA data availability (live probe)
    let sensorAvailability = null;
    if (isApiKeyConfigured) {
      sensorAvailability = await checkFirmsDataAvailability(selectedSource);
    }

    return Response.json(
      {
        success: true,
        data: {
          satellitePipeline: {
            configured: isApiKeyConfigured,
            selectedSource,
            areaBoundingBox: areaBbox,
            configuredDayRange: dayRange,
            sensorAvailability: sensorAvailability?.available
              ? {
                  available: true,
                  source: sensorAvailability.source,
                  minDate: sensorAvailability.minDate,
                  maxDate: sensorAvailability.maxDate,
                }
              : {
                  available: false,
                  reason: sensorAvailability?.error || "Availability probe failed.",
                },
          },
          telemetry: {
            totalStoredObservations: totalObservations,
            liveObservations,
            demoBenchmarkObservations: demoObservations,
            sourceDistribution,
            latestObservationTime: latestLiveObservation
              ? formatObservationDateTimeUtc(
                  latestLiveObservation.acqDate,
                  latestLiveObservation.acqTime
                )
              : null,
            latestObservationSource: latestLiveObservation?.source || null,
            latestObservationSatellite: latestLiveObservation?.satellite || null,
            lastSyncAt: latestSyncLog?.createdAt || null,
            lastSyncStatus,
            lastSyncDetails: latestSyncLog?.details || null,
          },
        },
      },
      { status: 200 }
    );
  } catch (err) {
    return Response.json(
      {
        success: false,
        error: "Failed to query satellite pipeline status",
        message: err.message,
      },
      { status: 500 }
    );
  }
}
