'use client';

import { useState } from "react";
import Link from "next/link";
import { ClipboardCheck, UserCheck, Clock, RefreshCw } from "lucide-react";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge, DemoBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { DEMO_ASSIGNMENTS, DEMO_USERS } from "@/lib/demoData";

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState(DEMO_ASSIGNMENTS);
  const [selectedAsn, setSelectedAsn] = useState(null);
  const [newOfficial, setNewOfficial] = useState("");
  const [reassignModalOpen, setReassignModalOpen] = useState(false);

  const handleReassign = (e) => {
    e.preventDefault();
    if (!selectedAsn || !newOfficial) return;

    setAssignments((prev) =>
      prev.map((a) =>
        a.id === selectedAsn.id ? { ...a, officialName: newOfficial } : a
      )
    );
    setReassignModalOpen(false);
  };

  const columns = [
    {
      header: "Assignment ID",
      accessor: "id",
      render: (row) => <span className="font-mono font-bold text-[#07558A]">{row.id}</span>,
    },
    {
      header: "Incident Ref",
      accessor: "incidentId",
      render: (row) => (
        <Link href={`/incidents/${row.incidentId}`} className="font-mono text-[#082D4D] font-bold underline hover:text-[#07558A]">
          {row.incidentId}
        </Link>
      ),
    },
    {
      header: "Assigned Official & Squad",
      accessor: "officialName",
      render: (row) => (
        <div>
          <p className="font-bold text-[#082D4D]">{row.officialName}</p>
          <p className="text-[10px] text-[#64748B]">{row.role}</p>
        </div>
      ),
    },
    {
      header: "District",
      accessor: "district",
      render: (row) => <span className="text-[#152E45] font-semibold">{row.district}</span>,
    },
    {
      header: "Priority",
      accessor: "priority",
      render: (row) => <StatusBadge status={row.priority} />,
    },
    {
      header: "Assignment Target",
      accessor: "dueDate",
      render: (row) => (
        <span className="text-xs text-[#D99A18] font-bold font-mono">{row.dueDate}</span>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: "Action",
      accessor: "action",
      render: (row) => (
        <button
          onClick={() => {
            setSelectedAsn(row);
            setReassignModalOpen(true);
          }}
          className="text-xs text-[#07558A] hover:underline font-bold"
        >
          Reassign
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8E1E9] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#082D4D]">Field Squad Assignments Task Queue</h2>
            <DemoBadge />
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Real-time allocation of physical inspection tasks to district flying squads across Punjab.
          </p>
        </div>
      </div>

      <DataTable
        title="Active Field Squad Allocations"
        subtitle="Monitored against 24-hour rapid response SLAs"
        columns={columns}
        data={assignments}
        searchKey="officialName"
        searchPlaceholder="Filter by official name..."
        pageSize={6}
      />

      {/* Reassign Modal */}
      <Modal
        isOpen={reassignModalOpen}
        onClose={() => setReassignModalOpen(false)}
        title={`Reassign Task ${selectedAsn?.id || ""}`}
      >
        <form onSubmit={handleReassign} className="space-y-4 text-xs">
          <p className="text-[#64748B]">
            Select a new Flying Squad inspector for Incident <strong>{selectedAsn?.incidentId}</strong> in District <strong>{selectedAsn?.district}</strong>:
          </p>

          <div className="space-y-1">
            <label className="text-[#64748B] font-bold">Designated Field Official</label>
            <select
              value={newOfficial}
              onChange={(e) => setNewOfficial(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
              required
            >
              <option value="">Select official...</option>
              {DEMO_USERS.filter((u) => u.role === "FIELD_OFFICER").map((u) => (
                <option key={u.id} value={u.name}>
                  {u.name} ({u.district})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setReassignModalOpen(false)}
              className="px-4 py-2 rounded bg-white border border-[#CBD5E1] text-[#64748B] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-[#07558A] hover:bg-[#082D4D] text-white font-bold"
            >
              Confirm Reassignment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
