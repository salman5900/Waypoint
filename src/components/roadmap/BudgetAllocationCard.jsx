import React, { useState } from 'react';
import { 
  Plane, 
  Hotel, 
  Utensils, 
  Sparkles, 
  TrendingUp,
  Info
} from 'lucide-react';

export default function BudgetAllocationCard({
  budgetBreakdown,
  selectedFlight,
  selectedHotel,
  daysCount = 4
}) {
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const currency = budgetBreakdown?.currency || 'USD';
  
  // Format currency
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
    return `${sym}${Number(Math.round(val)).toLocaleString()}`;
  };

  // Recalculate dynamic budget in real time based on active flight and hotel selections
  const nightsCount = Math.max(1, daysCount - 1);
  const flightPrice = selectedFlight?.estimatedPrice ?? budgetBreakdown?.flights ?? 1150;
  const hotelTotalPrice = selectedHotel 
    ? selectedHotel.pricePerNight * nightsCount 
    : (budgetBreakdown?.accommodation ?? 1020);

  const foodAndDining = budgetBreakdown?.foodAndDining ?? 620;
  const activitiesAndTransit = budgetBreakdown?.activitiesAndLocalTransit ?? 400;

  const totalCalculated = flightPrice + hotelTotalPrice + foodAndDining + activitiesAndTransit;

  // Proportions
  const pFlights = Math.max(5, (flightPrice / totalCalculated) * 100);
  const pHotels = Math.max(5, (hotelTotalPrice / totalCalculated) * 100);
  const pFood = Math.max(5, (foodAndDining / totalCalculated) * 100);
  const pTransit = Math.max(5, 100 - (pFlights + pHotels + pFood));

  // SVG Donut Math
  const radius = 64;
  const circumference = 2 * Math.PI * radius; // ~402.12
  
  const lenFlights = (pFlights / 100) * circumference;
  const lenHotels = (pHotels / 100) * circumference;
  const lenFood = (pFood / 100) * circumference;
  const lenTransit = (pTransit / 100) * circumference;

  const offsetFlights = 0;
  const offsetHotels = lenFlights;
  const offsetFood = lenFlights + lenHotels;
  const offsetTransit = lenFlights + lenHotels + lenFood;

  const categories = [
    {
      id: 'flights',
      label: 'Flights',
      sublabel: selectedFlight?.airline || 'Airfare',
      amount: flightPrice,
      percent: Math.round(pFlights),
      color: '#2563EB',
      dotBg: 'bg-blue-600',
      iconBg: 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/60',
      icon: <Plane className="w-3.5 h-3.5" />,
    },
    {
      id: 'hotels',
      label: 'Accommodations',
      sublabel: `${selectedHotel?.name || 'Hotel'} (${nightsCount}n)`,
      amount: hotelTotalPrice,
      percent: Math.round(pHotels),
      color: '#0284C7',
      dotBg: 'bg-sky-500',
      iconBg: 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border border-sky-200/60 dark:border-sky-800/60',
      icon: <Hotel className="w-3.5 h-3.5" />,
    },
    {
      id: 'dining',
      label: 'Food & Dining',
      sublabel: 'Daily Meals & Cafes',
      amount: foodAndDining,
      percent: Math.round(pFood),
      color: '#F59E0B',
      dotBg: 'bg-amber-500',
      iconBg: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/60',
      icon: <Utensils className="w-3.5 h-3.5" />,
    },
    {
      id: 'transit',
      label: 'Activities & Transit',
      sublabel: 'Passes & Local Rail',
      amount: activitiesAndTransit,
      percent: Math.round(pTransit),
      color: '#6366F1',
      dotBg: 'bg-indigo-500',
      iconBg: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60',
      icon: <Sparkles className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="w-full mb-8 sm:mb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        
        {/* LEFT CARD: Architectural Donut Ring */}
        <div className="lg:col-span-4 roadmap-glass-card p-6 rounded-2xl border border-white/95 dark:border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_28px_rgba(15,23,42,0.06)] flex flex-col items-center justify-center text-center relative">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg 
              className="w-full h-full -rotate-90 transform" 
              viewBox="0 0 160 160"
            >
              <circle
                cx="80"
                cy="80"
                r={radius}
                className="stroke-slate-200/70 dark:stroke-slate-800"
                strokeWidth="12"
                fill="transparent"
              />

              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke="#2563EB"
                strokeWidth={hoveredCategory === 'flights' ? "16" : "12"}
                strokeDasharray={`${lenFlights} ${circumference}`}
                strokeDashoffset={-offsetFlights}
                strokeLinecap="butt"
                fill="transparent"
                className="transition-all duration-300 cursor-pointer"
                onMouseEnter={() => setHoveredCategory('flights')}
                onMouseLeave={() => setHoveredCategory(null)}
              />

              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke="#0284C7"
                strokeWidth={hoveredCategory === 'hotels' ? "16" : "12"}
                strokeDasharray={`${lenHotels} ${circumference}`}
                strokeDashoffset={-offsetHotels}
                strokeLinecap="butt"
                fill="transparent"
                className="transition-all duration-300 cursor-pointer"
                onMouseEnter={() => setHoveredCategory('hotels')}
                onMouseLeave={() => setHoveredCategory(null)}
              />

              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke="#F59E0B"
                strokeWidth={hoveredCategory === 'dining' ? "16" : "12"}
                strokeDasharray={`${lenFood} ${circumference}`}
                strokeDashoffset={-offsetFood}
                strokeLinecap="butt"
                fill="transparent"
                className="transition-all duration-300 cursor-pointer"
                onMouseEnter={() => setHoveredCategory('dining')}
                onMouseLeave={() => setHoveredCategory(null)}
              />

              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke="#6366F1"
                strokeWidth={hoveredCategory === 'transit' ? "16" : "12"}
                strokeDasharray={`${lenTransit} ${circumference}`}
                strokeDashoffset={-offsetTransit}
                strokeLinecap="butt"
                fill="transparent"
                className="transition-all duration-300 cursor-pointer"
                onMouseEnter={() => setHoveredCategory('transit')}
                onMouseLeave={() => setHoveredCategory(null)}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight tabular-nums font-mono">
                {formatCurrency(totalCalculated)}
              </span>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.16em] mt-0.5">
                Est. Total
              </span>
            </div>
          </div>

          <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-3 m-0">
            Hover a slice to inspect allocation
          </p>
        </div>

        {/* RIGHT CARD: Sharp KPI Breakdown Grid + Segmented Bar */}
        <div className="lg:col-span-8 roadmap-glass-card p-6 rounded-2xl border border-white/95 dark:border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_28px_rgba(15,23,42,0.06)] flex flex-col justify-between gap-4">
          
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/70 dark:border-white/10">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                Live Budget Breakdown
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                Updates instantly as you swap flights or accommodations below.
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-[0.12em] bg-blue-500/10 text-blue-700 dark:text-sky-300 border border-blue-500/20 self-start sm:self-auto">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-sky-400" />
              <span>Live Sync</span>
            </div>
          </div>

          {/* Crisp Proportional Stacked Bar */}
          <div className="w-full h-2 rounded-full overflow-hidden flex gap-0.5 bg-slate-200/50 dark:bg-slate-800/80">
            <div style={{ width: `${pFlights}%`, backgroundColor: '#2563EB' }} className="h-full transition-all duration-300" />
            <div style={{ width: `${pHotels}%`, backgroundColor: '#0284C7' }} className="h-full transition-all duration-300" />
            <div style={{ width: `${pFood}%`, backgroundColor: '#F59E0B' }} className="h-full transition-all duration-300" />
            <div style={{ width: `${pTransit}%`, backgroundColor: '#6366F1' }} className="h-full transition-all duration-300" />
          </div>

          {/* 2×2 Architectural Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {categories.map((cat) => {
              const isHovered = hoveredCategory === cat.id;
              return (
                <div
                  key={cat.id}
                  onMouseEnter={() => setHoveredCategory(cat.id)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  className={`p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border transition-all duration-200 cursor-pointer ${
                    isHovered 
                      ? 'border-blue-500/40 bg-white dark:bg-slate-800 shadow-[0_6px_18px_rgba(37,99,235,0.1)]' 
                      : 'border-slate-200/70 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${cat.iconBg} flex items-center justify-center`}>
                        {cat.icon}
                      </div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {cat.label}
                      </span>
                    </div>
                    <span 
                      style={{ color: cat.color }} 
                      className="text-xs font-extrabold font-mono tabular-nums"
                    >
                      {cat.percent}%
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-baseline justify-between gap-2">
                    <span className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight font-mono tabular-nums">
                      {formatCurrency(cat.amount)}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
                      {cat.sublabel}
                    </span>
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
