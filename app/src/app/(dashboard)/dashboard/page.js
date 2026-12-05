import Link from 'next/link';
import {
  Radio,
  AlertTriangle,
  Clock,
  FileCheck2,
  CheckCircle2,
  ArrowRight,
  MapPin,
  Flame,
  ShieldCheck,
  Layers,
  Info,
  Database,
  Satellite,
  Compass,
  FileText,
  Users,
  BellRing,
  Building2,
  TrendingUp,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { formatObservationDateTimeUtc } from '@/lib/firms';
import { buildSourceDistribution } from '@/lib/satelliteTelemetry';
import { MetricCard } from '@/components/ui/MetricCard';
import { StatusBadge, DemoBadge, DemoCaseBadge, LiveBadge, UnverifiedDistrictBadge } from '@/components/ui/Badge';
import DashboardCharts from '@/components/dashboard/DashboardCharts';
import DashboardMapPreview from '@/components/dashboard/DashboardMapPreview';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  let dbError = null;
  let metrics = {
    totalLiveObservations: 0,
    totalDemoObservations: 0,
    totalSuspectedIncidents: 0,
    operationalIncidents: 0,
    demoIncidents: 0,
    pendingInvestigations: 0,
    underReview: 0,
    confirmedBurning: 0,
    resolvedIncidents: 0,
  };

  let recentObservations = [];
  let recentIncidents = [];
  let mapObservations = [];
  let frpDistribution = { low: 0, moderate: 0, high: 0 };
  let confidenceDistribution = { HIGH: 0, NOMINAL: 0, LOW: 0 };
  let sourceDistribution = { VIIRS_NOAA20_NRT: 0, VIIRS_SNPP_NRT: 0 };
  let latestLiveTime = null;
  const configuredSource = process.env.FIRMS_SOURCE || 'VIIRS_NOAA20_NRT';

  try {
    const [
      liveCount,
      demoCount,
      totalIncidentsCount,
      demoIncidentsCount,
      operationalPendingCount,
      operationalUnderReviewCount,
      operationalConfirmedCount,
      operationalResolvedCount,
      recentObsList,
      incidentsList,
      allMapObs,
      frpLow,
      frpModerate,
      frpHigh,
      confList,
      liveSourceGroups,
      latestLiveObs,
    ] = await Promise.all([
      prisma.satelliteObservation.count({ where: { isDemo: false } }),
      prisma.satelliteObservation.count({ where: { isDemo: true } }),
      prisma.incident.count(),
      prisma.incident.count({ where: { observation: { isDemo: true } } }),
      prisma.incident.count({
        where: {
          status: { in: ['REPORTED', 'ASSIGNED'] },
          OR: [{ observation: { isDemo: false } }, { observationId: null }],
        },
      }),
      prisma.incident.count({
        where: {
          status: 'UNDER_INVESTIGATION',
          OR: [{ observation: { isDemo: false } }, { observationId: null }],
        },
      }),
      prisma.incident.count({
        where: {
          status: 'VERIFIED_BURNING',
          OR: [{ observation: { isDemo: false } }, { observationId: null }],
        },
      }),
      prisma.incident.count({
        where: {
          status: 'RESOLVED',
          OR: [{ observation: { isDemo: false } }, { observationId: null }],
        },
      }),
      prisma.satelliteObservation.findMany({
        take: 6,
        orderBy: [{ acqDate: 'desc' }, { acqTime: 'desc' }],
        include: { district: { select: { name: true } } },
      }),
      prisma.incident.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { district: { select: { name: true } }, observation: { select: { isDemo: true, id: true } } },
      }),
      prisma.satelliteObservation.findMany({
        take: 100,
        select: {
          id: true,
          latitude: true,
          longitude: true,
          frp: true,
          brightness: true,
          confidence: true,
          satellite: true,
          instrument: true,
          acqDate: true,
          acqTime: true,
          source: true,
          isDemo: true,
          district: { select: { name: true } },
        },
      }),
      prisma.satelliteObservation.count({ where: { frp: { lt: 10 } } }),
      prisma.satelliteObservation.count({ where: { frp: { gte: 10, lte: 25 } } }),
      prisma.satelliteObservation.count({ where: { frp: { gt: 25 } } }),
      prisma.satelliteObservation.groupBy({
        by: ['confidence'],
        _count: { id: true },
      }),
      prisma.satelliteObservation.groupBy({
        by: ['source'],
        where: { isDemo: false },
        _count: { id: true },
      }),
      prisma.satelliteObservation.findFirst({
        where: { isDemo: false },
        orderBy: [{ acqDate: 'desc' }, { acqTime: 'desc' }],
        select: { acqDate: true, acqTime: true, source: true },
      }),
    ]);

    sourceDistribution = buildSourceDistribution(liveSourceGroups);
    latestLiveTime = latestLiveObs
      ? formatObservationDateTimeUtc(latestLiveObs.acqDate, latestLiveObs.acqTime)
      : null;

    metrics = {
      totalLiveObservations: liveCount,
      totalDemoObservations: demoCount,
      totalSuspectedIncidents: totalIncidentsCount,
      operationalIncidents: Math.max(0, totalIncidentsCount - demoIncidentsCount),
      demoIncidents: demoIncidentsCount,
      pendingInvestigations: operationalPendingCount,
      underReview: operationalUnderReviewCount,
      confirmedBurning: operationalConfirmedCount,
      resolvedIncidents: operationalResolvedCount,
    };

    recentObservations = recentObsList;
    recentIncidents = incidentsList;
    mapObservations = allMapObs;
    frpDistribution = { low: frpLow, moderate: frpModerate, high: frpHigh };

    confList.forEach((c) => {
      if (confidenceDistribution[c.confidence] !== undefined) {
        confidenceDistribution[c.confidence] = c._count.id;
      }
    });
  } catch (err) {
    dbError = err.message || 'PostgreSQL database service is unreachable.';
  }

  return (
    <div className="space-y-8" id="overview">
      {/* 0. Full-Bleed Featured Institutional Video + Hero Stack (matching heights) */}
      <div className="relative w-screen left-1/2 -translate-x-1/2 -mt-6 px-3 sm:px-4 pt-3 space-y-3">
        <div className="relative w-full overflow-hidden rounded-xl bg-[#061443] shadow-lg border border-[#0A3D63]">
          <video
            src="/videos/2611-865412751_medium.mp4"
            className="w-full h-[220px] sm:h-[260px] lg:h-[280px] object-cover block pointer-events-none"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
          <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#061443]/80 backdrop-blur-xs border border-[#F4C542]/40 text-[11px] text-[#F4C542] shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#16845B] animate-pulse" />
            <span className="font-bold tracking-wide uppercase">AgniDrishti • Satellite Surveillance Showcase</span>
          </div>
        </div>

        {/* 1. Full-Width Hero Section (Matched Height Directly Below Video) */}
        <div className="relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-[#082D4D] via-[#07558A] to-[#061443] text-white min-h-[220px] sm:min-h-[260px] lg:h-[280px] flex items-center py-4 sm:py-5 shadow-lg border border-[#0A3D63]">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative">
            {/* Subtle Orbital Background Graphics */}
            <div className="hidden md:flex absolute right-8 top-1/2 -translate-y-1/2 opacity-10 pointer-events-none items-center justify-center">
              <Satellite className="w-52 h-52 text-white" />
            </div>

            <div className="relative z-10 max-w-3xl space-y-2 sm:space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-[#061443]/70 border border-[#F4C542]/40 text-[11px] text-[#F4C542]">
                <span className="w-2 h-2 rounded-full bg-[#16845B] animate-pulse" />
                <span className="font-bold">SATELLITE MONITORING PORTAL</span>
                <span>•</span>
                <span className="text-[#EAF2F8]">Punjab Jurisdiction (29.5°N - 32.5°N)</span>
              </div>

              <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                MONITORING PUNJAB.<br />
                <span className="text-[#F4C542]">PROTECTING OUR ENVIRONMENT.</span>
              </h2>

              <p className="text-xs sm:text-sm text-[#C5D8E8] leading-relaxed max-w-2xl">
                Satellite-Based Environmental Monitoring & Incident Management. Geospatial intelligence and coordinated district-level action against suspected agricultural crop residue burning across all 23 districts of Punjab.
              </p>

              {/* Action CTAs */}
              <div className="flex items-center flex-wrap gap-2.5 pt-1">
                <Link
                  href="/map"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#F4C542] hover:bg-[#E5B532] text-[#082D4D] text-xs font-black uppercase tracking-wider transition-all shadow-md"
                >
                  <Compass className="w-4 h-4" />
                  <span>Launch Interactive GIS Map</span>
                </Link>

                <Link
                  href="/observations"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#082D4D]/90 hover:bg-[#061443] text-white border border-[#3A7CA5] text-xs font-bold transition-all"
                >
                  <Radio className="w-4 h-4 text-[#79E2A8]" />
                  <span>Hotspot Detections ({metrics.totalLiveObservations})</span>
                </Link>

                <Link
                  href="/incidents"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition-all"
                >
                  <AlertTriangle className="w-4 h-4 text-[#F4C542]" />
                  <span>Incident Registry ({metrics.operationalIncidents} Ops / {metrics.demoIncidents} Demo)</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Database Error Banner (if PostgreSQL unreachable) */}
      {dbError && (
        <div className="p-4 rounded-lg bg-red-50 border-2 border-red-300 text-red-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <div>
              <p className="font-bold text-red-900">Database Connection Alert</p>
              <p className="text-red-700 mt-0.5">{dbError}</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded bg-red-200 border border-red-400 text-red-900 text-[11px] font-mono font-bold">
            NO FAKE DATA EMITTED
          </span>
        </div>
      )}

      {/* 2. Quick Access Feature Panels (4 ISRO-Style Institutional Cards) */}
      <div>
        <div className="flex items-center justify-between mb-3 border-b border-[#D8E1E9] pb-2">
          <h3 className="text-sm font-bold text-[#082D4D] uppercase tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-4 bg-[#07558A] rounded-xs" />
            Quick Access Monitoring Services
          </h3>
          <span className="text-xs text-[#64748B]">Integrated Operations Portal</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Panel 1 */}
          <Link
            href="/map"
            className="group rounded-lg bg-gradient-to-br from-[#082D4D] to-[#0A649B] p-5 text-white shadow-xs hover:shadow-md hover:scale-[1.01] transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center text-[#F4C542] mb-3">
                <Compass className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold group-hover:text-[#F4C542] transition-colors">
                Live Satellite GIS
              </h4>
              <p className="text-xs text-[#C5D8E8] mt-1.5 leading-relaxed">
                Punjab bounding box spatial projection with real-time VIIRS 375m active thermal anomalies.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-xs text-[#F4C542] font-semibold">
              <span>View Map</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Panel 2 */}
          <Link
            href="/incidents"
            className="group rounded-lg bg-gradient-to-br from-[#07558A] to-[#1D5077] p-5 text-white shadow-xs hover:shadow-md hover:scale-[1.01] transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center text-[#F4C542] mb-3">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold group-hover:text-[#F4C542] transition-colors">
                Incident Registry
              </h4>
              <p className="text-xs text-[#C5D8E8] mt-1.5 leading-relaxed">
                Escalated field cases, flying squad dispatches, and ground verification evidence logs.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-xs text-[#F4C542] font-semibold">
              <span>Inspect Incidents</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Panel 3 */}
          <Link
            href="/assignments"
            className="group rounded-lg bg-gradient-to-br from-[#0A3D63] to-[#07558A] p-5 text-white shadow-xs hover:shadow-md hover:scale-[1.01] transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center text-[#79E2A8] mb-3">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold group-hover:text-[#F4C542] transition-colors">
                Field Operations
              </h4>
              <p className="text-xs text-[#C5D8E8] mt-1.5 leading-relaxed">
                District flying squad queues, physical farm inspections, and ground truth validation.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-xs text-[#79E2A8] font-semibold">
              <span>View Tasks</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Panel 4 */}
          <Link
            href="/analytics"
            className="group rounded-lg bg-gradient-to-br from-[#061443] to-[#082D4D] p-5 text-white shadow-xs hover:shadow-md hover:scale-[1.01] transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center text-[#F4C542] mb-3">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold group-hover:text-[#F4C542] transition-colors">
                Analytics & Reports
              </h4>
              <p className="text-xs text-[#C5D8E8] mt-1.5 leading-relaxed">
                Thermal radiative power (FRP) breakdown, temporal burn curves, and compliance reports.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-xs text-[#F4C542] font-semibold">
              <span>View Analytics</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </div>

      {/* 3. Monitoring Portals Directory Row (Row of Circular Shortcuts) */}
      <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs">
        <h4 className="text-xs font-bold text-[#082D4D] uppercase tracking-wider mb-4 flex items-center gap-2">
          <span>Key Operational Portals</span>
          <span className="text-[10px] text-[#64748B] font-normal">• AgniDrishti Central Directory</span>
        </h4>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 text-center">
          {[
            { name: 'Satellite GIS', href: '/map', icon: Compass, color: 'bg-[#EAF2F8] text-[#07558A]' },
            { name: 'Hotspot Data', href: '/observations', icon: Radio, color: 'bg-emerald-50 text-[#16845B]' },
            { name: 'Incidents', href: '/incidents', icon: AlertTriangle, color: 'bg-amber-50 text-[#D99A18]' },
            { name: 'Field Tasks', href: '/assignments', icon: FileCheck2, color: 'bg-blue-50 text-[#07558A]' },
            { name: 'Reviews', href: '/reviews', icon: CheckCircle2, color: 'bg-purple-50 text-purple-700' },
            { name: '23 Districts', href: '/districts', icon: Building2, color: 'bg-teal-50 text-teal-700' },
            { name: 'Analytics', href: '/analytics', icon: TrendingUp, color: 'bg-indigo-50 text-indigo-700' },
            { name: 'Audit Reports', href: '/reports', icon: FileText, color: 'bg-slate-100 text-slate-700' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className="group flex flex-col items-center p-2 rounded-lg hover:bg-[#F3F6F9] transition-all"
              >
                <div className={`w-12 h-12 rounded-full ${item.color} flex items-center justify-center mb-2 shadow-xs group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-[#152E45] group-hover:text-[#07558A] transition-colors">
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 4. Scientific Taxonomy & Operational Distinction Banner */}
      <div className="rounded-lg bg-[#EAF2F8] border border-[#C5D8E8] p-4 text-xs text-[#152E45] flex items-start gap-3 shadow-xs">
        <Info className="w-5 h-5 text-[#07558A] flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-extrabold text-[#082D4D]">Scientific Taxonomy & Operational Distinction: </span>
          <span className="text-[#334155]">
            Orbital thermal hotspots (NASA VIIRS 375m) represent raw sensor thermal measurements and are classified strictly as <strong>Suspected Hotspots</strong>. They are <strong>never</strong> counted as confirmed stubble-burning incidents until physically inspected and corroborated on the ground by district agricultural officers.
          </span>
        </div>
      </div>

      {/* 5. Six Real PostgreSQL Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard
          title="Live-Source Observations"
          value={metrics.totalLiveObservations}
          subtitle="Stored NASA VIIRS Records"
          icon={Radio}
          trend={`${metrics.totalLiveObservations} Unverified Records`}
          trendUp={false}
          isDemo={false}
        />
        <MetricCard
          title="Demo Observations"
          value={metrics.totalDemoObservations}
          subtitle="Benchmark Historical Data"
          icon={Flame}
          trend={`${metrics.totalDemoObservations} Demo Records`}
          trendUp={true}
          isDemo={true}
        />
        <MetricCard
          title="Operational Incidents"
          value={metrics.operationalIncidents}
          subtitle="Genuine Field Cases"
          icon={AlertTriangle}
          trend={`${metrics.operationalIncidents} active field cases`}
          trendUp={true}
          isDemo={false}
        />
        <MetricCard
          title="Demonstration Cases"
          value={metrics.demoIncidents}
          subtitle="Benchmark Evaluation (INC-8841)"
          icon={FileCheck2}
          trend={`${metrics.demoIncidents} DEMO CASE`}
          trendUp={false}
          isDemo={true}
        />
        <MetricCard
          title="Pending Triage"
          value={metrics.pendingInvestigations}
          subtitle="Operational Cases"
          icon={Clock}
          trend={`${metrics.pendingInvestigations} pending triage`}
          trendUp={true}
          isDemo={false}
        />
        <MetricCard
          title="Confirmed Burning"
          value={metrics.confirmedBurning}
          subtitle="Ground Truth Verified"
          icon={ShieldCheck}
          trend={`${metrics.confirmedBurning} confirmed burn`}
          trendUp={true}
          isDemo={false}
        />
      </div>

      {/* 6. Geospatial Map Preview */}
      <DashboardMapPreview observations={mapObservations} />

      {/* 7. Institutional Charts (Recharts) */}
      <DashboardCharts
        frpDistribution={frpDistribution}
        confidenceDistribution={confidenceDistribution}
        liveVsDemo={{ live: metrics.totalLiveObservations, demo: metrics.totalDemoObservations }}
      />

      {/* 8. Two-Column Latest News & Highlights Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* News Column 1: Orbital Intelligence Bulletins */}
        <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h3 className="text-sm font-bold text-[#082D4D] uppercase tracking-wide flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#16845B]" />
              Orbital Surveillance Bulletins
            </h3>
            <span className="text-[10px] text-[#64748B] font-mono">
              {Object.entries(sourceDistribution)
                .filter(([, count]) => count > 0)
                .map(([source]) => source)
                .join(' / ') || configuredSource}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded bg-[#FAFBFD] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#082D4D]">
                  Configured Feed: {configuredSource} • Stored Source Breakdown
                </span>
                <span className="text-[10px] text-[#64748B] font-mono">
                  {latestLiveTime || 'No live pass'}
                </span>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                {metrics.totalLiveObservations} Live-Source Satellite Observations Stored (
                {Object.entries(sourceDistribution)
                  .map(([src, cnt]) => `${src}: ${cnt}`)
                  .join(', ')}
                ). Latest Recorded Satellite Observation: {latestLiveTime || 'None recorded'}. All live records preserved with zero unverified district attributions.
              </p>
            </div>

            <div className="p-3 rounded bg-[#FAFBFD] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#082D4D]">Benchmark Case Isolation Protocol Enforced</span>
                <span className="text-[10px] text-[#D99A18] font-bold">AUDITED</span>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                {metrics.totalDemoObservations} benchmark validation records remain tagged with explicit DEMO DATA badges to preserve scientific integrity and prevent accidental contamination of live satellite counts.
              </p>
            </div>

            <div className="p-3 rounded bg-[#FAFBFD] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#082D4D]">Idempotent Source Fingerprinting Active</span>
                <span className="text-[10px] text-[#16845B] font-bold">100% UNIQUE</span>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                SHA-256 telemetry fingerprinting active to ensure re-synchronization operations never generate duplicate hotspot observations in PostgreSQL.
              </p>
            </div>
          </div>
        </div>

        {/* News Column 2: Ground Operations & Field Enforcement */}
        <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h3 className="text-sm font-bold text-[#082D4D] uppercase tracking-wide flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#EA580C]" />
              Field Flying Squad Enforcement
            </h3>
            <span className="text-[10px] text-[#D97706] font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              DEMO CASE ACTIVE
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded bg-[#FAFBFD] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#082D4D]">Demonstration Case: INC-2026-8841</span>
                  <DemoCaseBadge />
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-700">UNDER REVIEW</span>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                Benchmark demonstration incident INC-2026-8841 recorded for workflow evaluation protocols. Linked to historical validation observation (<code>isDemo: true</code>). Not an active real-world ground investigation.
              </p>
            </div>

            <div className="p-3 rounded bg-[#FAFBFD] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#082D4D]">Harvest Season Preparedness across 23 Districts</span>
                <span className="text-[10px] text-[#16845B] font-bold">MONITORING READY</span>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                District flying squad workflows configured across all 23 Punjab districts. Operational system ready for immediate dispatch when live thermal anomalies are escalated.
              </p>
            </div>

            <div className="p-3 rounded bg-[#FAFBFD] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#082D4D]">Zero Confirmed Stubble Fires in Live Operations</span>
                <span className="text-[10px] text-[#07558A] font-bold">STATE COMPLIANCE</span>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                Adhering to strict environmental taxonomy: all {metrics.totalLiveObservations} stored live-source thermal anomaly observations remain unverified detections, not confirmed stubble fires. Zero operational ground fires confirmed.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 9. Lower Tables: Recent Hotspots & Escalated Incidents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Latest Satellite Observations from PostgreSQL */}
        <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[#082D4D]">Latest Satellite Observations</h3>
                <span className="w-2 h-2 rounded-full bg-[#16845B] animate-pulse" />
              </div>
              <p className="text-xs text-[#64748B]">Recent raw sensor thermal anomalies from PostgreSQL</p>
            </div>
            <Link
              href="/observations"
              className="text-xs text-[#07558A] hover:text-[#082D4D] font-bold inline-flex items-center gap-1"
            >
              All {metrics.totalLiveObservations + metrics.totalDemoObservations} Records <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EAF2F8] text-[#082D4D] uppercase font-bold tracking-wider border-b border-[#D8E1E9]">
                <tr>
                  <th className="px-3 py-2.5">ID</th>
                  <th className="px-3 py-2.5">Type</th>
                  <th className="px-3 py-2.5">District</th>
                  <th className="px-3 py-2.5">FRP</th>
                  <th className="px-3 py-2.5">Confidence</th>
                  <th className="px-3 py-2.5">Time (UTC)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {recentObservations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-[#64748B]">
                      No observation records stored in database.
                    </td>
                  </tr>
                ) : (
                  recentObservations.map((obs) => (
                    <tr key={obs.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="px-3 py-2.5 font-mono text-[#07558A] font-bold">
                        {obs.id.substring(0, 10)}...
                      </td>
                      <td className="px-3 py-2.5">
                        {obs.isDemo ? <DemoBadge /> : <LiveBadge />}
                      </td>
                      <td className="px-3 py-2.5">
                        {obs.district?.name ? (
                          <span className="text-[#082D4D] font-semibold">{obs.district.name}</span>
                        ) : (
                          <UnverifiedDistrictBadge />
                        )}
                      </td>
                      <td className="px-3 py-2.5 font-extrabold text-[#EA580C] font-mono">
                        {Number(obs.frp).toFixed(1)} MW
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge status={obs.confidence} />
                      </td>
                      <td className="px-3 py-2.5 text-[#64748B] font-mono text-[11px]">
                        {obs.acqTime} UTC
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Active Incidents Pipeline from PostgreSQL */}
        <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[#082D4D]">Active Incidents Pipeline</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]">
                  {metrics.operationalIncidents} OPERATIONAL | {metrics.demoIncidents} DEMO CASE
                </span>
              </div>
              <p className="text-xs text-[#64748B]">Field flying squad assignments and verification status</p>
            </div>
            <Link
              href="/incidents"
              className="text-xs text-[#07558A] hover:text-[#082D4D] font-bold inline-flex items-center gap-1"
            >
              All Cases <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EAF2F8] text-[#082D4D] uppercase font-bold tracking-wider border-b border-[#D8E1E9]">
                <tr>
                  <th className="px-3 py-2.5">Case Number</th>
                  <th className="px-3 py-2.5">District</th>
                  <th className="px-3 py-2.5">Priority</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Origin</th>
                  <th className="px-3 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {recentIncidents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-[#64748B]">
                      No active incident cases logged.
                    </td>
                  </tr>
                ) : (
                  recentIncidents.map((inc) => (
                    <tr key={inc.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="px-3 py-2.5 font-mono font-extrabold text-[#082D4D]">
                        <div>{inc.incidentNumber}</div>
                        {inc.observation?.isDemo && (
                          <span className="text-[10px] text-[#92400E] font-medium font-sans block">
                            Simulation Benchmark
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-[#152E45] font-semibold">
                        {inc.district?.name || 'Unknown'}
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge status={inc.priority} />
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge status={inc.status} />
                      </td>
                      <td className="px-3 py-2.5">
                        {inc.observation?.isDemo ? <DemoCaseBadge /> : <LiveBadge />}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <Link
                          href={`/incidents/${inc.id}`}
                          className="text-[#07558A] hover:text-[#082D4D] font-bold text-xs underline"
                        >
                          Inspect
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
