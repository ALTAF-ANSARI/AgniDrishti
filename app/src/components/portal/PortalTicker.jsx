'use client';

import { useState, useEffect } from 'react';
import { BellRing } from 'lucide-react';
import {
  buildTickerItems,
  deriveFeedAvailabilityStatus,
  deriveSyncStatus,
} from '@/lib/satelliteTelemetry';

const TONE_CLASSES = {
  green: {
    container: 'bg-[#082D4D] text-[#79E2A8] border-[#123E66]',
    dot: 'bg-[#16845B] animate-pulse',
  },
  amber: {
    container: 'bg-[#3B2606] text-[#FCD34D] border-[#92400E]',
    dot: 'bg-[#D97706]',
  },
  red: {
    container: 'bg-[#450A0A] text-[#FCA5A5] border-[#991B1B]',
    dot: 'bg-[#DC2626]',
  },
  neutral: {
    container: 'bg-[#1E293B] text-[#CBD5E1] border-[#334155]',
    dot: 'bg-[#94A3B8]',
  },
};

export default function PortalTicker() {
  const [statusData, setStatusData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadTelemetry() {
      try {
        const res = await fetch('/api/satellite/status', { cache: 'no-store' });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const result = await res.json();
        if (result?.success && result?.data && isMounted) {
          setStatusData(result.data);
          setHasError(false);
        } else if (isMounted) {
          setHasError(true);
        }
      } catch {
        if (isMounted) {
          setHasError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }
    loadTelemetry();
    return () => {
      isMounted = false;
    };
  }, []);

  const tickerItems = buildTickerItems(statusData, { isLoading, hasError });
  const feedStatus = deriveFeedAvailabilityStatus(statusData, { isLoading, hasError });
  const syncStatus = deriveSyncStatus(statusData, { isLoading, hasError });

  const feedTone = TONE_CLASSES[feedStatus.tone] || TONE_CLASSES.neutral;
  const syncTone = TONE_CLASSES[syncStatus.tone] || TONE_CLASSES.neutral;

  return (
    <div className="bg-[#061443] text-white border-b border-[#123E66] overflow-hidden flex items-stretch min-h-9">
      {/* Fixed Title Label */}
      <div className="flex-shrink-0 bg-[#07558A] px-3 sm:px-4 flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-white shadow-sm z-10 border-r border-[#123E66]">
        <BellRing className="w-3.5 h-3.5 animate-pulse text-[#F4C542]" />
        <span className="hidden sm:inline">MONITORING BULLETIN</span>
        <span className="sm:hidden">UPDATES</span>
      </div>

      {/* Scrolling Ticker Track */}
      <div className="relative flex-1 overflow-hidden flex items-center">
        <div className="animate-ticker flex items-center text-xs text-[#F4C542] font-medium tracking-wide">
          {tickerItems.concat(tickerItems).map((text, i) => (
            <span key={i} className="inline-flex items-center mx-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F4C542] mr-2" />
              <span className="text-[#EAF2F8]">{text}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Independent Status Indicators: NASA Feed Availability + Last Synchronization */}
      <div className="hidden lg:flex flex-shrink-0 items-stretch font-mono text-[10px]">
        <div
          title={feedStatus.detail}
          className={`px-3 flex items-center border-l ${feedTone.container}`}
        >
          <span className={`w-2 h-2 rounded-full mr-1.5 ${feedTone.dot}`} />
          <span>{feedStatus.state}</span>
        </div>
        <div
          title={syncStatus.detail}
          className={`px-3 flex items-center border-l ${syncTone.container}`}
        >
          <span className={`w-2 h-2 rounded-full mr-1.5 ${syncTone.dot}`} />
          <span>{syncStatus.state}</span>
        </div>
      </div>
    </div>
  );
}
