import React, { useState } from 'react';
import { 
  Sparkles, 
  MapPin, 
  ArrowRight, 
  Ticket, 
  Calendar, 
  DollarSign, 
  Utensils, 
  CheckSquare, 
  Plane, 
  Hotel, 
  Clock, 
  ExternalLink, 
  Check, 
  Compass, 
  Search,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { resolveDestinationFallbackPhoto, resolveActivityPhoto, resolveRestaurantPhoto } from '../../utils/travelPhotos';

export default function MobileRoadmapView({
  itinerary,
  destination: propDestination,
  selectedFlightIndex = 0,
  onSelectFlight,
  selectedHotelIndex = 0,
  onSelectHotel,
  onPlanTrip,
  currency = 'USD',
  checklist = [],
  onToggleChecklistItem,
  onOpenPlanSwitcher,
}) {
  // Active category: 'tickets' | 'schedule' | 'dining' | 'budget' | 'checklist'
  const [activeSection, setActiveSection] = useState('tickets');
  const [selectedDay, setSelectedDay] = useState(1);
  const [isFlippedFlight, setIsFlippedFlight] = useState(false);
  const [showAllFlights, setShowAllFlights] = useState(false);
  const [showAllHotels, setShowAllHotels] = useState(false);

  if (!itinerary) return null;

  // Accurately resolve destination from prop, itinerary destination, or tripTitle
  const destination = 
    (propDestination && propDestination !== 'Destination' ? propDestination : null) || 
    itinerary?.destination || 
    (itinerary?.tripTitle ? itinerary.tripTitle.split(/[:•-]/)[0].trim() : 'Tokyo');

  const tripTitle = itinerary?.tripTitle || destination;
  const cityName = destination.split(',')?.[0]?.trim() || tripTitle;

  const rawDays = itinerary?.days;
  const daysCount = Array.isArray(rawDays) 
    ? rawDays.length 
    : (typeof rawDays === 'number' ? rawDays : (typeof itinerary?.daysCount === 'number' ? itinerary.daysCount : 4));
  const nightsCount = Math.max(1, daysCount - 1);

  // Robust normalized days array (prevents crash when blueprint has numeric days or partial data)
  const daysList = Array.isArray(rawDays) && rawDays.length > 0
    ? rawDays
    : Array.from({ length: Math.min(daysCount, 7) }, (_, i) => ({
        day: i + 1,
        theme: i === 0 ? 'Arrival & Landmark Exploration' : i === 1 ? 'Scenic Panorama & Rail Trails' : i === 2 ? 'Local Culture & Alpine Villages' : 'Hidden Gems & Departure',
        activities: [
          {
            time: '09:30 AM',
            title: `Morning Highlights of ${cityName}`,
            description: `Guided walk through scenic viewpoints, iconic town centers, and local market paths in ${cityName}.`,
            estimatedCost: 35,
            mapOrBookingUrl: 'https://maps.google.com'
          },
          {
            time: '02:30 PM',
            title: `Panoramic Excursion & Cultural Exploration`,
            description: `Scenic afternoon rail, lake, or scenic mountain excursion discovering panoramic vantage points.`,
            estimatedCost: 55,
            mapOrBookingUrl: 'https://maps.google.com'
          }
        ],
        restaurantPicks: [
          {
            name: `The Grand Bistro ${cityName}`,
            cuisine: 'Authentic Regional Cuisine',
            priceRange: '$$$',
            signatureDish: 'Chef tasting selection with seasonal farm-to-table pairings'
          }
        ]
      }));

  const flightOptions = itinerary?.flightOptions && itinerary.flightOptions.length > 0
    ? itinerary.flightOptions
    : [
        {
          airline: 'Premier Air Service',
          route: `SFO → ${cityName}`,
          estimatedPrice: 980,
          duration: '10h 30m',
          stops: 'Nonstop',
          bookingSearchUrl: `https://www.google.com/travel/flights?q=flights+to+${encodeURIComponent(destination)}`,
          tip: 'Book 6 weeks ahead for the best seat selection.'
        }
      ];

  const hotelRecommendations = itinerary?.hotelRecommendations && itinerary.hotelRecommendations.length > 0
    ? itinerary.hotelRecommendations
    : [
        {
          name: `The Grand Luxury Resort ${cityName}`,
          neighborhood: 'City Center & Scenic Quarter',
          pricePerNight: 280,
          rating: '4.9 ★',
          image: itinerary?.heroImage || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
          whyItFits: 'Prime central location with panoramic mountain and city views.',
          bookingSearchUrl: `https://www.google.com/travel/hotels?q=${encodeURIComponent(destination)}`
        }
      ];

  const selectedFlight = flightOptions[selectedFlightIndex] || flightOptions[0];
  const selectedHotel = hotelRecommendations[selectedHotelIndex] || hotelRecommendations[0];

  const formatCurrency = (val) => {
    if (val === undefined || val === null) return '$0';
    const symbols = { USD: '$', EUR: '€', GBP: '£', JPY: '¥', INR: '₹', CAD: 'CA$', AUD: 'AU$' };
    const sym = symbols[currency] || `${currency} `;
    return `${sym}${Number(Math.round(val)).toLocaleString()}`;
  };

  // Recalculate dynamic budget
  const flightPrice = selectedFlight?.estimatedPrice ?? itinerary?.budgetBreakdown?.flights ?? 1150;
  const hotelTotalPrice = selectedHotel ? selectedHotel.pricePerNight * nightsCount : (itinerary?.budgetBreakdown?.accommodation ?? 1020);
  const foodAndDining = itinerary?.budgetBreakdown?.foodAndDining ?? 620;
  const activitiesAndTransit = itinerary?.budgetBreakdown?.activitiesAndLocalTransit ?? 400;
  const totalCalculated = flightPrice + hotelTotalPrice + foodAndDining + activitiesAndTransit;

  const pFlights = Math.max(5, (flightPrice / totalCalculated) * 100);
  const pHotels = Math.max(5, (hotelTotalPrice / totalCalculated) * 100);
  const pFood = Math.max(5, (foodAndDining / totalCalculated) * 100);
  const pTransit = Math.max(5, 100 - (pFlights + pHotels + pFood));

  // Visual Category Cards (Matching the Mountains / Camp / Park carousel in mockup)
  const categoryCards = [
    { 
      id: 'tickets', 
      label: 'Tickets & Stay', 
      sublabel: `${flightOptions.length} Flights • ${hotelRecommendations.length} Stays`,
      image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=300&q=80',
    },
    { 
      id: 'schedule', 
      label: 'Schedule', 
      sublabel: `${daysCount} Days Itinerary`,
      image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=300&q=80',
    },
    { 
      id: 'dining', 
      label: 'Dining', 
      sublabel: 'Curated Local Picks',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=300&q=80',
    },
    { 
      id: 'budget', 
      label: 'Budget', 
      sublabel: formatCurrency(totalCalculated),
      image: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=300&q=80',
    },
    { 
      id: 'checklist', 
      label: 'Checklist', 
      sublabel: `${checklist.filter(c => c.checked).length}/${checklist.length} Done`,
      image: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=300&q=80',
    },
  ];

  const heroImageUrl = 
    itinerary?.heroImages?.[0] || 
    itinerary?.heroImage || 
    resolveDestinationFallbackPhoto(destination);

  // Active day details for schedule
  const activeDayPlan = daysList.find((d) => d.day === selectedDay) || daysList[0];
  const displayedDays = selectedDay === 'all' ? daysList : (activeDayPlan ? [activeDayPlan] : []);

  // Checklist completion
  const completedCount = checklist.filter((c) => c.checked).length;
  const checklistPercent = checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  const [origCode, destCode] = selectedFlight?.route ? selectedFlight.route.split('→').map(s => s.trim()) : ['SFO', destination.split(',')?.[0]?.trim() || 'HND'];

  return (
    <div className="w-full flex flex-col space-y-5 animate-fadeIn px-3.5 pt-1 pb-8">
      
      {/* ========================================================= */}
      {/* 1. FEATURED DESTINATION HERO CARD                         */}
      {/* ========================================================= */}
      <div className="relative w-full h-[290px] rounded-[28px] overflow-hidden shadow-xl border border-white/60 dark:border-white/10 group bg-slate-900 shrink-0">
        <img
          src={heroImageUrl}
          alt={tripTitle}
          onError={(e) => {
            e.currentTarget.src = resolveDestinationFallbackPhoto(destination);
          }}
          className="w-full h-full object-cover filter brightness-[0.78] contrast-[1.05]"
        />

        {/* High-Contrast Gradient Scrim */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.40) 0%, rgba(15, 23, 42, 0.10) 40%, rgba(15, 23, 42, 0.94) 100%)',
          }}
        />

        {/* Top Floating Pill Row (Single-line safe down to 320px) */}
        <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap bg-white/30 dark:bg-white/15 text-white backdrop-blur-xl border border-white/60 dark:border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),0_2px_8px_rgba(0,0,0,0.12)]">
            <Sparkles className="w-3.5 h-3.5 text-slate-100 shrink-0" aria-hidden="true" />
            <span>For you</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenPlanSwitcher && (
              <button
                type="button"
                onClick={onOpenPlanSwitcher}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap bg-white/45 dark:bg-white/20 text-white backdrop-blur-xl border border-white/70 dark:border-white/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_2px_8px_rgba(0,0,0,0.12)] active:scale-96 transition-[transform,background-color] cursor-pointer"
              >
                <span>Itinerary</span>
                <ArrowRight className="w-3 h-3 text-white shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Bottom Hero Destination Meta */}
        <div className="absolute bottom-4 inset-x-4 z-10 space-y-1">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight drop-shadow-md font-serif-display">
            {destination.split(',')?.[0]?.trim() || tripTitle}
          </h2>
          <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed drop-shadow-xs font-normal">
            {itinerary?.summary || `${daysCount} Days bespoke itinerary with flight, stay, and curated landmark routing.`}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-1 text-[11px] font-bold text-white/90">
            <span className="whitespace-nowrap">📅 {daysCount} Days</span>
            <span aria-hidden="true">•</span>
            <span className="truncate max-w-[140px]">✈️ {selectedFlight?.airline || 'Flights'}</span>
            <span aria-hidden="true">•</span>
            <span className="truncate max-w-[100px]">🏨 {selectedHotel?.name ? selectedHotel.name.split(' ')?.[0] : 'Hotel'}</span>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. CATEGORIES SECTION (MATCHING MOUNTAINS / CAMP / PARK)  */}
      {/* ========================================================= */}
      <div className="w-full space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-base font-black text-slate-900 dark:text-white tracking-tight">
            Categories
          </h3>
          <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
            {categoryCards.find(c => c.id === activeSection)?.label}
          </span>
        </div>

        {/* Horizontal Photo Cards Row */}
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1 -mx-3.5 px-3.5">
          {categoryCards.map((card) => {
            const isActive = activeSection === card.id;

            return (
              <div 
                key={card.id}
                onClick={() => setActiveSection(card.id)}
                className="flex flex-col items-center gap-1.5 cursor-pointer shrink-0 select-none active:scale-95 transition-all"
              >
                <div className={`w-[84px] h-[84px] rounded-[22px] overflow-hidden relative transition-transform duration-100 ${
                  isActive 
                    ? 'border-2 border-blue-600 dark:border-sky-400 ring-2 ring-blue-500/30 dark:ring-sky-400/40 shadow-md scale-[1.03]' 
                    : 'border border-slate-200/80 dark:border-white/15 shadow-xs'
                }`}>
                  <img 
                    src={card.image} 
                    alt={card.label} 
                    className="w-full h-full object-cover"
                  />
                  <div className={`absolute inset-0 transition-colors ${
                    isActive ? 'bg-blue-600/10 dark:bg-sky-400/15' : 'bg-black/10'
                  }`} />
                </div>
                <span className={`text-[11px] whitespace-nowrap transition-colors ${
                  isActive 
                    ? 'font-black text-blue-600 dark:text-sky-300' 
                    : 'font-bold text-slate-700 dark:text-slate-200'
                }`}>
                  {card.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. DYNAMIC ACTIVE CATEGORY DETAIL CONTAINER                */}
      {/* ========================================================= */}
      <div className="w-full space-y-4 pt-1">

        {/* ---------------- CATEGORY A: TICKETS & STAY ---------------- */}
        {activeSection === 'tickets' && (
          <div className="space-y-4 animate-fadeIn">
            
            {/* 1. Selected Flight Boarding Pass (Single, Focused, Interactive) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Plane className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                  <span>Selected Flight</span>
                </span>
                <span className="text-[10px] font-semibold text-slate-400">
                  Tap card to flip info
                </span>
              </div>

              {/* Featured Selected Ticket (Apple Wallet Style) */}
              <div 
                onClick={() => setIsFlippedFlight(!isFlippedFlight)}
                className="flip-card-container w-full h-[205px] cursor-pointer"
              >
                <div className={`flip-card-inner ${isFlippedFlight ? 'flipped' : ''}`}>
                  {/* FRONT FACE with Translucent Frosted Glass & Specular Chrome Rim */}
                  <div className="flip-card-front p-4 rounded-2xl flex flex-col justify-between bg-white/70 dark:bg-white/[0.08] backdrop-blur-xl border border-white/80 dark:border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_6px_20px_rgba(15,23,42,0.06)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_8px_32px_rgba(0,0,0,0.4)]">
                    {/* Airline & Stops */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black text-slate-900 dark:text-white uppercase truncate max-w-[170px]">
                          {selectedFlight.airline}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-white/50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border border-white/70 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]">
                        {selectedFlight.stops || 'Nonstop'}
                      </span>
                    </div>

                    {/* Route Arc */}
                    <div className="flex items-center justify-between font-mono py-1">
                      <div className="text-left">
                        <span className="text-xl font-black text-slate-900 dark:text-white block leading-none">
                          {origCode}
                        </span>
                        <span className="text-[9px] text-slate-500 font-sans">Origin</span>
                      </div>

                      <div className="flex-1 flex flex-col items-center px-3">
                        <div className="w-full flex items-center justify-center relative">
                          <div className="w-full border-t border-slate-300/70 dark:border-slate-700" />
                          <Plane className="w-3 h-3 text-slate-600 dark:text-slate-400 rotate-90 absolute bg-white/80 dark:bg-slate-900 px-0.5 rounded-full" />
                        </div>
                        <span className="text-[9px] text-slate-500 font-sans mt-1">{selectedFlight.duration}</span>
                      </div>

                      <div className="text-right">
                        <span className="text-xl font-black text-slate-900 dark:text-white block leading-none">
                          {destCode}
                        </span>
                        <span className="text-[9px] text-slate-500 font-sans">Arrival</span>
                      </div>
                    </div>

                    {/* Perforated Seam */}
                    <div className="relative my-0.5">
                      <div className="border-t border-dashed border-slate-300/70 dark:border-slate-700 w-full" />
                      <div className="absolute -left-[22px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-slate-100 dark:bg-slate-950 border border-white/80 dark:border-slate-700" />
                      <div className="absolute -right-[22px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-slate-100 dark:bg-slate-950 border border-white/80 dark:border-slate-700" />
                    </div>

                    {/* Fare & Active Badge (Specular Frosted Glass Wash, Zero Solid Black) */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <span className="text-[9px] text-slate-400 block leading-none">Estimated Fare</span>
                        <span className="text-sm font-black text-slate-900 dark:text-white font-mono">
                          {formatCurrency(selectedFlight.estimatedPrice)}
                        </span>
                      </div>

                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-400/20 dark:bg-white/16 text-slate-900 dark:text-white border border-white/75 dark:border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_2px_6px_rgba(15,23,42,0.04)]">
                        ✓ Selected Route
                      </span>
                    </div>
                  </div>

                  {/* BACK FACE */}
                  <div className="flip-card-back p-4 rounded-2xl bg-slate-950 text-white flex flex-col justify-between border border-white/20">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Insider Curator Tip
                      </span>
                      <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                        {selectedFlight.tip || 'Book 45–60 days in advance for premier seat selection and optimal fares.'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                      <a
                        href={selectedFlight.bookingSearchUrl || 'https://google.com/flights'}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-slate-950 hover:bg-slate-100"
                      >
                        <span>Search Google Flights</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <span className="text-[10px] text-slate-400">Tap to flip back</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expand/Collapse Alternate Flights */}
              {flightOptions.length > 1 && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowAllFlights(!showAllFlights)}
                    className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-slate-100/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10 flex items-center justify-between active:scale-[0.99] transition-all cursor-pointer"
                  >
                    <span>{showAllFlights ? 'Hide other flight routes' : `Switch flight (${flightOptions.length - 1} other routes available)`}</span>
                    {showAllFlights ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {showAllFlights && (
                    <div className="space-y-2 pt-2 animate-fadeIn">
                      {flightOptions.map((fl, idx) => {
                        if (idx === selectedFlightIndex) return null;
                        const [fOrig, fDest] = fl.route ? fl.route.split('→').map(s => s.trim()) : [origCode, destCode];

                        return (
                          <div 
                            key={idx}
                            onClick={() => {
                              onSelectFlight && onSelectFlight(idx);
                              setShowAllFlights(false);
                            }}
                            className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 cursor-pointer hover:border-slate-400"
                          >
                            <div>
                              <span className="text-xs font-black text-slate-900 dark:text-white block">{fl.airline}</span>
                              <span className="text-[10px] text-slate-500 font-mono">{fOrig} → {fDest} • {fl.duration}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">{formatCurrency(fl.estimatedPrice)}</span>
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">Select</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 2. Selected Hotel Stay Card */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Hotel className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                  <span>Handpicked Stay</span>
                </span>
                <span className="text-[10px] font-semibold text-amber-600">
                  ★ {typeof selectedHotel?.rating === 'string' ? selectedHotel.rating.replace('★', '').trim() : selectedHotel?.rating || '4.8'}
                </span>
              </div>

              {/* Featured Selected Hotel Card (Translucent Frosted Glass + Specular Chrome Rim) */}
              <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-white/[0.08] backdrop-blur-xl border border-white/80 dark:border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_6px_20px_rgba(15,23,42,0.06)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_8px_32px_rgba(0,0,0,0.4)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-white/80 dark:border-white/10 shadow-xs">
                    {selectedHotel?.image ? (
                      <img 
                        src={selectedHotel.image} 
                        alt={selectedHotel.name}
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600">
                        <Hotel className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-black text-slate-900 dark:text-white truncate">
                      {selectedHotel?.name}
                    </h4>
                    {selectedHotel?.neighborhood && (
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {selectedHotel.neighborhood}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-700 dark:text-slate-300 font-mono mt-0.5 font-bold">
                      {formatCurrency(selectedHotel?.pricePerNight)} <span className="font-sans text-[9px] font-normal text-slate-400">/night</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-400/20 dark:bg-white/16 text-slate-900 dark:text-white border border-white/75 dark:border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_2px_6px_rgba(15,23,42,0.04)]">
                    ✓ Reserved
                  </span>
                </div>
              </div>

              {/* Expand/Collapse Alternate Hotels */}
              {hotelRecommendations.length > 1 && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowAllHotels(!showAllHotels)}
                    className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-slate-100/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10 flex items-center justify-between active:scale-[0.99] transition-all cursor-pointer"
                  >
                    <span>{showAllHotels ? 'Hide other hotel options' : `Switch hotel (${hotelRecommendations.length - 1} other stays available)`}</span>
                    {showAllHotels ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {showAllHotels && (
                    <div className="space-y-2 pt-2 animate-fadeIn">
                      {hotelRecommendations.map((ht, idx) => {
                        if (idx === selectedHotelIndex) return null;

                        return (
                          <div 
                            key={idx}
                            onClick={() => {
                              onSelectHotel && onSelectHotel(idx);
                              setShowAllHotels(false);
                            }}
                            className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 cursor-pointer hover:border-slate-400"
                          >
                            <div className="min-w-0">
                              <span className="text-xs font-black text-slate-900 dark:text-white block truncate">{ht.name}</span>
                              <span className="text-[10px] text-slate-500 font-mono">{formatCurrency(ht.pricePerNight)}/night</span>
                            </div>
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">Select</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        )}

        {/* ---------------- CATEGORY B: SCHEDULE ---------------- */}
        {activeSection === 'schedule' && (
          <div className="space-y-4 animate-fadeIn">
            {/* Quick Day Selector Pills (Specular Chrome Glass Rim, No Solid Black) */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              <button
                type="button"
                onClick={() => setSelectedDay('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer shrink-0 backdrop-blur-xl active:scale-95 transition-transform duration-100 ${
                  selectedDay === 'all'
                    ? 'bg-blue-600 text-white border border-blue-600 shadow-sm shadow-blue-500/30 font-black'
                    : 'bg-white/70 dark:bg-white/10 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-white/15 font-bold'
                }`}
              >
                All Days
              </button>
              {daysList.map((d) => (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => setSelectedDay(d.day)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer shrink-0 backdrop-blur-xl active:scale-95 transition-transform duration-100 ${
                    selectedDay === d.day
                      ? 'bg-blue-600 text-white border border-blue-600 shadow-sm shadow-blue-500/30 font-black'
                      : 'bg-white/70 dark:bg-white/10 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-white/15 font-bold'
                  }`}
                >
                  Day {d.day}
                </button>
              ))}
            </div>

            {/* Chronological Stops Timeline */}
            <div className="space-y-3">
              {displayedDays.map((d) => (
                <div key={d.day} className="space-y-2.5">
                  <div className="flex items-center gap-2 pt-2">
                    <span className="w-2 h-2 rounded-full bg-slate-900 dark:bg-white" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                      Day {d.day} • {d.theme || 'Exploration'}
                    </h3>
                  </div>

                  <div className="space-y-2 pl-3 border-l-2 border-slate-200 dark:border-slate-800 ml-1">
                    {(d.activities || []).map((act, actIdx) => (
                      <div 
                        key={actIdx}
                        className="p-3.5 rounded-2xl bg-white/70 dark:bg-white/[0.08] backdrop-blur-xl border border-white/80 dark:border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_2px_8px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_6px_20px_rgba(0,0,0,0.3)] flex items-start gap-3"
                      >
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 mt-0.5 border border-white/70 dark:border-white/10 shadow-xs">
                          <img 
                            src={resolveActivityPhoto(act, destination)} 
                            alt={act.title} 
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-mono font-bold text-slate-700 dark:text-slate-300">
                              {act.time}
                            </span>
                            <span className="text-[10px] font-bold text-slate-500 font-mono">
                              {act.estimatedCost > 0 ? formatCurrency(act.estimatedCost) : 'Free'}
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                            {act.title}
                          </h4>

                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                            {act.description}
                          </p>

                          <div className="pt-1">
                            <a
                              href={act.mapOrBookingUrl || 'https://maps.google.com'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-900 dark:text-white hover:underline"
                            >
                              <span>Open Google Maps</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---------------- CATEGORY C: DINING ---------------- */}
        {activeSection === 'dining' && (
          <div className="space-y-2.5 animate-fadeIn">
            {daysList.flatMap((d) => d.restaurantPicks || []).slice(0, 5).map((rest, rIdx) => (
              <div 
                key={rIdx}
                className="p-3.5 rounded-2xl bg-white/70 dark:bg-white/[0.08] backdrop-blur-xl border border-white/80 dark:border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_2px_8px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_6px_20px_rgba(0,0,0,0.3)] flex items-center gap-3.5"
              >
                <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-white/70 dark:border-white/10 shadow-xs">
                  <img 
                    src={resolveRestaurantPhoto(rest)} 
                    alt={rest.name} 
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-900 dark:text-white truncate">
                      {rest.name}
                    </h4>
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 shrink-0">
                      {rest.priceRange || '$$'}
                    </span>
                  </div>

                  <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 truncate">
                    {rest.cuisine}
                  </p>

                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {rest.signatureDish || 'Curated local specialty dish'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ---------------- CATEGORY D: BUDGET ---------------- */}
        {activeSection === 'budget' && (
          <div className="p-4 rounded-2xl bg-white/70 dark:bg-white/[0.08] backdrop-blur-xl border border-white/80 dark:border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_4px_16px_rgba(15,23,42,0.05)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_8px_32px_rgba(0,0,0,0.4)] space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Estimated Total</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                  {formatCurrency(totalCalculated)}
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 font-mono border border-white/70 dark:border-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]">
                {formatCurrency(totalCalculated / daysCount)} / day
              </span>
            </div>

            {/* Category Breakdown Tiles */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/50 dark:border-white/10 text-xs">
              <div className="p-2.5 rounded-xl bg-white/40 dark:bg-slate-800/40 border border-white/60 dark:border-white/10 shadow-xs">
                <span className="text-[10px] text-slate-600 dark:text-slate-400 font-bold block uppercase">Flights</span>
                <span className="font-mono font-black text-slate-900 dark:text-white text-sm">{formatCurrency(flightPrice)}</span>
                <span className="text-[9px] text-slate-500 font-mono block mt-0.5">{Math.round(pFlights)}% of total</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/40 dark:bg-slate-800/40 border border-white/60 dark:border-white/10 shadow-xs">
                <span className="text-[10px] text-slate-600 dark:text-slate-400 font-bold block uppercase">Stays</span>
                <span className="font-mono font-black text-slate-900 dark:text-white text-sm">{formatCurrency(hotelTotalPrice)}</span>
                <span className="text-[9px] text-slate-500 font-mono block mt-0.5">{Math.round(pHotels)}% of total</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/40 dark:bg-slate-800/40 border border-white/60 dark:border-white/10 shadow-xs">
                <span className="text-[10px] text-slate-600 dark:text-slate-400 font-bold block uppercase">Dining</span>
                <span className="font-mono font-black text-slate-900 dark:text-white text-sm">{formatCurrency(foodAndDining)}</span>
                <span className="text-[9px] text-slate-500 font-mono block mt-0.5">{Math.round(pFood)}% of total</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/40 dark:bg-slate-800/40 border border-white/60 dark:border-white/10 shadow-xs">
                <span className="text-[10px] text-slate-600 dark:text-slate-400 font-bold block uppercase">Activities</span>
                <span className="font-mono font-black text-slate-900 dark:text-white text-sm">{formatCurrency(activitiesAndTransit)}</span>
                <span className="text-[9px] text-slate-500 font-mono block mt-0.5">{Math.round(pTransit)}% of total</span>
              </div>
            </div>
          </div>
        )}

        {/* ---------------- CATEGORY E: CHECKLIST ---------------- */}
        {activeSection === 'checklist' && (
          <div className="p-4 rounded-2xl bg-white/70 dark:bg-white/[0.08] backdrop-blur-xl border border-white/80 dark:border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_4px_16px_rgba(15,23,42,0.05)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_8px_32px_rgba(0,0,0,0.4)] space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Logistics Progress
              </span>
              <span className="text-xs font-black font-mono text-slate-900 dark:text-white">
                {completedCount}/{checklist.length} Done ({checklistPercent}%)
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
              <div 
                style={{ width: `${checklistPercent}%` }}
                className="h-full bg-slate-700 dark:bg-white rounded-full transition-all duration-300"
              />
            </div>

            {/* Checklist Items */}
            <div className="space-y-2 pt-2">
              {checklist.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onToggleChecklistItem && onToggleChecklistItem(item.id)}
                  className="p-3 rounded-xl bg-white/45 dark:bg-slate-800/45 border border-white/70 dark:border-white/10 shadow-xs flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition-all"
                >
                  <span className={`text-xs font-semibold ${item.checked ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                    {item.text}
                  </span>
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-all ${
                    item.checked 
                      ? 'bg-slate-400/20 dark:bg-white/16 border-white/80 dark:border-white/30 text-slate-900 dark:text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]' 
                      : 'border-slate-300 dark:border-slate-600'
                  }`}>
                    {item.checked && <Check className="w-3.5 h-3.5" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
