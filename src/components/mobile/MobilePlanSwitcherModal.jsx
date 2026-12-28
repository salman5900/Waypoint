import React, { useState, useEffect } from 'react';
import { Search, X, Check, MapPin, Calendar, Sparkles, Plus, Compass, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getSavedTrips, getTripDetail } from '../../services/tripApi';
import { SAMPLE_TOKYO_TRIP } from '../../data/sampleTokyoTrip';

const CURATED_BLUEPRINTS = [
  {
    id: 'blueprint-tokyo',
    destination: 'Tokyo, Japan',
    tripTitle: SAMPLE_TOKYO_TRIP.tripTitle || 'Tokyo: Neon Horizons & Temples',
    days: 4,
    totalBudget: 3190,
    currency: 'USD',
    heroImage: SAMPLE_TOKYO_TRIP.heroImage || 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80',
    itinerary: { ...SAMPLE_TOKYO_TRIP, destination: 'Tokyo, Japan' },
    type: 'blueprint',
  },
  {
    id: 'blueprint-niagara',
    destination: 'Niagara Falls, Canada',
    tripTitle: 'Niagara Falls Scenic Journey',
    days: 4,
    totalBudget: 1650,
    currency: 'USD',
    heroImage: 'https://images.unsplash.com/photo-1533094602577-198d3beab8ea?auto=format&fit=crop&w=600&q=80',
    type: 'blueprint',
  },
  {
    id: 'blueprint-kyoto',
    destination: 'Kyoto, Japan',
    tripTitle: 'Kyoto Cultural Escape',
    days: 4,
    totalBudget: 1800,
    currency: 'USD',
    heroImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80',
    type: 'blueprint',
  },
  {
    id: 'blueprint-swiss',
    destination: 'Interlaken, Switzerland',
    tripTitle: 'Swiss Alps Rail Loop',
    days: 7,
    totalBudget: 3200,
    currency: 'USD',
    heroImage: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=600&q=80',
    type: 'blueprint',
  },
  {
    id: 'blueprint-kerala',
    destination: 'Munnar, Kerala, India',
    tripTitle: 'Kerala Coastal Retreat',
    days: 5,
    totalBudget: 1400,
    currency: 'USD',
    heroImage: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=80',
    type: 'blueprint',
  },
  {
    id: 'blueprint-amalfi',
    destination: 'Amalfi Coast, Italy',
    tripTitle: 'Amalfi Cliffside Route',
    days: 6,
    totalBudget: 2800,
    currency: 'USD',
    heroImage: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=600&q=80',
    type: 'blueprint',
  },
  {
    id: 'blueprint-bali',
    destination: 'Bali, Indonesia',
    tripTitle: 'Bali Island Sanctuary',
    days: 6,
    totalBudget: 1950,
    currency: 'USD',
    heroImage: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80',
    type: 'blueprint',
  },
  {
    id: 'blueprint-paris',
    destination: 'Paris, France',
    tripTitle: 'Parisian Grand Tour',
    days: 5,
    totalBudget: 2750,
    currency: 'USD',
    heroImage: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80',
    type: 'blueprint',
  },
];

export default function MobilePlanSwitcherModal({
  isOpen,
  onClose,
  activeTrip,
  onSelectTrip,
  onPlanNewTrip,
}) {
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [savedTrips, setSavedTrips] = useState([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState(false);
  const [loadingTripId, setLoadingTripId] = useState(null);

  // Fetch real saved trips from backend whenever modal opens
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    async function loadTrips() {
      setIsLoadingSaved(true);
      try {
        const data = await getSavedTrips();
        if (isMounted && Array.isArray(data)) {
          setSavedTrips(data);
        }
      } catch (err) {
        // Guest or offline: gracefully fallback to empty saved trips
      } finally {
        if (isMounted) setIsLoadingSaved(false);
      }
    }

    loadTrips();
    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Combine user's saved trips and curated blueprints
  const allTrips = [];
  
  if (savedTrips && savedTrips.length > 0) {
    savedTrips.forEach((st) => {
      allTrips.push({
        id: st.id,
        destination: st.destination,
        tripTitle: st.tripTitle || st.destination,
        days: st.days || 4,
        totalBudget: st.budget,
        currency: st.currency || 'USD',
        heroImage: st.heroImage || 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80',
        isSavedUserTrip: true,
        fullObj: st,
      });
    });
  }

  // Add curated blueprints
  CURATED_BLUEPRINTS.forEach((bp) => {
    const exists = allTrips.some(t => t.destination?.toLowerCase() === bp.destination?.toLowerCase());
    if (!exists) {
      allTrips.push(bp);
    }
  });

  // Filter based on search query & selected category
  const filteredTrips = allTrips.filter((t) => {
    const dest = (t.destination || '').toLowerCase();
    const title = (t.tripTitle || '').toLowerCase();

    // Category filter
    if (selectedCategory === 'Popular') {
      const isPopular = ['tokyo', 'niagara', 'paris', 'amalfi'].some(k => dest.includes(k) || title.includes(k));
      if (!isPopular) return false;
    } else if (selectedCategory === 'Asia') {
      const isAsia = ['tokyo', 'kyoto', 'munnar', 'bali', 'japan', 'india', 'indonesia'].some(k => dest.includes(k) || title.includes(k));
      if (!isAsia) return false;
    } else if (selectedCategory === 'Europe') {
      const isEurope = ['interlaken', 'paris', 'amalfi', 'switzerland', 'france', 'italy'].some(k => dest.includes(k) || title.includes(k));
      if (!isEurope) return false;
    } else if (selectedCategory === 'Nature') {
      const isNature = ['niagara', 'interlaken', 'munnar', 'bali', 'alps', 'falls', 'retreat'].some(k => dest.includes(k) || title.includes(k));
      if (!isNature) return false;
    }

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return dest.includes(q) || title.includes(q);
  });

  const activeDest = activeTrip?.destination || activeTrip?.itinerary?.destination;

  const handlePickTrip = async (trip) => {
    // If it's a backend saved trip, fetch full details if needed
    if (trip.isSavedUserTrip && trip.id && !trip.itinerary) {
      setLoadingTripId(trip.id);
      try {
        const fullDetail = await getTripDetail(trip.id);
        onSelectTrip(fullDetail);
        onClose();
      } catch (e) {
        // If fetch detail fails, use available trip object
        onSelectTrip(trip.fullObj || trip);
        onClose();
      } finally {
        setLoadingTripId(null);
      }
      return;
    }

    const dest = trip.destination || trip.tripTitle || 'Tokyo';
    const city = dest.split(',')?.[0]?.trim();
    const daysNum = Number(trip.days || 4);

    // Provide complete itinerary schema so all views render without missing fields
    const payload = trip.itinerary || {
      id: trip.id,
      destination: dest,
      tripTitle: trip.tripTitle || `${city} Bespoke Journey`,
      daysCount: daysNum,
      days: Array.from({ length: daysNum }, (_, i) => ({
        day: i + 1,
        theme: i === 0 ? 'Arrival & Landmark Exploration' : i === 1 ? 'Scenic Panorama & Cultural Sights' : i === 2 ? 'Alpine Trails & Local Villages' : i === 3 ? 'Hidden Artisans & Culinary Gems' : 'Scenic Excursion & Departure',
        activities: [
          {
            time: '09:30 AM',
            title: `Morning Highlights of ${city}`,
            description: `Scenic guided discovery across iconic landmarks and historic quarters of ${dest}.`,
            estimatedCost: 35,
            mapOrBookingUrl: 'https://maps.google.com'
          },
          {
            time: '02:30 PM',
            title: `Panoramic Excursion & Cultural Exploration`,
            description: `Afternoon excursion exploring panoramic viewpoints, craft ateliers, and scenic nature paths.`,
            estimatedCost: 55,
            mapOrBookingUrl: 'https://maps.google.com'
          }
        ],
        restaurantPicks: [
          {
            name: `The Grand Bistro ${city}`,
            cuisine: 'Authentic Local Specialty',
            priceRange: '$$$',
            signatureDish: 'Chef tasting selection featuring seasonal regional ingredients'
          }
        ]
      })),
      heroImage: trip.heroImage,
      heroImages: [trip.heroImage],
      summary: `A ${daysNum}-day curated travel blueprint exploring ${dest} with flight routing, boutique stays, and landmark recommendations.`,
      budgetBreakdown: {
        flights: Math.round((trip.totalBudget || 2000) * 0.38),
        accommodation: Math.round((trip.totalBudget || 2000) * 0.35),
        foodAndDining: Math.round((trip.totalBudget || 2000) * 0.18),
        activitiesAndLocalTransit: Math.round((trip.totalBudget || 2000) * 0.09),
        totalEstimated: trip.totalBudget || 2000,
        currency: trip.currency || 'USD',
      },
      flightOptions: [
        {
          airline: dest.includes('Swiss') ? 'SWISS International Air Lines' : dest.includes('Kyoto') ? 'All Nippon Airways (ANA)' : dest.includes('Niagara') ? 'Air Canada' : dest.includes('Amalfi') ? 'ITA Airways' : dest.includes('Paris') ? 'Air France' : 'Premier Global Airlines',
          route: `SFO → ${city}`,
          estimatedPrice: Math.round((trip.totalBudget || 2000) * 0.38),
          duration: '10h 45m',
          stops: 'Nonstop',
          bookingSearchUrl: `https://www.google.com/travel/flights?q=flights+to+${encodeURIComponent(dest)}`,
          tip: 'Book 45–60 days in advance for premier seat selection and optimal fares.'
        }
      ],
      hotelRecommendations: [
        {
          name: `The Grand Retreat ${city}`,
          neighborhood: `${city} Central Quarter`,
          pricePerNight: Math.round(((trip.totalBudget || 2000) * 0.35) / Math.max(1, daysNum - 1)),
          rating: '4.9 ★',
          image: trip.heroImage,
          whyItFits: `Iconic scenic retreat situated right in the heart of ${city}.`,
          bookingSearchUrl: `https://www.google.com/travel/hotels?q=${encodeURIComponent(dest)}`
        }
      ]
    };

    onSelectTrip(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col justify-end bg-black/75 backdrop-blur-sm animate-fadeIn select-none">
      {/* Top Touch Area (Tapping dark recessed backdrop closes modal) */}
      <div 
        className="w-full shrink-0" 
        style={{ height: 'max(env(safe-area-inset-top, 0px), 48px)' }}
        onClick={onClose} 
      />

      {/* Native iOS Full-Height Modal Sheet (Reaches the top just below Dynamic Island) */}
      <div 
        className="w-full bg-white/95 dark:bg-[#0c121e]/95 backdrop-blur-3xl rounded-t-[36px] pt-3.5 px-5 pb-4 border-t border-white/80 dark:border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_-16px_48px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden animate-ios-sheet"
        style={{ 
          height: 'calc(100dvh - max(env(safe-area-inset-top, 0px), 48px))',
          paddingBottom: 'max(calc(env(safe-area-inset-bottom, 0px) + 16px), 24px)' 
        }}
      >
        {/* iOS Sheet Pull Handle */}
        <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-white/25 mx-auto mb-2.5 shrink-0" />

        {/* Top Header: Title & Minimal Circular 'X' Close Button */}
        <div className="flex items-center justify-between pb-1 shrink-0">
          <div>
            <div className="flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-slate-800 dark:text-slate-200" />
              <h3 className="text-base font-black text-slate-900 dark:text-white tracking-tight">
                Saved Trips & Plans
              </h3>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Tap any destination to switch instantly
            </p>
          </div>

          {/* Minimal Circular 'X' Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sheet"
            className="w-8 h-8 rounded-full bg-slate-100/90 dark:bg-white/10 text-slate-800 dark:text-white border border-white/80 dark:border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),0_2px_6px_rgba(0,0,0,0.06)] flex items-center justify-center active:scale-90 transition-transform duration-100 cursor-pointer"
          >
            <X className="w-4 h-4 text-slate-800 dark:text-white" strokeWidth={2.3} />
          </button>
        </div>

        {/* Clean, Proportionally Shaped iOS Rounded-Full Search Pill */}
        <div className="relative flex items-center mt-3 mb-2 shrink-0">
          <Search className="w-4 h-4 text-slate-700 dark:text-white absolute left-4 pointer-events-none" strokeWidth={2.3} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search destinations..."
            className="w-full h-11 pl-11 pr-10 rounded-full text-xs font-semibold bg-slate-100/90 dark:bg-white/[0.08] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-white/40 border border-slate-200/80 dark:border-white/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] focus:outline-none focus:ring-2 focus:ring-sky-400/40 focus:border-sky-400/60 transition-all"
            autoFocus={false}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 w-5 h-5 rounded-full bg-slate-200 dark:bg-white/20 text-slate-700 dark:text-white flex items-center justify-center active:scale-90 transition-transform"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Quick Filter Category Pills (All, Popular, Asia, Europe, Nature) */}
        <div className="flex items-center gap-1.5 pb-2.5 overflow-x-auto no-scrollbar shrink-0 select-none">
          {['All', 'Popular', 'Asia', 'Europe', 'Nature'].map((cat) => {
            const isCatActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-transform duration-100 cursor-pointer shrink-0 active:scale-95 ${
                  isCatActive
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/30'
                    : 'bg-slate-100/90 dark:bg-white/[0.07] text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-white/15'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Clean "Cubed" Scrollable Trip Cards (Vibrant, Full Color, Never Grayed Out) */}
        <div className="flex-1 overflow-y-auto overscroll-contain no-scrollbar py-1">
          {isLoadingSaved && (
            <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading saved itineraries...</span>
            </div>
          )}

          {filteredTrips.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No saved trips match "{searchQuery}".
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 pb-3">
              {filteredTrips.map((trip) => {
                const tripDest = trip.destination || trip.itinerary?.destination || 'Destination';
                const cityName = tripDest.split(',')?.[0]?.trim();
                const isCurrent = activeDest && tripDest.toLowerCase().includes(activeDest.toLowerCase().split(',')?.[0]?.trim());
                const isBusy = loadingTripId === trip.id;

                return (
                  <div
                    key={trip.id || tripDest}
                    onClick={() => handlePickTrip(trip)}
                    className={`relative aspect-square rounded-[24px] overflow-hidden group cursor-pointer active:scale-95 transition-all duration-200 border bg-slate-950 select-none ${
                      isCurrent
                        ? 'border-sky-400 dark:border-sky-300 shadow-[0_4px_20px_rgba(56,189,248,0.25)] ring-2 ring-sky-400/50'
                        : 'border-slate-200/80 dark:border-white/15 shadow-[0_4px_16px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.5)] hover:border-slate-300'
                    }`}
                  >
                    {/* Rich Full-Vibrancy Destination Cover Photo (No Dimming, No Mobile Hover Lag) */}
                    <img 
                      src={trip.heroImage} 
                      alt={tripDest} 
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />

                    {/* Clean Bottom-Only Scrim Gradient (Preserves vibrant photo across top & center) */}
                    <div 
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: 'linear-gradient(180deg, transparent 40%, rgba(0, 0, 0, 0.30) 70%, rgba(0, 0, 0, 0.88) 100%)',
                      }}
                    />

                    {/* Top Badges */}
                    <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between z-10 pointer-events-none">
                      {isCurrent ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-black uppercase bg-sky-500 dark:bg-sky-400 text-white dark:text-slate-950 shadow-md">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                          <span>Active</span>
                        </span>
                      ) : (
                        <div />
                      )}

                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/60 text-white backdrop-blur-md border border-white/20 font-mono shadow-sm">
                        {trip.days || 4}D
                      </span>
                    </div>

                    {/* Bottom Typography Direct on Scrim (Crisp, High Contrast, No Muddy Box) */}
                    <div className="absolute bottom-2.5 inset-x-2.5 z-10 space-y-0.5 pointer-events-none">
                      <h4 className="text-sm font-black text-white tracking-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] font-serif-display leading-tight">
                        {cityName}
                      </h4>
                      <p className="text-[10px] font-medium text-slate-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] truncate flex items-center gap-1">
                        <MapPin className="w-2.5 h-2.5 text-sky-400 shrink-0" />
                        <span className="truncate">{trip.tripTitle || tripDest}</span>
                      </p>
                    </div>

                    {/* Busy Spinner Overlay */}
                    {isBusy && (
                      <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-xs flex items-center justify-center">
                        <Loader2 className="w-6 h-6 animate-spin text-white" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Action: "Create New Plan" in Signature Waypoint Blue */}
        <div className="pt-2.5 shrink-0 border-t border-slate-200/50 dark:border-white/10">
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onPlanNewTrip) onPlanNewTrip();
            }}
            className="w-full h-11 rounded-full font-bold text-xs text-white shadow-md flex items-center justify-center gap-1.5 active:scale-98 transition-all cursor-pointer hover:opacity-95"
            style={{
              background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)',
              boxShadow: '0 6px 20px -2px rgba(37, 99, 235, 0.4)',
              border: 'none',
            }}
          >
            <Plus className="w-4 h-4 text-white stroke-[2.5]" />
            <span>Create New Plan in Planner</span>
          </button>
        </div>
      </div>
    </div>
  );
}
