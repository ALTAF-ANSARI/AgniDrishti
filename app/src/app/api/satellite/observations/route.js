import { prisma } from "@/lib/prisma";

/**
 * GET /api/satellite/observations
 * Retrieves satellite observations with filtering and pagination.
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const isAll = searchParams.get("all") === "true";
    const maxLimit = isAll ? 1000 : 250;
    const requestedSize = parseInt(searchParams.get("pageSize") || (isAll ? "1000" : "20"), 10);
    const pageSize = Math.min(maxLimit, Math.max(1, isNaN(requestedSize) ? 20 : requestedSize));
    const skip = isAll ? 0 : (page - 1) * pageSize;

    // Filters
    const where = {};

    const isDemoParam = searchParams.get("isDemo");
    if (isDemoParam !== null && isDemoParam !== undefined && isDemoParam !== "ALL") {
      where.isDemo = isDemoParam === "true";
    }

    const source = searchParams.get("source");
    if (source && source !== "ALL") {
      where.source = source;
    }

    const confidence = searchParams.get("confidence");
    if (confidence && confidence !== "ALL") {
      where.confidence = confidence.toUpperCase();
    }

    const districtId = searchParams.get("districtId");
    if (districtId && districtId !== "ALL") {
      if (districtId === "UNASSIGNED") {
        where.districtId = null;
      } else {
        where.districtId = districtId;
      }
    }

    const minFrp = searchParams.get("minFrp");
    if (minFrp && !isNaN(parseFloat(minFrp))) {
      where.frp = { gte: parseFloat(minFrp) };
    }

    const search = searchParams.get("search")?.trim();
    if (search) {
      where.OR = [
        { id: { contains: search, mode: "insensitive" } },
        { satellite: { contains: search, mode: "insensitive" } },
        { instrument: { contains: search, mode: "insensitive" } },
        { sourceFingerprint: { contains: search, mode: "insensitive" } },
        { district: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    if (startDate || endDate) {
      where.acqDate = {};
      if (startDate && !isNaN(Date.parse(startDate))) {
        where.acqDate.gte = new Date(startDate);
      }
      if (endDate && !isNaN(Date.parse(endDate))) {
        where.acqDate.lte = new Date(endDate);
      }
    }

    const [total, liveCount, demoCount, observations] = await Promise.all([
      prisma.satelliteObservation.count({ where }),
      prisma.satelliteObservation.count({ where: { ...where, isDemo: false } }),
      prisma.satelliteObservation.count({ where: { ...where, isDemo: true } }),
      prisma.satelliteObservation.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: [{ acqDate: "desc" }, { acqTime: "desc" }],
        include: {
          district: {
            select: { id: true, name: true, code: true, headquarters: true },
          },
        },
      }),
    ]);

    const totalPages = Math.ceil(total / pageSize) || 1;

    return Response.json(
      {
        success: true,
        data: {
          observations,
          pagination: {
            page: isAll ? 1 : page,
            pageSize,
            total,
            liveCount,
            demoCount,
            totalPages,
            hasNextPage: isAll ? false : page < totalPages,
            hasPrevPage: isAll ? false : page > 1,
          },
        },
      },
      { status: 200 }
    );
  } catch (err) {
    return Response.json(
      {
        success: false,
        error: "Failed to fetch satellite observations",
        message: err.message,
      },
      { status: 500 }
    );
  }
}
