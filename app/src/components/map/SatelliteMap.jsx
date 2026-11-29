'use client';

import dynamic from 'next/dynamic';

const LeafletMapInner = dynamic(
  () => import('./LeafletMapInner'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[500px] flex flex-col items-center justify-center bg-[#0B120E] text-[#9CAFA1] border border-[#1F3327] rounded-xl p-8">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3" />
        <span className="text-xs font-bold text-emerald-400 tracking-wide uppercase">Initializing Leaflet Geospatial Engine</span>
        <span className="text-[11px] text-[#9CAFA1] mt-1">Loading OpenStreetMap tiles and satellite observation coordinates...</span>
      </div>
    ),
  }
);

export default function SatelliteMap(props) {
  return <LeafletMapInner {...props} />;
}
