import React from 'react';
import { Layers, Maximize2, Plane, ChevronRight, Hotel } from 'lucide-react';

/**
 * Cleanly parses airport code and city label from a route string like
 * "Kochi (COK) → Amsterdam (AMS)" or "SFO → HND".
 */
function parseAirportEndpoint(rawValue, fallbackLabel) {
  const value = (rawValue || fallbackLabel || '').trim();
  if (!value) {
    const code = (fallbackLabel || 'AIR').slice(0, 3).toUpperCase();
    return { code, city: fallbackLabel || 'Airport' };
  }

  const parenMatch = value.match(/\(([A-Za-z0-9]{3,4})\)/);
  if (parenMatch) {
    return {
      code: parenMatch[1].toUpperCase(),
      city: value.replace(/\(.*?\)/g, '').split(',')[0].trim() || fallbackLabel || parenMatch[1],
    };
  }

  const isCodeOnly = /^[A-Za-z]{3,4}$/.test(value);
  return {
    code: isCodeOnly ? value.toUpperCase() : value.slice(0, 3).toUpperCase(),
    city: isCodeOnly ? fallbackLabel || value.toUpperCase() : value.split(',')[0].trim(),
  };
}

function parseFlightRoute(selectedFlight, itinerary) {
  const routeStr = selectedFlight?.route || '';
  const separator = routeStr.includes('→') ? '→' : routeStr.includes('->') ? '->' : null;
  const parts = separator ? routeStr.split(separator).map((p) => p.trim()).filter(Boolean) : [];

  const originRaw = parts[0] || itinerary?.origin || 'SFO';
  // Always use the FINAL leg endpoint so multi-stop routes (e.g. COK → DXB → AMS) show COK → AMS
  const destRaw = parts.length > 1 ? parts[parts.length - 1] : itinerary?.destination || 'HND';

  return {
    origin: parseAirportEndpoint(originRaw, itinerary?.origin?.split(',')[0]?.trim() || 'Origin'),
    dest: parseAirportEndpoint(destRaw, itinerary?.destination?.split(',')[0]?.trim() || 'Destination'),
  };
}

const BARCODE_BARS = [
  { x: 0, w: 2 },
  { x: 4, w: 1 },
  { x: 7, w: 3 },
  { x: 13, w: 1.5 },
  { x: 17, w: 2.5 },
  { x: 22, w: 1 },
  { x: 25, w: 4 },
  { x: 32, w: 1.5 },
  { x: 36, w: 2 },
  { x: 41, w: 1 },
  { x: 44, w: 3 },
  { x: 50, w: 1.5 },
  { x: 54, w: 2.5 },
  { x: 59, w: 1 },
  { x: 62, w: 3 },
  { x: 68, w: 2 },
  { x: 72, w: 2 },
];

export default function BentoTicketDeckCard({
  itinerary,
  selectedFlight,
  alternateFlight,
  selectedHotel,
  flightPrice,
  formatCurrency,
  onOpenTickets,
}) {
  const { origin, dest } = parseFlightRoute(selectedFlight, itinerary);
  const hotelImage = selectedHotel?.image || null;

  return (
    <div
      onClick={onOpenTickets}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenTickets();
        }
      }}
      className="bento-ticket-card group relative h-full min-h-[220px] lg:min-h-0 rounded-[24px] p-3 sm:p-3.5 flex flex-col justify-between overflow-hidden cursor-pointer select-none
        bg-white/66 dark:bg-slate-900/58 backdrop-blur-2xl
        border border-white/85 dark:border-white/15
        shadow-[0_10px_28px_-10px_rgba(15,23,42,0.10),inset_0_1px_0_rgba(255,255,255,0.92)]
        dark:shadow-[0_14px_32px_-10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.10)]
        transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-10px_rgba(37,99,235,0.15)]"
    >
      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-7 h-7 rounded-[9px] flex items-center justify-center text-white shrink-0 shadow-md shadow-blue-600/20"
            style={{ background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)' }}
          >
            <Layers className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.08em] text-slate-900 dark:text-white leading-none m-0">
              Ticket Deck
            </h3>
            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate m-0 mt-0.5">
              {selectedFlight?.airline || 'Flight'} &amp; {selectedHotel?.name?.split('(')[0]?.trim() || 'Stay'}
            </p>
          </div>
        </div>
        <span className="w-7 h-7 rounded-full bg-white/75 dark:bg-white/10 border border-white/90 dark:border-white/15 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
          <Maximize2 className="w-3 h-3" />
        </span>
      </div>

      {/* Clean Color-Blocked Stacked Passes Stage (No muddy glare shape) */}
      <div className="relative z-10 flex-1 min-h-0 flex items-end justify-center pt-5 pb-1">
        {/* Back Card: Deep Slate Hotel Stay Pass */}
        <div
          className="absolute inset-x-4 top-0.5 h-20 rounded-[18px] overflow-hidden border border-slate-700/80 shadow-md
            -rotate-[3.5deg] group-hover:-rotate-[5.5deg] group-hover:-translate-y-1 transition-transform duration-300"
        >
          {hotelImage ? (
            <img
              src={hotelImage}
              alt={selectedHotel?.name || 'Selected stay'}
              className="w-full h-full object-cover brightness-[0.55]"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/40 to-transparent" />
          <div className="absolute inset-x-3 top-2 flex items-center justify-between gap-2 text-white">
            <span className="flex items-center gap-1 text-[10px] font-bold truncate">
              <Hotel className="w-3 h-3 shrink-0 text-amber-300" />
              <span className="truncate">{selectedHotel?.name || 'Selected Stay'}</span>
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-bold shrink-0">
              {selectedHotel?.rating || '4.9 ★'} · {formatCurrency(selectedHotel?.pricePerNight || 340)}/nt
            </span>
          </div>
        </div>

        {/* Mid Card: Distinct Slate-Teal Alternate Flight Pass */}
        <div
          style={{
            background: 'linear-gradient(125deg, #0f172a 0%, #0c4a6e 55%, #0369a1 100%)',
          }}
          className="absolute inset-x-2 top-3.5 h-20 rounded-[18px] border border-sky-300/50 shadow-md
            rotate-[2deg] group-hover:rotate-[3.8deg] group-hover:-translate-y-0.5 transition-transform duration-300 px-3.5 pt-2"
        >
          <div className="flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-wider text-sky-100/90">
            <span className="truncate">
              {alternateFlight ? `Alt: ${alternateFlight.airline}` : 'Alternate Option'}
            </span>
            {alternateFlight?.estimatedPrice && (
              <span className="shrink-0 text-sky-200 font-mono">
                {formatCurrency(alternateFlight.estimatedPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Front Hero Boarding Pass */}
        <div
          className="relative w-full rounded-[22px] overflow-hidden
            bg-gradient-to-b from-white via-slate-50/95 to-sky-50/90 dark:from-slate-800 dark:via-slate-800/95 dark:to-slate-900
            border border-white dark:border-blue-400/30
            shadow-[0_14px_30px_-8px_rgba(37,99,235,0.18),inset_0_1px_1px_rgba(255,255,255,1)]
            dark:shadow-[0_16px_34px_-8px_rgba(0,0,0,0.55)]"
        >
          {/* Header Strip */}
          <div
            className="px-3.5 py-2 flex items-center justify-between gap-2 text-white"
            style={{ background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)' }}
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <Plane className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[10.5px] font-extrabold uppercase tracking-[0.06em] truncate">
                {selectedFlight?.airline || 'Selected Flight'}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 border border-white/35 text-[9px] font-bold shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
              {selectedFlight?.stops || 'Nonstop'}
            </span>
          </div>

          {/* Bookend Airport Codes & Trajectory */}
          <div className="px-4 pt-2 pb-2 flex items-center justify-between gap-2">
            <div className="text-left shrink-0">
              <div className="text-2xl sm:text-[26px] font-extrabold font-mono text-slate-900 dark:text-white leading-none tracking-tight">
                {origin.code}
              </div>
              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[92px] mt-1">
                {origin.city}
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center min-w-[68px]">
              <div className="w-full relative flex items-center justify-center">
                <div className="w-full border-t border-dashed border-slate-300 dark:border-slate-600" />
                <span className="absolute w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-700/60 flex items-center justify-center">
                  <Plane className="w-3 h-3 text-blue-600 dark:text-blue-400 rotate-90" />
                </span>
              </div>
              <span className="mt-2 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700/80 text-[9px] font-bold font-mono text-slate-600 dark:text-slate-300">
                {selectedFlight?.duration || '—'}
              </span>
            </div>

            <div className="text-right shrink-0">
              <div className="text-2xl sm:text-[26px] font-extrabold font-mono text-slate-900 dark:text-white leading-none tracking-tight">
                {dest.code}
              </div>
              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[92px] mt-1">
                {dest.city}
              </div>
            </div>
          </div>

          {/* Perforated Tear-Off Seam with Recessed Side Notches */}
          <div className="relative px-4">
            <div className="border-t border-dashed border-slate-200 dark:border-slate-700" />
            <span className="pointer-events-none absolute -left-[7px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-sky-100/95 dark:bg-slate-900 border border-white/90 dark:border-white/15" />
            <span className="pointer-events-none absolute -right-[7px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-sky-100/95 dark:bg-slate-900 border border-white/90 dark:border-white/15" />
          </div>

          {/* Bottom Stub: Fare + Status + Barcode */}
          <div className="px-4 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-4 min-w-0">
              <div>
                <div className="text-[8px] font-bold uppercase tracking-wider text-slate-400">
                  Selected Fare
                </div>
                <div className="text-base font-extrabold font-mono text-slate-900 dark:text-white leading-tight">
                  {formatCurrency(flightPrice)}
                </div>
              </div>

              <div className="hidden sm:block">
                <div className="text-[8px] font-bold uppercase tracking-wider text-slate-400">
                  Pass Status
                </div>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mt-0.5 rounded-md bg-blue-50 dark:bg-blue-950/70 text-[9px] font-bold text-blue-600 dark:text-blue-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse" />
                  Active Pass
                </span>
              </div>
            </div>

            {/* Crisp Mini Barcode */}
            <svg
              width="66"
              height="24"
              viewBox="0 0 74 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0 opacity-85 text-slate-800 dark:text-slate-200"
            >
              {BARCODE_BARS.map((bar) => (
                <rect
                  key={bar.x}
                  x={bar.x}
                  y="2"
                  width={bar.w}
                  height="24"
                  fill="currentColor"
                  rx="0.5"
                />
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* Footer Link */}
      <div className="relative z-10 pt-2 border-t border-white/70 dark:border-white/10 flex items-center justify-between text-[11px] font-bold text-blue-600 dark:text-blue-400">
        <span>Tap to Fan &amp; Flip Tickets</span>
        <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
      </div>
    </div>
  );
}
