'use client';

import { Building2, Users, Award } from "lucide-react";
import { DataTable } from "@/components/ui/DataTable";
import { MetricCard } from "@/components/ui/MetricCard";
import { DemoBadge } from "@/components/ui/Badge";
import { DEMO_DISTRICTS } from "@/lib/demoData";

export default function DistrictsPage() {
  const columns = [
    {
      header: "District",
      accessor: "name",
      render: (row) => (
        <div>
          <p className="font-bold text-[#082D4D]">{row.name}</p>
          <p className="text-[10px] text-[#07558A] font-mono">{row.code}</p>
        </div>
      ),
    },
    {
      header: "Nodal Official",
      accessor: "assignedOfficer",
      render: (row) => <span className="text-[#64748B] font-semibold">{row.assignedOfficer}</span>,
    },
    {
      header: "Active Hotspots",
      accessor: "activeHotspots",
      render: (row) => (
        <span className="font-extrabold text-[#EA580C] font-mono">{row.activeHotspots}</span>
      ),
    },
    {
      header: "Open Cases",
      accessor: "openIncidents",
      render: (row) => (
        <span className="font-bold text-[#D99A18] font-mono">{row.openIncidents}</span>
      ),
    },
    {
      header: "Resolved",
      accessor: "resolved",
      render: (row) => (
        <span className="font-bold text-[#16845B] font-mono">{row.resolved}</span>
      ),
    },
    {
      header: "Compliance Score",
      accessor: "complianceScore",
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-16 h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
            <div
              className={`h-full ${
                row.complianceScore > 80
                  ? "bg-[#16845B]"
                  : row.complianceScore > 75
                  ? "bg-[#D99A18]"
                  : "bg-[#B42318]"
              }`}
              style={{ width: `${row.complianceScore}%` }}
            />
          </div>
          <span className="font-mono font-bold text-xs text-[#082D4D]">{row.complianceScore}%</span>
        </div>
      ),
    },
    {
      header: "Flying Squads",
      accessor: "squads",
      render: (row) => (
        <span className="px-2 py-0.5 rounded bg-[#EAF2F8] border border-[#CBD5E1] text-[#082D4D] font-bold text-xs">
          {row.squads} Teams
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8E1E9] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#082D4D]">Punjab District Jurisdictions Roster</h2>
            <DemoBadge />
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Geographic jurisdiction surveillance and flying squad deployments across all 23 districts of Punjab.
          </p>
        </div>
      </div>

      {/* District KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          title="Monitored Districts"
          value="23 / 23"
          subtitle="Full State Coverage"
          icon={Building2}
          trend="100% active"
          trendUp={true}
        />
        <MetricCard
          title="Active Flying Squads"
          value="64 Teams"
          subtitle="Mobile Ground Operatives"
          icon={Users}
          trend="Rapid response"
          trendUp={true}
        />
        <MetricCard
          title="State Compliance Average"
          value="81.2%"
          subtitle="Air Quality Norms"
          icon={Award}
          trend="+5.4% vs 2025"
          trendUp={true}
        />
      </div>

      <DataTable
        title="Punjab Administrative Districts Roster"
        subtitle="Ranked by active satellite hotspot density"
        columns={columns}
        data={DEMO_DISTRICTS}
        searchKey="name"
        searchPlaceholder="Filter district by name..."
        pageSize={8}
      />
    </div>
  );
}
