import React from 'react';
import { ChevronRight, Sun, Moon, LogOut, RotateCcw, Sparkles, Compass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'INR'];

export default function MobileSettingsView({
  roadmapLayout,
  onSelectLayout,
  currency,
  onSelectCurrency,
  theme,
  onToggleTheme,
  onResetChecklist,
  onReloadSampleTrip,
  onClearTrip,
  onSwitchTab,
}) {
  const { user, isAuthenticated, openAuthModal, openSavedTrips, logout } = useAuth();

  const displayName = isAuthenticated ? (user?.username || 'Traveler') : 'Guest Traveler';
  const initial = displayName[0]?.toUpperCase() || 'W';

  const nextCurrency = () => {
    const idx = CURRENCIES.indexOf(currency);
    onSelectCurrency(CURRENCIES[(idx + 1) % CURRENCIES.length]);
  };

  return (
    <div className="md:hidden wp-enter wp-stagger-1 w-full max-w-[420px] mx-auto px-4 pt-2 pb-40 space-y-5">
      <h1 className="text-[22px] font-extrabold text-slate-900 dark:text-white tracking-tight m-0">
        Profile &amp; Settings
      </h1>

      {/* Traveler Profile & Level Card (Matches Figma 04 / Settings & Profile) */}
      <div
        className="rounded-[28px] p-5 flex flex-col items-center text-center gap-3
          bg-white/82 dark:bg-slate-900/72 backdrop-blur-2xl
          border border-white/90 dark:border-white/15
          shadow-[0_10px_28px_-10px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]"
      >
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-extrabold shadow-md shadow-blue-600/25"
          style={{ background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)' }}
        >
          {initial}
        </div>

        <div>
          <div className="text-base font-extrabold text-slate-900 dark:text-white">
            {displayName}
          </div>
          <div className="text-[11.5px] font-semibold text-blue-600 dark:text-sky-300 mt-0.5">
            {isAuthenticated ? `Level 3 Traveller · @${user?.username}` : 'Sign in to sync saved trips'}
          </div>
        </div>

        {/* 1..5 Level Stepper */}
        <div className="flex items-center justify-center gap-3.5 py-1">
          {[1, 2, 3, 4, 5].map((num) => {
            const isCurrent = num === 3;
            return (
              <span
                key={num}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors ${
                  isCurrent
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {num}
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-[11px] font-semibold">
          <span className="text-slate-600 dark:text-slate-300">
            Active workspace
          </span>
          <span className="text-slate-300 dark:text-slate-600">•</span>
          <span className="text-amber-600 dark:text-amber-400">
            Waypoint Pro UI
          </span>
        </div>
      </div>

      {/* Grouped Preferences List */}
      <div className="space-y-2">
        <div className="px-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
          Preferences
        </div>

        <div
          className="rounded-[24px] overflow-hidden divide-y divide-slate-100 dark:divide-white/10
            bg-white/84 dark:bg-slate-900/72 backdrop-blur-2xl
            border border-white/90 dark:border-white/15
            shadow-[0_8px_24px_-10px_rgba(15,23,42,0.06)]"
        >
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer active:bg-slate-50 dark:active:bg-slate-800/60"
          >
            <span className="text-[13.5px] font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 text-sky-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
              Appearance
            </span>
            <span className="text-[12.5px] font-bold text-blue-600 dark:text-sky-300">
              {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </span>
          </button>

          <button
            type="button"
            onClick={nextCurrency}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer active:bg-slate-50 dark:active:bg-slate-800/60"
          >
            <span className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
              Default Currency
            </span>
            <span className="text-[12.5px] font-bold text-slate-900 dark:text-white inline-flex items-center gap-1">
              {currency}
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectLayout(roadmapLayout === 'bento' ? 'editorial' : 'bento')}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer active:bg-slate-50 dark:active:bg-slate-800/60"
          >
            <span className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
              Roadmap Layout
            </span>
            <span className="text-[12.5px] font-bold text-sky-600 dark:text-sky-300">
              {roadmapLayout === 'bento' ? 'Bento Cockpit' : 'Editorial'}
            </span>
          </button>

          <button
            type="button"
            onClick={openSavedTrips}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer active:bg-slate-50 dark:active:bg-slate-800/60"
          >
            <span className="text-[13.5px] font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-blue-600 dark:text-sky-300" />
              Saved Trips
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="space-y-2">
        <div className="px-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
          Workspace Tools
        </div>

        <div
          className="rounded-[24px] overflow-hidden divide-y divide-slate-100 dark:divide-white/10
            bg-white/84 dark:bg-slate-900/72 backdrop-blur-2xl
            border border-white/90 dark:border-white/15
            shadow-[0_8px_24px_-10px_rgba(15,23,42,0.06)]"
        >
          <button
            type="button"
            onClick={() => {
              onReloadSampleTrip?.();
              onSwitchTab?.('roadmap');
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer active:bg-slate-50 dark:active:bg-slate-800/60"
          >
            <span className="text-[13.5px] font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Load Tokyo Demo Trip
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={onResetChecklist}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer active:bg-slate-50 dark:active:bg-slate-800/60"
          >
            <span className="text-[13.5px] font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-slate-500" />
              Reset Booking Checklist
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={onClearTrip}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer active:bg-slate-50 dark:active:bg-slate-800/60"
          >
            <span className="text-[13.5px] font-semibold text-amber-700 dark:text-amber-400">
              Clear Active Trip
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Primary Sign In / Sign Out Button */}
      {isAuthenticated ? (
        <button
          type="button"
          onClick={logout}
          className="w-full h-12 rounded-full bg-white/85 dark:bg-slate-900/75 border border-rose-200/80 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-[13.5px] font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-98 transition-transform"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => openAuthModal('otp')}
          className="w-full h-12 rounded-full text-white text-[13.5px] font-bold flex items-center justify-center cursor-pointer shadow-lg shadow-blue-600/25 active:scale-98 transition-transform"
          style={{ background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)' }}
        >
          Sign In / Create Account
        </button>
      )}
    </div>
  );
}
