'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight, Lock, Mail } from "lucide-react";
import { DemoBadge } from "@/components/ui/Badge";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("district.sangrur@agnidrishti.gov.in");
  const [password, setPassword] = useState("Password123!");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    router.push("/dashboard");
  };

  const handleRoleSelect = (selectedEmail) => {
    setEmail(selectedEmail);
    setPassword("Password123!");
  };

  return (
    <div className="min-h-screen bg-[#F3F6F9] text-[#152E45] flex flex-col items-center justify-center p-4">
      {/* Top Masthead Mini Banner */}
      <div className="max-w-md w-full space-y-6">
        <div className="text-center space-y-2">
          {/* Insignia */}
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-[#082D4D] text-[#F4C542] border-2 border-[#F4C542] shadow-lg mb-2">
            <svg
              viewBox="0 0 64 64"
              className="w-10 h-10"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <ellipse cx="32" cy="32" rx="28" ry="11" stroke="#F4C542" strokeWidth="1.5" strokeDasharray="3 3" transform="rotate(-25 32 32)" />
              <path
                d="M32 10C32 10 21 24 21 34C21 40.075 25.925 45 32 45C38.075 45 43 40.075 43 34C43 24 32 10 32 10Z"
                fill="#F4C542"
              />
              <circle cx="32" cy="34" r="3" fill="#B42318" />
            </svg>
          </div>

          <div className="text-[11px] font-bold uppercase tracking-widest text-[#07558A]">
            अग्निदृष्टि • AgniDrishti
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-[#082D4D]">
            AGNI DRISHTI PORTAL
          </h1>

          <p className="text-xs text-[#64748B]">
            Punjab Satellite-Based Environmental Intelligence System
          </p>

          <div className="pt-1 flex justify-center">
            <DemoBadge />
          </div>
        </div>

        {/* Login Form Card */}
        <div className="rounded-lg bg-white border border-[#D8E1E9] p-6 sm:p-8 shadow-md space-y-5">
          <div className="text-center pb-3 border-b border-[#E2E8F0]">
            <h2 className="text-sm font-bold text-[#082D4D] uppercase tracking-wider">
              Institutional Access Sign In
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Satellite-Based Environmental Monitoring & Incident Management
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-[#64748B] font-bold flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#07558A]" />
                <span>Authorized Email Address</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@agnidrishti.gov.in"
                className="w-full bg-white border border-[#CBD5E1] rounded px-3.5 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[#64748B] font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#07558A]" />
                  <span>Password</span>
                </label>
                <span className="text-[10px] text-[#64748B] font-medium">Evaluation Prefilled</span>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border border-[#CBD5E1] rounded pl-3.5 pr-10 py-2 text-xs text-[#152E45] focus:outline-none focus:border-[#07558A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#082D4D]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-2.5 rounded bg-[#07558A] hover:bg-[#082D4D] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs"
            >
              <span>Access Institutional Command Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Role Switcher */}
          <div className="pt-4 border-t border-[#E2E8F0] space-y-2">
            <p className="text-[11px] text-[#64748B] font-bold text-center">
              Evaluation Credentials:
            </p>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => handleRoleSelect("district.sangrur@agnidrishti.gov.in")}
                className="px-3 py-1.5 rounded bg-[#FAFBFD] hover:bg-[#EAF2F8] text-left border border-[#D8E1E9] text-[11px] flex items-center justify-between transition-colors"
              >
                <span className="text-[#082D4D] font-bold">District Officer (Sangrur)</span>
                <span className="text-[#07558A] font-mono text-[10px]">DAO Desk</span>
              </button>
              <button
                type="button"
                onClick={() => handleRoleSelect("admin@agnidrishti.gov.in")}
                className="px-3 py-1.5 rounded bg-[#FAFBFD] hover:bg-[#EAF2F8] text-left border border-[#D8E1E9] text-[11px] flex items-center justify-between transition-colors"
              >
                <span className="text-[#082D4D] font-bold">State Administrator Desk</span>
                <span className="text-[#07558A] font-mono text-[10px]">Full Admin</span>
              </button>
              <button
                type="button"
                onClick={() => handleRoleSelect("flying.squad1@agnidrishti.gov.in")}
                className="px-3 py-1.5 rounded bg-[#FAFBFD] hover:bg-[#EAF2F8] text-left border border-[#D8E1E9] text-[11px] flex items-center justify-between transition-colors"
              >
                <span className="text-[#082D4D] font-bold">Field Flying Squad 1</span>
                <span className="text-[#07558A] font-mono text-[10px]">Ground Squad</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Legal & Regional Disclaimer */}
        <div className="text-center text-[11px] text-[#64748B] space-y-1">
          <p className="font-semibold text-[#082D4D]">Satellite-Based Environmental Monitoring & Incident Management</p>
          <p className="text-[#D99A18] font-medium">AgniDrishti is an academic project prototype and is not an official government portal.</p>
          <p>Satellite observation telemetry powered by NASA EOSDIS FIRMS (VIIRS 375m)</p>
        </div>
      </div>
    </div>
  );
}

