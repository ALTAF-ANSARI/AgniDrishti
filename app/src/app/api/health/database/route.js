import { testDatabaseConnection } from "@/lib/database";

/**
 * GET /api/health/database
 * Diagnostic health endpoint checking PostgreSQL connectivity via Prisma.
 * Returns HTTP 200 on success, HTTP 503 if unavailable.
 * Never exposes credentials, hostnames, or internal connection strings.
 */
export async function GET() {
  try {
    const result = await testDatabaseConnection();

    if (result.connected) {
      return Response.json(
        {
          success: true,
          database: "connected",
          latencyMs: result.latencyMs,
        },
        { status: 200 }
      );
    } else {
      return Response.json(
        {
          success: false,
          database: "unavailable",
          message: "Database service is currently unreachable.",
        },
        { status: 503 }
      );
    }
  } catch {
    return Response.json(
      {
        success: false,
        database: "error",
        message: "An internal database diagnostic error occurred.",
      },
      { status: 500 }
    );
  }
}
