import React, { useState } from 'react';
import { 
  Plane, 
  Hotel, 
  MapPin, 
  ExternalLink, 
  RotateCw, 
  Check, 
  Clock, 
  Luggage, 
  ShieldCheck, 
  Sparkles,
  Compass
} from 'lucide-react';

export default function ManualBookingGrid({
  flightOptions = [],
  hotelRecommendations = [],
  selectedFlightIndex = 0,
  onSelectFlight,
  selectedHotelIndex = 0,
  onSelectHotel,
  currency = 'USD',
  daysCount = 4
}) {
  // Track independent flip state for flight and hotel cards
  const [flippedFlights, setFlippedFlights] = useState({});
  const [flippedHotels, setFlippedHotels] = useState({});

  const toggleFlightFlip = (idx) => {
    setFlippedFlights((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleHotelFlip = (idx) => {
    setFlippedHotels((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const formatCurrency = (val) => {
    if (val === undefined || val === null) return '$0';
    const symbols = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      JPY: '¥',
      INR: '₹',
      CAD: 'CA$',
      AUD: 'AU$',
    };
    const sym = symbols[currency] || `${currency} `;
    return `${sym}${Number(val).toLocaleString()}`;
  };

  const nightsCount = Math.max(1, daysCount - 1);

  return (
    <div className="w-full space-y-6 mb-10 sm:mb-12">
      
      {/* Section Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-sky-400 block mb-1">
            Reservations
          </span>
          <h2 className="text-2xl sm:text-[1.75rem] font-extrabold text-slate-900 dark:text-white tracking-[-0.025em]">
            Flights & Stays
          </h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
          Select preferred options to update your budget. Click any card to flip for insider notes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* 1. FLIGHT BOARDING-PASS 3D FLIP CARDS */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between pb-0.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-sky-400">
                <Plane className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight">
                Flight Boarding Passes
              </h3>
            </div>
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Tap card to flip
            </span>
          </div>

          <div className="space-y-4">
            {flightOptions.map((flight, idx) => {
              const isSelected = selectedFlightIndex === idx;
              const isFlipped = !!flippedFlights[idx];
              const parts = flight.route ? flight.route.split('→').map((s) => s.trim()).filter(Boolean) : [];
              const origin = parts[0] || 'SFO';
              const dest = parts.length > 1 ? parts[parts.length - 1] : 'HND';

              return (
                <div 
                  key={idx}
                  className="flip-card-container w-full h-[252px] cursor-pointer"
                  onClick={() => toggleFlightFlip(idx)}
                >
                  <div className={`flip-card-inner ${isFlipped ? 'flipped' : ''}`}>
                    
                    {/* FRONT FACE (Sharp Boarding Pass) */}
                    <div 
                      className={`flip-card-front !rounded-2xl p-0 flex flex-col justify-between border overflow-hidden transition-all ${
                        isSelected 
                          ? 'bg-white dark:bg-slate-900 border-blue-500/70 dark:border-sky-400/70 shadow-[0_12px_30px_rgba(37,99,235,0.12)] ring-1 ring-blue-500/15' 
                          : 'bg-white/85 dark:bg-slate-900/80 border-white/95 dark:border-white/12 hover:border-slate-300 dark:hover:border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_22px_rgba(15,23,42,0.06)]'
                      }`}
                    >
                      {/* Top Accent Header Bar */}
                      <div
                        className={`px-5 py-3 flex items-center justify-between border-b ${
                          isSelected
                            ? 'text-white border-transparent'
                            : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200/70 dark:border-white/10'
                        }`}
                        style={isSelected ? { background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)' } : undefined}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`text-xs font-extrabold uppercase tracking-wide truncate ${isSelected ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                            {flight.airline}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                            isSelected
                              ? 'bg-white/20 text-white border border-white/25'
                              : 'bg-blue-500/10 text-blue-700 dark:text-sky-300 border border-blue-500/20'
                          }`}>
                            {flight.stops}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectFlight(idx);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                            isSelected
                              ? 'bg-white text-blue-700 shadow-xs'
                              : 'bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" strokeWidth={2.8} />}
                          <span>{isSelected ? 'Selected' : 'Select'}</span>
                        </button>
                      </div>

                      {/* Airport Route Display */}
                      <div className="px-5 py-4 flex items-center justify-between flex-1">
                        <div className="text-left">
                          <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono tabular-nums">
                            {origin}
                          </span>
                          <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 m-0 uppercase tracking-[0.14em] mt-0.5">
                            Departure
                          </p>
                        </div>

                        <div className="flex flex-col items-center px-4 flex-1">
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1.5 font-mono">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>{flight.duration}</span>
                          </span>
                          <div className="w-full flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-sky-400 shrink-0" />
                            <div className="flex-1 border-t border-dashed border-slate-300 dark:border-slate-600" />
                            <Plane className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 rotate-90 shrink-0" />
                            <div className="flex-1 border-t border-dashed border-slate-300 dark:border-slate-600" />
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-sky-400 shrink-0" />
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono tabular-nums">
                            {dest}
                          </span>
                          <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 m-0 uppercase tracking-[0.14em] mt-0.5">
                            Arrival
                          </p>
                        </div>
                      </div>

                      {/* Perforated Divider & Bottom Bar */}
                      <div className="relative px-5 py-3.5 border-t border-dashed border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50/40 dark:bg-white/[0.02]">
                        <div>
                          <span className="text-xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
                            {formatCurrency(flight.estimatedPrice)}
                          </span>
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 ml-1.5">round-trip</span>
                        </div>

                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-600 dark:text-sky-400">
                          <RotateCw className="w-3 h-3" />
                          <span>Tip & Booking</span>
                        </div>
                      </div>
                    </div>

                    {/* BACK FACE (Insider Tip & Booking Portal) */}
                    <div className="flip-card-back !rounded-2xl p-5 flex flex-col justify-between bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 text-white border border-sky-500/30 shadow-xl">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Compass className="w-4 h-4 text-blue-400" />
                            <span className="text-xs font-black uppercase tracking-wider text-blue-300">
                              Insider Route Intelligence
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFlightFlip(idx);
                            }}
                            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                          >
                            <RotateCw className="w-3 h-3" />
                            <span>Flip back</span>
                          </button>
                        </div>

                        <div className="p-3.5 rounded-xl bg-white/10 border border-white/10 backdrop-blur-md">
                          <p className="text-xs text-slate-200 leading-relaxed m-0 font-medium">
                            {flight.tip || 'Book 6–8 weeks in advance for optimal seat selection on this nonstop service.'}
                          </p>
                        </div>

                        <div className="flex items-center gap-4 text-[11px] text-slate-300 pt-1">
                          <div className="flex items-center gap-1">
                            <Luggage className="w-3.5 h-3.5 text-blue-400" />
                            <span>1 Carry-on + 2 Checked Bags Included</span>
                          </div>
                        </div>
                      </div>

                      {/* Direct CTA */}
                      <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                        <span className="text-xs text-slate-300 font-medium">
                          {flight.airline} • {flight.route}
                        </span>

                        <a
                          href={flight.bookingSearchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="px-4 py-2 rounded-full text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-all flex items-center gap-1.5 shadow-md shadow-blue-600/30 cursor-pointer"
                        >
                          <span>Book on Google Flights</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ======================================================= */}
        {/* 2. HOTEL PHOTO 3D FLIP CARDS                            */}
        {/* ======================================================= */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-sky-50 dark:bg-sky-500/15 border border-sky-200/60 dark:border-sky-500/30 flex items-center justify-center text-sky-600 dark:text-sky-400">
                <Hotel className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-base font-black text-slate-900 dark:text-slate-50">
                Handpicked Stays
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-400">
              Flip for neighborhood walkability
            </span>
          </div>

          <div className="space-y-5">
            {hotelRecommendations.map((hotel, idx) => {
              const isSelected = selectedHotelIndex === idx;
              const isFlipped = !!flippedHotels[idx];
              const totalHotelStay = hotel.pricePerNight * nightsCount;
              const hotelImg = hotel.image || 
                (idx === 0 
                  ? 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'
                  : 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80');

              return (
                <div 
                  key={idx}
                  className="flip-card-container w-full h-[252px] cursor-pointer"
                  onClick={() => toggleHotelFlip(idx)}
                >
                  <div className={`flip-card-inner ${isFlipped ? 'flipped' : ''}`}>
                    
                    {/* FRONT FACE (Sharp Property Card) */}
                    <div 
                      className={`flip-card-front !rounded-2xl flex flex-col justify-between border overflow-hidden transition-all ${
                        isSelected 
                          ? 'bg-white dark:bg-slate-900 border-blue-500/70 dark:border-sky-400/70 shadow-[0_12px_30px_rgba(37,99,235,0.12)] ring-1 ring-blue-500/15' 
                          : 'bg-white/85 dark:bg-slate-900/80 border-white/95 dark:border-white/12 hover:border-slate-300 dark:hover:border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_22px_rgba(15,23,42,0.06)]'
                      }`}
                    >
                      {/* Photo Thumbnail Header */}
                      <div className="relative h-28 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img 
                          src={hotelImg} 
                          alt={hotel.name}
                          decoding="async"
                          className="w-full h-full object-cover filter brightness-95 hover:scale-105 transition-transform duration-500" 
                        />
                        <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-lg text-[11px] font-bold bg-white/92 dark:bg-slate-950/85 text-slate-900 dark:text-white border border-white/70 dark:border-white/15 backdrop-blur-md shadow-xs flex items-center gap-1 tabular-nums">
                          <span className="text-amber-500">★</span>
                          <span>{hotel.rating}</span>
                        </div>

                        {/* Select Stay Toggle */}
                        <div className="absolute top-2.5 right-2.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectHotel(idx);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer shadow-sm ${
                              isSelected
                                ? 'bg-blue-600 text-white'
                                : 'bg-white/92 dark:bg-slate-900/85 text-slate-700 dark:text-slate-100 hover:bg-white'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 text-white" strokeWidth={2.8} />}
                            <span>{isSelected ? 'Selected' : 'Select Stay'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Content Body */}
                      <div className="p-4 flex flex-col justify-between flex-1">
                        <div>
                          <h4 className="text-base font-black text-slate-900 dark:text-slate-50 tracking-tight leading-tight">
                            {hotel.name}
                          </h4>
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{hotel.neighborhood}</span>
                          </p>
                        </div>

                        <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-between">
                          <div>
                            <span className="text-lg font-black text-slate-900 dark:text-slate-50">
                              {formatCurrency(hotel.pricePerNight)}
                            </span>
                            <span className="text-xs text-slate-400 dark:text-slate-400 ml-1">/ night</span>
                          </div>

                          <div className="flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300">
                            <RotateCw className="w-3 h-3" />
                            <span>Flip for Details</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* ---------------- BACK FACE (Why It Fits & Booking CTA) ---------------- */}
                    <div className="flip-card-back p-6 flex flex-col justify-between bg-gradient-to-br from-slate-900 via-slate-850 to-sky-950 text-white border border-sky-900/60 shadow-lg">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-sky-400" />
                            <span className="text-xs font-black uppercase tracking-wider text-sky-300">
                              Why This Stay Fits
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleHotelFlip(idx);
                            }}
                            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                          >
                            <RotateCw className="w-3 h-3" />
                            <span>Flip back</span>
                          </button>
                        </div>

                        <div className="p-3.5 rounded-xl bg-white/10 border border-white/10 backdrop-blur-md">
                          <p className="text-xs text-slate-200 leading-relaxed m-0 font-medium">
                            {hotel.whyItFits}
                          </p>
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-300 pt-1">
                          <span>Neighborhood: <strong>{hotel.neighborhood}</strong></span>
                          <span>Total for {nightsCount} nights: <strong>{formatCurrency(totalHotelStay)}</strong></span>
                        </div>
                      </div>

                      {/* Direct CTA */}
                      <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                        <span className="text-xs text-slate-300 font-medium">
                          {hotel.name}
                        </span>

                        <a
                          href={hotel.bookingSearchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="px-4 py-2 rounded-full text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white transition-all flex items-center gap-1.5 shadow-md shadow-sky-600/30 cursor-pointer"
                        >
                          <span>Check Availability</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
