export function StatusBadge({ status }) {
  const styles = {
    REPORTED: "bg-blue-50 text-[#07558A] border-[#93C5FD]",
    ASSIGNED: "bg-amber-50 text-[#D99A18] border-[#FCD34D]",
    UNDER_INVESTIGATION: "bg-purple-50 text-purple-700 border-purple-200",
    VERIFIED_BURNING: "bg-red-50 text-[#B42318] border-red-200",
    VERIFIED_FALSE_ALARM: "bg-slate-100 text-slate-700 border-slate-300",
    RESOLVED: "bg-emerald-50 text-[#16845B] border-emerald-200",
    REJECTED: "bg-zinc-100 text-zinc-600 border-zinc-300",
    ACTIVE: "bg-amber-50 text-[#D99A18] border-[#FCD34D]",
    COMPLETED: "bg-emerald-50 text-[#16845B] border-emerald-200",
    HIGH: "bg-red-50 text-[#B42318] border-red-300",
    NOMINAL: "bg-amber-50 text-[#D99A18] border-[#FCD34D]",
    LOW: "bg-emerald-50 text-[#16845B] border-emerald-300",
    CRITICAL: "bg-red-100 text-[#B42318] border-red-400 font-bold",
  };

  const labels = {
    REPORTED: "Reported",
    ASSIGNED: "Assigned",
    UNDER_INVESTIGATION: "Under Investigation",
    VERIFIED_BURNING: "Confirmed Burning",
    VERIFIED_FALSE_ALARM: "False Alarm",
    RESOLVED: "Resolved",
    REJECTED: "Rejected",
    ACTIVE: "Active",
    COMPLETED: "Completed",
    HIGH: "High",
    NOMINAL: "Nominal",
    LOW: "Low",
    CRITICAL: "Critical",
  };

  const currentStyle = styles[status] || "bg-gray-100 text-gray-700 border-gray-300";
  const label = labels[status] || status;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${currentStyle}`}>
      {label}
    </span>
  );
}

export function DemoBadge({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10px] font-black tracking-wider uppercase bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B] shadow-xs ${className}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
      DEMO DATA
    </span>
  );
}

export function DemoCaseBadge({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10px] font-black tracking-wider uppercase bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B] shadow-xs ${className}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
      DEMO CASE
    </span>
  );
}

export function LiveBadge({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10px] font-black tracking-wider uppercase bg-[#DCFCE7] text-[#166534] border border-[#22C55E] shadow-xs ${className}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse" />
      LIVE SATELLITE
    </span>
  );
}

export function UnverifiedDistrictBadge({ className = "" }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1] ${className}`}>
      District Unverified
    </span>
  );
}
