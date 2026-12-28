'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircleIcon, AlertCircleIcon, SparklesIcon } from '../components/Icons';

const ToastContext = createContext({
  addToast: () => {},
  removeToast: () => {},
});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, type = 'info', duration = 4000 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type }]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}

      {/* Accessible Toast Region */}
      <div
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm px-4 sm:px-0 pointer-events-none no-print"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((toast) => {
          const isSuccess = toast.type === 'success';
          const isError = toast.type === 'error';

          const borderClass = isSuccess
            ? 'border-feedback-success/40'
            : isError
            ? 'border-feedback-error/40'
            : 'border-accent-primary/40';

          return (
            <div
              key={toast.id}
              role={isError ? 'alert' : 'status'}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border ${borderClass} bg-bg-elevated p-3.5 shadow-lg transition-all duration-150`}
            >
              <div className="flex-shrink-0 mt-0.5">
                {isSuccess ? (
                  <CheckCircleIcon className="w-4 h-4 text-feedback-success" />
                ) : isError ? (
                  <AlertCircleIcon className="w-4 h-4 text-feedback-error" />
                ) : (
                  <SparklesIcon className="w-4 h-4 text-accent-primary" />
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-0.5">
                {toast.title && (
                  <p className="text-xs font-semibold text-text-primary">{toast.title}</p>
                )}
                {toast.message && (
                  <p className="text-xs text-text-secondary leading-snug">{toast.message}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-text-muted hover:text-text-primary hover:bg-bg-secondary transition-colors text-xs"
                aria-label="Dismiss notification"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
