import React, { useRef, useLayoutEffect, useState, useEffect } from 'react';
import { Compass, Sparkles, Map, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MobileBottomNav({ 
  activeTab, 
  setActiveTab, 
  onOpenPlanSwitcher 
}) {
  const { isAnyModalOpen, openSavedTrips } = useAuth();

  const navItems = [
    { id: 'overview', label: 'Overview', icon: Compass },
    { id: 'planner', label: 'Planner', icon: Sparkles },
    { id: 'roadmap', label: 'Roadmap', icon: Map },
  ];

  const pillRef = useRef(null);
  const tabRefs = useRef({});
  const [indicator, setIndicator] = useState({
    left: 4,
    width: 0,
    height: 38,
    ready: false,
  });

  const updateIndicator = () => {
    const activeEl = tabRefs.current[activeTab];
    if (!activeEl) {
      setIndicator(prev => ({ ...prev, ready: false }));
      return;
    }
    setIndicator({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      height: activeEl.offsetHeight,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    updateIndicator();
  }, [activeTab]);

  useEffect(() => {
    const handleResize = () => updateIndicator();
    window.addEventListener('resize', handleResize);
    const timer = setTimeout(updateIndicator, 40);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timer);
    };
  }, [activeTab]);

  if (isAnyModalOpen) return null;

  const handleSearchClick = () => {
    if (onOpenPlanSwitcher) {
      onOpenPlanSwitcher();
    } else {
      openSavedTrips();
    }
  };

  return (
    <div 
      className="md:hidden fixed inset-x-4 max-w-[390px] mx-auto z-50 pointer-events-auto select-none flex items-center justify-center gap-2.5"
      style={{
        bottom: 'max(calc(env(safe-area-inset-bottom, 0px) + 12px), 20px)',
      }}
    >
      {/* 1. Main Navigation Pill: Expanded Width + Luminous Frosted Glass + Specular Chrome Rim */}
      <nav 
        ref={pillRef}
        role="navigation"
        aria-label="Mobile Navigation"
        className="relative flex-1 h-[52px] px-1.5 rounded-full flex items-center justify-around bg-white/80 dark:bg-[#0c121e]/85 backdrop-blur-2xl backdrop-saturate-[180%] border border-white/90 dark:border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_10px_35px_rgba(15,23,42,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.25),0_14px_45px_rgba(0,0,0,0.6)] transition-all duration-200"
      >
        {/* Soft, Neat, Luminous Active Pill Wash (No Muddy Grey, No Drawn-On Blob) */}
        <div
          className="absolute rounded-full pointer-events-none will-change-transform bg-blue-600/[0.08] dark:bg-white/[0.14] border border-blue-600/15 dark:border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_2px_10px_rgba(37,99,235,0.08)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_2px_12px_rgba(0,0,0,0.3)] backdrop-blur-md"
          style={{
            top: '4px',
            bottom: '4px',
            left: 0,
            width: `${indicator.width}px`,
            transform: `translate3d(${indicator.left}px, 0, 0)`,
            opacity: indicator.ready ? 1 : 0,
            transition: 'transform 0.34s cubic-bezier(0.25, 1, 0.5, 1), width 0.34s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.2s ease',
          }}
        />

        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              ref={(el) => {
                if (el) tabRefs.current[item.id] = el;
              }}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-label={item.label}
              title={item.label}
              className={`relative z-10 flex-1 h-11 rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-all duration-150 ${
                isActive
                  ? 'text-blue-600 dark:text-sky-300 drop-shadow-[0_2px_8px_rgba(37,99,235,0.25)] dark:drop-shadow-[0_2px_8px_rgba(56,189,248,0.35)]'
                  : 'text-slate-800 dark:text-white/90'
              }`}
            >
              <Icon 
                className="w-5 h-5 transition-transform duration-150" 
                strokeWidth={isActive ? 2.35 : 2.1}
              />
            </button>
          );
        })}
      </nav>

      {/* 2. Standalone Dynamic Search Button: Expanded to 52px with Specular Chrome Rim */}
      <button
        type="button"
        onClick={handleSearchClick}
        aria-label="Search & Switch Saved Trips"
        title="Search & Switch Saved Trips"
        className="w-[52px] h-[52px] shrink-0 rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform duration-100 bg-white/80 dark:bg-[#0c121e]/85 backdrop-blur-2xl backdrop-saturate-[180%] border border-white/90 dark:border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_10px_35px_rgba(15,23,42,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.25),0_14px_45px_rgba(0,0,0,0.6)]"
      >
        <Search className="w-5 h-5 text-slate-800 dark:text-white" strokeWidth={2.3} />
      </button>
    </div>
  );
}
