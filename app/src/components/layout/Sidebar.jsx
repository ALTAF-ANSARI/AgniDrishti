'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Flame,
  LayoutDashboard,
  Map,
  Radio,
  AlertTriangle,
  ClipboardCheck,
  FileCheck2,
  Building2,
  BarChart3,
  FileText,
  Users,
  Bell,
  Settings,
  User,
  LogOut,
  X,
} from "lucide-react";

export const NAV_GROUPS = [
  {
    title: "OVERVIEW",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "MONITORING",
    items: [
      { name: "Satellite Map", href: "/map", icon: Map },
      { name: "Observations", href: "/observations", icon: Radio },
      { name: "Incidents", href: "/incidents", icon: AlertTriangle },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      { name: "Assignments", href: "/assignments", icon: ClipboardCheck },
      { name: "Reviews", href: "/reviews", icon: FileCheck2 },
      { name: "Districts", href: "/districts", icon: Building2 },
    ],
  },
  {
    title: "INTELLIGENCE",
    items: [
      { name: "Analytics", href: "/analytics", icon: BarChart3 },
      { name: "Reports", href: "/reports", icon: FileText },
    ],
  },
  {
    title: "ADMINISTRATION",
    items: [
      { name: "Users", href: "/users", icon: Users },
      { name: "Notifications", href: "/notifications", icon: Bell },
      { name: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export function Sidebar({ isOpen, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#101A14] border-r border-[#1F3327] flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#1F3327]">
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center text-[#0B120E] shadow-md shadow-emerald-950">
              <Flame className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-[#F1F5F2] group-hover:text-emerald-400 transition-colors">
                  AgniDrishti
                </span>
                <span className="text-[9px] font-bold px-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  PB
                </span>
              </div>
              <p className="text-[10px] text-[#9CAFA1] tracking-wider uppercase font-medium">
                Environmental Intelligence
              </p>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-[#9CAFA1] hover:text-[#F1F5F2] hover:bg-[#142019]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {NAV_GROUPS.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              <p className="px-3 text-[10px] font-semibold text-[#9CAFA1]/70 uppercase tracking-wider">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                        isActive
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold shadow-sm"
                          : "text-[#9CAFA1] hover:text-[#F1F5F2] hover:bg-[#142019] border border-transparent"
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? "text-emerald-400" : "text-[#9CAFA1]"}`} />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* User Profile & Logout Bottom Bar */}
        <div className="p-3 border-t border-[#1F3327] bg-[#0E1611]/60 space-y-1">
          <Link
            href="/profile"
            onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              pathname === "/profile"
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                : "text-[#9CAFA1] hover:text-[#F1F5F2] hover:bg-[#142019]"
            }`}
          >
            <div className="w-7 h-7 rounded-full bg-emerald-950 border border-emerald-700/50 flex items-center justify-center text-emerald-300 font-bold text-[11px]">
              MS
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#F1F5F2] truncate">Dr. Manpreet Singh</p>
              <p className="text-[10px] text-[#9CAFA1] truncate">District Officer (Sangrur)</p>
            </div>
          </Link>

          <Link
            href="/login"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-rose-400/90 hover:text-rose-300 hover:bg-rose-950/20 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
