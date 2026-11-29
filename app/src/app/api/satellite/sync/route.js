import { syncSatelliteObservations } from "@/lib/firms";

/**
 * POST /api/satellite/sync
 * Secure endpoint to trigger NASA FIRMS satellite data ingestion & PostgreSQL sync.
 * Protected by CRON_SECRET authorization.
 */
export async function POST(request) {
  try {
    // 1. Authorization Check
    const authHeader = request.headers.get("authorization");
    const cronHeader = request.headers.get("x-cron-secret");
    const configuredSecret = process.env.CRON_SECRET;

    const providedSecret =
      authHeader?.startsWith("Bearer ") ? authHeader.substring(7).trim() : cronHeader?.trim();

    if (!configuredSecret || providedSecret !== configuredSecret) {
      return Response.json(
        {
          success: false,
          error: "Unauthorized: Invalid or missing authorization token.",
        },
        { status: 401 }
      );
    }

    // 2. Parse Query / Body Parameters
    let body = {};
    try {
      body = await request.json();
    } catch {
      // Empty or non-JSON body is acceptable; defaults will be used
    }

    const { searchParams } = new URL(request.url);
    const source = body.source || searchParams.get("source") || undefined;
    const bbox = body.bbox || searchParams.get("bbox") || undefined;
    const rawDayRange = body.dayRange || searchParams.get("dayRange") || undefined;
    const forceDemo = body.forceDemo === true || searchParams.get("forceDemo") === "true";

    // 3. Execute Synchronization with DayRange Validation
    const result = await syncSatelliteObservations({
      source,
      bbox,
      dayRange: rawDayRange,
      forceDemo,
    });

    return Response.json(
      {
        success: true,
        data: result,
        message: result.isDemo
          ? "Synchronized fallback benchmark observation dataset."
          : `Successfully synchronized ${result.insertedCount} live observations from NASA FIRMS.`,
      },
      { status: 200 }
    );
  } catch (err) {
    if (err.message.includes("already running")) {
      return Response.json(
        {
          success: false,
          error: "Conflict: A synchronization task is already in progress.",
        },
        { status: 409 }
      );
    }

    return Response.json(
      {
        success: false,
        error: "Synchronization failed",
        message: err.message,
      },
      { status: 500 }
    );
  }
}
