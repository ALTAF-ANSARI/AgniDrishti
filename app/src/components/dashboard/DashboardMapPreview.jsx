'use client';

import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import SatelliteMap from '@/components/map/SatelliteMap';
import { getSourceDisplayName } from '@/lib/satelliteTelemetry';

export default function DashboardMapPreview({ observations = [] }) {
  const liveObservations = observations.filter((o) => !o.isDemo);
  const liveCount = liveObservations.length;
  const demoCount = observations.filter((o) => o.isDemo).length;
  const uniqueLiveSources = Array.from(new Set(liveObservations.map((o) => o.source).filter(Boolean)));
  const sourceLabel =
    uniqueLiveSources.length > 0
      ? uniqueLiveSources.map(getSourceDisplayName).join(', ')
      : 'No live-source observations stored';

  return (
    <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs flex flex-col justify-between space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-[#082D4D]">Geospatial Hotspot Surveillance</h3>
            <span className="w-2 h-2 rounded-full bg-[#16845B] animate-pulse" />
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Punjab Jurisdiction (29.5°N - 32.5°N, 73.8°E - 76.9°E) • {liveCount} Live-Source Observations Stored • {demoCount} Benchmark Records
          </p>
        </div>
        <Link
          href="/map"
          className="text-xs text-[#07558A] hover:text-[#082D4D] font-bold inline-flex items-center gap-1 self-start sm:self-auto bg-[#EAF2F8] px-3 py-1.5 rounded border border-[#C5D8E8] hover:bg-[#D8E1E9] transition-colors"
        >
          Open Interactive GIS Map <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="rounded-md overflow-hidden border border-[#D8E1E9] h-[300px]">
        <SatelliteMap
          observations={observations}
          height="300px"
          interactive={true}
        />
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-[#64748B] pt-1 gap-2">
        <span className="flex items-center gap-1.5 font-medium">
          <MapPin className="w-3.5 h-3.5 text-[#07558A]" />
          Punjab Centroid: [31.1471°N, 75.3412°E]
        </span>
        <span className="text-[#07558A] font-mono text-[11px] font-semibold">
          Live Observation Source: {sourceLabel}
        </span>
      </div>
    </div>
  );
}
