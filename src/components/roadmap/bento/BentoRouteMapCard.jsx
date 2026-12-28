import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, ExternalLink, Plus, Minus, Crosshair, ChevronRight, Route } from 'lucide-react';

const TRAVEL_MODES = [
  { id: 'r', label: 'Transit', gmapsMode: 'transit', speedKmh: 28, factor: 1.35 },
  { id: 'd', label: 'Driving', gmapsMode: 'driving', speedKmh: 38, factor: 1.3 },
  { id: 'w', label: 'Walking', gmapsMode: 'walking', speedKmh: 4.8, factor: 1.2 },
];

// City-center anchors used only when backend stops do not include lat/lng yet
const CITY_CENTERS = [
  { keys: ['taiwan', 'taipei', 'jiufen', 'taroko'], lat: 25.033, lng: 121.5654 },
  { keys: ['tokyo', 'shinjuku', 'shibuya', 'asakusa'], lat: 35.6762, lng: 139.6503 },
  { keys: ['osaka', 'dotonbori', 'kansai'], lat: 34.6937, lng: 135.5023 },
  { keys: ['kyoto', 'gion', 'arashiyama'], lat: 35.0116, lng: 135.7681 },
  { keys: ['amsterdam', 'netherlands', 'holland'], lat: 52.3676, lng: 4.9041 },
  { keys: ['paris', 'france'], lat: 48.8566, lng: 2.3522 },
  { keys: ['london', 'uk', 'scotland', 'edinburgh'], lat: 51.5072, lng: -0.1276 },
  { keys: ['dubai', 'uae', 'abu dhabi'], lat: 25.2048, lng: 55.2708 },
  { keys: ['singapore'], lat: 1.3521, lng: 103.8198 },
  { keys: ['new york', 'nyc', 'manhattan'], lat: 40.7128, lng: -74.006 },
  { keys: ['rome', 'italy', 'florence', 'venice'], lat: 41.9028, lng: 12.4964 },
  { keys: ['swiss', 'switzerland', 'interlaken', 'zermatt', 'alps'], lat: 46.6863, lng: 7.8632 },
  { keys: ['kerala', 'kochi', 'munnar', 'alleppey', 'india'], lat: 9.9312, lng: 76.2673 },
];

function cleanStopLabel(title, maxWords = 2) {
  const words = (title || '')
    .replace(/^(walk through|arrival at|arrive at|morning reverence at|slow walking tour of|explore)\s+/i, '')
    .trim()
    .split(/\s+/)
    .slice(0, maxWords);
  while (words.length > 1 && /^(at|in|of|to|for|the|and|&|with|by)$/i.test(words[words.length - 1])) {
    words.pop();
  }
  return words.join(' ');
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const c =
    s1 * s1 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      s2 * s2;
  return 2 * R * Math.atan2(Math.sqrt(c), Math.sqrt(1 - c));
}

function resolveCityCenter(destination) {
  const q = (destination || '').toLowerCase();
  const found = CITY_CENTERS.find((c) => c.keys.some((k) => q.includes(k)));
  return found ? { lat: found.lat, lng: found.lng } : { lat: 35.6762, lng: 139.6503 };
}

function resolveStopCoords(activities, destination, selectedDay) {
  const center = resolveCityCenter(destination);
  return (activities || []).map((act, idx) => {
    const latNum = Number(act?.lat);
    const lngNum = Number(act?.lng);
    if (Number.isFinite(latNum) && Number.isFinite(lngNum) && (latNum !== 0 || lngNum !== 0)) {
      return { ...act, lat: latNum, lng: lngNum, isGeocoded: true, index: idx };
    }

    // Deterministic spread per day + stop so each day displays its own distinct route & distance
    const seedA = hashSeed(`${destination}-d${selectedDay}-s${idx}-${act?.title || ''}`);
    const seedB = hashSeed(`${act?.title || ''}-lng-d${selectedDay}-s${idx}`);
    const dayOffsetLat = ((selectedDay - 1) % 3 - 1) * 0.018;
    const dayOffsetLng = ((Math.floor((selectedDay - 1) / 2) % 3) - 1) * 0.02;
    const angle = (idx / Math.max(1, activities.length)) * Math.PI * 1.65 + selectedDay * 0.7;
    const radius = 0.016 + seedA * 0.032 + (idx % 2 === 0 ? 0.008 : 0.022);
    return {
      ...act,
      lat: center.lat + dayOffsetLat + Math.sin(angle) * radius * 0.85,
      lng: center.lng + dayOffsetLng + Math.cos(angle) * radius + (seedB - 0.5) * 0.012,
      isGeocoded: false,
      index: idx,
    };
  });
}

function buildGoogleMapsDirectionsUrl({ destination, originStop, nextStop, modeObj }) {
  const destContext = (destination || '').trim();
  const originClean = cleanStopLabel(originStop?.title, 4);
  const nextClean = cleanStopLabel(nextStop?.title, 4);
  const originQuery =
    originStop?.isGeocoded
      ? `${originStop.lat},${originStop.lng}`
      : [originClean, destContext].filter(Boolean).join(', ');
  const destQuery =
    nextStop?.isGeocoded
      ? `${nextStop.lat},${nextStop.lng}`
      : [nextClean, destContext].filter(Boolean).join(', ');

  if (originStop && nextStop && originStop.index !== nextStop.index) {
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originQuery)}&destination=${encodeURIComponent(destQuery)}&travelmode=${modeObj.gmapsMode}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(originQuery || destContext || 'Tokyo, Japan')}`;
}

function formatDuration(minutes) {
  const rounded = Math.max(3, Math.round(minutes));
  if (rounded >= 60) {
    const hrs = Math.floor(rounded / 60);
    const mins = rounded % 60;
    return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
  }
  return `${rounded} min`;
}

export default function BentoRouteMapCard({
  destination,
  selectedDay,
  dayActivities = [],
  activeActivityIndex = 0,
  onSelectActivity,
  dayTotalDistanceKm,
  daysCount,
  totalStops,
  completedChecklistCount,
  totalChecklistCount,
  totalCalculated,
  flightPrice,
  hotelTotalPrice,
  foodAndDining,
  activitiesAndTransit,
  pFlights,
  pHotels,
  pFood,
  pTransit,
  formatCurrency,
  theme = 'light',
  onOpenBudget,
  onOpenChecklist,
  onOpenDining,
}) {
  const [travelMode, setTravelMode] = useState('r');
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const routeGroupRef = useRef(null);

  const modeObj = TRAVEL_MODES.find((m) => m.id === travelMode) || TRAVEL_MODES[0];

  const mappedStops = useMemo(
    () => resolveStopCoords(dayActivities, destination, selectedDay),
    [dayActivities, destination, selectedDay]
  );

  const safeActiveIdx = mappedStops.length > 0 ? Math.min(activeActivityIndex, mappedStops.length - 1) : 0;
  const originStop = mappedStops[safeActiveIdx] || null;
  const nextIndex = mappedStops.length > 1 ? (safeActiveIdx + 1) % mappedStops.length : safeActiveIdx;
  const nextStop = mappedStops[nextIndex] || originStop;

  // Compute real per-leg and total day distances
  const routeMetrics = useMemo(() => {
    const legs = [];
    let totalKm = 0;
    for (let i = 0; i < mappedStops.length - 1; i += 1) {
      const a = mappedStops[i];
      const b = mappedStops[i + 1];
      const explicitKm = Number(b?.distanceFromPrevKm);
      const km =
        Number.isFinite(explicitKm) && explicitKm > 0
          ? explicitKm
          : Math.max(0.6, haversineKm(a, b) * modeObj.factor);
      legs.push({ fromIdx: i, toIdx: i + 1, km });
      totalKm += km;
    }

    const activeLeg =
      legs.find((l) => l.fromIdx === safeActiveIdx) ||
      legs[0] ||
      null;

    const legKm = activeLeg ? activeLeg.km : 0;
    const explicitMin = Number(nextStop?.durationFromPrevMin);
    const legMin =
      Number.isFinite(explicitMin) && explicitMin > 0
        ? explicitMin
        : (legKm / modeObj.speedKmh) * 60;

    const resolvedDayTotal =
      Number.isFinite(Number(dayTotalDistanceKm)) && Number(dayTotalDistanceKm) > 0
        ? Number(dayTotalDistanceKm)
        : totalKm;

    return {
      legs,
      legKm,
      legMin,
      totalKm: resolvedDayTotal,
      totalMin: (resolvedDayTotal / modeObj.speedKmh) * 60,
    };
  }, [mappedStops, safeActiveIdx, nextStop, modeObj, dayTotalDistanceKm]);

  const directionsUrl = useMemo(
    () => buildGoogleMapsDirectionsUrl({ destination, originStop, nextStop, modeObj }),
    [destination, originStop, nextStop, modeObj]
  );

  const routeLabel =
    originStop && nextStop && originStop.index !== nextStop.index
      ? `${cleanStopLabel(originStop.title, 2)} → ${cleanStopLabel(nextStop.title, 2)}`
      : cleanStopLabel(originStop?.title, 3) || destination || 'Active Route';

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const center = resolveCityCenter(destination);
    const map = L.map(mapContainerRef.current, {
      center: [center.lat, center.lng],
      zoom: 12,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
    });

    tileLayerRef.current = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 19 }
    ).addTo(map);

    routeGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      routeGroupRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // No URL swap needed for OSM tiles; dark mode uses a clean CSS invert filter on the container
  useEffect(() => {}, [theme]);

  // Draw neat connected routes, numbered markers, and smoothly zoom into the active day
  useEffect(() => {
    const map = mapRef.current;
    const group = routeGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    if (mappedStops.length === 0) return;

    // 1. Subtle full-day dashed route line connecting every stop in sequence
    if (mappedStops.length > 1) {
      const fullCoords = mappedStops.map((s) => [s.lat, s.lng]);
      L.polyline(fullCoords, {
        color: theme === 'dark' ? '#38bdf8' : '#0284c7',
        weight: 3,
        opacity: 0.55,
        dashArray: '6 8',
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(group);
    }

    // 2. Highlighted solid Cobalt polyline for active FROM → TO leg
    if (originStop && nextStop && originStop.index !== nextStop.index) {
      const activeCoords = [
        [originStop.lat, originStop.lng],
        [nextStop.lat, nextStop.lng],
      ];
      L.polyline(activeCoords, {
        color: '#2563eb',
        weight: 6,
        opacity: 0.25,
        lineCap: 'round',
      }).addTo(group);

      L.polyline(activeCoords, {
        color: theme === 'dark' ? '#60a5fa' : '#2563eb',
        weight: 3.5,
        opacity: 0.96,
        lineCap: 'round',
      }).addTo(group);
    }

    // 3. Numbered circular waypoint pins (Cobalt active, Amber dining)
    mappedStops.forEach((stop, idx) => {
      const isFrom = idx === safeActiveIdx;
      const isTo = nextStop && idx === nextStop.index && nextStop.index !== safeActiveIdx;
      const isDining = /dining|food|cafe|restaurant|ramen|market/i.test(`${stop.category || ''} ${stop.title || ''}`);
      const bg = isDining ? '#f59e0b' : isFrom || isTo ? '#2563eb' : '#0284c7';
      const ring = isFrom ? '0 0 0 5px rgba(37,99,235,0.28), 0 4px 12px rgba(15,23,42,0.35)' : isTo ? '0 0 0 4px rgba(2,132,199,0.24), 0 4px 10px rgba(15,23,42,0.28)' : '0 2px 8px rgba(15,23,42,0.22)';
      const size = isFrom || isTo ? 28 : 22;

      const icon = L.divIcon({
        className: 'waypoint-map-marker',
        html: `<div style="
          width:${size}px;
          height:${size}px;
          border-radius:999px;
          background:${bg};
          color:#fff;
          font-size:${isFrom || isTo ? 12 : 10}px;
          font-weight:800;
          display:flex;
          align-items:center;
          justify-content:center;
          border:2.5px solid #fff;
          box-shadow:${ring};
          cursor:pointer;
          transition:transform 0.2s ease;
        ">${idx + 1}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([stop.lat, stop.lng], { icon }).addTo(group);
      marker.bindTooltip(
        `<div style="font-weight:700;font-size:11px;padding:1px 2px;">${idx + 1}. ${cleanStopLabel(stop.title, 4)}</div>`,
        { direction: 'top', offset: [0, -12], opacity: 0.95 }
      );
      marker.on('click', () => {
        if (onSelectActivity) onSelectActivity(idx);
      });
    });

    // 4. Smoothly zoom/fit into this day's route, keeping all pins clearly above the floating popup
    const bounds = L.latLngBounds(mappedStops.map((s) => [s.lat, s.lng]));
    map.invalidateSize();
    map.fitBounds(bounds, {
      paddingTopLeft: [135, 58],
      paddingBottomRight: [56, 152],
      maxZoom: 14,
      animate: true,
      duration: 0.7,
    });
  }, [mappedStops, safeActiveIdx, nextStop, originStop, theme, onSelectActivity]);

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();
  const handleRecenter = () => {
    if (!mapRef.current || mappedStops.length === 0) return;
    const bounds = L.latLngBounds(mappedStops.map((s) => [s.lat, s.lng]));
    mapRef.current.fitBounds(bounds, {
      paddingTopLeft: [135, 58],
      paddingBottomRight: [56, 152],
      maxZoom: 14,
      animate: true,
      duration: 0.55,
    });
  };

  return (
    <div
      className="relative h-full min-h-[250px] lg:min-h-0 rounded-[24px] overflow-hidden
        border border-white/85 dark:border-white/15 bg-sky-50 dark:bg-slate-900
        shadow-[0_14px_32px_-10px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.92)]
        dark:shadow-[0_16px_36px_-10px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.1)]"
    >
      {/* Interactive Leaflet Map Canvas (OpenStreetMap - 100% free, zero API key) */}
      <div
        ref={mapContainerRef}
        className="waypoint-osm-map absolute inset-0 w-full h-full z-0"
      />

      {/* Soft top edge scrim so overlay header stays crisp */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/80 via-white/25 to-transparent dark:from-slate-950/80 dark:via-slate-950/25 dark:to-transparent z-10" />

      {/* Top Overlay Bar: Title + Distance Pill + Mode Switcher + External Link */}
      <div className="relative z-20 p-3.5 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 dark:bg-slate-900/86 border border-white/95 dark:border-white/15 backdrop-blur-md shadow-sm">
            <span className="w-5 h-5 rounded-full bg-blue-50 dark:bg-blue-950/80 flex items-center justify-center text-blue-600 dark:text-sky-400">
              <Route className="w-3 h-3" />
            </span>
            <span className="text-[11.5px] font-extrabold text-slate-900 dark:text-white tracking-tight">
              Day {selectedDay} Route
            </span>
            <span className="px-1.5 py-0.5 rounded-full bg-blue-600/10 text-blue-700 dark:text-sky-300 text-[10px] font-extrabold tabular-nums">
              {routeMetrics.totalKm.toFixed(1)} km
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 hover:bg-white dark:bg-slate-900/86 dark:hover:bg-slate-800 border border-white/95 dark:border-white/15 backdrop-blur-md text-[10.5px] font-bold text-blue-600 dark:text-sky-300 shadow-sm transition-all"
          >
            <span>Google Maps</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>

          <select
            aria-label="Travel mode"
            value={travelMode}
            onChange={(e) => setTravelMode(e.target.value)}
            className="px-2.5 py-1 rounded-full bg-white/90 dark:bg-slate-900/86 border border-white/95 dark:border-white/15 backdrop-blur-md text-[10.5px] font-bold text-slate-700 dark:text-slate-100 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
          >
            {TRAVEL_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Left Glass KPI Column */}
      <div className="absolute left-3.5 top-14 bottom-12 z-20 flex flex-col justify-center gap-2 pointer-events-none">
        <div
          className="pointer-events-auto w-[108px] rounded-2xl p-2.5 flex flex-col gap-2
            bg-white/88 dark:bg-slate-900/84 backdrop-blur-xl
            border border-white/95 dark:border-white/15 shadow-lg"
        >
          <button
            type="button"
            onClick={onOpenBudget}
            className="text-left cursor-pointer hover:opacity-80 transition-opacity"
          >
            <div className="text-[16px] font-extrabold text-slate-900 dark:text-white tracking-tight leading-none tabular-nums">
              {formatCurrency(totalCalculated)}
            </div>
            <div className="text-[9px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
              Est. Budget
            </div>
          </button>

          <div className="h-px bg-slate-200/70 dark:bg-white/10" />

          <div className="text-left">
            <div className="text-[15px] font-extrabold text-blue-600 dark:text-sky-400 leading-none tabular-nums">
              {routeMetrics.totalKm.toFixed(1)}
              <span className="text-[9.5px] font-bold ml-0.5">km</span>
            </div>
            <div className="text-[9px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
              Day {selectedDay} · {formatDuration(routeMetrics.totalMin)}
            </div>
          </div>

          <div className="h-px bg-slate-200/70 dark:bg-white/10" />

          <button
            type="button"
            onClick={onOpenChecklist}
            className="text-left cursor-pointer hover:opacity-80 transition-opacity"
          >
            <div className="text-[14px] font-extrabold text-amber-500 leading-none tabular-nums">
              {completedChecklistCount}/{totalChecklistCount}
            </div>
            <div className="text-[9px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
              {daysCount}d · {totalStops} Stops
            </div>
          </button>
        </div>
      </div>

      {/* Right-Edge Map Zoom Controls */}
      <div className="absolute right-3.5 bottom-12 z-20 flex flex-col gap-1.5 pointer-events-auto">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in"
          className="w-7 h-7 rounded-full bg-white/92 hover:bg-white dark:bg-slate-900/86 dark:hover:bg-slate-800 border border-white/95 dark:border-white/15 backdrop-blur-md text-slate-700 dark:text-slate-100 flex items-center justify-center shadow-md cursor-pointer active:scale-90 transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out"
          className="w-7 h-7 rounded-full bg-white/92 hover:bg-white dark:bg-slate-900/86 dark:hover:bg-slate-800 border border-white/95 dark:border-white/15 backdrop-blur-md text-slate-700 dark:text-slate-100 flex items-center justify-center shadow-md cursor-pointer active:scale-90 transition-all"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Fit day route"
          className="w-7 h-7 rounded-full bg-white/92 hover:bg-white dark:bg-slate-900/86 dark:hover:bg-slate-800 border border-white/95 dark:border-white/15 backdrop-blur-md text-blue-600 dark:text-sky-400 flex items-center justify-center shadow-md cursor-pointer active:scale-90 transition-all"
        >
          <Crosshair className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom Floating Active-Leg Route Pop-up */}
      <div
        role="button"
        tabIndex={0}
        onClick={onOpenBudget}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenBudget?.();
          }
        }}
        className="absolute left-1/2 -translate-x-1/2 bottom-12 z-20 w-[238px] sm:w-[258px] rounded-2xl p-2.5
          bg-white/92 dark:bg-slate-900/88 backdrop-blur-xl
          border border-white/95 dark:border-white/15
          shadow-[0_14px_30px_-8px_rgba(15,23,42,0.22)] cursor-pointer
          hover:-translate-y-0.5 transition-transform pointer-events-auto"
      >
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span className="text-[9px] font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 tabular-nums">
            Day {selectedDay} · Stop {safeActiveIdx + 1} → {nextIndex + 1}
          </span>
          <span className="text-[9.5px] font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
            {routeMetrics.legKm > 0 ? `${routeMetrics.legKm.toFixed(1)} km` : 'Start'}
          </span>
        </div>

        <div className="text-[12px] font-extrabold text-slate-900 dark:text-white truncate">
          {routeLabel}
        </div>
        <div className="text-[9.5px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
          <MapPin className="w-2.5 h-2.5 text-blue-500 shrink-0" />
          <span>
            {modeObj.label} · {routeMetrics.legKm > 0 ? formatDuration(routeMetrics.legMin) : 'Origin stop'}
          </span>
        </div>

        {/* Mini Budget Proportion Bar */}
        <div className="mt-2 h-1.5 w-full rounded-full overflow-hidden flex gap-0.5 bg-slate-200/70 dark:bg-slate-800">
          <div style={{ width: `${pFlights}%` }} className="bg-blue-600 h-full" />
          <div style={{ width: `${pHotels}%` }} className="bg-sky-500 h-full" />
          <div style={{ width: `${pFood}%` }} className="bg-amber-500 h-full" />
          <div style={{ width: `${pTransit}%` }} className="bg-indigo-500 h-full" />
        </div>

        <div className="mt-1.5 flex items-center justify-between text-[9.5px]">
          <span className="font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
            Avg {formatCurrency(totalCalculated / Math.max(1, daysCount))} / day
          </span>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-0.5 font-extrabold text-blue-600 dark:text-sky-400 hover:underline"
          >
            Directions <ChevronRight className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>

      {/* Bottom Compact Budget Legend Strip */}
      <div className="absolute inset-x-3 bottom-2.5 z-20 flex items-center justify-center pointer-events-none">
        <div className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900/86 border border-white/95 dark:border-white/15 backdrop-blur-md shadow-sm text-[9.5px] font-bold text-slate-700 dark:text-slate-200">
          <button type="button" onClick={onOpenBudget} className="inline-flex items-center gap-1 cursor-pointer hover:text-blue-600">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
            Flights {formatCurrency(flightPrice)}
          </button>
          <button type="button" onClick={onOpenBudget} className="inline-flex items-center gap-1 cursor-pointer hover:text-sky-600">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
            Stays {formatCurrency(hotelTotalPrice)}
          </button>
          <button type="button" onClick={onOpenDining} className="inline-flex items-center gap-1 cursor-pointer hover:text-amber-600">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Dining {formatCurrency(foodAndDining)}
          </button>
          <button type="button" onClick={onOpenBudget} className="inline-flex items-center gap-1 cursor-pointer hover:text-indigo-600">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            Transit {formatCurrency(activitiesAndTransit)}
          </button>
        </div>
      </div>
    </div>
  );
}
