'use client';

import { BarChart3, TrendingUp, PieChart, ShieldAlert } from "lucide-react";
import { DemoBadge } from "@/components/ui/Badge";
import { MetricCard } from "@/components/ui/MetricCard";
import { DEMO_DISTRICTS } from "@/lib/demoData";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8E1E9] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#082D4D]">Environmental Intelligence & Analytics</h2>
            <DemoBadge />
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Multi-temporal satellite trends, district comparisons, and enforcement effectiveness analytics for Punjab.
          </p>
        </div>
      </div>

      {/* Analytics Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Hotspot Ingestions"
          value="1,482"
          subtitle="VIIRS 375m Sensor"
          icon={BarChart3}
        />
        <MetricCard
          title="Verification Rate"
          value="68.4%"
          subtitle="Ground Squad Visits"
          icon={TrendingUp}
        />
        <MetricCard
          title="False Alarm Ratio"
          value="14.2%"
          subtitle="Industrial / Controlled"
          icon={PieChart}
        />
        <MetricCard
          title="Total Penalties Levied"
          value="₹3.25 Lakh"
          subtitle="Environmental Compensation"
          icon={ShieldAlert}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* District Comparison Chart */}
        <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#082D4D]">Hotspot Density by District</h3>
              <p className="text-xs text-[#64748B]">Top agricultural burning regions in Punjab</p>
            </div>
            <DemoBadge />
          </div>

          <div className="space-y-3 pt-2">
            {DEMO_DISTRICTS.slice(0, 7).map((d) => (
              <div key={d.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-[#082D4D]">{d.name}</span>
                  <span className="text-[#EA580C] font-extrabold font-mono">{d.activeHotspots} hotspots</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#EAF2F8] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#07558A] to-[#16845B] rounded-full"
                    style={{ width: `${(d.activeHotspots / 50) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Verification Status Breakdown */}
        <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#082D4D]">Investigation Outcome Distribution</h3>
              <p className="text-xs text-[#64748B]">Ground verified findings breakdown</p>
            </div>
            <DemoBadge />
          </div>

          <div className="space-y-4 pt-3">
            {[
              { label: "Confirmed Stubble Burning", count: 64, pct: 43.5, color: "bg-[#B42318]" },
              { label: "Pending Field Inspection", count: 38, pct: 25.8, color: "bg-[#D99A18]" },
              { label: "Resolved with Challan/Machine", count: 23, pct: 15.6, color: "bg-[#16845B]" },
              { label: "Verified False Alarm (Kilns/Other)", count: 22, pct: 14.9, color: "bg-slate-400" },
            ].map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#152E45] font-semibold">{item.label}</span>
                  <span className="text-[#64748B]">{item.count} cases ({item.pct}%)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                  <div className={`h-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
