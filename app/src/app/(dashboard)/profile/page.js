'use client';

import { MapPin, Mail, Phone } from "lucide-react";
import { DemoBadge } from "@/components/ui/Badge";

export default function ProfilePage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8E1E9] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#082D4D]">Officer Administrative Profile</h2>
            <DemoBadge />
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Designated environmental nodal officer identity and jurisdictional credentials for Punjab.
          </p>
        </div>
      </div>

      {/* Main Profile Identity Card */}
      <div className="rounded-lg bg-white border border-[#D8E1E9] p-6 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="w-20 h-20 rounded-xl bg-[#082D4D] text-[#F4C542] font-black text-2xl flex items-center justify-center shadow-md flex-shrink-0 border-2 border-[#F4C542]">
          MS
        </div>

        <div className="space-y-2 text-center sm:text-left flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <h3 className="text-lg font-extrabold text-[#082D4D]">Dr. Manpreet Singh</h3>
            <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-[#EAF2F8] text-[#07558A] border border-[#C5D8E8] w-fit mx-auto sm:mx-0">
              District Nodal Officer
            </span>
          </div>

          <p className="text-xs text-[#64748B]">
            District Agriculture Officer (DAO) Desk • Satellite-Based Environmental Monitoring & Incident Management
          </p>
          <p className="text-[10px] text-[#D99A18] font-medium">
            AgniDrishti is an academic project prototype and is not an official government portal.
          </p>

          <div className="pt-2 flex flex-wrap justify-center sm:justify-start gap-4 text-xs text-[#64748B]">
            <span className="flex items-center gap-1.5 text-[#082D4D] font-bold">
              <MapPin className="w-3.5 h-3.5 text-[#07558A]" />
              District Sangrur
            </span>
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#07558A]" />
              district.sangrur@agnidrishti.gov.in
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#07558A]" />
              +91 1672 230491
            </span>
          </div>
        </div>
      </div>

      {/* Activity Timeline / Jurisdictional Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg bg-white border border-[#D8E1E9] shadow-xs space-y-1">
          <p className="text-xs text-[#64748B] font-semibold">Active Hotspots Monitored</p>
          <p className="text-2xl font-extrabold text-[#082D4D]">48 Cases</p>
          <p className="text-[11px] text-[#07558A] font-bold">Sangrur Jurisdiction</p>
        </div>
        <div className="p-4 rounded-lg bg-white border border-[#D8E1E9] shadow-xs space-y-1">
          <p className="text-xs text-[#64748B] font-semibold">Cases Ground-Verified</p>
          <p className="text-2xl font-extrabold text-[#082D4D]">32 Cases</p>
          <p className="text-[11px] text-[#16845B] font-bold">100% compliance SLA</p>
        </div>
        <div className="p-4 rounded-lg bg-white border border-[#D8E1E9] shadow-xs space-y-1">
          <p className="text-xs text-[#64748B] font-semibold">Active Flying Squads</p>
          <p className="text-2xl font-extrabold text-[#082D4D]">4 Squads</p>
          <p className="text-[11px] text-[#07558A] font-bold">Deployed across tehsils</p>
        </div>
      </div>
    </div>
  );
}
