'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  ChevronDown,
  Search,
  Home,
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
  ExternalLink,
} from 'lucide-react';

const MENU_STRUCTURE = [
  {
    title: 'HOME',
    href: '/dashboard',
    dropdown: [
      { name: 'Dashboard Overview', href: '/dashboard', description: 'Central operational monitoring center' },
      { name: 'Portal Summary', href: '/dashboard#overview', description: 'Real-time telemetry and state counts' },
    ],
  },
  {
    title: 'MONITORING',
    href: '/map',
    dropdown: [
      { name: 'Interactive Satellite Map', href: '/map', description: 'Geospatial Punjab GIS with thermal markers' },
      { name: 'Thermal Hotspot Observations', href: '/observations', description: 'VIIRS satellite detection telemetry records' },
      { name: 'Satellite Pipeline Status', href: '/api/satellite/status', external: true, description: 'Live NASA FIRMS sync & orbital diagnostics' },
      { name: 'Audit Ingestion Stream', href: '/observations', description: 'Idempotent sensor fingerprint logs' },
    ],
  },
  {
    title: 'OPERATIONS',
    href: '/incidents',
    dropdown: [
      { name: 'Incident Registry', href: '/incidents', description: 'Suspected and verified crop-burning cases' },
      { name: 'Officer Assignments', href: '/assignments', description: 'Field task allocation & investigation queue' },
      { name: 'Field Inspection Reviews', href: '/reviews', description: 'Human verification & evidence approval' },
      { name: 'Active Case: INC-2026-8841', href: '/incidents/INC-2026-8841', description: 'Current ground investigation in Sangrur' },
    ],
  },
  {
    title: 'DISTRICTS',
    href: '/districts',
    dropdown: [
      { name: '23 Punjab Jurisdictions', href: '/districts', description: 'Administrative boundary directory' },
      { name: 'District Officer Directory', href: '/districts', description: 'Authorized agricultural field officers' },
    ],
  },
  {
    title: 'INTELLIGENCE',
    href: '/analytics',
    dropdown: [
      { name: 'Analytics & Trends', href: '/analytics', description: 'FRP intensity and temporal burning metrics' },
      { name: 'Compliance Reports', href: '/reports', description: 'Audit trail and official documentation' },
    ],
  },
  {
    title: 'ADMINISTRATION',
    href: '/settings',
    dropdown: [
      { name: 'User Management', href: '/users', description: 'Role-based access control and security' },
      { name: 'Emergency Alerts', href: '/notifications', description: 'High-FRP automated warning broadcasts' },
      { name: 'Portal Configuration', href: '/settings', description: 'FIRMS thresholds & system parameters' },
      { name: 'Officer Profile', href: '/profile', description: 'Logged in as Dr. Manpreet Singh (DAO)' },
      { name: 'Sign Out', href: '/login', description: 'Terminate administrative session' },
    ],
  },
];

export default function PortalNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const timeoutRef = useRef(null);

  const handleMouseEnter = (index) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setOpenDropdown(index);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <nav className="bg-[#07558A] border-b border-[#053F67] sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between h-12">
          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center space-x-1">
            {MENU_STRUCTURE.map((item, idx) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/dashboard' && pathname.startsWith(item.href));
              const isDropdownOpen = openDropdown === idx;

              return (
                <div
                  key={item.title}
                  className="relative"
                  onMouseEnter={() => handleMouseEnter(idx)}
                  onMouseLeave={handleMouseLeave}
                >
                  <Link
                    href={item.href}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold tracking-wide rounded-t transition-colors ${
                      isActive
                        ? 'bg-[#082D4D] text-[#F4C542] border-b-2 border-[#F4C542]'
                        : isDropdownOpen
                        ? 'bg-[#064470] text-white'
                        : 'text-white hover:bg-[#0966A5] hover:text-[#F4C542]'
                    }`}
                  >
                    <span>{item.title}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isDropdownOpen ? 'rotate-180 text-[#F4C542]' : 'opacity-80'
                      }`}
                    />
                  </Link>

                  {/* Dropdown Menu */}
                  {isDropdownOpen && (
                    <div className="absolute left-0 top-full w-72 bg-[#082D4D] border-2 border-[#0A649B] shadow-2xl rounded-b-md overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                      <div className="py-1">
                        {item.dropdown.map((subItem) => {
                          const isSubActive = pathname === subItem.href;

                          return subItem.external ? (
                            <a
                              key={subItem.name}
                              href={subItem.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block px-4 py-2.5 hover:bg-[#07558A] transition-colors border-b border-[#123E66] last:border-0"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-white flex items-center gap-1">
                                  {subItem.name}
                                  <ExternalLink className="w-3 h-3 text-[#F4C542]" />
                                </span>
                              </div>
                              <p className="text-[10px] text-[#A5C6DF] mt-0.5">{subItem.description}</p>
                            </a>
                          ) : (
                            <Link
                              key={subItem.name}
                              href={subItem.href}
                              onClick={() => setOpenDropdown(null)}
                              className={`block px-4 py-2.5 transition-colors border-b border-[#123E66] last:border-0 ${
                                isSubActive
                                  ? 'bg-[#07558A] text-[#F4C542]'
                                  : 'hover:bg-[#07558A] text-white hover:text-[#F4C542]'
                              }`}
                            >
                              <span className="text-xs font-semibold block">{subItem.name}</span>
                              <p className="text-[10px] text-[#A5C6DF] mt-0.5">{subItem.description}</p>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: Quick Search Box & Notifications */}
          <div className="flex items-center gap-3">
            {/* Embedded Search Box */}
            <div className="relative hidden md:block w-56 lg:w-64">
              <Search className="w-3.5 h-3.5 text-[#A5C6DF] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search portal records..."
                className="w-full bg-[#053F67] border border-[#0A649B] rounded pl-8 pr-3 py-1 text-xs text-white placeholder-[#8BB7D8] focus:outline-none focus:bg-[#082D4D] focus:border-[#F4C542]"
              />
            </div>

            {/* Notification Alert Bell */}
            <Link
              href="/notifications"
              className="relative p-1.5 rounded text-white hover:bg-[#0966A5] transition-colors"
              title="Official Advisories & Alerts"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#F4C542] animate-ping" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#F4C542]" />
            </Link>

            {/* Officer Profile Badge */}
            <Link
              href="/profile"
              className="hidden sm:flex items-center gap-2 pl-3 border-l border-[#0966A5] text-white hover:text-[#F4C542] transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-[#F4C542] text-[#082D4D] font-black text-xs flex items-center justify-center shadow">
                MS
              </div>
              <div className="text-left text-[11px] leading-tight">
                <span className="font-bold block">Dr. M. Singh</span>
                <span className="text-[#C5D8E8] text-[9px]">Sangrur DAO</span>
              </div>
            </Link>

            {/* Mobile Hamburger Toggle Button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-1.5 rounded text-white hover:bg-[#0966A5] transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#082D4D] border-t border-[#0A649B] px-4 py-3 space-y-3 animate-in slide-in-from-top-2 duration-150 max-h-[80vh] overflow-y-auto">
          {/* Mobile Search */}
          <div className="relative w-full pb-2 border-b border-[#123E66]">
            <Search className="w-3.5 h-3.5 text-[#A5C6DF] absolute left-3 top-3 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hotspots, incidents, districts..."
              className="w-full bg-[#053F67] border border-[#0A649B] rounded pl-8 pr-3 py-1.5 text-xs text-white placeholder-[#8BB7D8]"
            />
          </div>

          {MENU_STRUCTURE.map((item) => (
            <div key={item.title} className="border-b border-[#123E66] pb-2 last:border-0">
              <Link
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-xs font-bold text-[#F4C542] tracking-wider uppercase block mb-1.5 hover:underline"
              >
                {item.title}
              </Link>
              <div className="pl-3 space-y-1">
                {item.dropdown.map((subItem) => (
                  <Link
                    key={subItem.name}
                    href={subItem.href}
                    onClick={() => setMobileOpen(false)}
                    className="block text-xs text-[#C5D8E8] hover:text-white py-0.5"
                  >
                    • {subItem.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}

          {/* User Signout Link in Mobile */}
          <div className="pt-2 flex items-center justify-between text-xs">
            <span className="text-[#A5C6DF]">Logged in: Dr. M. Singh (DAO)</span>
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="text-[#FF8A80] hover:underline font-semibold"
            >
              Sign Out
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
