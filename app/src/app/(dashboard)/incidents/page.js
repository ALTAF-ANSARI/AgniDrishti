'use client';

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Plus,
  Eye,
} from "lucide-react";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge, DemoBadge, DemoCaseBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { DEMO_INCIDENTS, DEMO_DISTRICTS } from "@/lib/demoData";

export default function IncidentsPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [districtFilter, setDistrictFilter] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New incident form state
  const [newTitle, setNewTitle] = useState("");
  const [newDistrict, setNewDistrict] = useState("Sangrur");
  const [newVillage, setNewVillage] = useState("");
  const [newPriority, setNewPriority] = useState("HIGH");
  const [incidents, setIncidents] = useState(DEMO_INCIDENTS);

  const filtered = incidents.filter((inc) => {
    if (statusFilter !== "ALL" && inc.status !== statusFilter) return false;
    if (priorityFilter !== "ALL" && inc.priority !== priorityFilter) return false;
    if (districtFilter !== "ALL" && inc.district !== districtFilter) return false;
    return true;
  });

  const handleCreateIncident = (e) => {
    e.preventDefault();
    const newInc = {
      id: `INC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      title: newTitle || "Suspected Crop Residue Burning Case",
      district: newDistrict,
      village: newVillage || "Central Village",
      status: "REPORTED",
      priority: newPriority,
      reportedBy: "District Magistrate Desk",
      assignedTo: "Unassigned",
      reportedDate: "2026-11-28 15:00",
      dueDate: "2026-11-29 18:00",
      frp: 24.5,
      estimatedArea: 3.5,
      isDemo: true,
    };

    setIncidents([newInc, ...incidents]);
    setIsModalOpen(false);
    setNewTitle("");
    setNewVillage("");
  };

  const columns = [
    {
      header: "Incident Number",
      accessor: "id",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link
            href={`/incidents/${row.id}`}
            className="font-mono font-bold text-[#07558A] hover:underline transition-colors"
          >
            {row.id}
          </Link>
          {row.isDemo && <DemoCaseBadge />}
        </div>
      ),
    },
    {
      header: "Title & Location",
      accessor: "title",
      render: (row) => (
        <div>
          <p className="font-bold text-[#082D4D] line-clamp-1">{row.title}</p>
          <p className="text-[10px] text-[#64748B]">
            {row.village}, {row.district}
          </p>
        </div>
      ),
    },
    {
      header: "Priority",
      accessor: "priority",
      render: (row) => <StatusBadge status={row.priority} />,
    },
    {
      header: "Status",
      accessor: "status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: "Assigned Official",
      accessor: "assignedTo",
      render: (row) => (
        <span className="text-xs text-[#152E45] font-semibold">{row.assignedTo}</span>
      ),
    },
    {
      header: "Reported Date",
      accessor: "reportedDate",
      render: (row) => (
        <span className="text-xs text-[#64748B] font-mono">{row.reportedDate}</span>
      ),
    },
    {
      header: "Action",
      accessor: "action",
      render: (row) => (
        <Link
          href={`/incidents/${row.id}`}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#EAF2F8] hover:bg-[#D8E1E9] text-[#07558A] border border-[#C5D8E8] text-xs font-bold transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Inspect</span>
        </Link>
      ),
    },
  ];

  const statusTabs = [
    { key: "ALL", label: "All Cases" },
    { key: "REPORTED", label: "Reported" },
    { key: "ASSIGNED", label: "Assigned" },
    { key: "UNDER_INVESTIGATION", label: "Investigating" },
    { key: "VERIFIED_BURNING", label: "Confirmed" },
    { key: "RESOLVED", label: "Resolved" },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8E1E9] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#082D4D]">Administrative Incidents Registry</h2>
            <DemoCaseBadge />
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Formal stubble burning cases escalated from satellite hotspots for field investigation across Punjab (Simulation benchmark cases clearly flagged).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#07558A] hover:bg-[#082D4D] text-white text-xs font-bold transition-all shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Create Incident</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs Bar */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-lg bg-white border border-[#D8E1E9] shadow-xs">
        {statusTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${
              statusFilter === tab.key
                ? "bg-[#07558A] text-white shadow-xs"
                : "text-[#64748B] hover:text-[#082D4D] hover:bg-[#EAF2F8]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Incidents Table */}
      <DataTable
        title="Incidents Roster"
        subtitle="Track case progression across Punjab district jurisdictions"
        columns={columns}
        data={filtered}
        searchKey="title"
        searchPlaceholder="Search case by title or village..."
        pageSize={6}
      />

      {/* Create Incident Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Escalate Suspected Hotspot to Incident"
      >
        <form onSubmit={handleCreateIncident} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-[#64748B] font-bold">Incident Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Active Stubble Burning Anomaly near Bhawanigarh"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[#64748B] font-bold">District</label>
              <select
                value={newDistrict}
                onChange={(e) => setNewDistrict(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
              >
                {DEMO_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[#64748B] font-bold">Priority</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
              >
                <option value="CRITICAL">Critical (&gt; 40 MW)</option>
                <option value="HIGH">High (&gt; 20 MW)</option>
                <option value="MEDIUM">Medium (10 - 20 MW)</option>
                <option value="LOW">Low (&lt; 10 MW)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[#64748B] font-bold">Village / Tehsil</label>
            <input
              type="text"
              required
              placeholder="e.g., Village Bhawanigarh, Tehsil Sunam"
              value={newVillage}
              onChange={(e) => setNewVillage(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded bg-white border border-[#CBD5E1] text-[#64748B] hover:bg-[#EAF2F8] transition-colors font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-[#07558A] hover:bg-[#082D4D] text-white font-bold transition-all shadow-xs"
            >
              Confirm Escalation
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
