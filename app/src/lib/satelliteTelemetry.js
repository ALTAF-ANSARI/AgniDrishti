/**
 * Pure helper utilities for satellite source attribution, feed availability,
 * synchronization state derivation, and ticker/dashboard telemetry formatting.
 */

const SOURCE_DISPLAY_NAMES = {
  VIIRS_NOAA20_NRT: "NASA VIIRS NOAA-20 (VIIRS_NOAA20_NRT)",
  VIIRS_SNPP_NRT: "NASA VIIRS Suomi NPP (VIIRS_SNPP_NRT)",
  MODIS_NRT: "NASA MODIS (MODIS_NRT)",
};

export function getSourceDisplayName(source) {
  if (!source) return "Unknown Source";
  return SOURCE_DISPLAY_NAMES[source] || source;
}

/**
 * Builds a dynamic source distribution map from Prisma groupBy({ by: ['source'], where: { isDemo: false } })
 * Always includes VIIRS_NOAA20_NRT and VIIRS_SNPP_NRT keys (defaulting to 0) plus any additional live sources.
 */
export function buildSourceDistribution(liveSourceGroups = []) {
  const distribution = {
    VIIRS_NOAA20_NRT: 0,
    VIIRS_SNPP_NRT: 0,
  };

  for (const group of liveSourceGroups) {
    if (group && group.source) {
      distribution[group.source] = group._count?.id ?? 0;
    }
  }

  return distribution;
}

/**
 * Derives backend synchronization status from the latest AuditLog SYNC record.
 */
export function deriveLastSyncStatusFromLog(latestSyncLog) {
  if (!latestSyncLog) {
    return "NEVER_SYNCHRONIZED";
  }

  const details = latestSyncLog.details || {};
  if (
    details.fetchError ||
    details.error ||
    details.status === "FAILED" ||
    details.success === false
  ) {
    return "LAST_SYNC_FAILED";
  }

  return "LAST_SYNC_SUCCESSFUL";
}

/**
 * Derives NASA Feed Availability indicator state for UI components.
 * Never hardcodes availability as true; returns STATUS UNKNOWN if loading or API unavailable.
 */
export function deriveFeedAvailabilityStatus(statusData, { isLoading = false, hasError = false } = {}) {
  if (isLoading) {
    return {
      state: "STATUS UNKNOWN",
      tone: "neutral",
      detail: "Checking NASA FIRMS feed availability...",
    };
  }

  if (hasError || !statusData?.satellitePipeline) {
    return {
      state: "STATUS UNKNOWN",
      tone: "neutral",
      detail: "Satellite status API unavailable",
    };
  }

  const availability = statusData.satellitePipeline.sensorAvailability;
  if (availability?.available === true) {
    return {
      state: "FEED AVAILABLE",
      tone: "green",
      detail: `${statusData.satellitePipeline.selectedSource} (${availability.minDate} to ${availability.maxDate})`,
    };
  }

  if (availability?.available === false) {
    return {
      state: "FEED UNAVAILABLE",
      tone: "red",
      detail: availability.reason || "NASA FIRMS feed unavailable",
    };
  }

  return {
    state: "STATUS UNKNOWN",
    tone: "neutral",
    detail: "NASA feed availability unknown",
  };
}

/**
 * Derives Last Synchronization indicator state for UI components.
 * Never infers sync success from NASA feed availability.
 */
export function deriveSyncStatus(statusData, { isLoading = false, hasError = false } = {}) {
  if (isLoading) {
    return {
      state: "SYNC STATUS UNKNOWN",
      tone: "neutral",
      detail: "Checking synchronization telemetry...",
    };
  }

  if (hasError || !statusData?.telemetry) {
    return {
      state: "SYNC STATUS UNKNOWN",
      tone: "neutral",
      detail: "Synchronization status unavailable",
    };
  }

  const { lastSyncStatus, lastSyncAt, lastSyncDetails } = statusData.telemetry;

  if (lastSyncStatus === "LAST_SYNC_SUCCESSFUL") {
    const syncSource = lastSyncDetails?.source ? ` (${lastSyncDetails.source})` : "";
    return {
      state: "LAST SYNC SUCCESSFUL",
      tone: "green",
      detail: lastSyncAt ? `Synced at ${lastSyncAt}${syncSource}` : `Sync succeeded${syncSource}`,
    };
  }

  if (lastSyncStatus === "LAST_SYNC_FAILED") {
    return {
      state: "LAST SYNC FAILED",
      tone: "red",
      detail: lastSyncDetails?.fetchError || lastSyncDetails?.error || "Last synchronization failed",
    };
  }

  if (lastSyncStatus === "NEVER_SYNCHRONIZED") {
    return {
      state: "NEVER SYNCHRONIZED",
      tone: "amber",
      detail: "No synchronization run recorded in audit log",
    };
  }

  return {
    state: "SYNC STATUS UNKNOWN",
    tone: "neutral",
    detail: "Synchronization status unknown",
  };
}

/**
 * Formats an accurate human-readable attribution string from stored live source distribution.
 */
export function formatLiveSourceAttribution(sourceDistribution = {}) {
  const activeEntries = Object.entries(sourceDistribution).filter(([, count]) => count > 0);
  if (activeEntries.length === 0) {
    return "Live Observation Source: No live observations stored";
  }
  const labels = activeEntries.map(([source]) => getSourceDisplayName(source));
  return `Live Observation Source: ${labels.join(", ")}`;
}

/**
 * Builds ticker bulletin items strictly from API statusData without hardcoded counts.
 */
export function buildTickerItems(statusData, { isLoading = false, hasError = false } = {}) {
  if (isLoading) {
    return [
      "ORBITAL TELEMETRY: Loading live and benchmark observation telemetry from PostgreSQL...",
      "NASA FEED STATUS: Checking configured NASA FIRMS sensor availability...",
      "SYNCHRONIZATION: Loading latest synchronization audit telemetry...",
      "ACADEMIC NOTICE: AgniDrishti is an academic project prototype and is not an official government portal",
    ];
  }

  if (hasError || !statusData?.telemetry || !statusData?.satellitePipeline) {
    return [
      "ORBITAL TELEMETRY: Status API unavailable — live satellite observation counts unavailable",
      "NASA FEED STATUS: STATUS UNKNOWN — unable to verify NASA FIRMS feed availability",
      "SYNCHRONIZATION: SYNC STATUS UNKNOWN — unable to verify synchronization telemetry",
      "ACADEMIC NOTICE: AgniDrishti is an academic project prototype and is not an official government portal",
    ];
  }

  const { telemetry, satellitePipeline } = statusData;
  const feedStatus = deriveFeedAvailabilityStatus(statusData);
  const syncStatus = deriveSyncStatus(statusData);

  const dist = telemetry.sourceDistribution || {};
  const nonZeroSources = Object.entries(dist)
    .filter(([, count]) => count > 0)
    .map(([src, count]) => `${src}: ${count}`)
    .join(", ");

  const sourceBreakdownText = nonZeroSources
    ? ` (${nonZeroSources})`
    : " (No live source records stored)";

  const latestObsText = telemetry.latestObservationTime
    ? `LATEST RECORDED OBSERVATION: ${telemetry.latestObservationTime} (${telemetry.latestObservationSource || "Unknown Source"})`
    : "LATEST RECORDED OBSERVATION: None recorded in live dataset";

  return [
    `LIVE OBSERVATIONS: ${telemetry.liveObservations} Live-Source Satellite Observations Stored${sourceBreakdownText}`,
    `BENCHMARK DATA: ${telemetry.demoBenchmarkObservations} Demo Benchmark Records Isolated (DEMO DATA)`,
    latestObsText,
    `CONFIGURED NASA FEED: ${satellitePipeline.selectedSource} — ${feedStatus.state}`,
    `SYNCHRONIZATION TELEMETRY: ${syncStatus.state}`,
    "DEMO CASE: Case INC-2026-8841 (Benchmark Dataset) recorded under demonstration prototype protocols",
    "GEOSPATIAL ATTRIBUTION: District attribution for live hotspots set to \"District Unverified\" pending official polygon boundaries",
    "ACADEMIC NOTICE: AgniDrishti is an academic project prototype and is not an official government portal",
  ];
}
