'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Maximize2, RotateCcw } from 'lucide-react';

function formatUtcTime(acqTime) {
  if (!acqTime) return '00:00 UTC';
  const padded = String(acqTime).trim().padStart(4, '0');
  const hh = padded.substring(0, 2);
  const mm = padded.substring(2, 4);
  return `${hh}:${mm} UTC`;
}

function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return isNaN(d.getTime()) ? String(date) : d.toISOString().substring(0, 10);
}

function createMarkerIcon(obs, isSelected) {
  const isDemo = obs.isDemo === true || obs.source === 'DEMO_BENCHMARK';
  const frp = Number(obs.frp) || 0;

  if (isDemo) {
    return L.divIcon({
      className: 'custom-demo-marker',
      html: `
        <div style="
          width: 26px;
          height: 26px;
          background-color: #FEF3C7;
          border: 2px solid #D97706;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #92400E;
          font-size: 9px;
          font-weight: 900;
          font-family: monospace;
          box-shadow: 0 4px 10px rgba(0,0,0,0.25);
          transform: ${isSelected ? 'scale(1.25)' : 'scale(1)'};
          transition: transform 0.2s;
        " title="DEMO BENCHMARK: ${obs.id}">
          DEMO
        </div>
      `,
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      popupAnchor: [0, -14],
    });
  }

  // Live Observation Marker
  let bgColor = '#D99A18'; // Low
  let glowColor = 'rgba(217, 154, 24, 0.4)';
  let size = 20;

  if (frp > 25) {
    bgColor = '#B42318'; // High
    glowColor = 'rgba(180, 35, 24, 0.5)';
    size = 24;
  } else if (frp >= 10) {
    bgColor = '#EA580C'; // Moderate
    glowColor = 'rgba(234, 88, 12, 0.4)';
    size = 22;
  }

  return L.divIcon({
    className: 'custom-live-marker',
    html: `
      <div style="
        position: relative;
        width: ${size}px;
        height: ${size}px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          position: absolute;
          inset: -4px;
          border-radius: 9999px;
          background-color: ${glowColor};
          animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
          opacity: 0.75;
        "></div>
        <div style="
          width: ${size}px;
          height: ${size}px;
          border-radius: 9999px;
          background-color: ${bgColor};
          border: 2px solid #FFFFFF;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          transform: ${isSelected ? 'scale(1.3)' : 'scale(1)'};
          transition: transform 0.2s;
        "></div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function buildPopupHtml(obs) {
  const isDemo = obs.isDemo === true || obs.source === 'DEMO_BENCHMARK';
  const districtText = obs.district?.name
    ? `${obs.district.name} ${isDemo ? '(Demo Benchmark)' : ''}`
    : 'District Unverified';

  const badgeHtml = isDemo
    ? '<span style="display:inline-block; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: 800; background: #FEF3C7; color: #92400E; border: 1px solid #F59E0B; letter-spacing: 0.05em; text-transform: uppercase;">DEMO BENCHMARK</span>'
    : '<span style="display:inline-block; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: 800; background: #DCFCE7; color: #166534; border: 1px solid #22C55E; letter-spacing: 0.05em; text-transform: uppercase;">LIVE ORBITAL PASS</span>';

  const districtBadge = obs.district?.name
    ? `<div style="margin-top: 8px; padding: 6px 10px; border-radius: 4px; background: #EAF2F8; border: 1px solid #C5D8E8; font-size: 11px; color: #082D4D;"><strong>District:</strong> ${districtText}</div>`
    : `<div style="margin-top: 8px; padding: 6px 10px; border-radius: 4px; background: #F1F5F9; border: 1px solid #CBD5E1; font-size: 11px; color: #334155;">
        <strong>District:</strong> <span style="font-weight: 700; color: #475569;">District Unverified</span>
        <div style="font-size: 10px; color: #64748B; margin-top: 2px;">Official verified boundary polygons pending</div>
       </div>`;

  return `
    <div style="font-family: inherit; width: 280px; font-size: 12px; color: #152E45;">
      <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #E2E8F0; padding-bottom: 6px; margin-bottom: 8px;">
        <span style="font-family: monospace; font-weight: 800; color: #07558A; font-size: 11px;">${obs.id.substring(0, 18)}...</span>
        ${badgeHtml}
      </div>

      ${districtBadge}

      <div style="margin-top: 10px; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 11px;">
        <div>
          <span style="color: #64748B;">Sensor:</span>
          <div style="font-weight: 700; color: #082D4D;">${obs.satellite || 'N20'} • ${obs.instrument || 'VIIRS'}</div>
        </div>
        <div>
          <span style="color: #64748B;">Acq Time:</span>
          <div style="font-weight: 700; color: #082D4D;">${formatUtcTime(obs.acqTime)}</div>
        </div>
        <div>
          <span style="color: #64748B;">Acq Date:</span>
          <div style="font-weight: 700; color: #082D4D;">${formatDate(obs.acqDate)}</div>
        </div>
        <div>
          <span style="color: #64748B;">Confidence:</span>
          <div style="font-weight: 800; color: ${obs.confidence === 'HIGH' ? '#B42318' : obs.confidence === 'LOW' ? '#16845B' : '#D99A18'};">${obs.confidence}</div>
        </div>
        <div>
          <span style="color: #64748B;">FRP:</span>
          <div style="font-weight: 900; color: #EA580C;">${Number(obs.frp).toFixed(2)} MW</div>
        </div>
        <div>
          <span style="color: #64748B;">Brightness:</span>
          <div style="font-weight: 700; color: #082D4D;">${Number(obs.brightness).toFixed(1)} K</div>
        </div>
      </div>

      <div style="margin-top: 8px; font-size: 10px; color: #64748B; border-top: 1px solid #E2E8F0; padding-top: 6px; display: flex; justify-content: space-between;">
        <span>GPS: ${Number(obs.latitude).toFixed(4)}°N, ${Number(obs.longitude).toFixed(4)}°E</span>
        <span style="font-weight: 600;">${obs.source}</span>
      </div>

      <div style="margin-top: 10px;">
        <a href="/incidents" style="display: block; width: 100%; text-align: center; padding: 6px 10px; border-radius: 4px; background-color: #07558A; color: #FFFFFF; font-weight: 700; font-size: 11px; text-decoration: none;">
          Escalate to Incident Registry →
        </a>
      </div>
    </div>
  `;
}

export default function LeafletMapInner({
  observations = [],
  selectedObservation = null,
  onSelectObservation = null,
  height = '560px',
  interactive = true,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Center on Punjab, India
    const punjabCenter = [31.1471, 75.3412];
    const initialZoom = 8;

    const map = L.map(mapContainerRef.current, {
      center: punjabCenter,
      zoom: initialZoom,
      minZoom: 6,
      maxZoom: 16,
      zoomControl: interactive,
      scrollWheelZoom: interactive,
      dragging: interactive,
      attributionControl: true,
    });

    mapInstanceRef.current = map;

    // Primary basemap (Carto) with OSM fallback if tiles fail to load.
    const primaryTiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    });
    const fallbackTiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    });
    let fallbackActivated = false;
    primaryTiles.on('tileerror', () => {
      if (!fallbackActivated) {
        fallbackActivated = true;
        map.removeLayer(primaryTiles);
        fallbackTiles.addTo(map);
      }
    });
    primaryTiles.addTo(map);

    // Markers layer group
    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;

    // Punjab Bounding Box indicator (Lat 29.5°N - 32.5°N, Lon 73.8°E - 76.9°E)
    const punjabBounds = [
      [29.5, 73.8],
      [32.5, 76.9],
    ];
    L.rectangle(punjabBounds, {
      color: '#07558A',
      weight: 2,
      fill: false,
      dashArray: '5, 8',
      opacity: 0.7,
    }).addTo(map);

    setMapReady(true);

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, [interactive]);

  // Update Markers when observations change
  useEffect(() => {
    if (!mapReady || !markersLayerRef.current || !mapInstanceRef.current) return;

    const markersLayer = markersLayerRef.current;
    markersLayer.clearLayers();

    if (!observations || observations.length === 0) return;

    const bounds = L.latLngBounds([]);

    observations.forEach((obs) => {
      const lat = parseFloat(obs.latitude);
      const lon = parseFloat(obs.longitude);

      if (isNaN(lat) || isNaN(lon)) return;

      const isSelected = selectedObservation?.id === obs.id;
      const marker = L.marker([lat, lon], {
        icon: createMarkerIcon(obs, isSelected),
        zIndexOffset: isSelected ? 1000 : obs.isDemo ? 100 : 200,
      });

      marker.bindPopup(buildPopupHtml(obs), {
        maxWidth: 320,
        className: 'custom-institutional-popup',
      });

      marker.on('click', () => {
        if (onSelectObservation) {
          onSelectObservation(obs);
        }
      });

      marker.addTo(markersLayer);
      bounds.extend([lat, lon]);
    });
  }, [observations, selectedObservation, mapReady, onSelectObservation]);

  const handleFitBounds = () => {
    if (!mapInstanceRef.current || !observations || observations.length === 0) return;
    const validCoords = observations
      .map((o) => [parseFloat(o.latitude), parseFloat(o.longitude)])
      .filter(([lat, lon]) => !isNaN(lat) && !isNaN(lon));

    if (validCoords.length > 0) {
      mapInstanceRef.current.fitBounds(validCoords, { padding: [40, 40], maxZoom: 12 });
    }
  };

  const handleResetPunjab = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.setView([31.1471, 75.3412], 8);
  };

  return (
    <div className="relative w-full rounded-md overflow-hidden border border-[#D8E1E9] bg-[#EAF2F8] shadow-xs">
      {/* Map Action Controls Overlay */}
      {interactive && (
        <div className="absolute top-3 right-3 z-[1000] flex items-center gap-2">
          <button
            onClick={handleFitBounds}
            className="px-2.5 py-1.5 rounded bg-white hover:bg-[#EAF2F8] border border-[#CBD5E1] text-xs font-bold text-[#082D4D] shadow-sm flex items-center gap-1.5 backdrop-blur-xs transition-all"
            title="Fit to All Observations"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#07558A]" />
            <span className="hidden sm:inline">Fit Observations</span>
          </button>
          <button
            onClick={handleResetPunjab}
            className="px-2.5 py-1.5 rounded bg-white hover:bg-[#EAF2F8] border border-[#CBD5E1] text-xs font-bold text-[#082D4D] shadow-sm flex items-center gap-1.5 backdrop-blur-xs transition-all"
            title="Reset View to Punjab Center"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#07558A]" />
            <span className="hidden sm:inline">Reset Punjab</span>
          </button>
        </div>
      )}

      {/* Empty State Overlay */}
      {observations && observations.length === 0 && (
        <div className="absolute inset-0 z-[999] bg-white/15 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center mb-2">
            <span className="text-amber-700 font-bold text-lg">!</span>
          </div>
          <h4 className="text-sm font-bold text-[#082D4D]">No Observations Match Current Filters</h4>
          <p className="text-xs text-[#64748B] mt-1 max-w-sm">
            Try adjusting your FRP thresholds, source filters, or confidence parameters to reveal orbital thermal hotspots.
          </p>
        </div>
      )}

      {/* Leaflet DOM Node */}
      <div ref={mapContainerRef} style={{ width: '100%', height }} className="z-0" />
    </div>
  );
}
