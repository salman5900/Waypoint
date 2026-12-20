import React, { useState, useRef, useEffect } from 'react';
import { User, Bell, LogOut, Compass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MobileTopBar({ setActiveTab, isScrolled = false }) {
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

  return (
    <header
      className={`md:hidden sticky top-0 inset-x-0 w-full z-40 px-4 pb-2.5 flex items-center justify-between select-none transition-all duration-200 ${
        isScrolled
          ? 'bg-white/82 dark:bg-[#090D16]/85 backdrop-blur-2xl border-b border-slate-200/70 dark:border-white/10 shadow-[0_4px_18px_rgba(15,23,42,0.06)]'
          : 'bg-transparent'
      }`}
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 14px)',
      }}
    >
      {/* Left: Cobalt Gradient User Avatar or Frosted Sign In Pill */}
      <div className="flex items-center justify-start z-10">
        {!isAuthenticated ? (
          <button
            type="button"
            onClick={() => openAuthModal('otp')}
            aria-label="Sign In"
            className="h-9 px-3.5 rounded-full text-xs font-bold bg-white/75 dark:bg-white/10 text-slate-800 dark:text-white backdrop-blur-xl border border-white/90 dark:border-white/20 shadow-[0_2px_10px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.95)] flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
          >
            <User className="w-3.5 h-3.5 text-blue-600 dark:text-sky-300" strokeWidth={2.4} />
            <span>Sign In</span>
          </button>
        ) : (
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setShowUserMenu((v) => !v)}
              aria-label="Account Menu"
              className="h-9 w-9 rounded-full text-white text-xs font-extrabold uppercase flex items-center justify-center shadow-md shadow-blue-600/25 cursor-pointer active:scale-95 transition-transform"
              style={{ background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)' }}
            >
              {user?.username?.[0] || 'U'}
            </button>

            {showUserMenu && (
              <div className="absolute left-0 top-full mt-2 w-52 rounded-2xl p-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 shadow-2xl z-50 animate-fadeIn text-left">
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
                    className="w-full px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2 cursor-pointer"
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
                    className="w-full px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Center: Waypoint Wordmark */}
      <button
        type="button"
        onClick={() => setActiveTab('overview')}
        className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center cursor-pointer select-none active:scale-95 transition-transform"
      >
        <span className="font-extrabold tracking-[0.2em] text-sm text-slate-900 dark:text-white uppercase leading-none">
          WAYPOINT
        </span>
      </button>

      {/* Right: Saved Trips / Bell Frosted Circle */}
      <div className="flex items-center justify-end z-10">
        <button
          type="button"
          onClick={openSavedTrips}
          aria-label="Saved Trips & Updates"
          className="w-9 h-9 rounded-full flex items-center justify-center bg-white/78 dark:bg-white/10 text-slate-700 dark:text-white backdrop-blur-xl border border-white/90 dark:border-white/20 shadow-[0_2px_10px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.95)] cursor-pointer active:scale-90 transition-transform"
        >
          <Bell className="w-4 h-4" strokeWidth={2.2} />
        </button>
      </div>
    </header>
  );
}
