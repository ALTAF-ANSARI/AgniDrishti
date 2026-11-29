'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Bell, Search, MapPin, ShieldAlert } from "lucide-react";
import { DemoBadge } from "../ui/Badge";

export function Navbar({ onOpenSidebar }) {
  const pathname = usePathname();

  // Compute breadcrumb from current path
  const segments = pathname.split("/").filter(Boolean);
  const title = segments.length > 0
    ? segments[0].charAt(0).toUpperCase() + segments[0].slice(1).replace("-", " ")
    : "Dashboard";

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#101A14]/90 backdrop-blur-md border-b border-[#1F3327] px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="lg:hidden p-2 rounded-lg text-[#9CAFA1] hover:text-white hover:bg-[#142019] transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-[11px] text-[#9CAFA1]">
            <span>AgniDrishti</span>
            <span>/</span>
            <span className="text-emerald-400 font-medium capitalize">{title}</span>
          </div>
          <h1 className="text-base sm:text-lg font-bold text-[#F1F5F2] tracking-tight">{title}</h1>
        </div>
      </div>

      {/* Center: Search Interface */}
      <div className="hidden md:flex items-center max-w-sm w-full mx-4">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-[#9CAFA1] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search hotspots, incidents, districts..."
            className="w-full bg-[#142019] border border-[#1F3327] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#F1F5F2] placeholder-[#9CAFA1]/60 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      {/* Right: Region Badge, Alerts & Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Jurisdiction Pill */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#142019] border border-[#1F3327] text-xs text-[#9CAFA1]">
          <MapPin className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-medium text-[#F1F5F2]">Punjab, IN</span>
        </div>

        {/* Global Demo Indicator */}
        <DemoBadge />

        {/* Notifications Icon with Badge */}
        <Link
          href="/notifications"
          className="relative p-2 rounded-lg text-[#9CAFA1] hover:text-[#F1F5F2] hover:bg-[#142019] border border-transparent hover:border-[#1F3327] transition-colors"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </Link>

        {/* User Mini Avatar */}
        <Link
          href="/profile"
          className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-[#1F3327]"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-700 to-green-500 text-[#0B120E] font-bold text-xs flex items-center justify-center shadow-sm">
            MS
          </div>
          <div className="hidden xl:block text-left">
            <p className="text-xs font-semibold text-[#F1F5F2] leading-tight">Dr. M. Singh</p>
            <p className="text-[10px] text-emerald-400/90 leading-tight">Sangrur DAO</p>
          </div>
        </Link>
      </div>
    </header>
  );
}
