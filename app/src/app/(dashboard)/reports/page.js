'use client';

import { Download } from "lucide-react";
import { DataTable } from "@/components/ui/DataTable";
import { DemoBadge, DemoCaseBadge } from "@/components/ui/Badge";
import { DEMO_INCIDENTS } from "@/lib/demoData";

export default function ReportsPage() {
  const handleExportCsv = () => {
    const headers = "Incident ID,Title,District,Village,Status,Priority,FRP (MW),Reported Date,Penalty (INR)\n";
    const rows = DEMO_INCIDENTS.map(
      (i) => `"${i.id}","${i.title}","${i.district}","${i.village}","${i.status}","${i.priority}","${i.frp}","${i.reportedDate}","${i.penaltyAmount || 0}"`
    ).join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `agnidrishti_incidents_report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = [
    {
      header: "Case ID",
      accessor: "id",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <span className="font-mono font-bold text-[#07558A]">{row.id}</span>
          {row.isDemo && <DemoCaseBadge />}
        </div>
      ),
    },
    {
      header: "District",
      accessor: "district",
      render: (row) => <span className="text-[#082D4D] font-bold">{row.district}</span>,
    },
    {
      header: "Tehsil / Village",
      accessor: "village",
      render: (row) => <span className="text-[#64748B]">{row.village}</span>,
    },
    {
      header: "Status",
      accessor: "status",
      render: (row) => <span className="font-mono text-xs font-semibold">{row.status}</span>,
    },
    {
      header: "Priority",
      accessor: "priority",
      render: (row) => <span className="text-xs font-bold">{row.priority}</span>,
    },
    {
      header: "Penalty (INR)",
      accessor: "penaltyAmount",
      render: (row) => (
        <span className="font-bold text-[#16845B]">
          {row.penaltyAmount ? `₹${row.penaltyAmount.toLocaleString()}` : "—"}
        </span>
      ),
    },
    {
      header: "Date Logged",
      accessor: "reportedDate",
      render: (row) => <span className="text-[#64748B] font-mono">{row.reportedDate}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8E1E9] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#082D4D]">Compliance & Environmental Reports</h2>
            <DemoCaseBadge />
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Export administrative reports and prototype evaluation data for environmental monitoring research.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#07558A] hover:bg-[#082D4D] text-white text-xs font-bold transition-all shadow-xs"
        >
          <Download className="w-4 h-4" />
          <span>Export Incidents CSV</span>
        </button>
      </div>

      <DataTable
        title="Consolidated Incidents Regulatory Dossier"
        subtitle="Filter and download audit data"
        columns={columns}
        data={DEMO_INCIDENTS}
        searchKey="district"
        searchPlaceholder="Filter reports by district..."
        pageSize={6}
      />
    </div>
  );
}
