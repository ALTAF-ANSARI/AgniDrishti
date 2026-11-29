import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Flame,
  Radio,
  User,
  ShieldCheck,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { StatusBadge, DemoBadge, DemoCaseBadge } from "@/components/ui/Badge";
import { DEMO_INCIDENTS } from "@/lib/demoData";

export default async function IncidentDetailsPage({ params }) {
  const resolvedParams = await params;
  const id = resolvedParams?.id || "INC-2026-8841";

  const incident = DEMO_INCIDENTS.find((i) => i.id === id) || DEMO_INCIDENTS[0];

  const timelineSteps = [
    { label: "Reported / Escalated", date: incident.reportedDate, status: "done" },
    { label: "Assigned to Flying Squad", date: incident.assignedTo !== "Unassigned" ? "Assigned" : "Pending", status: incident.status !== "REPORTED" ? "done" : "current" },
    { label: "Physical Ground Inspection", date: "In Progress", status: ["UNDER_INVESTIGATION", "VERIFIED_BURNING", "RESOLVED"].includes(incident.status) ? "done" : "pending" },
    { label: "Human Verification Logged", date: incident.findings ? "Logged" : "Pending", status: ["VERIFIED_BURNING", "VERIFIED_FALSE_ALARM", "RESOLVED"].includes(incident.status) ? "done" : "pending" },
    { label: "Administrative Closure", date: incident.status === "RESOLVED" ? "Resolved" : "Open", status: incident.status === "RESOLVED" ? "done" : "pending" },
  ];

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8E1E9] pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/incidents"
            className="p-2 rounded-md bg-white border border-[#CBD5E1] text-[#64748B] hover:text-[#082D4D] hover:bg-[#EAF2F8] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-extrabold text-[#07558A]">{incident.id}</span>
              <StatusBadge status={incident.status} />
              <StatusBadge status={incident.priority} />
              {incident.isDemo ? <DemoCaseBadge /> : <DemoBadge />}
            </div>
            <h2 className="text-lg font-bold text-[#082D4D] mt-0.5">{incident.title}</h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/assignments"
            className="px-3.5 py-1.5 rounded-md bg-white border border-[#CBD5E1] text-xs font-bold text-[#152E45] hover:bg-[#EAF2F8] transition-colors"
          >
            Reassign Squad
          </Link>
          <Link
            href="/reviews"
            className="px-3.5 py-1.5 rounded-md bg-[#07558A] hover:bg-[#082D4D] text-white text-xs font-bold transition-all shadow-xs"
          >
            Submit Review
          </Link>
        </div>
      </div>

      {/* Prominent Demonstration Warning Banner (Ensuring no confusion with real investigation) */}
      {incident.isDemo && (
        <div className="rounded-lg bg-[#FEF3C7] border-2 border-[#F59E0B] p-4 text-xs text-[#92400E] flex items-start gap-3 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-[#D97706] flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-extrabold uppercase tracking-wide text-[#78350F]">Demonstration Case Notice</span>
              <DemoCaseBadge />
            </div>
            <p className="text-[#92400E] leading-relaxed">
              Incident <strong>{incident.id}</strong> is an academic evaluation benchmark record linked to simulated historical satellite observations (<code>isDemo: true</code>). It is recorded strictly for prototype demonstration and workflow testing, and is <strong>not</strong> an active real-world ground investigation.
            </p>
          </div>
        </div>
      )}

      {/* Case Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Geographic & Satellite Context */}
        <div className="lg:col-span-2 space-y-6">
          {/* Location & Mini Map Preview */}
          <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-[#082D4D] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#07558A]" />
              <span>Geographical Location & Pinned Coordinates</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#FAFBFD] p-3 rounded-md border border-[#D8E1E9]">
              <div>
                <p className="text-[#64748B] font-semibold">District</p>
                <p className="font-bold text-[#082D4D] mt-0.5">{incident.district}</p>
              </div>
              <div>
                <p className="text-[#64748B] font-semibold">Tehsil / Village</p>
                <p className="font-bold text-[#082D4D] mt-0.5">{incident.village || incident.tehsil}</p>
              </div>
              <div>
                <p className="text-[#64748B] font-semibold">Coordinates</p>
                <p className="font-mono font-bold text-[#07558A] mt-0.5">{incident.lat}°N, {incident.lon}°E</p>
              </div>
              <div>
                <p className="text-[#64748B] font-semibold">Estimated Area</p>
                <p className="font-bold text-[#082D4D] mt-0.5">{incident.estimatedArea || 4.5} Acres</p>
              </div>
            </div>

            {/* Visual Coordinates Pin */}
            <div className="h-44 rounded-md bg-[#EAF2F8] border border-[#C5D8E8] flex items-center justify-center relative overflow-hidden">
              <div className="text-center p-4 bg-white/95 border border-[#CBD5E1] rounded-lg shadow-sm relative z-10 max-w-sm">
                <Flame className="w-6 h-6 text-[#EA580C] mx-auto mb-1 animate-pulse" />
                <p className="text-xs font-bold text-[#082D4D]">Target Field Coordinates Pinned</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">{incident.village}, District {incident.district}</p>
              </div>
            </div>
          </div>

          {/* Associated Satellite Intelligence Feed */}
          <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-[#082D4D] flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#07558A]" />
              <span>NASA FIRMS Satellite Observation Reference</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#FAFBFD] p-3 rounded-md border border-[#D8E1E9]">
              <div>
                <p className="text-[#64748B] font-semibold">Linked Observation</p>
                <p className="font-mono font-bold text-[#07558A] mt-0.5">{incident.observationId || "OBS-2026-9811"}</p>
              </div>
              <div>
                <p className="text-[#64748B] font-semibold">Sensor Instrument</p>
                <p className="font-bold text-[#082D4D] mt-0.5">VIIRS 375m (Suomi NPP)</p>
              </div>
              <div>
                <p className="text-[#64748B] font-semibold">Fire Radiative Power</p>
                <p className="font-bold text-[#EA580C] mt-0.5">{incident.frp || 28.4} MW</p>
              </div>
              <div>
                <p className="text-[#64748B] font-semibold">Acquisition Time</p>
                <p className="text-[#64748B] mt-0.5">{incident.reportedDate} UTC</p>
              </div>
            </div>
          </div>

          {/* Investigation Findings & Physical Proof */}
          <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-[#082D4D] flex items-center justify-between">
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#16845B]" />
                <span>Ground Verification Log (Simulation Data)</span>
              </span>
              <DemoCaseBadge />
            </h3>

            <div className="p-4 rounded-md bg-[#FAFBFD] border border-[#D8E1E9] space-y-3 text-xs">
              <div>
                <p className="text-[#64748B] font-bold">Simulated Field Remarks (Prototype Evaluation):</p>
                <p className="text-[#152E45] mt-1 leading-relaxed bg-white p-3 rounded border border-[#CBD5E1]">
                  {incident.findings || "Simulation benchmark log: Field squad simulation en route to GPS coordinates. Plume reported by local sarpanch."}
                </p>
                <p className="text-[10px] text-[#92400E] mt-1 italic">
                  Note: Remarks and records shown are simulated demonstration data for workflow evaluation and do not represent a real individual or real ground penalty.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <p className="text-[#64748B] font-semibold">Farmer / Landowner</p>
                  <p className="font-bold text-[#082D4D]">{incident.farmerName || "Sardar Gurmukh Singh"}</p>
                </div>
                <div>
                  <p className="text-[#64748B] font-semibold">Penalty / Challan</p>
                  <p className="font-bold text-[#16845B]">{incident.penaltyAmount ? `₹${incident.penaltyAmount.toLocaleString()}` : "Pending Review"}</p>
                </div>
                <div>
                  <p className="text-[#64748B] font-semibold">Action Enforced</p>
                  <p className="font-bold text-[#D99A18]">{incident.actionTaken || "Inspection Notice #491"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Case Timeline & Assignee Card */}
        <div className="space-y-6">
          {/* Assignment Information Card */}
          <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-[#082D4D] flex items-center gap-2">
              <User className="w-4 h-4 text-[#07558A]" />
              <span>Assigned Nodal Squad</span>
            </h3>

            <div className="p-3 rounded-md bg-[#FAFBFD] border border-[#D8E1E9] space-y-2 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#EAF2F8] border border-[#C5D8E8] flex items-center justify-center text-[#07558A] font-bold">
                  FS
                </div>
                <div>
                  <p className="font-bold text-[#082D4D]">{incident.assignedTo}</p>
                  <p className="text-[10px] text-[#64748B]">Flying Squad • {incident.district}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] space-y-1 text-[11px] text-[#64748B]">
                <div className="flex justify-between">
                  <span>Assigned On:</span>
                  <span className="text-[#152E45] font-semibold">{incident.reportedDate}</span>
                </div>
                <div className="flex justify-between">
                  <span>Target SLA:</span>
                  <span className="text-[#D99A18] font-bold">{incident.dueDate}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Status Progression Timeline */}
          <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-[#082D4D] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#07558A]" />
              <span>Governance State Timeline</span>
            </h3>

            <div className="space-y-4 relative before:absolute before:inset-0 before:left-3 before:w-0.5 before:bg-[#CBD5E1]">
              {timelineSteps.map((step, idx) => (
                <div key={idx} className="relative flex items-start gap-4 text-xs">
                  <div
                    className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center border text-[11px] font-bold ${
                      step.status === "done"
                        ? "bg-[#16845B] border-[#16845B] text-white"
                        : step.status === "current"
                        ? "bg-[#D99A18] border-[#D99A18] text-white animate-pulse"
                        : "bg-white border-[#CBD5E1] text-[#64748B]"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <p className={`font-bold ${step.status === "done" ? "text-[#082D4D]" : "text-[#64748B]"}`}>
                      {step.label}
                    </p>
                    <p className="text-[10px] text-[#64748B]">{step.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
