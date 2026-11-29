import { prisma } from "./prisma.js";

/**
 * Safe database connectivity and query helpers.
 * Never leaks credentials or internal connection strings.
 */

export async function testDatabaseConnection() {
  if (!process.env.DATABASE_URL) {
    return {
      connected: false,
      error: "DATABASE_URL environment variable is not configured.",
    };
  }

  const startTime = Date.now();
  try {
    // Run minimal connectivity check
    await prisma.$queryRaw`SELECT 1 as result`;
    const latencyMs = Date.now() - startTime;
    return {
      connected: true,
      latencyMs,
    };
  } catch (err) {
    return {
      connected: false,
      error: "Unable to establish connection to PostgreSQL.",
      code: err.code || "DB_CONNECTION_FAILED",
    };
  }
}

export async function getDatabaseMetrics() {
  try {
    const [districtCount, observationCount, incidentCount] = await Promise.all([
      prisma.district.count(),
      prisma.satelliteObservation.count(),
      prisma.incident.count(),
    ]);

    return {
      connected: true,
      counts: {
        districts: districtCount,
        observations: observationCount,
        incidents: incidentCount,
      },
    };
  } catch {
    return {
      connected: false,
      error: "Failed to query database metrics.",
    };
  }
}
