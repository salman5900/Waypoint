/**
 * Lightweight, zero-dependency toast notification system.
 * Replaces heavy antd `message` with a sleek, frosted-glass floating pill.
 * Supports both string arguments and object configs ({ content, duration, key }).
 */

function getOrCreateToastContainer() {
  if (typeof document === 'undefined') return null;
  let container = document.getElementById('waypoint-toast-root');
  if (!container) {
    container = document.createElement('div');
    container.id = 'waypoint-toast-root';
    container.className = 'fixed bottom-6 right-6 z-[99999] flex flex-col items-end gap-2.5 pointer-events-none select-none max-w-sm w-full px-4';
    document.body.appendChild(container);
  }
  return container;
}

const ICONS = {
  success: `<svg class="w-4 h-4 text-emerald-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>`,
  error: `<svg class="w-4 h-4 text-rose-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10" /><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4m0 4h.01" /></svg>`,
  warning: `<svg class="w-4 h-4 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>`,
  info: `<svg class="w-4 h-4 text-blue-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10" /><path stroke-linecap="round" stroke-linejoin="round" d="M12 16v-4m0-4h.01" /></svg>`,
};

function showToast(type, options, duration = 3000) {
  const container = getOrCreateToastContainer();
  if (!container) return;

  let text = '';
  let dur = duration;

  if (typeof options === 'string') {
    text = options;
  } else if (options && typeof options === 'object') {
    text = options.content || '';
    if (typeof options.duration === 'number') {
      dur = options.duration * 1000;
    }
  }

  const toast = document.createElement('div');
  const isDark = document.documentElement.classList.contains('dark');
  
  toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-full text-xs font-semibold shadow-xl border backdrop-blur-2xl transition-all duration-300 transform translate-y-2 opacity-0 scale-95 ${
    isDark
      ? 'bg-slate-900/90 text-white border-white/15 shadow-black/60'
      : 'bg-white/95 text-slate-800 border-slate-200/90 shadow-slate-900/10'
  }`;

  toast.innerHTML = `
    ${ICONS[type] || ICONS.info}
    <span class="truncate max-w-[320px]">${text}</span>
  `;

  container.appendChild(toast);

  // Trigger enter animation
  requestAnimationFrame(() => {
    toast.style.transform = 'translateY(0) scale(1)';
    toast.style.opacity = '1';
  });

  // Auto remove
  setTimeout(() => {
    toast.style.transform = 'translateY(6px) scale(0.95)';
    toast.style.opacity = '0';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, dur);
}

export const message = {
  success: (content, duration) => showToast('success', content, duration),
  error: (content, duration) => showToast('error', content, duration),
  warning: (content, duration) => showToast('warning', content, duration),
  info: (content, duration) => showToast('info', content, duration),
};

export default message;
