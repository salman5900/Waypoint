import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

export default function BentoDetailModal({
  isOpen,
  onClose,
  title,
  subtitle,
  badge,
  children,
}) {
  const auth = useAuth();
  const registerModalOpen = auth?.registerModalOpen;
  const registerModalClose = auth?.registerModalClose;
  const titleId = useId();
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);

  // Keep modal mounted briefly during exit animation so closing glides smoothly out
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsClosing(false);
      return undefined;
    }
    if (shouldRender) {
      setIsClosing(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
      }, 200);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isOpen, shouldRender]);

  useEffect(() => {
    if (!isOpen) return undefined;

    prevFocusRef.current = document.activeElement;
    if (registerModalOpen) registerModalOpen();
    document.body.classList.add('waypoint-modal-open');

    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      if (registerModalClose) registerModalClose();
      document.body.classList.remove('waypoint-modal-open');
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === 'function') {
        prevFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose, registerModalOpen, registerModalClose]);

  if (!shouldRender) return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-slate-900/45 dark:bg-black/65 backdrop-blur-md ${
        isClosing ? 'wp-backdrop-out pointer-events-none' : 'wp-backdrop-in'
      }`}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full max-w-4xl max-h-[88vh] bg-white/96 dark:bg-slate-900/96 backdrop-blur-2xl rounded-[32px] border border-white/90 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col text-slate-800 dark:text-slate-100 ${
          isClosing ? 'wp-modal-out' : 'wp-modal-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="relative z-10 px-6 sm:px-8 py-5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between gap-4 bg-white/75 dark:bg-slate-900/75">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3
                id={titleId}
                className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight truncate"
              >
                {title}
              </h3>
              {badge && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60 shrink-0">
                  {badge}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                {subtitle}
              </p>
            )}
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Close modal"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="relative z-20 w-10 h-10 before:absolute before:-inset-2 before:content-[''] rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-[background-color,color,transform] duration-150 cursor-pointer shrink-0 active:scale-96 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
            title="Close (Esc)"
          >
            <X className="w-[18px] h-[18px] pointer-events-none" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 sm:p-8 overflow-y-auto overscroll-contain no-scrollbar flex-1">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
