'use client';

import { useState } from "react";
import { Save, Sliders, Database, Bell } from "lucide-react";
import { DemoBadge } from "@/components/ui/Badge";

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8E1E9] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#082D4D]">System & Sensor Configuration</h2>
            <DemoBadge />
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Tune NASA FIRMS ingestion parameters, coordinate bounds, and administrative alert thresholds.
          </p>
        </div>

        {saved && (
          <span className="text-xs font-bold text-[#16845B] bg-[#DCFCE7] border border-[#22C55E] px-3 py-1.5 rounded-md animate-in fade-in">
            Preferences saved successfully!
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Geographic Bounding Box */}
        <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
            <Sliders className="w-4 h-4 text-[#07558A]" />
            <h3 className="text-sm font-bold text-[#082D4D]">Punjab Geographical Spatial Filter</h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-[#64748B] font-semibold">Min Longitude (West)</label>
              <input
                type="text"
                defaultValue="73.80° E"
                disabled
                className="w-full bg-[#F3F6F9] border border-[#CBD5E1] rounded px-3 py-2 text-[#152E45] font-mono font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[#64748B] font-semibold">Min Latitude (South)</label>
              <input
                type="text"
                defaultValue="29.50° N"
                disabled
                className="w-full bg-[#F3F6F9] border border-[#CBD5E1] rounded px-3 py-2 text-[#152E45] font-mono font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[#64748B] font-semibold">Max Longitude (East)</label>
              <input
                type="text"
                defaultValue="76.90° E"
                disabled
                className="w-full bg-[#F3F6F9] border border-[#CBD5E1] rounded px-3 py-2 text-[#152E45] font-mono font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[#64748B] font-semibold">Max Latitude (North)</label>
              <input
                type="text"
                defaultValue="32.50° N"
                disabled
                className="w-full bg-[#F3F6F9] border border-[#CBD5E1] rounded px-3 py-2 text-[#152E45] font-mono font-bold"
              />
            </div>
          </div>
        </div>

        {/* Monitoring & Escalation Rules */}
        <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
            <Database className="w-4 h-4 text-[#07558A]" />
            <h3 className="text-sm font-bold text-[#082D4D]">Automated Escalation Thresholds</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[#64748B] font-semibold">Auto-Escalation FRP Threshold (MW)</label>
              <input
                type="number"
                defaultValue={20}
                className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-2 text-[#152E45] font-bold"
              />
              <p className="text-[10px] text-[#64748B]">Observations exceeding this FRP auto-create a Suspected Incident.</p>
            </div>

            <div className="space-y-1">
              <label className="text-[#64748B] font-semibold">NASA FIRMS Ingestion Frequency</label>
              <select defaultValue="3hours" className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-2 text-[#152E45] font-semibold">
                <option value="1hour">Every 1 Hour (Active Harvest Season)</option>
                <option value="3hours">Every 3 Hours (Standard Operational)</option>
                <option value="6hours">Every 6 Hours (Off-Peak Period)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="rounded-lg bg-white border border-[#D8E1E9] p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
            <Bell className="w-4 h-4 text-[#07558A]" />
            <h3 className="text-sm font-bold text-[#082D4D]">Advisory Alert Broadcast Preferences</h3>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded border-[#CBD5E1] text-[#07558A]" />
              <span className="text-[#152E45] font-medium">Instant SMS dispatch to Field Flying Squads on High FRP Detections (&gt; 40 MW)</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded border-[#CBD5E1] text-[#07558A]" />
              <span className="text-[#152E45] font-medium">Daily 18:00 IST Executive Summary Dossier to District Magistrate Desk</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#07558A] hover:bg-[#082D4D] text-white font-bold text-xs shadow-xs"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
}
