'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Filter,
  Radio,
  MapPin,
  RefreshCw,
  AlertTriangle,
  ArrowRight,
  Compass,
} from 'lucide-react';
import SatelliteMap from '@/components/map/SatelliteMap';
import { StatusBadge, DemoBadge, LiveBadge, UnverifiedDistrictBadge } from '@/components/ui/Badge';

export default function SatelliteMapPage() {
  const [observations, setObservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedObs, setSelectedObs] = useState(null);

  // Filters
  const [typeFilter, setTypeFilter] = useState('ALL'); // ALL, LIVE, DEMO
  const [confidenceFilter, setConfidenceFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [minFrpFilter, setMinFrpFilter] = useState('ALL');
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const params = new URLSearchParams({ all: 'true' });
        if (typeFilter === 'LIVE') params.set('isDemo', 'false');
        if (typeFilter === 'DEMO') params.set('isDemo', 'true');
        if (confidenceFilter !== 'ALL') params.set('confidence', confidenceFilter);
        if (sourceFilter !== 'ALL') params.set('source', sourceFilter);
        if (minFrpFilter !== 'ALL') params.set('minFrp', minFrpFilter);

        const res = await fetch(`/api/satellite/observations?${params.toString()}`);
        const json = await res.json();

        if (ignore) return;
        if (!res.ok || !json.success) {
          throw new Error(json.message || json.error || 'Failed to load satellite observations');
        }

        const obsList = json.data?.observations || [];
        setObservations(obsList);
        setError(null);

        if (obsList.length > 0) {
          setSelectedObs((prev) => (prev ? obsList.find((o) => o.id === prev.id) || obsList[0] : obsList[0]));
        } else {
          setSelectedObs(null);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to connect to satellite database');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [typeFilter, confidenceFilter, sourceFilter, minFrpFilter, reloadToken]);

  const fetchObservations = () => {
    setLoading(true);
    setReloadToken((t) => t + 1);
  };

  const liveCount = observations.filter((o) => !o.isDemo).length;
  const demoCount = observations.filter((o) => o.isDemo).length;

  return (
    <div className="space-y-6">
      {/* Page Institutional Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8E1E9] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#082D4D]">Geospatial Satellite Monitoring Map</h2>
            <span className="w-2 h-2 rounded-full bg-[#16845B] animate-pulse" />
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Cartographic overlay of stored NASA VIIRS thermal anomaly observations across Punjab ({Array.from(new Set(observations.filter((o) => !o.isDemo).map((o) => o.source))).join(', ') || 'No live sources'}).
          </p>
        </div>

        {/* Live Status Badge & Refresh */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#EAF2F8] border border-[#C5D8E8] text-[#07558A] text-xs font-bold">
            <Radio className="w-3.5 h-3.5 animate-pulse text-[#16845B]" />
            <span>PostgreSQL Stored: {observations.length} Observations ({liveCount} Live / {demoCount} Demo)</span>
          </div>
          <button
            onClick={fetchObservations}
            disabled={loading}
            className="p-2 rounded-md bg-white hover:bg-[#EAF2F8] border border-[#CBD5E1] text-[#64748B] hover:text-[#082D4D] transition-colors"
            title="Refresh satellite data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Map Viewport & Filter Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filter Controls Sidebar */}
        <div className="lg:col-span-1 rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#082D4D]">
              <Filter className="w-4 h-4 text-[#07558A]" />
              <span>Observation Filters</span>
            </div>
            <button
              onClick={() => {
                setTypeFilter('ALL');
                setConfidenceFilter('ALL');
                setSourceFilter('ALL');
                setMinFrpFilter('ALL');
              }}
              className="text-[11px] text-[#07558A] hover:underline font-bold"
            >
              Reset All
            </button>
          </div>

          {/* Dataset Type Filter (Live vs Demo) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Dataset Classification</label>
            <div className="grid grid-cols-3 gap-1 bg-[#F3F6F9] p-1 rounded-md border border-[#D8E1E9]">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'LIVE', label: 'Live' },
                { id: 'DEMO', label: 'Demo' },
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => setTypeFilter(btn.id)}
                  className={`py-1 rounded text-[11px] font-bold transition-all ${
                    typeFilter === btn.id
                      ? 'bg-[#07558A] text-white shadow-xs'
                      : 'text-[#64748B] hover:text-[#082D4D]'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {/* Confidence Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Thermal Confidence</label>
            <select
              value={confidenceFilter}
              onChange={(e) => setConfidenceFilter(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded-md px-3 py-1.5 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
            >
              <option value="ALL">All Confidence Levels</option>
              <option value="HIGH">High Confidence Only</option>
              <option value="NOMINAL">Nominal Confidence</option>
              <option value="LOW">Low Confidence</option>
            </select>
          </div>

          {/* Satellite Instrument Source */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Satellite Sensor Source</label>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded-md px-3 py-1.5 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
            >
              <option value="ALL">All Sensors (VIIRS 375m)</option>
              <option value="VIIRS_NOAA20_NRT">NOAA-20 (VIIRS_NOAA20_NRT)</option>
              <option value="VIIRS_SNPP_NRT">Suomi NPP (VIIRS_SNPP_NRT)</option>
              <option value="DEMO_BENCHMARK">Demo Benchmark Dataset</option>
            </select>
          </div>

          {/* Minimum FRP Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Fire Radiative Power (FRP)</label>
            <select
              value={minFrpFilter}
              onChange={(e) => setMinFrpFilter(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded-md px-3 py-1.5 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
            >
              <option value="ALL">All FRP Intensities</option>
              <option value="10">&gt; 10 MW (Moderate & High)</option>
              <option value="20">&gt; 20 MW (Intense Burning)</option>
              <option value="25">&gt; 25 MW (High Intensity Fires)</option>
            </select>
          </div>

          {/* Map Legend */}
          <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
            <span className="text-xs font-bold text-[#082D4D] uppercase tracking-wider block">Map Legend</span>
            
            {/* Live FRP Scale */}
            <div className="space-y-1.5 text-xs">
              <span className="text-[11px] text-[#64748B] block font-semibold">Thermal Radiative Power (FRP):</span>
              <div className="flex items-center gap-2 text-[#B42318] font-bold">
                <span className="w-3 h-3 rounded-full bg-[#B42318] border border-white" />
                <span>High Intensity (&gt; 25 MW)</span>
              </div>
              <div className="flex items-center gap-2 text-[#EA580C] font-semibold">
                <span className="w-3 h-3 rounded-full bg-[#EA580C] border border-white" />
                <span>Moderate Fire (10 - 25 MW)</span>
              </div>
              <div className="flex items-center gap-2 text-[#D99A18] font-semibold">
                <span className="w-3 h-3 rounded-full bg-[#D99A18] border border-white" />
                <span>Low Anomaly (&lt; 10 MW)</span>
              </div>
            </div>

            {/* Live vs Demo Distinction */}
            <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5 text-xs">
              <span className="text-[11px] text-[#64748B] block font-semibold">Marker Classification:</span>
              <div className="flex items-center gap-2 text-[#16845B] font-semibold">
                <span className="w-3 h-3 rounded-full bg-[#16845B] border border-white" />
                <span>Live Observation (Circle)</span>
              </div>
              <div className="flex items-center gap-2 text-[#92400E] font-semibold">
                <span className="w-4 h-4 rounded bg-[#FEF3C7] border border-[#F59E0B] flex items-center justify-center text-[8px] font-black">D</span>
                <span>Demo Benchmark (Square)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Large Map Viewport & Details */}
        <div className="lg:col-span-3 flex flex-col space-y-4">
          {/* Map Controls Top Bar */}
          <div className="p-3 bg-white border border-[#D8E1E9] rounded-lg flex flex-wrap items-center justify-between text-xs text-[#64748B] gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-[#082D4D] font-bold">
                <MapPin className="w-4 h-4 text-[#07558A]" />
                Punjab Jurisdiction (29.50°N - 32.50°N, 73.80°E - 76.90°E)
              </span>
              <span>•</span>
              <span className="text-[#16845B] font-bold">{liveCount} Live</span>
              <span>•</span>
              <span className="text-[#D99A18] font-bold">{demoCount} Demo</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#64748B]">Total Visible:</span>
              <span className="px-2 py-0.5 rounded bg-[#EAF2F8] border border-[#C5D8E8] text-[#07558A] font-mono font-extrabold text-xs">
                {observations.length}
              </span>
            </div>
          </div>

          {/* Database Error Banner */}
          {error && (
            <div className="p-4 rounded-lg bg-red-50 border border-red-300 text-red-800 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span>{error}</span>
              </div>
              <button
                onClick={fetchObservations}
                className="px-3 py-1 rounded bg-red-700 hover:bg-red-800 text-white font-bold"
              >
                Retry
              </button>
            </div>
          )}

          {/* Interactive Leaflet Map Instance */}
          <div className="min-h-[520px] rounded-lg overflow-hidden border border-[#D8E1E9] shadow-xs">
            <SatelliteMap
              observations={observations}
              selectedObservation={selectedObs}
              onSelectObservation={setSelectedObs}
              height="520px"
              interactive={true}
            />
          </div>

          {/* Selected Observation Inspection Drawer */}
          {selectedObs && (
            <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-sm font-extrabold text-[#07558A]">{selectedObs.id}</span>
                  {selectedObs.isDemo ? <DemoBadge /> : <LiveBadge />}
                  <StatusBadge status={selectedObs.confidence} />
                  {selectedObs.district?.name ? (
                    <span className="text-xs text-[#082D4D] font-bold">District: {selectedObs.district.name}</span>
                  ) : (
                    <UnverifiedDistrictBadge />
                  )}
                </div>
                
                <div className="flex flex-wrap gap-4 text-xs text-[#64748B] pt-1">
                  <span>GPS: <strong className="text-[#082D4D] font-mono">{Number(selectedObs.latitude).toFixed(4)}°N, {Number(selectedObs.longitude).toFixed(4)}°E</strong></span>
                  <span>FRP: <strong className="text-[#EA580C] font-extrabold">{Number(selectedObs.frp).toFixed(2)} MW</strong></span>
                  <span>Brightness: <strong className="text-[#082D4D] font-bold">{Number(selectedObs.brightness).toFixed(1)} K</strong></span>
                  <span>Sensor: <strong className="text-[#082D4D] font-bold">{selectedObs.satellite || 'N20'} • {selectedObs.instrument || 'VIIRS'}</strong></span>
                  <span>Acquired: <strong className="text-[#082D4D] font-bold">{String(selectedObs.acqDate).substring(0, 10)} {selectedObs.acqTime} UTC</strong></span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href="/incidents"
                  className="px-4 py-2 rounded-md bg-[#07558A] hover:bg-[#082D4D] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
                >
                  <span>Escalate to Case</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
