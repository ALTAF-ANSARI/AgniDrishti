'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { MapPin, Radio } from 'lucide-react';
import { DemoBadge } from '@/components/ui/Badge';
import { formatLiveSourceAttribution } from '@/lib/satelliteTelemetry';

export default function PortalMasthead() {
  const [statusData, setStatusData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadStatus() {
      try {
        const res = await fetch('/api/satellite/status', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (json?.success && json?.data && isMounted) {
          setStatusData(json.data);
          setHasError(false);
        } else if (isMounted) {
          setHasError(true);
        }
      } catch {
        if (isMounted) setHasError(true);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadStatus();
    return () => {
      isMounted = false;
    };
  }, []);

  const configuredSource = statusData?.satellitePipeline?.selectedSource;
  const sourceDistribution = statusData?.telemetry?.sourceDistribution;
  const liveCount = statusData?.telemetry?.liveObservations;
  const demoCount = statusData?.telemetry?.demoBenchmarkObservations;

  const sourceSummaryText = isLoading
    ? 'Loading configured & stored sources...'
    : hasError || !statusData
    ? 'Source telemetry unavailable'
    : `${formatLiveSourceAttribution(sourceDistribution)} • Feed: ${configuredSource}`;

  const dbSummaryText = isLoading
    ? 'DB: LOADING...'
    : hasError || !statusData
    ? 'DB: UNAVAILABLE'
    : `DB: ${liveCount} LIVE | ${demoCount} BENCHMARK`;

  return (
    <div className="bg-[#082D4D] text-white border-b-2 border-[#07558A] px-4 sm:px-8 py-4 sm:py-5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left & Center: Original Institutional Brand Insignia and Headers */}
        <div className="flex items-center gap-4 sm:gap-6 text-center md:text-left">
          {/* Custom AgniDrishti Flame/Satellite Insignia (Original Design) */}
          <Link href="/dashboard" className="flex-shrink-0 group">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-gradient-to-br from-[#07558A] via-[#0A649B] to-[#082D4D] border-2 border-[#F4C542]/80 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <svg
                viewBox="0 0 64 64"
                className="w-10 h-10 sm:w-11 sm:h-11"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Orbital Rings */}
                <ellipse cx="32" cy="32" rx="28" ry="11" stroke="#F4C542" strokeWidth="1.5" strokeDasharray="3 3" transform="rotate(-25 32 32)" opacity="0.85" />
                <ellipse cx="32" cy="32" rx="28" ry="11" stroke="#79E2A8" strokeWidth="1" strokeDasharray="2 4" transform="rotate(35 32 32)" opacity="0.6" />
                {/* Orbital Sensor Dot */}
                <circle cx="54" cy="22" r="3" fill="#F4C542" />
                <circle cx="10" cy="42" r="2.5" fill="#79E2A8" />
                {/* Stylized Environmental Thermal Flame / Eye Crest */}
                <path
                  d="M32 10C32 10 21 24 21 34C21 40.075 25.925 45 32 45C38.075 45 43 40.075 43 34C43 24 32 10 32 10Z"
                  fill="url(#flameGrad)"
                  opacity="0.9"
                />
                <path
                  d="M32 22C32 22 26 29 26 34C26 37.314 28.686 40 32 40C35.314 40 38 37.314 38 34C38 29 32 22 32 22Z"
                  fill="#FFF7ED"
                />
                <circle cx="32" cy="34" r="2.5" fill="#B42318" />
                <defs>
                  <linearGradient id="flameGrad" x1="32" y1="10" x2="32" y2="45" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#F4C542" />
                    <stop offset="0.5" stopColor="#E65100" />
                    <stop offset="1" stopColor="#B71C1C" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </Link>

          {/* Institutional Titles */}
          <div>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="text-[11px] sm:text-xs font-semibold tracking-widest text-[#F4C542] uppercase">
                अग्निदृष्टि • AgniDrishti
              </span>
              <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#F4C542]" />
              <span className="hidden sm:inline text-[10px] text-[#A5C6DF] tracking-wider uppercase">
                PB-SATNET V2
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white mt-0.5">
              AGNI DRISHTI
            </h1>

            <p className="text-xs sm:text-sm font-medium text-[#C5D8E8] mt-0.5">
              Satellite-Based Environmental Monitoring & Incident Management
            </p>

            <p className="text-[10px] sm:text-xs text-[#8BB7D8] font-medium hidden sm:block">
              Punjab Regional Agricultural Hotspot & Thermal Anomaly Tracking
            </p>
          </div>
        </div>

        {/* Right: Operational Bounding Coordinates & Dynamic Telemetry */}
        <div className="flex flex-col sm:flex-row md:flex-col items-center md:items-end gap-2 text-center md:text-right">
          {/* Geographical Focus Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-[#061443] rounded border border-[#1D5077] text-xs">
            <MapPin className="w-3.5 h-3.5 text-[#F4C542]" />
            <span className="font-semibold text-white">Punjab Jurisdiction</span>
            <span className="text-[#A5C6DF] text-[11px]">(29.5°N - 32.5°N, 73.8°E - 76.9°E)</span>
          </div>

          {/* Dynamic Sensor Instrument Feed Badge */}
          <div className="flex items-center gap-2 text-[11px] text-[#C5D8E8]">
            <Radio className="w-3.5 h-3.5 text-[#79E2A8]" />
            <span className="text-white font-medium">{sourceSummaryText}</span>
          </div>

          {/* Dynamic DB Counts & Benchmark Indicator */}
          <div className="flex items-center gap-2">
            <DemoBadge />
            <span className="text-[10px] text-[#A5C6DF] font-mono">{dbSummaryText}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
