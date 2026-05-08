import React from 'react';

const TYPE_STYLES = {
  success: 'bg-emerald-500/90 border-emerald-400',
  error:   'bg-red-500/90    border-red-400',
  info:    'bg-blue-500/90   border-blue-400',
  warning: 'bg-amber-500/90  border-amber-400',
};

const TYPE_ICONS = {
  success: '✅',
  error:   '❌',
  info:    'ℹ️',
  warning: '⚠️',
};

export default function ToastContainer({ toasts, dismiss }) {
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => dismiss(t.id)}
          style={{ animation: 'toast-in 0.3s ease-out forwards' }}
          className={`pointer-events-auto flex items-center gap-2 px-4 py-3 rounded-xl border backdrop-blur-sm text-white text-sm font-medium shadow-2xl cursor-pointer ${TYPE_STYLES[t.type] || TYPE_STYLES.info} max-w-xs`}
        >
          <span>{TYPE_ICONS[t.type]}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
