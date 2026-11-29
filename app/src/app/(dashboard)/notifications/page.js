'use client';

import { useState } from "react";
import { Bell, Flame, ClipboardCheck, FileCheck2, Radio, CheckCheck } from "lucide-react";
import { DemoBadge } from "@/components/ui/Badge";
import { DEMO_NOTIFICATIONS } from "@/lib/demoData";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);
  const [filter, setFilter] = useState("ALL");

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const filtered = notifications.filter((n) => {
    if (filter === "UNREAD") return !n.read;
    return true;
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8E1E9] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#082D4D]">Operational Advisories & Notifications</h2>
            <DemoBadge />
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Real-time alerts of satellite thermal triggers, flying squad allocations, and review milestones across Punjab.
          </p>
        </div>

        <button
          onClick={markAllRead}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-white border border-[#CBD5E1] hover:bg-[#EAF2F8] text-xs font-bold text-[#07558A] transition-colors shadow-xs"
        >
          <CheckCheck className="w-4 h-4" />
          <span>Mark All Read</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setFilter("ALL")}
          className={`px-3 py-1.5 rounded text-xs font-bold transition-colors ${
            filter === "ALL"
              ? "bg-[#07558A] text-white shadow-xs"
              : "text-[#64748B] bg-white border border-[#CBD5E1] hover:bg-[#EAF2F8]"
          }`}
        >
          All Alerts ({notifications.length})
        </button>
        <button
          onClick={() => setFilter("UNREAD")}
          className={`px-3 py-1.5 rounded text-xs font-bold transition-colors ${
            filter === "UNREAD"
              ? "bg-[#07558A] text-white shadow-xs"
              : "text-[#64748B] bg-white border border-[#CBD5E1] hover:bg-[#EAF2F8]"
          }`}
        >
          Unread ({notifications.filter((n) => !n.read).length})
        </button>
      </div>

      {/* Notifications Cards Stack */}
      <div className="space-y-3">
        {filtered.map((notif) => {
          const iconMap = {
            CRITICAL_HOTSPOT: Flame,
            ASSIGNMENT: ClipboardCheck,
            REVIEW_DECISION: FileCheck2,
            SYSTEM: Radio,
          };
          const Icon = iconMap[notif.type] || Bell;

          return (
            <div
              key={notif.id}
              className={`p-4 rounded-lg border transition-all flex items-start gap-3.5 ${
                notif.read
                  ? "bg-white border-[#D8E1E9] opacity-80"
                  : "bg-white border-[#07558A] shadow-xs"
              }`}
            >
              <div className="p-2 rounded-md bg-[#EAF2F8] border border-[#C5D8E8] text-[#07558A] mt-0.5">
                <Icon className="w-4 h-4" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-[#082D4D]">{notif.title}</h4>
                  <span className="text-[10px] text-[#64748B] font-mono">{notif.time}</span>
                </div>
                <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{notif.message}</p>
              </div>

              {!notif.read && (
                <span className="w-2.5 h-2.5 rounded-full bg-[#16845B] flex-shrink-0 mt-2" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
