import React, { useState, useRef, useEffect } from 'react';
import { User, Compass, LogOut, ChevronDown, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MobileTopBar({ activeTab, setActiveTab, isScrolled = false, destination = null }) {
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
      className={`md:hidden w-full transition-all duration-300 z-40 px-4 py-3 flex items-center justify-between ${
        isScrolled 
          ? 'bg-white/85 dark:bg-slate-950/85 backdrop-blur-xl border-b border-slate-200/60 dark:border-white/10 shadow-xs' 
          : 'bg-transparent'
      }`}
    >
      {/* Brand Monogram */}
      <div 
        onClick={() => setActiveTab('overview')}
        className="flex items-center gap-2 cursor-pointer select-none active:scale-95 transition-transform"
      >
        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-black text-xs shadow-md shadow-blue-600/25">
          W
        </div>
        <div className="flex flex-col">
          <span className="font-extrabold tracking-[0.16em] text-sm text-slate-900 dark:text-white leading-none">
            WAYPOINT
          </span>
          {destination && (
            <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold truncate max-w-[120px] flex items-center gap-1 mt-0.5">
              <Sparkles className="w-2.5 h-2.5" />
              <span>{destination.split(',')?.[0]?.trim()}</span>
            </span>
          )}
        </div>
      </div>

      {/* Right Controls: User Auth / Saved Trips */}
      <div className="flex items-center gap-2">
        {!isAuthenticated ? (
          <button
            type="button"
            onClick={() => openAuthModal('otp')}
            className="h-8 px-3 rounded-full text-xs font-bold bg-white/75 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 backdrop-blur-md border border-slate-200/80 dark:border-white/15 shadow-xs transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
          >
            <User className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Sign In</span>
          </button>
        ) : (
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="h-8 px-2.5 rounded-full text-xs font-bold bg-white/75 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 backdrop-blur-md border border-slate-200/80 dark:border-white/15 shadow-xs transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
            >
              <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-black uppercase">
                {user?.username?.[0] || 'U'}
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {/* Mobile User Dropdown */}
            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl p-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 shadow-2xl z-50 animate-fadeIn text-left">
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
                    className="w-full px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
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
    </header>
  );
}
