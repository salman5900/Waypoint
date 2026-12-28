import React, { useState } from 'react';
import { 
  Calendar, 
  Plane, 
  Hotel, 
  Mail, 
  ArrowRight, 
  Check, 
  Sparkles,
  MapPin,
  Send,
  Loader2,
  X
} from 'lucide-react';
import { message } from 'antd';
import { emailRoadmap } from '../../services/tripApi';
import { resolveDestinationHeroSlides, resolveDestinationFallbackPhoto } from '../../utils/travelPhotos';

export default function RoadmapHeroBanner({ itinerary, onPlanTrip, onOpenEmailModal, tripId }) {
  const [imgError, setImgError] = useState(false);
  const [showEmailInput, setShowEmailInput] = useState(false);
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);

  const heroImageUrl = itinerary?.heroImage || 
    resolveDestinationHeroSlides(itinerary, itinerary?.destination)?.[0]?.url ||
    resolveDestinationFallbackPhoto(itinerary?.destination || itinerary?.tripTitle);

  const daysCount = itinerary?.days?.length || 4;
  const flightsCount = itinerary?.flightOptions?.length || 2;
  const hotelsCount = itinerary?.hotelRecommendations?.length || 2;

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      message.warning('Please enter a valid email address.');
      return;
    }

    setIsSending(true);
    try {
      const res = await emailRoadmap(tripId || 'sample', email);
      setIsSending(false);
      message.success({
        content: res.message,
        icon: <Check className="w-4 h-4 text-emerald-600 inline-block mr-1" />,
      });
      setShowEmailInput(false);
      setEmail('');
    } catch {
      setIsSending(false);
      message.error('Failed to send email. Please try again.');
    }
  };

  const rawDest = (itinerary?.destination || itinerary?.tripTitle || 'Curated Destination').trim();
  const displayDest = rawDest.length > 34 ? rawDest.split(',')[0].trim().toUpperCase() : rawDest.toUpperCase();

  return (
    <div className="w-full mb-8 sm:mb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        
        {/* LEFT COLUMN (7 Cols): Sharper Editorial Header */}
        <div className="lg:col-span-7 space-y-5 text-left">
          
          {/* Crisp Eyebrow */}
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-sky-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>Curated Itinerary</span>
          </div>

          {/* Tight Architectural Headline */}
          <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold text-slate-900 dark:text-white tracking-[-0.03em] leading-[1.06]">
            {itinerary?.tripTitle || 'Curated Travel Roadmap'}
          </h1>

          {/* Clean Summary */}
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-[15px] leading-relaxed max-w-xl font-normal">
            {itinerary?.summary}
          </p>

          {/* Architectural Hairline Metadata Strip */}
          <div className="inline-flex flex-wrap items-center divide-x divide-slate-200/80 dark:divide-white/12 rounded-xl bg-white/75 dark:bg-slate-900/65 backdrop-blur-xl border border-white/95 dark:border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_18px_rgba(15,23,42,0.05)] overflow-hidden">
            <div className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
              <span>{daysCount} Days</span>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
              <Plane className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>{flightsCount} Flight Routes</span>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
              <Hotel className="w-3.5 h-3.5 text-amber-500" />
              <span>{hotelsCount} Stays</span>
            </div>
          </div>

          {/* Primary & Secondary Actions */}
          <div className="pt-1">
            {!showEmailInput ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onPlanTrip}
                  style={{ background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)' }}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white hover:brightness-105 active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer shadow-[0_8px_22px_rgba(37,99,235,0.28)]"
                >
                  <span>Edit in Planner</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenEmailModal ? onOpenEmailModal() : setShowEmailInput(true)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-white/80 dark:bg-slate-900/75 text-slate-800 dark:text-slate-100 border border-white/95 dark:border-white/15 backdrop-blur-xl hover:bg-white dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-sky-300 active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_14px_rgba(15,23,42,0.06)]"
                >
                  <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                  <span>Email Roadmap</span>
                </button>
              </div>
            ) : (
              <form 
                onSubmit={handleSendEmail} 
                className="flex items-center gap-2 bg-white/90 dark:bg-slate-900/90 p-1.5 rounded-xl border border-blue-200/90 dark:border-white/15 shadow-md backdrop-blur-xl max-w-lg transition-all animate-fadeIn"
              >
                <div className="pl-3 text-slate-400">
                  <Mail className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  autoFocus
                  className="flex-1 px-2 py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg bg-transparent"
                />
                <button
                  type="submit"
                  disabled={isSending}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs shrink-0"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3 h-3" />
                      <span>Send</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmailInput(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer mr-1"
                  title="Cancel"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN (5 Cols): Sharp Editorial Photo Frame */}
        <div className="lg:col-span-5 h-[320px] sm:h-[360px] lg:h-[380px] w-full rounded-2xl overflow-hidden relative group shadow-[0_20px_50px_rgba(15,23,42,0.14)] border border-white/80 dark:border-white/15 bg-slate-900">
          {!imgError ? (
            <img
              src={heroImageUrl}
              alt={itinerary?.tripTitle || 'Destination Showcase'}
              onError={() => setImgError(true)}
              decoding="async"
              className="w-full h-full object-cover object-center filter brightness-[0.94] group-hover:scale-[1.03] transition-transform duration-700"
            />
          ) : (
            <img
              src={resolveDestinationFallbackPhoto(itinerary?.destination || itinerary?.tripTitle)}
              alt={itinerary?.tripTitle || 'Destination Showcase'}
              decoding="async"
              className="w-full h-full object-cover object-center filter brightness-[0.94]"
            />
          )}

          {/* Crisp Dark Scrim for Badge Legibility */}
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.04) 0%, rgba(15, 23, 42, 0.12) 55%, rgba(15, 23, 42, 0.72) 100%)',
            }}
          />

          {/* Dynamic Frosted Destination Tag */}
          <div className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-[0.12em] bg-white/88 dark:bg-slate-950/80 backdrop-blur-xl text-slate-900 dark:text-white border border-white/80 dark:border-white/15 shadow-lg">
            <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
            <span>{displayDest}</span>
          </div>
        </div>

      </div>
    </div>
  );
}
