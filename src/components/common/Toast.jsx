import React from 'react';

export const Toast = ({ toasts, removeToast }) => {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isWarning = toast.type === 'warning';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between p-4 rounded shadow-lg border text-sm font-body-md transition-all transform translate-y-0 opacity-100 animate-fade-in ${
              isSuccess
                ? 'bg-white border-emerald-300 text-emerald-900 dark:bg-slate-900 dark:text-emerald-300'
                : isError
                ? 'bg-white border-rose-300 text-rose-900 dark:bg-slate-900 dark:text-rose-300'
                : isWarning
                ? 'bg-white border-amber-300 text-amber-900 dark:bg-slate-900 dark:text-amber-300'
                : 'bg-white border-slate-300 text-slate-900 dark:bg-slate-900 dark:text-slate-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-xl">
                {isSuccess ? 'check_circle' : isError ? 'error' : isWarning ? 'warning' : 'info'}
              </span>
              <span className="font-medium">{toast.message}</span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};
