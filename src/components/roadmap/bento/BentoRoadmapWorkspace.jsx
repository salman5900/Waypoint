import React, { useState, useMemo, useCallback } from 'react';
import {
  Plane,
  Hotel,
  Clock,
  MapPin,
  ExternalLink,
  Sparkles,
  ShoppingBag,
  Train,
  Camera,
  Check,
  Mail,
  CheckCircle2,
  RotateCw,
  Loader2,
  X,
  Calendar,
  Layers,
  Star,
  Pencil,
} from 'lucide-react';
import { message } from 'antd';
import BentoDetailModal from './BentoDetailModal';
import BentoTicketDeckCard from './BentoTicketDeckCard';
import BentoRouteMapCard from './BentoRouteMapCard';
import { emailRoadmap } from '../../../services/tripApi';
import {
  resolveDestinationHeroSlides,
  resolveActivityPhoto,
  resolveRestaurantPhoto,
  resolveDestinationFallbackPhoto,
  resolveActivityFallback,
  resolveRestaurantFallback,
} from '../../../utils/travelPhotos';

const CURRENCY_SYMBOLS = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  INR: '₹',
  CAD: 'CA$',
  AUD: 'AU$',
};

export default function BentoRoadmapWorkspace({
  itinerary,
  selectedFlightIndex = 0,
  onSelectFlight,
  selectedHotelIndex = 0,
  onSelectHotel,
  onPlanTrip,
  checklist = [],
  onToggleChecklistItem,
  currency = 'USD',
  onOpenEmailModal,
  tripId,
}) {
  const [selectedDay, setSelectedDay] = useState(1);
  const [activeModal, setActiveModal] = useState(null); // 'budget' | 'dining' | 'tickets' | 'checklist' | 'schedule' | null
  const [activeActivityIndex, setActiveActivityIndex] = useState(0);
  const [flippedModalCards, setFlippedModalCards] = useState({});
  const [isPlaceCardFlipped, setIsPlaceCardFlipped] = useState(false);

  // Email inline popover fallback
  const [showEmailInput, setShowEmailInput] = useState(false);
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);

  const heroImageUrl =
    (Array.isArray(itinerary?.heroImages) && itinerary.heroImages[0]) ||
    itinerary?.heroImage ||
    resolveDestinationHeroSlides(itinerary, itinerary?.destination)?.[0]?.url ||
    resolveDestinationFallbackPhoto(itinerary?.destination || itinerary?.tripTitle);

  const formatCurrency = useCallback(
    (val) => {
      if (val === undefined || val === null || Number.isNaN(Number(val))) {
        return `${CURRENCY_SYMBOLS[currency] || '$'}0`;
      }
      const sym = CURRENCY_SYMBOLS[currency] || `${currency} `;
      return `${sym}${Number(Math.round(val)).toLocaleString()}`;
    },
    [currency]
  );

  const daysList = useMemo(() => {
    if (Array.isArray(itinerary?.days)) return itinerary.days;
    if (typeof itinerary?.days === 'number') {
      return Array.from({ length: itinerary.days }, (_, i) => ({
        day: i + 1,
        theme: `Day ${i + 1}`,
        activities: [],
        restaurantPicks: [],
      }));
    }
    return [];
  }, [itinerary]);

  const daysCount = daysList.length || 4;
  const nightsCount = Math.max(1, daysCount - 1);
  const selectedFlight = itinerary?.flightOptions?.[selectedFlightIndex] || itinerary?.flightOptions?.[0];
  const alternateFlight = itinerary?.flightOptions?.find((_, i) => i !== selectedFlightIndex) || null;
  const selectedHotel = itinerary?.hotelRecommendations?.[selectedHotelIndex] || itinerary?.hotelRecommendations?.[0];

  // Dynamic live budget calculation driven by selected flight & hotel
  const flightPrice = selectedFlight?.estimatedPrice ?? itinerary?.budgetBreakdown?.flights ?? 1150;
  const hotelTotalPrice = selectedHotel?.pricePerNight
    ? selectedHotel.pricePerNight * nightsCount
    : itinerary?.budgetBreakdown?.accommodation ?? 1020;
  const foodAndDining = itinerary?.budgetBreakdown?.foodAndDining ?? 620;
  const activitiesAndTransit = itinerary?.budgetBreakdown?.activitiesAndLocalTransit ?? 400;
  const totalCalculated = Math.max(1, flightPrice + hotelTotalPrice + foodAndDining + activitiesAndTransit);

  const pFlights = Math.max(5, (flightPrice / totalCalculated) * 100);
  const pHotels = Math.max(5, (hotelTotalPrice / totalCalculated) * 100);
  const pFood = Math.max(5, (foodAndDining / totalCalculated) * 100);
  const pTransit = Math.max(5, 100 - (pFlights + pHotels + pFood));

  // Total planned stops across all days
  const totalStops = useMemo(
    () => daysList.reduce((acc, d) => acc + (d.activities?.length || 0), 0),
    [daysList]
  );

  // Switch active day while resetting the focused stop and card flip directly in the handler
  const handleSelectDay = (day) => {
    setSelectedDay(day);
    setActiveActivityIndex(0);
    setIsPlaceCardFlipped(false);
  };

  const activeDayPlan = daysList.find((d) => d.day === selectedDay) || daysList[0];
  const dayActivities = activeDayPlan?.activities || [];
  const currentActivity = dayActivities[activeActivityIndex] || dayActivities[0];
  const destinationLabel =
    itinerary?.destination ||
    itinerary?.tripTitle?.split(':')[0]?.trim() ||
    'Destination';

  const completedChecklistCount = checklist.filter((c) => c.checked).length;

  // Shorten stop titles cleanly without dangling prepositions
  const shortenLabel = (text, maxWords = 3) => {
    const words = (text || '').trim().split(/\s+/).slice(0, maxWords);
    while (words.length > 1 && /^(at|in|of|to|for|the|and|&|with|by)$/i.test(words[words.length - 1])) {
      words.pop();
    }
    return words.join(' ');
  };

  // Build dynamic swimlane events from real itinerary days (up to 4 visual slots)
  const timelineEvents = useMemo(() => {
    const visibleDays = daysList.slice(0, 4);
    const items = [];
    visibleDays.forEach((d, colIdx) => {
      const firstAct = d.activities?.[0];
      if (firstAct) {
        items.push({
          id: `act-${d.day}`,
          day: d.day,
          colIdx,
          title: shortenLabel(firstAct.title, 3),
          meta: `${firstAct.time || 'Morning'} · ${firstAct.estimatedCost > 0 ? formatCurrency(firstAct.estimatedCost) : 'Free'}`,
          badge: String(d.day),
          tone: colIdx === 0 ? 'cobalt' : colIdx === 1 ? 'sky' : colIdx === 2 ? 'indigo' : 'sky',
          type: 'activity',
        });
      }
      if (colIdx === 1 && d.restaurantPicks?.[0]) {
        const pick = d.restaurantPicks[0];
        items.push({
          id: `din-${d.day}`,
          day: d.day,
          colIdx: 1,
          title: pick.name,
          meta: `Dining · ★ 4.9`,
          badge: '★',
          tone: 'amber',
          type: 'dining',
        });
      }
    });
    return items.slice(0, 4);
  }, [daysList, formatCurrency]);

  const getCategoryMeta = (cat) => {
    switch (cat) {
      case 'sightseeing':
        return { label: 'Sightseeing', icon: <Camera className="w-3.5 h-3.5 text-sky-600" />, bg: 'bg-sky-50 text-sky-700 border-sky-200/80' };
      case 'transit':
        return { label: 'Transit', icon: <Train className="w-3.5 h-3.5 text-slate-600" />, bg: 'bg-slate-100 text-slate-700 border-slate-200' };
      case 'shopping':
        return { label: 'Shopping', icon: <ShoppingBag className="w-3.5 h-3.5 text-amber-600" />, bg: 'bg-amber-50 text-amber-700 border-amber-200/80' };
      case 'experience':
      default:
        return { label: 'Experience', icon: <Sparkles className="w-3.5 h-3.5 text-indigo-600" />, bg: 'bg-indigo-50 text-indigo-700 border-indigo-200/80' };
    }
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      message.warning('Please enter a valid email address.');
      return;
    }
    setIsSending(true);
    try {
      const res = await emailRoadmap(tripId || 'sample', email);
      message.success(res.message);
      setShowEmailInput(false);
      setEmail('');
    } catch {
      message.error('Failed to send email.');
    } finally {
      setIsSending(false);
    }
  };

  const toggleModalCardFlip = (key) => {
    setFlippedModalCards((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toneClasses = {
    cobalt: {
      wrap: 'bg-blue-50/95 dark:bg-blue-950/55 border-blue-200/80 dark:border-blue-700/50',
      meta: 'text-blue-600 dark:text-blue-300',
      dot: 'bg-blue-600 text-white',
    },
    sky: {
      wrap: 'bg-sky-50/95 dark:bg-sky-950/55 border-sky-200/80 dark:border-sky-700/50',
      meta: 'text-sky-600 dark:text-sky-300',
      dot: 'bg-sky-500 text-white',
    },
    amber: {
      wrap: 'bg-amber-50/95 dark:bg-amber-950/50 border-amber-200/85 dark:border-amber-700/50',
      meta: 'text-amber-700 dark:text-amber-300',
      dot: 'bg-amber-500 text-white',
    },
    indigo: {
      wrap: 'bg-indigo-50/95 dark:bg-indigo-950/55 border-indigo-200/80 dark:border-indigo-700/50',
      meta: 'text-indigo-600 dark:text-indigo-300',
      dot: 'bg-indigo-500 text-white',
    },
  };

  return (
    <div className="w-full max-w-[1400px] mx-auto lg:h-full min-h-0 flex flex-col select-none">
      {/* ========================================================= */}
      {/* SINGLE-VIEWPORT CHROMIC GLASS BENTO SHELL (NO SCROLL)     */}
      {/* Pairs directly with Waypoint's existing header navbar     */}
      {/* ========================================================= */}
      <div
        className="relative flex-1 min-h-0 rounded-[28px] p-2.5 sm:p-3 lg:p-3.5 overflow-hidden flex flex-col
          bg-white/44 dark:bg-slate-900/36 backdrop-blur-2xl
          border border-white/85 dark:border-white/15
          shadow-[0_16px_42px_-14px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.92)]
          dark:shadow-[0_20px_48px_-14px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.12)]"
      >
        <div className="relative z-10 flex-1 min-h-0 grid grid-cols-1 lg:grid-rows-[minmax(0,0.94fr)_minmax(0,1.06fr)] gap-2.5 lg:gap-3">
          {/* ======================================================= */}
          {/* ROW 1: ACTIVE TRIP | ITINERARY TIMELINE | TICKET DECK   */}
          {/* ======================================================= */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[0.95fr_1.65fr_1.35fr] gap-2.5 lg:gap-3 min-h-0 h-full">
            {/* CARD 1: Active Trip Hero Portrait Card */}
            <div
              className="relative h-full min-h-[220px] lg:min-h-0 rounded-[24px] overflow-hidden group
                border border-white/85 dark:border-white/15 bg-slate-950
                shadow-[0_12px_28px_-10px_rgba(15,23,42,0.18),inset_0_1px_1px_rgba(255,255,255,0.7)]"
            >
              <img
                src={heroImageUrl}
                alt={destinationLabel}
                onError={(e) => {
                  e.currentTarget.src = resolveDestinationFallbackPhoto(destinationLabel);
                }}
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(15,23,42,0.28) 0%, rgba(15,23,42,0.10) 48%, rgba(15,23,42,0.88) 100%)',
                }}
              />

              {/* Top Overlay: Active Badge + Quick Email/Edit Icons */}
              <div className="relative z-10 p-3.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/22 backdrop-blur-md border border-white/35 text-[10.5px] font-semibold text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  Active Trip
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => (onOpenEmailModal ? onOpenEmailModal() : setShowEmailInput((v) => !v))}
                    aria-label="Email roadmap"
                    className="w-7 h-7 rounded-full bg-white/22 hover:bg-white/38 backdrop-blur-md border border-white/35 text-white flex items-center justify-center cursor-pointer transition-all active:scale-95"
                  >
                    <Mail className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onPlanTrip}
                    aria-label="Edit trip plan"
                    className="w-7 h-7 rounded-full bg-blue-600/90 hover:bg-blue-500 border border-white/30 text-white flex items-center justify-center cursor-pointer shadow-md transition-all active:scale-95"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Optional inline email form fallback */}
              {showEmailInput && (
                <form
                  onSubmit={handleSendEmail}
                  className="relative z-20 mx-3 mt-1 flex items-center gap-1 bg-white/95 dark:bg-slate-800/95 p-1 rounded-full border border-white/80 shadow-lg backdrop-blur-xl"
                >
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    autoFocus
                    className="flex-1 min-w-0 px-2.5 py-1 text-[11px] text-slate-800 dark:text-slate-100 placeholder-slate-400 bg-transparent outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isSending}
                    className="px-2.5 py-1 rounded-full bg-blue-600 text-white text-[10px] font-bold disabled:opacity-50 cursor-pointer"
                  >
                    {isSending ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Send'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEmailInput(false)}
                    className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </form>
              )}

              {/* Bottom Overlay Title & Budget */}
              <div className="absolute inset-x-4 bottom-4 z-10">
                <h2 className="text-xl font-extrabold text-white uppercase tracking-wide leading-tight m-0 drop-shadow-sm">
                  {destinationLabel}
                </h2>
                <p className="text-xs font-semibold text-amber-200 m-0 mt-1">
                  {daysCount} Days · {formatCurrency(totalCalculated)} Est.
                </p>
              </div>
            </div>

            {/* CARD 2: Itinerary Timeline (Airy Horizontal Swimlanes) */}
            <div
              className="relative h-full min-h-[220px] lg:min-h-0 rounded-[24px] p-4 sm:p-[18px] flex flex-col justify-between overflow-hidden
                bg-white/64 dark:bg-slate-900/56 backdrop-blur-2xl
                border border-white/85 dark:border-white/15
                shadow-[0_10px_28px_-10px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]
                dark:shadow-[0_14px_32px_-10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.10)]"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                    <h3 className="text-[13px] font-extrabold text-slate-900 dark:text-white m-0 leading-none">
                      Itinerary Timeline
                    </h3>
                  </div>
                  <p className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400 m-0 mt-1 truncate max-w-[300px]">
                    {daysCount}-Day Flow · {selectedFlight?.route?.split('→').map((p) => p.trim()).filter((_, i, a) => i === 0 || i === a.length - 1).join(' → ') || `${itinerary?.origin || 'Origin'} → ${destinationLabel}`}
                  </p>
                </div>

                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100/90 dark:bg-white/10 text-slate-600 dark:text-slate-200 border border-white/80 dark:border-white/10 shrink-0">
                  Day 1–{Math.min(4, daysCount)}
                </span>
              </div>

              {/* Day Column Header Selector */}
              <div className="grid grid-cols-4 gap-2 pt-2.5 border-b border-slate-100 dark:border-white/10 pb-1.5 shrink-0">
                {daysList.slice(0, 4).map((d) => {
                  const isActive = selectedDay === d.day;
                  return (
                    <button
                      key={d.day}
                      type="button"
                      onClick={() => handleSelectDay(d.day)}
                      className={`text-left text-[11px] font-bold cursor-pointer transition-colors ${
                        isActive
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      Day {d.day}
                    </button>
                  );
                })}
              </div>

              {/* Horizontal Swimlane Event Pills (Generous Bottom Breathing Room) */}
              <div className="relative flex-1 min-h-0 flex flex-col justify-evenly py-1.5">
                {/* Subtle vertical column dashed guides */}
                <div className="pointer-events-none absolute inset-0 grid grid-cols-4">
                  {[0, 1, 2, 3].map((col) => (
                    <div
                      key={col}
                      className={col > 0 ? 'border-l border-dashed border-slate-200/75 dark:border-white/10' : ''}
                    />
                  ))}
                </div>

                {timelineEvents.map((ev, idx) => {
                  const tone = toneClasses[ev.tone] || toneClasses.cobalt;
                  const offsetPct = [0, 16, 32, 48][idx] ?? 0;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => {
                        if (ev.type === 'dining') {
                          handleSelectDay(ev.day);
                          setActiveModal('dining');
                        } else {
                          handleSelectDay(ev.day);
                        }
                      }}
                      style={{ marginLeft: `${offsetPct}%` }}
                      className={`relative z-10 w-[50%] max-w-[216px] px-2.5 py-1 rounded-xl border flex items-center justify-between gap-2 text-left cursor-pointer
                        shadow-[0_3px_10px_-4px_rgba(15,23,42,0.07)] hover:-translate-y-0.5 transition-all active:scale-[0.99] ${tone.wrap}`}
                    >
                      <div className="min-w-0 leading-tight">
                        <div className="text-[10.5px] font-bold text-slate-900 dark:text-white truncate">
                          {ev.title}
                        </div>
                        <div className={`text-[9px] font-semibold truncate ${tone.meta}`}>
                          {ev.meta}
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-extrabold shrink-0 ${tone.dot}`}
                      >
                        {ev.badge === '★' ? <Star className="w-2.5 h-2.5 fill-current" /> : ev.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CARD 3: Redesigned Apple-Wallet Ticket Deck */}
            <div className="md:col-span-2 lg:col-span-1 h-full min-h-0">
              <BentoTicketDeckCard
                itinerary={itinerary}
                selectedFlight={selectedFlight}
                alternateFlight={alternateFlight}
                selectedHotel={selectedHotel}
                flightPrice={flightPrice}
                formatCurrency={formatCurrency}
                onOpenTickets={() => setActiveModal('tickets')}
              />
            </div>
          </div>

          {/* ======================================================= */}
          {/* ROW 2: DAY SCHEDULE 3D DECK | GOOGLE MAPS & BUDGET      */}
          {/* ======================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_2.22fr] gap-2.5 lg:gap-3 min-h-0 h-full">
            {/* CARD 4: Day X Schedule — Signature 3D Perspective Deck */}
            <div
              onClick={() => setActiveModal('schedule')}
              className="relative h-full min-h-[240px] lg:min-h-0 rounded-[24px] p-3.5 sm:p-4 flex flex-col justify-between overflow-hidden group cursor-pointer
                bg-white/62 dark:bg-slate-900/55 backdrop-blur-2xl
                border border-white/85 dark:border-white/15
                shadow-[0_10px_28px_-10px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]
                dark:shadow-[0_14px_32px_-10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.10)]"
            >
              {/* Header */}
              <div className="relative z-10 flex items-center justify-between gap-2 pb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate m-0">
                    Day {selectedDay} Schedule
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveModal('schedule');
                  }}
                  className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100/95 dark:bg-white/10 hover:bg-slate-200/90 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 border border-white/70 dark:border-white/10 cursor-pointer shrink-0 transition-all active:scale-95"
                >
                  See all
                </button>
              </div>

              {/* 3D Perspective Card Fan Stage */}
              <div className="relative z-10 flex-1 min-h-[190px] lg:min-h-0 [perspective:1200px] overflow-visible flex items-stretch mt-0.5">
                {/* Front Hero Stop Card */}
                <div
                  style={{ width: dayActivities.length > 1 ? '68%' : '100%' }}
                  className="h-full relative [perspective:1000px] z-30 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  <div
                    className="relative w-full h-full transition-transform duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      transformStyle: 'preserve-3d',
                      transform: isPlaceCardFlipped
                        ? 'rotateY(182deg) rotateZ(-1.5deg)'
                        : 'rotateY(4deg) rotateZ(-1.5deg)',
                    }}
                  >
                    {/* Front Face */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsPlaceCardFlipped(true);
                      }}
                      className={`absolute inset-0 backface-hidden rounded-[22px] overflow-hidden shadow-2xl shadow-slate-900/25 dark:shadow-black/65 border border-white/85 dark:border-white/20 flex flex-col justify-between p-3.5 bg-slate-900 group/hero cursor-pointer ${
                        isPlaceCardFlipped ? 'pointer-events-none' : 'pointer-events-auto'
                      }`}
                    >
                      <img
                        src={resolveActivityPhoto(currentActivity, destinationLabel)}
                        alt={currentActivity?.title || 'Scheduled stop'}
                        onError={(e) => {
                          e.currentTarget.src = resolveActivityFallback(currentActivity, destinationLabel);
                        }}
                        className="absolute inset-0 w-full h-full object-cover filter brightness-[0.8] group-hover/hero:scale-105 transition-transform duration-700"
                      />
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(15,23,42,0.52) 0%, rgba(15,23,42,0.14) 45%, rgba(15,23,42,0.88) 100%)',
                        }}
                      />

                      <div className="relative z-10 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-[15px] font-extrabold text-white uppercase tracking-tight leading-snug line-clamp-2 drop-shadow-sm m-0">
                            {currentActivity?.title || 'Planned Stop'}
                          </h4>
                          <span className="text-[10.5px] font-semibold font-mono text-sky-200 flex items-center gap-1 mt-0.5">
                            <Clock className="w-2.5 h-2.5" />
                            {currentActivity?.time || '10:30 AM'} · Stop 0{activeActivityIndex + 1}/0{Math.max(1, dayActivities.length)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (dayActivities.length > 1) {
                              setActiveActivityIndex((activeActivityIndex + 1) % dayActivities.length);
                              setIsPlaceCardFlipped(false);
                            } else if (currentActivity?.mapOrBookingUrl) {
                              window.open(currentActivity.mapOrBookingUrl, '_blank', 'noopener,noreferrer');
                            }
                          }}
                          className="w-7 h-7 rounded-full bg-white/25 hover:bg-white/45 text-white backdrop-blur-md flex items-center justify-center cursor-pointer border border-white/40 shrink-0 transition-all active:scale-95"
                          title={dayActivities.length > 1 ? 'Cycle to next stop' : 'Open map link'}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="relative z-10 flex items-center justify-between gap-1 pt-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-amber-500/95 text-white shadow-xs shrink-0">
                            {currentActivity?.estimatedCost > 0
                              ? formatCurrency(currentActivity.estimatedCost)
                              : 'Free Entry'}
                          </span>
                          <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[9.5px] font-semibold bg-white/25 text-white backdrop-blur-md border border-white/30 truncate">
                            {getCategoryMeta(currentActivity?.category).label}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsPlaceCardFlipped(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9.5px] font-bold bg-white/95 hover:bg-white text-blue-600 shadow-xs cursor-pointer shrink-0 active:scale-95 transition-all"
                        >
                          <span>Flip ↻</span>
                        </button>
                      </div>
                    </div>

                    {/* Back Face: Curator Insights */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsPlaceCardFlipped(false);
                      }}
                      className={`absolute inset-0 backface-hidden [transform:rotateY(180deg)] rounded-[22px] bg-slate-900/98 text-white p-3.5 flex flex-col justify-between border border-blue-400/30 shadow-2xl overflow-hidden cursor-pointer ${
                        isPlaceCardFlipped ? 'pointer-events-auto z-20' : 'pointer-events-none z-0'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300">
                          Stop 0{activeActivityIndex + 1} Insights
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsPlaceCardFlipped(false);
                          }}
                          className="px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-white/12 hover:bg-white/22 text-white flex items-center gap-1 cursor-pointer border border-white/15"
                        >
                          <RotateCw className="w-2.5 h-2.5 text-sky-300" />
                          <span>Photo</span>
                        </button>
                      </div>

                      <div className="my-auto py-1 space-y-2">
                        <p className="text-xs text-slate-200 leading-relaxed line-clamp-4 m-0">
                          {currentActivity?.description || 'Explore this curated destination stop.'}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/10">
                        <span className="text-[10px] text-amber-300 font-mono font-bold">
                          {currentActivity?.estimatedCost > 0
                            ? formatCurrency(currentActivity.estimatedCost)
                            : 'Free Entry'}
                        </span>
                        <a
                          href={
                            currentActivity?.mapOrBookingUrl ||
                            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${currentActivity?.title || ''} ${destinationLabel}`)}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-600 hover:bg-blue-500 text-white"
                        >
                          <span>Maps</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stacked Perspective Peek Cards Behind on Right */}
                {dayActivities.length > 1 && (
                  <div className="absolute inset-0 pointer-events-auto [perspective:1200px]">
                    {(() => {
                      const peekList = [];
                      for (let offset = 1; offset < dayActivities.length; offset++) {
                        const idx = (activeActivityIndex + offset) % dayActivities.length;
                        peekList.push({ act: dayActivities[idx], index: idx });
                      }
                      return peekList.slice(0, 3).map((item, i) => (
                        <div
                          key={item.index}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveActivityIndex(item.index);
                            setIsPlaceCardFlipped(false);
                          }}
                          style={{
                            left: `${55 + i * 11}%`,
                            width: '38%',
                            top: `${i * 4}%`,
                            bottom: `${i * 4}%`,
                            transform: `perspective(1200px) rotateY(-22deg) scale(${0.94 - i * 0.06})`,
                            transformOrigin: 'left center',
                            zIndex: 24 - i * 5,
                          }}
                          className="absolute rounded-[20px] overflow-hidden border border-white/55 dark:border-white/15 shadow-xl cursor-pointer transition-all duration-300 hover:-translate-y-1 bg-slate-900"
                          title={`Switch to Stop 0${item.index + 1}: ${item.act.title}`}
                        >
                          <img
                            src={resolveActivityPhoto(item.act, destinationLabel)}
                            alt={item.act.title}
                            onError={(e) => {
                              e.currentTarget.src = resolveActivityFallback(item.act, destinationLabel);
                            }}
                            style={{ filter: `brightness(${0.74 - i * 0.14})` }}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/25 to-white/10 pointer-events-none" />
                          <span className="absolute top-2.5 right-2.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-white/92 text-slate-900 shadow-xs">
                            0{item.index + 1}
                          </span>
                          <p className="absolute inset-x-2.5 bottom-2.5 text-[10px] font-bold text-white truncate m-0 drop-shadow-xs">
                            {item.act.title}
                          </p>
                        </div>
                      ));
                    })()}
                  </div>
                )}
              </div>
            </div>

            {/* CARD 5: Live Google Maps Routing & Budget Overview */}
            <BentoRouteMapCard
              destination={destinationLabel}
              selectedDay={selectedDay}
              dayActivities={dayActivities}
              activeActivityIndex={activeActivityIndex}
              daysCount={daysCount}
              totalStops={totalStops}
              completedChecklistCount={completedChecklistCount}
              totalChecklistCount={checklist.length}
              totalCalculated={totalCalculated}
              flightPrice={flightPrice}
              hotelTotalPrice={hotelTotalPrice}
              foodAndDining={foodAndDining}
              activitiesAndTransit={activitiesAndTransit}
              pFlights={pFlights}
              pHotels={pHotels}
              pFood={pFood}
              pTransit={pTransit}
              formatCurrency={formatCurrency}
              onOpenBudget={() => setActiveModal('budget')}
              onOpenChecklist={() => setActiveModal('checklist')}
              onOpenDining={() => setActiveModal('dining')}
            />
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MODAL / EXPANDED OVERLAYS (Reusable BentoDetailModal)     */}
      {/* ========================================================= */}

      {/* 1. TICKETS INSPECTOR MODAL */}
      <BentoDetailModal
        isOpen={activeModal === 'tickets'}
        onClose={() => setActiveModal(null)}
        title="Physical Boarding Passes & Stay Reservations"
        subtitle="Select your preferred flight and hotel to update live trip budgeting."
        badge="Interactive Deck"
      >
        <div className="space-y-8">
          <div className="space-y-4">
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Plane className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Available Flight Routes</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {itinerary?.flightOptions?.map((flight, idx) => {
                const isSelected = selectedFlightIndex === idx;
                const isFlipped = !!flippedModalCards[`flight-${idx}`];
                return (
                  <div
                    key={idx}
                    className="flip-card-container w-full h-[220px] cursor-pointer"
                    onClick={() => toggleModalCardFlip(`flight-${idx}`)}
                  >
                    <div className={`flip-card-inner ${isFlipped ? 'flipped' : ''}`}>
                      <div
                        className={`flip-card-front p-5 rounded-2xl border flex flex-col justify-between ${
                          isSelected
                            ? 'bg-blue-50/40 dark:bg-blue-950/40 border-blue-400 dark:border-blue-500 shadow-sm'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-black text-slate-900 dark:text-white text-sm">{flight.airline}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectFlight?.(idx);
                            }}
                            className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                              isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {isSelected ? '✓ Selected' : 'Select'}
                          </button>
                        </div>
                        <div className="flex items-center justify-between font-mono">
                          <span className="text-2xl font-black text-slate-900 dark:text-white">{flight.route?.split('→')?.[0]?.trim()}</span>
                          <Plane className="w-4 h-4 text-blue-600 dark:text-blue-400 rotate-90" />
                          <span className="text-2xl font-black text-slate-900 dark:text-white">{flight.route?.split('→')?.[1]?.trim()}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-dashed border-slate-200 dark:border-slate-700">
                          <span className="font-black text-slate-900 dark:text-white text-base">{formatCurrency(flight.estimatedPrice)}</span>
                          <span className="text-blue-600 dark:text-blue-400 flex items-center gap-1 font-semibold">
                            <RotateCw className="w-3 h-3" /> Flip Tip
                          </span>
                        </div>
                      </div>

                      <div className="flip-card-back p-5 rounded-2xl bg-slate-900 dark:bg-slate-950 text-white flex flex-col justify-between border border-blue-900 dark:border-blue-800">
                        <div className="space-y-2">
                          <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest block">Insider Route Advice</span>
                          <p className="text-xs text-slate-200 leading-relaxed m-0">{flight.tip}</p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-white/10">
                          <span className="text-xs text-slate-400">{flight.stops} · {flight.duration}</span>
                          <a
                            href={flight.bookingSearchUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="px-3.5 py-1.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1"
                          >
                            <span>Book Flight</span>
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

          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-white/10">
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Hotel className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Handpicked Accommodations</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {itinerary?.hotelRecommendations?.map((hotel, idx) => {
                const isSelected = selectedHotelIndex === idx;
                return (
                  <div
                    key={idx}
                    className={`p-5 rounded-2xl border flex flex-col justify-between ${
                      isSelected
                        ? 'bg-sky-50/40 dark:bg-sky-950/40 border-sky-400 dark:border-sky-500 shadow-sm'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h5 className="font-black text-slate-900 dark:text-white text-base">{hotel.name}</h5>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{hotel.neighborhood}</span>
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/60">
                        {hotel.rating}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl border border-slate-100 dark:border-white/5 leading-relaxed">
                      {hotel.whyItFits}
                    </p>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/10 mt-3">
                      <div>
                        <span className="text-base font-black text-slate-900 dark:text-white">{formatCurrency(hotel.pricePerNight)}</span>
                        <span className="text-xs text-slate-400"> / night</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectHotel?.(idx)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                            isSelected ? 'bg-sky-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {isSelected ? '✓ Selected' : 'Select'}
                        </button>
                        <a
                          href={hotel.bookingSearchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="px-3 py-1.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1 transition-colors"
                        >
                          <span>Reserve</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </BentoDetailModal>

      {/* 2. BUDGET MODAL */}
      <BentoDetailModal
        isOpen={activeModal === 'budget'}
        onClose={() => setActiveModal(null)}
        title="Itemized Budget & Spend Cockpit"
        subtitle="Comprehensive financial breakdown modeled on seasonal averages and real selections."
        badge="Financial Plan"
      >
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/50 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-widest">Grand Estimated Spend</span>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white font-mono mt-1">{formatCurrency(totalCalculated)}</h3>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Average Per Day</span>
              <p className="text-xl font-black text-slate-800 dark:text-slate-200 font-mono mt-1">{formatCurrency(totalCalculated / daysCount)} / day</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 space-y-1">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Airfare Allocation</span>
              <h4 className="text-xl font-black text-slate-900 dark:text-white font-mono">{formatCurrency(flightPrice)}</h4>
              <p className="text-xs text-slate-400">Selected: {selectedFlight?.airline} ({selectedFlight?.route})</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 space-y-1">
              <span className="text-xs font-bold text-sky-600 dark:text-sky-400">Accommodation Allocation</span>
              <h4 className="text-xl font-black text-slate-900 dark:text-white font-mono">{formatCurrency(hotelTotalPrice)}</h4>
              <p className="text-xs text-slate-400">Selected: {selectedHotel?.name} ({nightsCount} nights)</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 space-y-1">
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400">Culinary &amp; Dining</span>
              <h4 className="text-xl font-black text-slate-900 dark:text-white font-mono">{formatCurrency(foodAndDining)}</h4>
              <p className="text-xs text-slate-400">Covers breakfast cafes, lunch bowls, and signature dinners</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 space-y-1">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Transit &amp; Activity Entries</span>
              <h4 className="text-xl font-black text-slate-900 dark:text-white font-mono">{formatCurrency(activitiesAndTransit)}</h4>
              <p className="text-xs text-slate-400">Metro passes, temple gates, and museum tickets</p>
            </div>
          </div>
        </div>
      </BentoDetailModal>

      {/* 3. DINING DECK MODAL */}
      <BentoDetailModal
        isOpen={activeModal === 'dining'}
        onClose={() => setActiveModal(null)}
        title="Curated Dining Deck & Culinary Gems"
        subtitle="Handpicked restaurants, local ateliers, and historic cafes across all trip days."
        badge="Culinary Guide"
      >
        <div className="space-y-6">
          {daysList.map((d) => (
            <div key={d.day} className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-widest text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-3 py-1 rounded-full inline-block border border-amber-200/80 dark:border-amber-800/60">
                Day {d.day} · {d.theme}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {d.restaurantPicks?.map((r, rIdx) => {
                  const photoUrl = resolveRestaurantPhoto(r);
                  const mapLink =
                    r.mapUrl ||
                    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${r.name} ${destinationLabel}`)}`;
                  return (
                    <div
                      key={rIdx}
                      className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-white/10 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row gap-3.5 group"
                    >
                      <div className="relative w-full sm:w-28 sm:h-28 h-36 rounded-xl overflow-hidden shrink-0 border border-slate-100 dark:border-white/10 bg-slate-900">
                        <img
                          src={photoUrl}
                          alt={r.name}
                          onError={(e) => {
                            e.currentTarget.src = resolveRestaurantFallback(r);
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-black bg-black/60 backdrop-blur-md text-white border border-white/20">
                          {r.priceRange || '$$'}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between space-y-1.5">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h5 className="font-black text-slate-900 dark:text-white text-sm sm:text-base leading-snug truncate">
                              {r.name}
                            </h5>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 shrink-0">
                              {r.cuisine}
                            </span>
                          </div>

                          <div className="mt-1.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-white/5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                              Must Try
                            </span>
                            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-2 m-0 mt-0.5">
                              {r.signatureDish}
                            </p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-between">
                          <span className="text-[10px] font-semibold text-slate-400">Curated Pick</span>
                          <a
                            href={mapLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            <MapPin className="w-3 h-3" />
                            <span>Google Maps ↗</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </BentoDetailModal>

      {/* 4. CHECKLIST MODAL */}
      <BentoDetailModal
        isOpen={activeModal === 'checklist'}
        onClose={() => setActiveModal(null)}
        title="Interactive Booking & Pre-Trip Checklist"
        subtitle="Track every flight, hotel, and pass verification before departure."
        badge={`${completedChecklistCount}/${checklist.length} Completed`}
      >
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <div>
                <span className="text-xs font-bold text-blue-800 dark:text-blue-300">Trip Readiness Score</span>
                <p className="text-lg font-black text-slate-900 dark:text-white font-mono m-0">
                  {Math.round((completedChecklistCount / Math.max(1, checklist.length)) * 100)}% Verified
                </p>
              </div>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {checklist.length - completedChecklistCount} remaining items
            </span>
          </div>

          <div className="space-y-2.5">
            {checklist.map((item) => (
              <div
                key={item.id}
                onClick={() => onToggleChecklistItem?.(item.id)}
                className={`p-4 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${
                  item.checked
                    ? 'bg-blue-50/50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/50 text-slate-500 dark:text-slate-400 line-through'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white hover:border-slate-300 dark:hover:border-slate-600 shadow-2xs'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-lg flex items-center justify-center border transition-all ${
                    item.checked
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700'
                  }`}
                >
                  {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <span className="text-sm font-semibold flex-1">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </BentoDetailModal>

      {/* 5. FULL DAY SCHEDULE MODAL */}
      <BentoDetailModal
        isOpen={activeModal === 'schedule'}
        onClose={() => setActiveModal(null)}
        title={`Day ${selectedDay} Schedule: ${activeDayPlan?.theme || ''}`}
        subtitle={`Full chronological itinerary with all ${dayActivities.length} scheduled stops and booking links.`}
        badge={`Day ${selectedDay}`}
      >
        <div className="space-y-4">
          {dayActivities.map((act, idx) => {
            const meta = getCategoryMeta(act.category);
            const photoUrl = resolveActivityPhoto(act, destinationLabel);
            return (
              <div
                key={idx}
                className="p-3.5 sm:p-5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-white/10 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row gap-4 group"
              >
                <div className="relative w-full sm:w-32 sm:h-32 h-40 rounded-xl overflow-hidden shrink-0 border border-slate-100 dark:border-white/10 bg-slate-900">
                  <img
                    src={photoUrl}
                    alt={act.title}
                    onError={(e) => {
                      e.currentTarget.src = resolveActivityFallback(act, destinationLabel);
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-black bg-black/60 backdrop-blur-md text-white border border-white/20">
                    Stop 0{idx + 1}
                  </span>
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black font-mono text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-100 dark:border-blue-800/60">
                          {act.time}
                        </span>
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${meta.bg}`}>
                          {meta.icon}
                          <span>{meta.label}</span>
                        </span>
                      </div>
                      <span className="text-xs font-black text-slate-800 dark:text-white font-mono">
                        {act.estimatedCost > 0 ? formatCurrency(act.estimatedCost) : 'Free'}
                      </span>
                    </div>

                    <h4 className="text-base font-black text-slate-900 dark:text-white tracking-tight">{act.title}</h4>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed m-0">{act.description}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex justify-end">
                    <a
                      href={
                        act.mapOrBookingUrl ||
                        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${act.title} ${destinationLabel}`)}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                      <span>Open Map &amp; Booking Details</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </BentoDetailModal>
    </div>
  );
}
