'use client';

import { useSyncExternalStore } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { Flame, Radio, ShieldCheck } from 'lucide-react';

const emptySubscribe = () => () => {};

export default function DashboardCharts({
  frpDistribution,
  confidenceDistribution,
  liveVsDemo,
}) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  // FRP data
  const frpData = [
    { name: '< 10 MW (Low)', count: frpDistribution?.low || 0, color: '#D99A18' },
    { name: '10 - 25 MW (Moderate)', count: frpDistribution?.moderate || 0, color: '#EA580C' },
    { name: '> 25 MW (High)', count: frpDistribution?.high || 0, color: '#B42318' },
  ];

  // Confidence data
  const confidenceData = [
    { name: 'High', count: confidenceDistribution?.HIGH || 0, color: '#B42318' },
    { name: 'Nominal', count: confidenceDistribution?.NOMINAL || 0, color: '#D99A18' },
    { name: 'Low', count: confidenceDistribution?.LOW || 0, color: '#16845B' },
  ];

  const totalObs = (liveVsDemo?.live || 0) + (liveVsDemo?.demo || 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Chart 1: Fire Radiative Power (FRP) Intensity Distribution */}
      <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-bold text-[#082D4D] flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#EA580C]" />
              <span>FRP Intensity Breakdown</span>
            </h3>
            <span className="text-[10px] text-[#07558A] font-bold font-mono bg-[#EAF2F8] px-2 py-0.5 rounded">
              VIIRS MW
            </span>
          </div>
          <p className="text-xs text-[#64748B]">Thermal energy radiative output across all {totalObs} stored observations.</p>
        </div>

        <div className="h-48 mt-4">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={frpData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#64748B" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#D8E1E9',
                    borderRadius: '0.375rem',
                    fontSize: '11px',
                    color: '#152E45',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {frpData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full rounded bg-[#F8FAFC] animate-pulse" />
          )}
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] grid grid-cols-3 text-center text-xs">
          <div>
            <span className="text-[#64748B] text-[10px] font-semibold">Low (&lt;10MW)</span>
            <p className="font-extrabold text-[#D99A18] font-mono">{frpDistribution?.low || 0}</p>
          </div>
          <div>
            <span className="text-[#64748B] text-[10px] font-semibold">Mod (10-25)</span>
            <p className="font-extrabold text-[#EA580C] font-mono">{frpDistribution?.moderate || 0}</p>
          </div>
          <div>
            <span className="text-[#64748B] text-[10px] font-semibold">High (&gt;25MW)</span>
            <p className="font-extrabold text-[#B42318] font-mono">{frpDistribution?.high || 0}</p>
          </div>
        </div>
      </div>

      {/* Chart 2: Thermal Confidence Distribution */}
      <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-bold text-[#082D4D] flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#07558A]" />
              <span>Sensor Confidence Spectrum</span>
            </h3>
            <span className="text-[10px] text-[#07558A] font-bold font-mono bg-[#EAF2F8] px-2 py-0.5 rounded">
              VIIRS 375m
            </span>
          </div>
          <p className="text-xs text-[#64748B]">NASA VIIRS orbital sensor reliability levels.</p>
        </div>

        <div className="h-48 mt-4 flex items-center justify-center">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={confidenceData}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
              >
                {confidenceData.map((entry, index) => (
                  <Cell key={`conf-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#D8E1E9',
                  borderRadius: '0.375rem',
                  fontSize: '11px',
                  color: '#152E45',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          ) : (
            <div className="w-full h-full rounded bg-[#F8FAFC] animate-pulse" />
          )}
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] grid grid-cols-3 text-center text-xs">
          <div>
            <span className="text-[#64748B] text-[10px] font-semibold">High Conf</span>
            <p className="font-extrabold text-[#B42318] font-mono">{confidenceDistribution?.HIGH || 0}</p>
          </div>
          <div>
            <span className="text-[#64748B] text-[10px] font-semibold">Nominal Conf</span>
            <p className="font-extrabold text-[#D99A18] font-mono">{confidenceDistribution?.NOMINAL || 0}</p>
          </div>
          <div>
            <span className="text-[#64748B] text-[10px] font-semibold">Low Conf</span>
            <p className="font-extrabold text-[#16845B] font-mono">{confidenceDistribution?.LOW || 0}</p>
          </div>
        </div>
      </div>

      {/* Chart 3: Live vs Demo Ingestion Composition */}
      <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-bold text-[#082D4D] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#16845B]" />
              <span>Dataset Integrity Breakdown</span>
            </h3>
            <span className="text-[10px] text-[#16845B] font-mono font-bold bg-[#DCFCE7] px-2 py-0.5 rounded">
              100% AUDITED
            </span>
          </div>
          <p className="text-xs text-[#64748B]">Strict database isolation between Live NASA records and Demo benchmarks.</p>
        </div>

        <div className="my-6 space-y-4">
          {/* Live Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-[#16845B] font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#16845B] animate-pulse" />
                Live Satellite Observations
              </span>
              <span className="text-[#082D4D] font-mono font-bold">
                {liveVsDemo?.live || 0} ({(((liveVsDemo?.live || 0) / (totalObs || 1)) * 100).toFixed(1)}%)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-[#EAF2F8] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#16845B] to-[#22C55E] rounded-full transition-all duration-500"
                style={{ width: `${(((liveVsDemo?.live || 0) / (totalObs || 1)) * 100)}%` }}
              />
            </div>
          </div>

          {/* Demo Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-[#D99A18] font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#D99A18]" />
                Demo Historical Benchmark
              </span>
              <span className="text-[#082D4D] font-mono font-bold">
                {liveVsDemo?.demo || 0} ({(((liveVsDemo?.demo || 0) / (totalObs || 1)) * 100).toFixed(1)}%)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-[#EAF2F8] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#D99A18] to-[#F59E0B] rounded-full transition-all duration-500"
                style={{ width: `${(((liveVsDemo?.demo || 0) / (totalObs || 1)) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
          <span>Total Database Observations:</span>
          <span className="text-[#082D4D] font-mono font-bold">
            {totalObs} Records
          </span>
        </div>
      </div>
    </div>
  );
}
