import React from 'react';
import { Compass, Sparkles, Ticket, Sliders } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MobileBottomNav({ activeTab, setActiveTab }) {
  const { isAnyModalOpen } = useAuth();

  const navItems = [
    { id: 'overview', label: 'Explore', icon: Compass },
    { id: 'planner', label: 'Planner', icon: Sparkles },
    { id: 'roadmap', label: 'Roadmap', icon: Ticket },
    { id: 'settings', label: 'Settings', icon: Sliders },
  ];

  if (isAnyModalOpen) return null;

  return (
    <div 
      className="md:hidden fixed bottom-5 inset-x-0 mx-auto w-[92%] max-w-[350px] z-50 pointer-events-auto select-none"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <nav 
        role="navigation"
        aria-label="Mobile Navigation"
        className="w-full h-14 px-2 rounded-full bg-white/85 dark:bg-slate-900/85 backdrop-blur-2xl border border-white/80 dark:border-white/10 shadow-[0_12px_36px_rgba(15,23,42,0.12)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.65)] flex items-center justify-around transition-all duration-300"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-label={item.label}
              className={`relative flex items-center justify-center transition-all duration-300 cursor-pointer active:scale-90 ${
                isActive
                  ? 'w-11 h-11 rounded-full bg-gradient-to-tr from-blue-600 to-sky-500 text-white shadow-md shadow-blue-600/35 ring-2 ring-white/80 dark:ring-slate-800'
                  : 'w-10 h-10 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100/50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Icon 
                className={`transition-transform duration-200 ${
                  isActive ? 'w-5 h-5 scale-105' : 'w-5 h-5'
                }`} 
                strokeWidth={isActive ? 2.3 : 1.8}
              />
              {/* Subtle active glow dot indicator */}
              {isActive && (
                <span className="absolute -bottom-1 w-1 h-1 rounded-full bg-white dark:bg-sky-400 shadow-xs" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
