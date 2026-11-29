'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Download,
  ArrowUpRight,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { StatusBadge, DemoBadge, LiveBadge, UnverifiedDistrictBadge } from '@/components/ui/Badge';

export default function ObservationsPage() {
  const [observations, setObservations] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 15,
    total: 0,
    liveCount: 0,
    demoCount: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL'); // ALL, LIVE, DEMO
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [confidenceFilter, setConfidenceFilter] = useState('ALL');
  const [minFrpFilter, setMinFrpFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const params = new URLSearchParams({
          page: String(pagination.page),
          pageSize: String(pagination.pageSize),
        });

        if (activeSearch) params.set('search', activeSearch);
        if (typeFilter === 'LIVE') params.set('isDemo', 'false');
        if (typeFilter === 'DEMO') params.set('isDemo', 'true');
        if (sourceFilter !== 'ALL') params.set('source', sourceFilter);
        if (confidenceFilter !== 'ALL') params.set('confidence', confidenceFilter);
        if (minFrpFilter !== 'ALL') params.set('minFrp', minFrpFilter);
        if (startDate) params.set('startDate', startDate);
        if (endDate) params.set('endDate', endDate);

        const res = await fetch(`/api/satellite/observations?${params.toString()}`);
        const json = await res.json();

        if (ignore) return;
        if (!res.ok || !json.success) {
          throw new Error(json.message || json.error || 'Failed to load observations');
        }

        setObservations(json.data.observations || []);
        setError(null);
        setPagination((prev) => ({
          ...prev,
          page: json.data.pagination.page,
          total: json.data.pagination.total,
          liveCount: json.data.pagination.liveCount ?? 0,
          demoCount: json.data.pagination.demoCount ?? 0,
          totalPages: json.data.pagination.totalPages,
        }));
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to fetch records from database.');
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
  }, [pagination.page, pagination.pageSize, activeSearch, typeFilter, sourceFilter, confidenceFilter, minFrpFilter, startDate, endDate, reloadToken]);

  const fetchObservations = () => {
    setLoading(true);
    setReloadToken((t) => t + 1);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setActiveSearch(searchQuery.trim());
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveSearch('');
    setTypeFilter('ALL');
    setSourceFilter('ALL');
    setConfidenceFilter('ALL');
    setMinFrpFilter('ALL');
    setStartDate('');
    setEndDate('');
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleExportCsv = () => {
    if (observations.length === 0) return;
    const headers = ['Observation ID', 'Classification', 'Satellite', 'Instrument', 'Acq Date', 'Acq Time UTC', 'Latitude', 'Longitude', 'Brightness (K)', 'FRP (MW)', 'Confidence', 'District', 'Source'];
    const rows = observations.map((o) => [
      o.id,
      o.isDemo ? 'DEMO' : 'LIVE',
      o.satellite,
      o.instrument,
      String(o.acqDate).substring(0, 10),
      o.acqTime,
      o.latitude,
      o.longitude,
      o.brightness,
      o.frp,
      o.confidence,
      o.district?.name || 'District Unverified',
      o.source,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `agnidrishti_observations_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8E1E9] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#082D4D]">Satellite Thermal Hotspots Registry</h2>
            <span className="w-2 h-2 rounded-full bg-[#16845B] animate-pulse" />
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Immutable PostgreSQL sensor observations of orbital thermal anomalies detected by NASA VIIRS instruments over Punjab.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCsv}
            disabled={observations.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-white border border-[#CBD5E1] hover:bg-[#EAF2F8] text-xs font-bold text-[#082D4D] transition-colors disabled:opacity-50 shadow-xs"
          >
            <Download className="w-4 h-4 text-[#07558A]" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => fetchObservations(pagination.page)}
            disabled={loading}
            className="p-1.5 rounded-md bg-white border border-[#CBD5E1] hover:bg-[#EAF2F8] text-[#64748B] hover:text-[#082D4D] transition-colors shadow-xs"
            title="Refresh database records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-lg bg-white border border-[#D8E1E9] p-4 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, satellite, coordinates..."
              className="w-full bg-white border border-[#CBD5E1] rounded-md pl-9 pr-14 py-2 text-xs text-[#152E45] placeholder-[#94A3B8] focus:outline-none focus:border-[#07558A]"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded bg-[#07558A] hover:bg-[#082D4D] text-white text-[11px] font-bold"
            >
              Search
            </button>
          </form>

          {/* Dataset Classification (Live vs Demo) */}
          <div>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              className="w-full bg-white border border-[#CBD5E1] rounded-md px-3 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
            >
              <option value="ALL">All Classifications</option>
              <option value="LIVE">Live Satellite Only</option>
              <option value="DEMO">Demo Benchmark Only</option>
            </select>
          </div>

          {/* Confidence Filter */}
          <div>
            <select
              value={confidenceFilter}
              onChange={(e) => {
                setConfidenceFilter(e.target.value);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              className="w-full bg-white border border-[#CBD5E1] rounded-md px-3 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
            >
              <option value="ALL">All Confidences</option>
              <option value="HIGH">High Confidence</option>
              <option value="NOMINAL">Nominal Confidence</option>
              <option value="LOW">Low Confidence</option>
            </select>
          </div>

          {/* Sensor Source */}
          <div>
            <select
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              className="w-full bg-white border border-[#CBD5E1] rounded-md px-3 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
            >
              <option value="ALL">All Sensors</option>
              <option value="VIIRS_NOAA20_NRT">NOAA-20 VIIRS</option>
              <option value="VIIRS_SNPP_NRT">Suomi NPP VIIRS</option>
              <option value="DEMO_BENCHMARK">Demo Benchmark</option>
            </select>
          </div>

          {/* FRP Filter */}
          <div>
            <select
              value={minFrpFilter}
              onChange={(e) => {
                setMinFrpFilter(e.target.value);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              className="w-full bg-white border border-[#CBD5E1] rounded-md px-3 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
            >
              <option value="ALL">Any FRP Intensity</option>
              <option value="10">&gt; 10 MW (Moderate+)</option>
              <option value="20">&gt; 20 MW (High+)</option>
              <option value="30">&gt; 30 MW (Extreme)</option>
            </select>
          </div>
        </div>

        {/* Date Filter & Status Counter Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E2E8F0] text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[#64748B] font-semibold">Date Range:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              className="bg-white border border-[#CBD5E1] rounded px-2 py-1 text-xs text-[#152E45] focus:outline-none"
            />
            <span className="text-[#64748B]">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              className="bg-white border border-[#CBD5E1] rounded px-2 py-1 text-xs text-[#152E45] focus:outline-none"
            />
            {(activeSearch || typeFilter !== 'ALL' || confidenceFilter !== 'ALL' || sourceFilter !== 'ALL' || minFrpFilter !== 'ALL' || startDate || endDate) && (
              <button
                onClick={handleResetFilters}
                className="ml-2 inline-flex items-center gap-1 text-[11px] text-[#07558A] hover:underline font-bold"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-[#64748B]">Database Matching:</span>
            <span className="text-[#07558A] font-extrabold">{pagination.total} records</span>
            <span className="text-[#64748B]">({pagination.liveCount} Live • {pagination.demoCount} Demo)</span>
          </div>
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
            onClick={() => fetchObservations(pagination.page)}
            className="px-3 py-1 rounded bg-red-700 hover:bg-red-800 text-white font-bold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Observations Table */}
      <div className="rounded-lg bg-white border border-[#D8E1E9] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EAF2F8] text-[#082D4D] uppercase font-bold tracking-wider border-b border-[#D8E1E9]">
              <tr>
                <th className="px-4 py-3">Observation ID</th>
                <th className="px-4 py-3">Classification</th>
                <th className="px-4 py-3">Sensor Source</th>
                <th className="px-4 py-3">Acquisition Time</th>
                <th className="px-4 py-3">Coordinates</th>
                <th className="px-4 py-3">District Status</th>
                <th className="px-4 py-3">FRP (MW)</th>
                <th className="px-4 py-3">Brightness</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {loading ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-[#64748B]">
                    <div className="inline-flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-[#07558A] border-t-transparent rounded-full animate-spin" />
                      <span>Querying PostgreSQL database records...</span>
                    </div>
                  </td>
                </tr>
              ) : observations.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-[#64748B]">
                    No satellite observations found matching your filters.
                  </td>
                </tr>
              ) : (
                observations.map((obs) => (
                  <tr key={obs.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-[#07558A]">
                      {obs.id.substring(0, 13)}...
                    </td>
                    <td className="px-4 py-3">
                      {obs.isDemo ? <DemoBadge /> : <LiveBadge />}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#152E45]">
                      <div className="font-bold">{obs.satellite || 'N20'} • {obs.instrument || 'VIIRS'}</div>
                      <div className="text-[10px] text-[#64748B]">{obs.source}</div>
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">
                      <div>{String(obs.acqDate).substring(0, 10)}</div>
                      <div className="text-[#082D4D] font-bold">{obs.acqTime} UTC</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#152E45]">
                      {Number(obs.latitude).toFixed(4)}°N, {Number(obs.longitude).toFixed(4)}°E
                    </td>
                    <td className="px-4 py-3">
                      {obs.district?.name ? (
                        <div>
                          <span className="font-bold text-[#082D4D]">{obs.district.name}</span>
                          {obs.isDemo && <span className="text-[10px] text-[#64748B] block">Demo Benchmark</span>}
                        </div>
                      ) : (
                        <UnverifiedDistrictBadge />
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-extrabold font-mono ${obs.frp > 25 ? 'text-[#B42318]' : obs.frp > 10 ? 'text-[#EA580C]' : 'text-[#D99A18]'}`}>
                        {Number(obs.frp).toFixed(2)} MW
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#334155] font-semibold">
                      {Number(obs.brightness).toFixed(1)} K
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={obs.confidence} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href="/incidents"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#07558A] hover:text-[#082D4D] underline"
                      >
                        <span>Escalate</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Server-Side Pagination Controls */}
        <div className="p-4 border-t border-[#D8E1E9] bg-[#FAFBFD] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#64748B]">
          <div>
            Showing {pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.pageSize + 1} to{' '}
            {Math.min(pagination.page * pagination.pageSize, pagination.total)} of{' '}
            <strong className="text-[#082D4D]">{pagination.total}</strong> satellite records
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span>Rows:</span>
              <select
                value={pagination.pageSize}
                onChange={(e) => {
                  setPagination((p) => ({ ...p, pageSize: Number(e.target.value), page: 1 }));
                }}
                className="bg-white border border-[#CBD5E1] rounded px-2 py-1 text-xs text-[#152E45] focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setPagination((p) => ({ ...p, page: Math.max(1, p.page - 1) }))}
                disabled={pagination.page <= 1 || loading}
                className="p-1 rounded bg-white border border-[#CBD5E1] hover:bg-[#EAF2F8] text-[#152E45] disabled:opacity-30 disabled:cursor-not-allowed"
                title="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-mono font-bold text-[#082D4D]">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                onClick={() => setPagination((p) => ({ ...p, page: Math.min(p.totalPages, p.page + 1) }))}
                disabled={pagination.page >= pagination.totalPages || loading}
                className="p-1 rounded bg-white border border-[#CBD5E1] hover:bg-[#EAF2F8] text-[#152E45] disabled:opacity-30 disabled:cursor-not-allowed"
                title="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
