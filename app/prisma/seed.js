import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("ERROR: DATABASE_URL is not set. Seeding aborted.");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString, max: 5 });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// All 23 Administrative Districts of Punjab with GPS Centroids
const PUNJAB_DISTRICTS = [
  { name: "Sangrur", code: "PB-SNG", latitude: 30.2458, longitude: 75.8421, headquarters: "Sangrur" },
  { name: "Bathinda", code: "PB-BTI", latitude: 30.2110, longitude: 74.9455, headquarters: "Bathinda" },
  { name: "Firozpur", code: "PB-FZP", latitude: 30.9237, longitude: 74.6139, headquarters: "Firozpur" },
  { name: "Ludhiana", code: "PB-LDH", latitude: 30.9010, longitude: 75.8573, headquarters: "Ludhiana" },
  { name: "Patiala", code: "PB-PTA", latitude: 30.3398, longitude: 76.3869, headquarters: "Patiala" },
  { name: "Tarn Taran", code: "PB-TTN", latitude: 31.4523, longitude: 74.9272, headquarters: "Tarn Taran" },
  { name: "Amritsar", code: "PB-ASR", latitude: 31.6340, longitude: 74.8723, headquarters: "Amritsar" },
  { name: "Mansa", code: "PB-MNS", latitude: 29.9880, longitude: 75.3934, headquarters: "Mansa" },
  { name: "Moga", code: "PB-MOG", latitude: 30.8165, longitude: 75.1717, headquarters: "Moga" },
  { name: "Barnala", code: "PB-BNL", latitude: 30.3819, longitude: 75.5484, headquarters: "Barnala" },
  { name: "Fazilka", code: "PB-FZK", latitude: 30.4037, longitude: 74.0254, headquarters: "Fazilka" },
  { name: "Sri Muktsar Sahib", code: "PB-MKT", latitude: 30.4762, longitude: 74.5173, headquarters: "Muktsar" },
  { name: "Jalandhar", code: "PB-JAL", latitude: 31.3260, longitude: 75.5762, headquarters: "Jalandhar" },
  { name: "Kapurthala", code: "PB-KAP", latitude: 31.3802, longitude: 75.3819, headquarters: "Kapurthala" },
  { name: "Hoshiarpur", code: "PB-HSP", latitude: 31.5273, longitude: 75.9149, headquarters: "Hoshiarpur" },
  { name: "Gurdaspur", code: "PB-GSP", latitude: 32.0419, longitude: 75.4053, headquarters: "Gurdaspur" },
  { name: "Pathankot", code: "PB-PTK", latitude: 32.2686, longitude: 75.6499, headquarters: "Pathankot" },
  { name: "Shahid Bhagat Singh Nagar", code: "PB-SBS", latitude: 31.1256, longitude: 76.1189, headquarters: "Nawanshahr" },
  { name: "Fatehgarh Sahib", code: "PB-FGS", latitude: 30.6499, longitude: 76.3869, headquarters: "Sirhind" },
  { name: "Rupnagar", code: "PB-RUP", latitude: 30.9664, longitude: 76.5331, headquarters: "Ropar" },
  { name: "Sahibzada Ajit Singh Nagar", code: "PB-SAS", latitude: 30.7046, longitude: 76.7179, headquarters: "Mohali" },
  { name: "Faridkot", code: "PB-FDK", latitude: 30.6769, longitude: 74.7583, headquarters: "Faridkot" },
  { name: "Malerkotla", code: "PB-MLK", latitude: 30.5256, longitude: 75.8897, headquarters: "Malerkotla" },
];

async function main() {
  console.log("🌱 Starting idempotent database seeding for AgniDrishti...");

  // 1. Seed All 23 Districts
  console.log("📍 Seeding 23 Punjab Districts...");
  for (const d of PUNJAB_DISTRICTS) {
    await prisma.district.upsert({
      where: { code: d.code },
      update: {
        latitude: d.latitude,
        longitude: d.longitude,
        headquarters: d.headquarters,
      },
      create: {
        name: d.name,
        code: d.code,
        state: "Punjab",
        latitude: d.latitude,
        longitude: d.longitude,
        headquarters: d.headquarters,
      },
    });
  }
  console.log("✅ 23 Districts verified.");

  // Get Sangrur and Bathinda for relational seeding
  const sangrur = await prisma.district.findUnique({ where: { code: "PB-SNG" } });
  const bathinda = await prisma.district.findUnique({ where: { code: "PB-BTI" } });

  // 2. Seed Evaluation Users
  console.log("👥 Seeding Evaluation User Accounts...");
  // Standard bcrypt hash for "Password123!" ($2a$10$wT5a8J9... placeholder)
  const dummyHash = "$2a$10$vI8aWBnW3fID.ZQ4/ZO1G.qQ7a0Y8r0Y2cQ5.8a8W.q5k9e3c";

  const admin = await prisma.user.upsert({
    where: { email: "admin@agnidrishti.gov.in" },
    update: { name: "Smt. Amandeep Kaur", role: "ADMIN" },
    create: {
      name: "Smt. Amandeep Kaur",
      email: "admin@agnidrishti.gov.in",
      passwordHash: dummyHash,
      role: "ADMIN",
    },
  });

  const sangrurOfficer = await prisma.user.upsert({
    where: { email: "district.sangrur@agnidrishti.gov.in" },
    update: { name: "Dr. Manpreet Singh", role: "DISTRICT_OFFICER", districtId: sangrur?.id },
    create: {
      name: "Dr. Manpreet Singh",
      email: "district.sangrur@agnidrishti.gov.in",
      passwordHash: dummyHash,
      role: "DISTRICT_OFFICER",
      districtId: sangrur?.id,
      phone: "+91 1672 230491",
      badgeNumber: "PB-DAO-SNG-01",
    },
  });

  const fieldSquad1 = await prisma.user.upsert({
    where: { email: "flying.squad1@agnidrishti.gov.in" },
    update: { name: "Inspector Harpreet Singh", role: "FIELD_OFFICER", districtId: sangrur?.id },
    create: {
      name: "Inspector Harpreet Singh",
      email: "flying.squad1@agnidrishti.gov.in",
      passwordHash: dummyHash,
      role: "FIELD_OFFICER",
      districtId: sangrur?.id,
      badgeNumber: "PB-SNG-FS-01",
    },
  });
  console.log("✅ Evaluation users verified.");

  // 3. Seed Benchmark Satellite Observations (Tagged isDemo = true)
  console.log("🛰️ Seeding Benchmark Observations (isDemo: true)...");
  const sampleObservations = [
    {
      sourceFingerprint: "VIIRS_SNPP_20261126_0742_302451_758234",
      source: "DEMO_BENCHMARK",
      satellite: "N",
      instrument: "VIIRS",
      latitude: 30.2451,
      longitude: 75.8234,
      brightness: 341.2,
      acqDate: new Date("2026-11-26T00:00:00Z"),
      acqTime: "0742",
      confidence: "HIGH",
      frp: 28.4,
      dayNight: "D",
      isDemo: true,
      districtId: sangrur?.id,
    },
    {
      sourceFingerprint: "VIIRS_NOAA20_20261126_0715_302110_749455",
      source: "DEMO_BENCHMARK",
      satellite: "1",
      instrument: "VIIRS",
      latitude: 30.2110,
      longitude: 74.9455,
      brightness: 348.9,
      acqDate: new Date("2026-11-26T00:00:00Z"),
      acqTime: "0715",
      confidence: "HIGH",
      frp: 34.6,
      dayNight: "D",
      isDemo: true,
      districtId: bathinda?.id,
    },
  ];

  for (const obs of sampleObservations) {
    await prisma.satelliteObservation.upsert({
      where: { sourceFingerprint: obs.sourceFingerprint },
      update: { frp: obs.frp, brightness: obs.brightness },
      create: obs,
    });
  }
  console.log("✅ Benchmark observations seeded with isDemo = true.");

  // 4. Seed Benchmark Incident
  const seededObs = await prisma.satelliteObservation.findUnique({
    where: { sourceFingerprint: "VIIRS_SNPP_20261126_0742_302451_758234" },
  });

  if (seededObs && sangrur && sangrurOfficer) {
    await prisma.incident.upsert({
      where: { incidentNumber: "INC-2026-8841" },
      update: { status: "UNDER_INVESTIGATION" },
      create: {
        incidentNumber: "INC-2026-8841",
        title: "Suspected Crop Residue Burning Anomaly near Bhawanigarh",
        description: "Benchmark observation escalated for flying squad ground verification.",
        latitude: seededObs.latitude,
        longitude: seededObs.longitude,
        status: "UNDER_INVESTIGATION",
        priority: "HIGH",
        observationId: seededObs.id,
        districtId: sangrur.id,
        reportedById: sangrurOfficer.id,
        assignedToId: fieldSquad1.id,
        villageName: "Bhawanigarh",
        estimatedAreaAcres: 4.5,
      },
    });
    console.log("✅ Benchmark incident INC-2026-8841 verified.");
  }

  console.log("🎉 Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
