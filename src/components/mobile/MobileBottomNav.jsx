import React, { useRef, useLayoutEffect, useState, useEffect, useCallback } from 'react';
import { Compass, Calendar, Map, Settings, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MobileBottomNav({
  activeTab,
  setActiveTab,
  onOpenPlanSwitcher,
}) {
  const { isAnyModalOpen, openSavedTrips } = useAuth();

  const navItems = [
    { id: 'overview', label: 'Home', icon: Compass },
    { id: 'planner', label: 'Planner', icon: Calendar },
    { id: 'roadmap', label: 'Roadmap', icon: Map },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const tabRefs = useRef({});
  const [indicator, setIndicator] = useState({
    left: 4,
    width: 0,
    ready: false,
  });

  const updateIndicator = useCallback(() => {
    const activeEl = tabRefs.current[activeTab];
    if (!activeEl) {
      setIndicator((prev) => ({ ...prev, ready: false }));
      return;
    }
    setIndicator({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      ready: true,
    });
  }, [activeTab]);

  useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator]);

  useEffect(() => {
    const handleResize = () => updateIndicator();
    window.addEventListener('resize', handleResize);
    const timer = setTimeout(updateIndicator, 40);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timer);
    };
  }, [updateIndicator]);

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
      className="md:hidden fixed inset-x-3.5 max-w-[400px] mx-auto z-50 pointer-events-auto select-none flex items-center justify-center gap-2"
      style={{
        bottom: 'max(calc(env(safe-area-inset-bottom, 0px) + 10px), 16px)',
      }}
    >
      {/* 4-Tab Translucent Frosted Glass Pill (Matching Figma Mobile Redesign) */}
      <nav
        role="navigation"
        aria-label="Mobile Navigation"
        className="relative flex-1 h-[56px] px-1.5 rounded-full flex items-center justify-between
          bg-white/74 dark:bg-[#0c121e]/82 backdrop-blur-2xl backdrop-saturate-[180%]
          border border-white/95 dark:border-white/20
          shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_10px_30px_rgba(15,23,42,0.12)]
          dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_14px_40px_rgba(0,0,0,0.55)]"
      >
        {/* Subtle Sliding Frosted Active Wash (No solid black pill) */}
        <div
          className="absolute rounded-full pointer-events-none will-change-transform
            bg-slate-400/[0.14] dark:bg-white/[0.14] border border-white/75 dark:border-white/20"
          style={{
            top: '5px',
            bottom: '5px',
            left: 0,
            width: `${indicator.width}px`,
            transform: `translate3d(${indicator.left}px, 0, 0)`,
            opacity: indicator.ready ? 1 : 0,
            transition:
              'transform 0.32s cubic-bezier(0.25, 1, 0.5, 1), width 0.32s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.2s ease',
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
              className={`relative z-10 flex-1 h-11 rounded-full flex flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-95 transition-colors duration-150 ${
                isActive
                  ? 'text-blue-600 dark:text-sky-300'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.35 : 2} />
              <span className={`text-[9px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Standalone Frosted Search Circle */}
      <button
        type="button"
        onClick={handleSearchClick}
        aria-label="Search & Switch Saved Trips"
        title="Search & Switch Saved Trips"
        className="w-[56px] h-[56px] shrink-0 rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform duration-100
          bg-white/74 dark:bg-[#0c121e]/82 backdrop-blur-2xl backdrop-saturate-[180%]
          border border-white/95 dark:border-white/20
          shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_10px_30px_rgba(15,23,42,0.12)]
          dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_14px_40px_rgba(0,0,0,0.55)]"
      >
        <Search className="w-5 h-5 text-blue-600 dark:text-sky-300" strokeWidth={2.3} />
      </button>
    </div>
  );
}
