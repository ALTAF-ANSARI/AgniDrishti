'use client';

import Link from 'next/link';
import { Shield, ExternalLink, MapPin, Radio, AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';

export default function PortalFooter() {
  return (
    <footer className="bg-[#082D4D] text-[#C5D8E8] border-t-4 border-[#07558A] mt-auto">
      {/* 4-Column Institutional Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: About AgniDrishti */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-[#07558A] border border-[#F4C542] flex items-center justify-center text-[#F4C542] font-black text-sm">
                अ
              </div>
              <div>
                <h3 className="text-white text-sm font-bold tracking-tight">AgniDrishti (अग्निदृष्टि)</h3>
                <span className="text-[10px] text-[#F4C542] font-semibold uppercase tracking-wider block">
                  Satellite-Based Environmental Monitoring & Incident Management
                </span>
              </div>
            </div>
            <p className="text-xs text-[#A5C6DF] leading-relaxed">
              An academic project prototype engineered for near-real-time detection of thermal anomalies, agricultural crop residue burning observation, and district incident workflow tracking across Punjab, India.
            </p>
            <div className="text-[11px] text-[#8BB7D8] pt-1">
              <span className="font-semibold text-white">Jurisdiction:</span> Punjab (29.5°N - 32.5°N, 73.8°E - 76.9°E)
            </div>
            <div className="pt-2 text-[11px] text-[#F4C542] font-medium border-t border-[#123E66]">
              AgniDrishti is an academic project prototype and is not an official government portal.
            </div>
          </div>

          {/* Column 2: Monitoring Services */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider border-b border-[#123E66] pb-2 mb-3">
              Monitoring Services
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/map" className="hover:text-[#F4C542] transition-colors flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#F4C542]" />
                  <span>Interactive Satellite GIS Map</span>
                </Link>
              </li>
              <li>
                <Link href="/observations" className="hover:text-[#F4C542] transition-colors flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-[#79E2A8]" />
                  <span>VIIRS Thermal Anomaly Observations</span>
                </Link>
              </li>
              <li>
                <Link href="/api/satellite/status" target="_blank" className="hover:text-[#F4C542] transition-colors flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-[#8BB7D8]" />
                  <span>NASA FIRMS Pipeline Telemetry</span>
                </Link>
              </li>
              <li>
                <Link href="/districts" className="hover:text-[#F4C542] transition-colors flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#A5C6DF]" />
                  <span>23 Punjab District Jurisdictions</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Field Operations */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider border-b border-[#123E66] pb-2 mb-3">
              Field Operations
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/incidents" className="hover:text-[#F4C542] transition-colors flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#F4C542]" />
                  <span>Incident Registry & Escalation</span>
                </Link>
              </li>
              <li>
                <Link href="/assignments" className="hover:text-[#F4C542] transition-colors flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#79E2A8]" />
                  <span>Ground Inspection Queue</span>
                </Link>
              </li>
              <li>
                <Link href="/reviews" className="hover:text-[#F4C542] transition-colors flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#8BB7D8]" />
                  <span>Human Verification Workflow</span>
                </Link>
              </li>
              <li>
                <Link href="/analytics" className="hover:text-[#F4C542] transition-colors flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#A5C6DF]" />
                  <span>Seasonal FRP Trend Analytics</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Data Attributions & Disclaimers */}
          <div className="space-y-3">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider border-b border-[#123E66] pb-2 mb-1">
              Data Attribution & Policy
            </h4>
            <div className="bg-[#061443] p-3 rounded border border-[#123E66] text-[11px] text-[#A5C6DF] space-y-1.5">
              <p>
                <strong className="text-white">Orbital Data:</strong> NASA FIRMS VIIRS 375m active fire data (VIIRS_NOAA20_NRT / VIIRS_SNPP_NRT).
              </p>
              <p>
                <strong className="text-white">Cartography:</strong> &copy; OpenStreetMap contributors.
              </p>
              <p className="text-[#F4C542] text-[10px] pt-1">
                Notice: Satellite observations represent thermal anomalies, not confirmed stubble fires. Field verification is required.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright, Disclaimers, Academic Notice */}
        <div className="mt-8 pt-6 border-t border-[#123E66] flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-[#8BB7D8]">
          <div className="text-center md:text-left space-y-1">
            <div>
              &copy; {new Date().getFullYear()} AgniDrishti (अग्निदृष्टि). All rights reserved. Environmental Geospatial Intelligence.
            </div>
            <div className="text-[#F4C542] font-medium">
              AgniDrishti is an academic project prototype and is not an official government portal.
            </div>
          </div>
          <div className="flex items-center gap-4 text-[#A5C6DF]">
            <Link href="/reports" className="hover:text-white transition-colors">Privacy Policy</Link>
            <span>•</span>
            <Link href="/reports" className="hover:text-white transition-colors">Terms of Service</Link>
            <span>•</span>
            <Link href="/reports" className="hover:text-white transition-colors">Hyperlinking Policy</Link>
            <span>•</span>
            <Link href="/reports" className="hover:text-white transition-colors">Academic Prototype Disclaimers</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
