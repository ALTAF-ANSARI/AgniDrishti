'use client';

import { useState } from "react";
import Link from "next/link";
import { FileCheck2 } from "lucide-react";
import { StatusBadge, DemoBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { DEMO_REVIEWS, DEMO_INCIDENTS } from "@/lib/demoData";

export default function ReviewsPage() {
  const [reviews, setReviews] = useState(DEMO_REVIEWS);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [decision, setDecision] = useState("CONFIRMED_BURNING");
  const [penalty, setPenalty] = useState("5000");
  const [remarks, setRemarks] = useState("");

  const pendingReviewIncidents = DEMO_INCIDENTS.filter(
    (i) => ["UNDER_INVESTIGATION", "VERIFIED_BURNING"].includes(i.status)
  );

  const handleDecisionSubmit = (e) => {
    e.preventDefault();
    if (!selectedIncident) return;

    const newRev = {
      id: `REV-${Math.floor(500 + Math.random() * 500)}`,
      incidentId: selectedIncident.id,
      reviewerName: "Dr. Manpreet Singh (Sangrur DAO)",
      decision,
      penaltyLevied: decision === "CONFIRMED_BURNING" ? `₹${parseInt(penalty).toLocaleString()}` : "₹0",
      reviewDate: "Just now",
      remarks: remarks || "Review completed per administrative protocol.",
    };

    setReviews([newRev, ...reviews]);
    setActionModalOpen(false);
    setRemarks("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8E1E9] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#082D4D]">Ground Truth Verification & Review Desk</h2>
            <DemoBadge />
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Administrative sign-off on field flying squad reports and environmental compensation penalties.
          </p>
        </div>
      </div>

      {/* Pending Reviews Section */}
      <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-[#082D4D]">Cases Awaiting Administrative Decision</h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]">
              {pendingReviewIncidents.length} Pending
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingReviewIncidents.map((inc) => (
            <div key={inc.id} className="p-4 rounded-md bg-[#FAFBFD] border border-[#D8E1E9] space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <Link href={`/incidents/${inc.id}`} className="font-mono font-bold text-[#07558A] hover:underline">
                  {inc.id}
                </Link>
                <StatusBadge status={inc.status} />
              </div>

              <div>
                <p className="font-bold text-[#082D4D]">{inc.title}</p>
                <p className="text-[#64748B] text-[11px] mt-0.5">{inc.village}, District {inc.district}</p>
              </div>

              <div className="p-2.5 rounded bg-white border border-[#CBD5E1] text-[11px] text-[#152E45]">
                <span className="text-[#64748B] font-semibold">Squad Findings: </span>
                {inc.findings || "Inspection completed. Burnt area documented."}
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between">
                <span className="text-[#64748B]">Assigned: <strong className="text-[#152E45]">{inc.assignedTo}</strong></span>
                <button
                  onClick={() => {
                    setSelectedIncident(inc);
                    setActionModalOpen(true);
                  }}
                  className="px-3 py-1 rounded bg-[#07558A] hover:bg-[#082D4D] text-white font-bold text-xs shadow-xs"
                >
                  Record Decision
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Decision History Table */}
      <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-[#082D4D]">Recent Review Decision History</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EAF2F8] text-[#082D4D] uppercase font-bold tracking-wider border-b border-[#D8E1E9]">
              <tr>
                <th className="px-3 py-2.5">Review ID</th>
                <th className="px-3 py-2.5">Incident Ref</th>
                <th className="px-3 py-2.5">Reviewer Official</th>
                <th className="px-3 py-2.5">Decision</th>
                <th className="px-3 py-2.5">Penalty</th>
                <th className="px-3 py-2.5">Remarks</th>
                <th className="px-3 py-2.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {reviews.map((rev) => (
                <tr key={rev.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-3 py-2.5 font-mono text-[#07558A] font-bold">{rev.id}</td>
                  <td className="px-3 py-2.5 font-mono font-bold text-[#082D4D]">{rev.incidentId}</td>
                  <td className="px-3 py-2.5 text-[#152E45] font-semibold">{rev.reviewerName}</td>
                  <td className="px-3 py-2.5"><StatusBadge status={rev.decision} /></td>
                  <td className="px-3 py-2.5 font-bold text-[#16845B]">{rev.penaltyLevied}</td>
                  <td className="px-3 py-2.5 text-[#64748B] max-w-xs truncate">{rev.remarks}</td>
                  <td className="px-3 py-2.5 text-[#64748B]">{rev.reviewDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Decision Modal */}
      <Modal
        isOpen={actionModalOpen}
        onClose={() => setActionModalOpen(false)}
        title={`Review Decision for ${selectedIncident?.id}`}
      >
        <form onSubmit={handleDecisionSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-[#64748B] font-bold">Verification Outcome</label>
            <select
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#152E45]"
            >
              <option value="CONFIRMED_BURNING">Confirm Stubble Burning (Violation)</option>
              <option value="FALSE_ALARM">Confirm False Alarm (No Violation)</option>
              <option value="CONTROLLED_BURN">Legal Controlled Farm Burn</option>
              <option value="RESOLVED">Mark Resolved / Dismissed</option>
            </select>
          </div>

          {decision === "CONFIRMED_BURNING" && (
            <div className="space-y-1">
              <label className="text-[#64748B] font-bold">Environmental Penalty (INR)</label>
              <input
                type="number"
                value={penalty}
                onChange={(e) => setPenalty(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#152E45]"
                placeholder="Standard: 2500, 5000, 15000"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[#64748B] font-bold">Official Executive Remarks</label>
            <textarea
              rows={3}
              required
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Enter legal findings, challan reference, and action instructions..."
              className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#152E45]"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setActionModalOpen(false)}
              className="px-4 py-2 rounded bg-white border border-[#CBD5E1] text-[#64748B] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-[#07558A] hover:bg-[#082D4D] text-white font-bold"
            >
              Sign & Save Decision
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
