import React, { useMemo, useState } from 'react';
import { MapPin, ExternalLink, Plus, Minus, Crosshair, ChevronRight } from 'lucide-react';

const TRAVEL_MODES = [
  { id: 'r', label: 'Transit', gmapsMode: 'transit' },
  { id: 'd', label: 'Driving', gmapsMode: 'driving' },
  { id: 'w', label: 'Walking', gmapsMode: 'walking' },
];

/**
 * Builds both the key-free Google Maps directions embed URL and external launch URL
 * directly from the active trip's real itinerary stops.
 */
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

function buildGoogleMapsUrls({ destination, originStop, nextStop, modeObj, zoom }) {
  const destContext = (destination || '').trim();
  const originClean = cleanStopLabel(originStop?.title, 4);
  const nextClean = cleanStopLabel(nextStop?.title, 4);
  // Keep geocodable place names so Google Maps zooms straight to the city rather than the world map
  const originQuery = [originClean, destContext].filter(Boolean).join(', ');
  const destQuery = [nextClean, destContext].filter(Boolean).join(', ');

  const embedUrl =
    originClean && nextClean && originClean !== nextClean
      ? `https://maps.google.com/maps?saddr=${encodeURIComponent(originQuery)}&daddr=${encodeURIComponent(destQuery)}&dirflg=${modeObj.id}&z=${zoom}&output=embed`
      : `https://maps.google.com/maps?q=${encodeURIComponent(destContext || originClean || 'Tokyo, Japan')}&z=${zoom}&output=embed`;

  const directionsUrl =
    originClean && nextClean && originClean !== nextClean
      ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originQuery)}&destination=${encodeURIComponent(destQuery)}&travelmode=${modeObj.gmapsMode}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(originQuery || destContext || 'Tokyo, Japan')}`;

  return { embedUrl, directionsUrl };
}

export default function BentoRouteMapCard({
  destination,
  selectedDay,
  dayActivities = [],
  activeActivityIndex = 0,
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
  onOpenBudget,
  onOpenChecklist,
  onOpenDining,
}) {
  const [travelMode, setTravelMode] = useState('r');
  const [zoom, setZoom] = useState(13);

  const modeObj = TRAVEL_MODES.find((m) => m.id === travelMode) || TRAVEL_MODES[0];

  const originStop = dayActivities[activeActivityIndex] || dayActivities[0] || null;
  const nextIndex = dayActivities.length > 1 ? (activeActivityIndex + 1) % dayActivities.length : 0;
  const nextStop = dayActivities.length > 1 ? dayActivities[nextIndex] : originStop;

  const { embedUrl, directionsUrl } = useMemo(
    () => buildGoogleMapsUrls({ destination, originStop, nextStop, modeObj, zoom }),
    [destination, originStop, nextStop, modeObj, zoom]
  );

  const routeLabel =
    originStop && nextStop && originStop.title !== nextStop.title
      ? `${cleanStopLabel(originStop.title, 2)} → ${cleanStopLabel(nextStop.title, 2)}`
      : cleanStopLabel(originStop?.title, 3) || destination || 'Active Route';

  const handleZoomIn = () => setZoom((z) => Math.min(18, z + 1));
  const handleZoomOut = () => setZoom((z) => Math.max(9, z - 1));
  const handleRecenter = () => setZoom(13);

  return (
    <div
      className="relative h-full min-h-[240px] lg:min-h-0 rounded-[24px] overflow-hidden
        border border-white/85 dark:border-white/15 bg-sky-50 dark:bg-slate-900
        shadow-[0_14px_32px_-10px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.92)]
        dark:shadow-[0_16px_36px_-10px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.1)]"
    >
      {/* Live Interactive Google Maps Embed (shifted up to crop native directions input box cleanly) */}
      <iframe
        key={embedUrl}
        src={embedUrl}
        title={`Google Maps route for Day ${selectedDay}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="absolute inset-x-0 -top-[62px] w-full h-[calc(100%+86px)] border-0 filter dark:invert-[0.9] dark:hue-rotate-180 dark:contrast-[0.92] dark:brightness-[0.92]"
      />

      {/* Soft top edge scrim so overlay header stays crisp over street labels */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/85 via-white/35 to-transparent dark:from-slate-950/85 dark:via-slate-950/35 dark:to-transparent z-10" />

      {/* Top Overlay Bar: Title + Google Maps Link + Mode Switcher */}
      <div className="relative z-20 p-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto px-2.5 py-1 rounded-full bg-white/88 dark:bg-slate-900/84 border border-white/95 dark:border-white/15 backdrop-blur-md shadow-sm">
          <span className="w-5 h-5 rounded-full bg-blue-50 dark:bg-blue-950/80 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <MapPin className="w-3 h-3" />
          </span>
          <span className="text-[12px] font-extrabold text-slate-900 dark:text-white tracking-tight pr-0.5">
            Google Maps Routing &amp; Budget
          </span>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10.5px] font-bold
              bg-white/92 dark:bg-slate-900/88 hover:bg-white dark:hover:bg-slate-800
              text-blue-600 dark:text-blue-400 border border-white dark:border-white/15
              backdrop-blur-md shadow-sm transition-all active:scale-95"
          >
            <span>Open Google Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <select
            aria-label="Map travel mode"
            value={travelMode}
            onChange={(e) => setTravelMode(e.target.value)}
            className="px-2.5 py-1 rounded-full text-[10.5px] font-semibold cursor-pointer outline-none
              bg-white/92 dark:bg-slate-900/88 text-slate-700 dark:text-slate-200
              border border-white dark:border-white/15 backdrop-blur-md shadow-sm"
          >
            {TRAVEL_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Left Vertical KPI Overlay Stack */}
      <div
        className="absolute left-4 top-[60px] z-20 rounded-[20px] px-3.5 py-3 flex flex-col gap-2.5
          bg-white/86 dark:bg-slate-900/82 backdrop-blur-xl border border-white/95 dark:border-white/15
          shadow-[0_10px_26px_-6px_rgba(15,23,42,0.12)]"
      >
        <button
          type="button"
          onClick={onOpenBudget}
          className="text-left cursor-pointer group"
          title="Open itemized budget breakdown"
        >
          <div className="text-lg sm:text-xl font-extrabold font-mono text-slate-900 dark:text-white leading-none group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {formatCurrency(totalCalculated)}
          </div>
          <div className="text-[9.5px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
            Total Est. Budget
          </div>
        </button>

        <div>
          <div className="text-lg sm:text-xl font-extrabold font-mono text-blue-600 dark:text-blue-400 leading-none">
            {daysCount}
          </div>
          <div className="text-[9.5px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
            Curated Days
          </div>
        </div>

        <div>
          <div className="text-lg sm:text-xl font-extrabold font-mono text-sky-600 dark:text-sky-400 leading-none">
            {totalStops}
          </div>
          <div className="text-[9.5px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
            Planned Stops
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenChecklist}
          className="text-left cursor-pointer group"
          title="Open booking checklist"
        >
          <div className="text-lg sm:text-xl font-extrabold font-mono text-amber-600 dark:text-amber-400 leading-none group-hover:underline">
            {completedChecklistCount} / {totalChecklistCount}
          </div>
          <div className="text-[9.5px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
            Bookings Ready
          </div>
        </button>
      </div>

      {/* Neat Floating Rounded Active Route & Budget Pop-up */}
      <div
        className="hidden sm:flex absolute left-[156px] md:left-[184px] lg:left-[210px] bottom-[56px] z-20 w-[236px] flex-col gap-2
          rounded-[20px] px-3.5 py-3
          bg-white/93 dark:bg-slate-900/90 backdrop-blur-2xl border border-white dark:border-white/15
          shadow-[0_14px_30px_-6px_rgba(15,23,42,0.18),inset_0_1px_1px_rgba(255,255,255,1)]
          dark:shadow-[0_16px_34px_-6px_rgba(0,0,0,0.55)]"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/70 text-[8.5px] font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-300">
            Day {selectedDay} · Stop 0{activeActivityIndex + 1} → 0{nextIndex + 1}
          </span>
          <span className="text-[9.5px] font-bold text-amber-600 dark:text-amber-400">
            {originStop?.estimatedCost > 0 ? formatCurrency(originStop.estimatedCost) : 'Free'}
          </span>
        </div>

        <div className="min-w-0">
          <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
            {routeLabel}
          </div>
          <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {modeObj.label} route · {originStop?.time || 'Flexible'}
          </div>
        </div>

        {/* Budget Proportion Bar */}
        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden flex">
          <div style={{ width: `${pFlights}%` }} className="h-full bg-blue-600" />
          <div style={{ width: `${pHotels}%` }} className="h-full bg-sky-500" />
          <div style={{ width: `${pFood}%` }} className="h-full bg-amber-500" />
          <div style={{ width: `${pTransit}%` }} className="h-full bg-indigo-500" />
        </div>

        <div className="flex items-center justify-between text-[10px]">
          <span className="font-semibold text-slate-600 dark:text-slate-300 font-mono">
            Avg {formatCurrency(totalCalculated / Math.max(1, daysCount))} / day
          </span>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            <span>Directions</span>
            <ChevronRight className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Bottom Bar: Google Badge + Budget Legend Pill */}
      <div className="pointer-events-none absolute inset-x-4 bottom-3 z-20 flex items-center justify-between gap-2">
        <span className="pointer-events-auto inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full bg-white/90 dark:bg-slate-900/85 border border-white dark:border-white/15 shadow-xs text-[10px] font-extrabold backdrop-blur-md">
          <span className="text-[#4285F4]">Google</span>
          <span className="text-slate-600 dark:text-slate-300 font-semibold">Maps</span>
        </span>

        <button
          type="button"
          onClick={onOpenBudget}
          className="pointer-events-auto inline-flex items-center gap-2.5 sm:gap-3 px-3 py-1 rounded-full
            bg-white/92 dark:bg-slate-900/88 hover:bg-white dark:hover:bg-slate-800
            border border-white dark:border-white/15 backdrop-blur-md shadow-sm cursor-pointer transition-all"
        >
          <span className="inline-flex items-center gap-1 text-[9.5px] sm:text-[10px] font-bold text-slate-700 dark:text-slate-200">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span className="hidden md:inline">Flights</span> {formatCurrency(flightPrice)}
          </span>
          <span className="inline-flex items-center gap-1 text-[9.5px] sm:text-[10px] font-bold text-slate-700 dark:text-slate-200">
            <span className="w-2 h-2 rounded-full bg-sky-500" />
            <span className="hidden md:inline">Stays</span> {formatCurrency(hotelTotalPrice)}
          </span>
          <span
            onClick={(e) => {
              e.stopPropagation();
              onOpenDining();
            }}
            className="inline-flex items-center gap-1 text-[9.5px] sm:text-[10px] font-bold text-slate-700 dark:text-slate-200 hover:text-amber-600"
          >
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="hidden md:inline">Dining</span> {formatCurrency(foodAndDining)}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 dark:text-slate-200">
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            <span className="hidden md:inline">Transit</span> {formatCurrency(activitiesAndTransit)}
          </span>
        </button>

        <div className="hidden sm:block w-8" />
      </div>

      {/* Bottom-Right Zoom & Recenter Controls */}
      <div className="absolute right-3.5 bottom-12 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Recenter map"
          className="w-8 h-8 rounded-full bg-white/94 dark:bg-slate-900/90 border border-white dark:border-white/15 text-blue-600 dark:text-blue-400 shadow-sm flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 cursor-pointer active:scale-95 transition-all"
        >
          <Crosshair className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in"
          className="w-8 h-8 rounded-full bg-white/94 dark:bg-slate-900/90 border border-white dark:border-white/15 text-slate-700 dark:text-slate-200 shadow-sm flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 cursor-pointer active:scale-95 transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out"
          className="w-8 h-8 rounded-full bg-white/94 dark:bg-slate-900/90 border border-white dark:border-white/15 text-slate-700 dark:text-slate-200 shadow-sm flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 cursor-pointer active:scale-95 transition-all"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
