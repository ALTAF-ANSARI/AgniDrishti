'use client';

import { useState } from "react";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/ui/DataTable";
import { DemoBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { DEMO_USERS, DEMO_DISTRICTS } from "@/lib/demoData";

export default function UsersPage() {
  const [users, setUsers] = useState(DEMO_USERS);
  const [modalOpen, setModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("FIELD_OFFICER");
  const [newDistrict, setNewDistrict] = useState("Sangrur");

  const handleAddUser = (e) => {
    e.preventDefault();
    const newUser = {
      id: `USR-00${users.length + 1}`,
      name: newName,
      email: newEmail,
      role: newRole,
      district: newDistrict,
      status: "Active",
      lastActive: "Just now",
    };
    setUsers([...users, newUser]);
    setModalOpen(false);
    setNewName("");
    setNewEmail("");
  };

  const columns = [
    {
      header: "Officer Name",
      accessor: "name",
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#EAF2F8] border border-[#C5D8E8] flex items-center justify-center text-[#07558A] font-bold text-xs">
            {row.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-[#082D4D]">{row.name}</p>
            <p className="text-[10px] text-[#64748B]">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      header: "Governance Role",
      accessor: "role",
      render: (row) => (
        <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#EAF2F8] border border-[#CBD5E1] text-[#07558A]">
          {row.role}
        </span>
      ),
    },
    {
      header: "Jurisdiction District",
      accessor: "district",
      render: (row) => <span className="text-[#152E45] font-semibold">{row.district}</span>,
    },
    {
      header: "Account Status",
      accessor: "status",
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold bg-[#DCFCE7] text-[#166534] border border-[#22C55E]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16845B]" />
          {row.status}
        </span>
      ),
    },
    {
      header: "Last Active",
      accessor: "lastActive",
      render: (row) => <span className="text-xs text-[#64748B]">{row.lastActive}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8E1E9] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#082D4D]">Authorized Personnel & Flying Squads</h2>
            <DemoBadge />
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Role-based directory of state administrators, district agricultural officers, and field flying squads.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#07558A] hover:bg-[#082D4D] text-white text-xs font-bold transition-all shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Official</span>
        </button>
      </div>

      <DataTable
        title="Authorized Personnel Roster"
        subtitle="Manage access roles across Punjab environmental divisions"
        columns={columns}
        data={users}
        searchKey="name"
        searchPlaceholder="Filter officials by name..."
        pageSize={6}
      />

      {/* Add User Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Provision New Official Account"
      >
        <form onSubmit={handleAddUser} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-[#64748B] font-bold">Full Name & Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Er. Jaswinder Singh"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[#64748B] font-bold">Designated Email Address</label>
            <input
              type="email"
              required
              placeholder="e.g., jaswinder.singh@agnidrishti.gov.in"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[#64748B] font-bold">Assigned Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
              >
                <option value="FIELD_OFFICER">Field Flying Squad</option>
                <option value="DISTRICT_OFFICER">District Officer</option>
                <option value="REVIEWER">Compliance Reviewer</option>
                <option value="ADMIN">State Administrator</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[#64748B] font-bold">District Jurisdiction</label>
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
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded bg-white border border-[#CBD5E1] text-[#64748B] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-[#07558A] hover:bg-[#082D4D] text-white font-bold"
            >
              Provision Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
