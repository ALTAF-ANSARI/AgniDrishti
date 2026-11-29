'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Volume2, Globe, Clock, ShieldCheck } from 'lucide-react';

export default function PortalUtilityBar() {
  const [currentTime, setCurrentTime] = useState('');
  const [fontSizeLevel, setFontSizeLevel] = useState(1); // 0 = A-, 1 = A, 2 = A+
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options = {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      };
      setCurrentTime(`${now.toLocaleString('en-IN', options)} IST`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleFontSize = (level) => {
    setFontSizeLevel(level);
    if (typeof document !== 'undefined') {
      if (level === 0) document.documentElement.style.fontSize = '14px';
      else if (level === 2) document.documentElement.style.fontSize = '18px';
      else document.documentElement.style.fontSize = '16px';
    }
  };

  return (
    <div className="bg-[#1D5077] text-[#EAF2F8] border-b border-[#0A3D63] text-xs py-1.5 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-2">
        {/* Left Links */}
        <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-[11px]">
          {/* Skip link */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:inline-block focus:bg-[#F4C542] focus:text-[#082D4D] focus:px-2 focus:py-0.5 focus:font-bold rounded"
          >
            Skip to Main Content
          </a>

          {/* Language Switcher */}
          <div className="flex items-center gap-1 font-medium border-r border-[#2C6794] pr-3">
            <Globe className="w-3.5 h-3.5 text-[#F4C542]" />
            <button
              onClick={() => setLanguage('en')}
              className={`hover:text-[#F4C542] transition-colors ${language === 'en' ? 'font-bold text-white underline underline-offset-2' : 'text-[#C5D8E8]'}`}
            >
              English
            </button>
            <span className="text-[#6EA2CA]">|</span>
            <button
              onClick={() => setLanguage('hi')}
              className={`hover:text-[#F4C542] transition-colors ${language === 'hi' ? 'font-bold text-white underline underline-offset-2' : 'text-[#C5D8E8]'}`}
            >
              हिंदी
            </button>
          </div>

          <Link href="/districts" className="hover:text-[#F4C542] transition-colors text-[#C5D8E8]">
            Sitemap
          </Link>
          <span className="text-[#2C6794] hidden sm:inline">•</span>
          <Link href="/reports" className="hover:text-[#F4C542] transition-colors text-[#C5D8E8]">
            Accessibility
          </Link>
          <span className="text-[#2C6794] hidden sm:inline">•</span>
          <Link href="/notifications" className="hover:text-[#F4C542] transition-colors text-[#C5D8E8]">
            Help & Advisory
          </Link>
          <span className="text-[#2C6794] hidden sm:inline">•</span>
          <Link href="/profile" className="hover:text-[#F4C542] transition-colors text-[#C5D8E8]">
            Contact Us
          </Link>
        </div>

        {/* Right Tools: Font Size, Operational Status, Live Timestamp */}
        <div className="flex items-center flex-wrap gap-3 sm:gap-4 text-[11px] self-end md:self-auto">
          {/* Font Resizing Controls */}
          <div className="flex items-center gap-1 bg-[#154163] px-2 py-0.5 rounded border border-[#2C6794]">
            <span className="text-[10px] text-[#A5C6DF] mr-1">Text:</span>
            <button
              onClick={() => handleFontSize(0)}
              title="Decrease Font Size"
              className={`px-1.5 py-0.2 rounded hover:bg-[#1D5077] font-semibold ${fontSizeLevel === 0 ? 'text-[#F4C542] font-bold' : 'text-[#EAF2F8]'}`}
            >
              A-
            </button>
            <button
              onClick={() => handleFontSize(1)}
              title="Normal Font Size"
              className={`px-1.5 py-0.2 rounded hover:bg-[#1D5077] font-semibold ${fontSizeLevel === 1 ? 'text-[#F4C542] font-bold' : 'text-[#EAF2F8]'}`}
            >
              A
            </button>
            <button
              onClick={() => handleFontSize(2)}
              title="Increase Font Size"
              className={`px-1.5 py-0.2 rounded hover:bg-[#1D5077] font-semibold ${fontSizeLevel === 2 ? 'text-[#F4C542] font-bold' : 'text-[#EAF2F8]'}`}
            >
              A+
            </button>
          </div>

          {/* Operational Status Pill */}
          <div className="flex items-center gap-1.5 bg-[#082D4D] px-2.5 py-0.5 rounded-full border border-[#0A3D63] text-[10px] font-medium text-[#79E2A8]">
            <span className="w-2 h-2 rounded-full bg-[#16845B] animate-pulse" />
            <span className="font-semibold text-white">System:</span> Operational
          </div>

          {/* Live IST Timestamp */}
          <div className="hidden lg:flex items-center gap-1 text-[#C5D8E8] font-mono text-[10px]">
            <Clock className="w-3 h-3 text-[#F4C542]" />
            <span>{currentTime || 'Synchronizing IST...'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
