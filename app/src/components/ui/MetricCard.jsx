import { DemoBadge } from "./Badge";

export function MetricCard({ title, value, subtitle, icon: Icon, trend, trendUp, isDemo = true }) {
  return (
    <div className="relative overflow-hidden rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs hover:border-[#07558A] hover:shadow-md transition-all">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider">{title}</p>
          <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#082D4D] tracking-tight">{value}</h3>
        </div>
        <div className="flex flex-col items-end gap-2">
          {Icon && (
            <div className="p-2.5 rounded-lg bg-[#EAF2F8] border border-[#C5D8E8] text-[#07558A]">
              <Icon className="w-5 h-5" />
            </div>
          )}
          {isDemo && <DemoBadge />}
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
          {subtitle && <span className="text-[#64748B] font-medium">{subtitle}</span>}
          {trend && (
            <span className={`font-bold flex items-center gap-1 ${trendUp ? "text-[#16845B]" : "text-[#D99A18]"}`}>
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
