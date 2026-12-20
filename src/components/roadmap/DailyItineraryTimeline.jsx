import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  MapPin, 
  ExternalLink, 
  Utensils, 
  Sparkles, 
  ShoppingBag, 
  Train, 
  Camera, 
  ChevronDown, 
  ChevronUp, 
  CheckSquare, 
  CheckCircle2, 
  Check, 
  Compass
} from 'lucide-react';
import { 
  resolveRestaurantPhoto, 
  resolveRestaurantFallback,
  resolveActivityPhoto,
  resolveActivityFallback
} from '../../utils/travelPhotos';

export default function DailyItineraryTimeline({
  days = [],
  destination = '',
  currency = 'USD',
  selectedFlight,
  selectedHotel,
  checklist: propChecklist,
  onToggleChecklistItem: propToggleChecklistItem
}) {
  const [selectedDay, setSelectedDay] = useState(1);
  const [expandedItems, setExpandedItems] = useState({ '1-0': true, '1-1': true });
  const shortDestination = destination?.split(',')?.[0]?.trim() || 'Destination';
  
  // Checklist state stored in localStorage if not supplied by parent
  const checklistStorageKey = 'waypoint_manual_booking_checklist_v1';
  const defaultChecklist = [
    { id: 'flight', text: `Book Flight (${selectedFlight?.airline || 'Selected Route'})`, checked: false },
    { id: 'hotel', text: `Reserve Stay (${selectedHotel?.name || 'Selected Property'})`, checked: false },
    { id: 'maps', text: 'Download Offline Maps & Metro Guides', checked: true },
    { id: 'esim', text: 'Order e-SIM or Mobile Pocket Wi-Fi', checked: false },
    { id: 'passes', text: `Reserve ${shortDestination} Sightseeing & Entry Passes`, checked: false },
  ];

  const [internalChecklist, setInternalChecklist] = useState(() => {
    try {
      const saved = localStorage.getItem(checklistStorageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // fallback
    }
    return defaultChecklist;
  });

  // Keep flight/hotel names and destination fresh in checklist if not checked
  useEffect(() => {
    if (propChecklist) return;
    setInternalChecklist((prev) => 
      prev.map((item) => {
        if (item.id === 'flight' && !item.checked && selectedFlight) {
          return { ...item, text: `Book Flight (${selectedFlight.airline} • ${selectedFlight.route})` };
        }
        if (item.id === 'hotel' && !item.checked && selectedHotel) {
          return { ...item, text: `Reserve Stay (${selectedHotel.name})` };
        }
        if (item.id === 'passes' && !item.checked && destination) {
          return { ...item, text: `Reserve ${shortDestination} Sightseeing & Entry Passes` };
        }
        return item;
      })
    );
  }, [selectedFlight, selectedHotel, propChecklist, destination, shortDestination]);

  // Persist checklist
  const internalToggleChecklistItem = (id) => {
    setInternalChecklist((prev) => {
      const updated = prev.map((item) => 
        item.id === id ? { ...item, checked: !item.checked } : item
      );
      try {
        localStorage.setItem(checklistStorageKey, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const checklist = propChecklist || internalChecklist;
  const toggleChecklistItem = propToggleChecklistItem || internalToggleChecklistItem;

  const toggleExpand = (key) => {
    setExpandedItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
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

  // Category mapping
  const getCategoryMeta = (cat) => {
    switch (cat) {
      case 'sightseeing':
        return {
          label: 'Sightseeing',
          icon: <Camera className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />,
          bg: 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-800/60',
        };
      case 'transit':
        return {
          label: 'Transit',
          icon: <Train className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />,
          bg: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10',
        };
      case 'shopping':
        return {
          label: 'Shopping',
          icon: <ShoppingBag className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />,
          bg: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60',
        };
      case 'experience':
      default:
        return {
          label: 'Experience',
          icon: <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />,
          bg: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/60',
        };
    }
  };

  // Active days to display
  const daysList = Array.isArray(days) ? days : [];
  const activeDayPlan = daysList.find((d) => d.day === selectedDay) || daysList[0];
  const displayedDays = selectedDay === 'all' ? daysList : (activeDayPlan ? [activeDayPlan] : []);

  // Checklist completion stats
  const completedCount = checklist.filter((c) => c.checked).length;
  const checklistPercent = Math.round((completedCount / checklist.length) * 100);

  return (
    <div className="w-full space-y-6">
      
      {/* STICKY DAY SELECTOR BAR */}
      <div className="sticky top-[78px] z-30 p-1.5 rounded-2xl backdrop-blur-2xl backdrop-saturate-[180%] bg-white/80 dark:bg-[#0c121e]/82 border border-white/95 dark:border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_24px_rgba(15,23,42,0.08)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 pl-3">
          <Compass className="w-4 h-4 text-blue-600 dark:text-sky-400" />
          <span className="text-xs font-extrabold text-slate-900 dark:text-white tracking-tight">
            Itinerary
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1 pr-0.5">
          <button
            type="button"
            onClick={() => setSelectedDay('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
              selectedDay === 'all'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/10'
            }`}
          >
            All Days
          </button>

          {daysList.map((d) => (
            <button
              key={d.day}
              type="button"
              onClick={() => setSelectedDay(d.day)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                selectedDay === d.day
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/10'
              }`}
            >
              Day {d.day}
            </button>
          ))}
        </div>
      </div>

      {/* 2-COLUMN ASYMMETRIC SPLIT LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN (8 Cols): Interactive Timeline */}
        <div className="lg:col-span-8 space-y-5">
          {displayedDays.map((dayPlan) => (
            <div 
              key={dayPlan.day}
              className="roadmap-glass-card p-5 sm:p-6 rounded-2xl border border-white/95 dark:border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_28px_rgba(15,23,42,0.06)] space-y-5"
            >
              {/* Chapter Header */}
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-slate-200/70 dark:border-white/10 pb-3.5">
                <div className="space-y-1">
                  <span className="font-bold text-[11px] text-blue-600 dark:text-sky-400 uppercase tracking-[0.18em] block font-mono">
                    Day {String(dayPlan.day).padStart(2, '0')}
                  </span>
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug">
                    {dayPlan.theme}
                  </h3>
                </div>

                <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-white/10 shrink-0 self-start sm:self-auto tabular-nums">
                  {dayPlan.activities?.length || 0} Stops
                </span>
              </div>

              {/* Activity Cards (Zero Vertical Line Rail - Dedicated Time & Stop Column) */}
              <div className="space-y-4">
                {dayPlan.activities?.map((act, actIdx) => {
                  const key = `${dayPlan.day}-${actIdx}`;
                  const isExpanded = !!expandedItems[key];
                  const meta = getCategoryMeta(act.category);

                  return (
                    <div
                      key={actIdx}
                      onClick={() => toggleExpand(key)}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row items-stretch sm:items-start gap-4 ${
                        isExpanded
                          ? 'bg-white dark:bg-slate-900 border-blue-200/90 dark:border-blue-500/30 shadow-sm'
                          : 'bg-white/80 dark:bg-slate-900/80 border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 shadow-2xs'
                      }`}
                    >
                      {/* Dedicated Left Gutter: Watermark Index + Tabular Time */}
                      <div className="sm:w-28 shrink-0 flex sm:flex-col justify-between sm:justify-start items-center sm:items-start pr-0 sm:pr-4 sm:border-r border-slate-100 dark:border-white/10 pb-2 sm:pb-0 border-b sm:border-b-0 border-slate-100/80 dark:border-white/10">
                        <span className="text-2xl font-black text-slate-300 dark:text-slate-600 font-mono tracking-tighter leading-none select-none">
                          {String(actIdx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono mt-1.5 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                          <span>{act.time}</span>
                        </span>
                      </div>

                      {/* Main Body */}
                      <div className="flex-1 space-y-2">
                        {/* Top Meta Row: Category + Cost + Chevron */}
                        <div className="flex items-center justify-between gap-2">
                          <div className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${meta.bg}`}>
                            {meta.icon}
                            <span>{meta.label}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-800 dark:text-slate-200 font-mono">
                              {act.estimatedCost > 0 ? formatCurrency(act.estimatedCost) : 'Free'}
                            </span>
                            <div className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </div>
                          </div>
                        </div>

                        {/* Title */}
                        <h4 className="text-base font-black text-slate-900 dark:text-slate-50 tracking-tight leading-snug">
                          {act.title}
                        </h4>

                        {/* Collapsible Details */}
                        {isExpanded && (
                          <div className="pt-2 border-t border-slate-100 dark:border-white/10 space-y-3 animate-fadeIn">
                            <div className="flex flex-col sm:flex-row gap-3.5 items-start">
                              <div className="w-full sm:w-28 sm:h-24 h-36 rounded-xl overflow-hidden shrink-0 border border-slate-100 dark:border-white/10 bg-slate-900 relative">
                                <img
                                  src={resolveActivityPhoto(act, dayPlan.theme)}
                                  alt={act.title}
                                  onError={(e) => {
                                    e.currentTarget.src = resolveActivityFallback(act, dayPlan.theme);
                                  }}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed m-0 font-normal flex-1">
                                {act.description}
                              </p>
                            </div>

                            {act.mapOrBookingUrl && (
                              <div className="flex justify-end pt-1">
                                <a
                                  href={act.mapOrBookingUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
                                >
                                  <span>View Map & Tickets</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* --------------------------------------------------------- */}
        {/* RIGHT COLUMN (35% / 4 Cols): Dining & Checklist           */}
        {/* --------------------------------------------------------- */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-[140px]">
          
          {/* 1. Curated Dining Card (Golden Hour Amber Accent) */}
          <div className="roadmap-glass-card p-5 rounded-2xl border border-white/95 dark:border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_28px_rgba(15,23,42,0.06)] space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/70 dark:border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-500/12 border border-amber-500/25 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <Utensils className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Curated Dining
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-amber-700 dark:text-amber-300 bg-amber-500/12 px-2 py-0.5 rounded-md border border-amber-500/25">
                Day {activeDayPlan?.day || 1}
              </span>
            </div>

            <div className="space-y-3">
              {activeDayPlan?.restaurantPicks?.map((rest, idx) => (
                <div 
                  key={idx}
                  className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/75 border border-slate-200/70 dark:border-white/10 hover:border-amber-400/50 transition-all flex items-start gap-3 group"
                >
                  <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-slate-200/60 dark:border-white/10 bg-slate-900 relative">
                    <img
                      src={resolveRestaurantPhoto(rest)}
                      alt={rest.name}
                      onError={(e) => {
                        e.currentTarget.src = resolveRestaurantFallback(rest);
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-1.5">
                      <h4 className="font-bold text-slate-900 dark:text-white text-[13px] truncate">{rest.name}</h4>
                      <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0 tabular-nums">
                        {rest.priceRange}
                      </span>
                    </div>

                    <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 m-0 truncate">
                      {rest.cuisine}
                    </p>

                    <div className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Must Try: </span>
                      <span>{rest.signatureDish}</span>
                    </div>

                    {rest.mapUrl && (
                      <div className="pt-1.5 border-t border-slate-100 dark:border-white/10 flex justify-end">
                        <a
                          href={rest.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-sky-400 hover:text-blue-700 dark:hover:text-sky-300 transition-colors"
                        >
                          <MapPin className="w-3 h-3" />
                          <span>Google Maps</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Interactive Booking Checklist */}
          <div className="roadmap-glass-card p-5 rounded-2xl border border-white/95 dark:border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_28px_rgba(15,23,42,0.06)] space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/70 dark:border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-500/12 border border-blue-500/25 flex items-center justify-center text-blue-600 dark:text-sky-400">
                  <CheckSquare className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Booking Checklist
                </h3>
              </div>
              <span className="text-xs font-extrabold text-blue-600 dark:text-sky-400 font-mono tabular-nums">
                {checklistPercent}%
              </span>
            </div>

            {/* Live Progress Bar */}
            <div className="space-y-1.5">
              <div className="w-full h-1.5 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                <div 
                  style={{ width: `${checklistPercent}%`, background: 'linear-gradient(90deg, #2563eb 0%, #0284c7 100%)' }}
                  className="h-full transition-all duration-300 rounded-full"
                />
              </div>
              <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 text-right m-0 tabular-nums">
                {completedCount} of {checklist.length} secured
              </p>
            </div>

            {/* Checklist Items */}
            <div className="space-y-2">
              {checklist.map((item) => (
                <div
                  key={item.id}
                  onClick={() => toggleChecklistItem(item.id)}
                  className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-semibold cursor-pointer transition-all ${
                    item.checked
                      ? 'bg-blue-500/8 dark:bg-blue-500/12 border-blue-500/25 text-slate-500 dark:text-slate-400 line-through'
                      : 'bg-white/80 dark:bg-slate-900/75 border-slate-200/70 dark:border-white/10 text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-md flex items-center justify-center border shrink-0 transition-all ${
                    item.checked
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                  }`}>
                    {item.checked && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span className="flex-1 select-none">{item.text}</span>
                </div>
              ))}
            </div>

            {checklistPercent === 100 && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>All trip logistics secured! Ready to depart.</span>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
