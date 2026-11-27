import React, { useState, useRef, useEffect } from 'react';
import { User, Settings, LogOut, Compass, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MobileTopBar({ activeTab, setActiveTab, isScrolled = false }) {
  const { user, isAuthenticated, openAuthModal, openSavedTrips, logout, isAnyModalOpen } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  // Close dropdown on outside click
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
      className={`md:hidden sticky top-0 inset-x-0 w-full z-40 px-4 pb-2.5 flex items-center justify-between bg-white/95 dark:bg-[#090D16]/95 backdrop-blur-2xl border-b select-none transition-all duration-200 ${
        isScrolled
          ? 'border-slate-200/90 dark:border-white/15 shadow-[0_4px_20px_rgba(15,23,42,0.08)] dark:shadow-[0_4px_28px_rgba(0,0,0,0.7)]'
          : 'border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_16px_rgba(0,0,0,0.4)]'
      }`}
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 48px)',
      }}
    >
      {/* LEFT: User Profile Avatar / Sign-In Button with Specular Chrome Rim */}
      <div className="flex items-center justify-start z-10">
        {!isAuthenticated ? (
          <button
            type="button"
            onClick={() => openAuthModal('otp')}
            aria-label="Sign In"
            className="h-9 px-3.5 rounded-full text-xs font-bold bg-white/70 dark:bg-white/10 text-slate-800 dark:text-white backdrop-blur-xl border border-white/80 dark:border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_2px_6px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)] transition-transform duration-100 cursor-pointer flex items-center gap-1.5 active:scale-95"
          >
            <User className="w-4 h-4 text-slate-800 dark:text-white" strokeWidth={2.3} />
            <span>Sign In</span>
          </button>
        ) : (
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setShowUserMenu(!showUserMenu)}
              aria-label="Account Menu"
              className="h-9 w-9 rounded-full bg-white/60 dark:bg-white/10 text-slate-900 dark:text-white backdrop-blur-xl border border-white/80 dark:border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_2px_6px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)] flex items-center justify-center text-xs font-black uppercase active:scale-95 transition-transform"
            >
              {user?.username?.[0] || 'U'}
            </button>

            {/* User Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute left-0 top-full mt-2 w-52 rounded-2xl p-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 shadow-2xl z-50 animate-fadeIn text-left">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-white/10">
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">Signed in as</span>
                  <span className="text-xs font-black text-slate-900 dark:text-white truncate block">@{user?.username}</span>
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
                    <Compass className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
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

      {/* CENTER: Waypoint brand/title perfectly centered with generous spacing */}
      <div 
        onClick={() => setActiveTab('overview')}
        className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center cursor-pointer select-none active:scale-95 transition-transform"
      >
        <span className="font-extrabold tracking-[0.20em] text-sm text-slate-900 dark:text-white uppercase leading-none">
          WAYPOINT
        </span>
      </div>

      {/* RIGHT: Settings Button using standard Gear Icon with Specular Chrome Rim */}
      <div className="flex items-center justify-end z-10">
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          aria-label="Settings"
          className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-xl transition-transform duration-100 cursor-pointer active:scale-90 ${
            activeTab === 'settings'
              ? 'bg-blue-600 text-white border border-blue-600 shadow-sm shadow-blue-500/30'
              : 'bg-white/70 dark:bg-white/10 text-slate-800 dark:text-white border border-white/80 dark:border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_2px_6px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]'
          }`}
        >
          <Settings className="w-4 h-4 text-slate-800 dark:text-white" strokeWidth={2.3} />
        </button>
      </div>
    </header>
  );
}
