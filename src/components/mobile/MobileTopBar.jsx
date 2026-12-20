import React, { useState, useRef, useEffect } from 'react';
import { User, Bell, LogOut, Compass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MobileTopBar({ setActiveTab }) {
  const { user, isAuthenticated, openAuthModal, openSavedTrips, logout, isAnyModalOpen } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (isAnyModalOpen) return null;

  const glassPillClass =
    'bg-white/74 dark:bg-[#0c121e]/82 backdrop-blur-2xl backdrop-saturate-[180%] ' +
    'border border-white/95 dark:border-white/20 ' +
    'shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_24px_rgba(15,23,42,0.1)] ' +
    'dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_12px_32px_rgba(0,0,0,0.5)]';

  return (
    <header
      className="md:hidden sticky top-0 inset-x-0 w-full z-40 px-4 pb-2.5 flex items-center justify-between select-none bg-transparent pointer-events-none"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 12px)',
      }}
    >
      {/* Left: Floating Glassmorphic Waypoint Wordmark Pill */}
      <button
        type="button"
        onClick={() => setActiveTab('overview')}
        aria-label="Waypoint Home"
        className={`pointer-events-auto h-10 px-4 rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform ${glassPillClass}`}
      >
        <span className="font-extrabold tracking-[0.2em] text-[12px] text-slate-900 dark:text-white uppercase leading-none">
          WAYPOINT
        </span>
      </button>

      {/* Right: Combined Oval Glassmorphic Pill (Bell | Profile) */}
      <div
        className={`pointer-events-auto relative h-10 px-1 rounded-full flex items-center gap-0.5 ${glassPillClass}`}
        ref={userMenuRef}
      >
        {/* Section 1: Notifications / Saved Trips */}
        <button
          type="button"
          onClick={openSavedTrips}
          aria-label="Saved Trips & Updates"
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-100 cursor-pointer active:scale-90 transition-transform"
        >
          <Bell className="w-[17px] h-[17px]" strokeWidth={2.15} />
        </button>

        {/* Subtle divider between the two pill sections */}
        <span
          aria-hidden="true"
          className="w-px h-4 bg-slate-300/75 dark:bg-white/20 shrink-0"
        />

        {/* Section 2: Profile Avatar or Sign-In Icon */}
        {!isAuthenticated ? (
          <button
            type="button"
            onClick={() => openAuthModal('otp')}
            aria-label="Sign In"
            className="w-8 h-8 rounded-full flex items-center justify-center text-blue-600 dark:text-sky-300 cursor-pointer active:scale-90 transition-transform"
          >
            <User className="w-[17px] h-[17px]" strokeWidth={2.25} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowUserMenu((v) => !v)}
            aria-label="Account Menu"
            aria-expanded={showUserMenu}
            className="w-8 h-8 rounded-full text-white text-[11px] font-extrabold uppercase flex items-center justify-center shadow-sm shadow-blue-600/25 cursor-pointer active:scale-90 transition-transform"
            style={{ background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)' }}
          >
            {user?.username?.[0] || 'U'}
          </button>
        )}

        {isAuthenticated && showUserMenu && (
          <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl p-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 shadow-2xl z-50 animate-fadeIn text-left">
            <div className="px-3 py-2 border-b border-slate-100 dark:border-white/10">
              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">
                Signed in as
              </span>
              <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate block">
                @{user?.username}
              </span>
            </div>

            <div className="py-1">
              <button
                type="button"
                onClick={() => {
                  setShowUserMenu(false);
                  openSavedTrips();
                }}
                className="w-full px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 active:bg-slate-100 dark:active:bg-slate-800 transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-blue-600 dark:text-sky-300" />
                <span>Saved Trips</span>
              </button>
            </div>

            <div className="pt-1 border-t border-slate-100 dark:border-white/10">
              <button
                type="button"
                onClick={() => {
                  setShowUserMenu(false);
                  logout();
                }}
                className="w-full px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 active:bg-rose-50 dark:active:bg-rose-950/40 transition-colors flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
