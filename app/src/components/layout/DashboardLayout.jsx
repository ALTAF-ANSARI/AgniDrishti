'use client';

import PortalUtilityBar from '@/components/portal/PortalUtilityBar';
import PortalMasthead from '@/components/portal/PortalMasthead';
import PortalNavbar from '@/components/portal/PortalNavbar';
import PortalTicker from '@/components/portal/PortalTicker';
import PortalFooter from '@/components/portal/PortalFooter';

export function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F3F6F9] text-[#152E45] overflow-x-hidden">
      {/* 1. Institutional Top Utility Bar */}
      <PortalUtilityBar />

      {/* 2. Institutional Masthead Banner */}
      <PortalMasthead />

      {/* 3. Primary Horizontal Navigation Bar */}
      <PortalNavbar />

      {/* 4. Official Monitoring Announcements & Ticker */}
      <PortalTicker />

      {/* 5. Main Content Surface */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* 6. Institutional Multi-Column Footer */}
      <PortalFooter />
    </div>
  );
}

export default DashboardLayout;
