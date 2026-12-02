import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cx } from '../utils/format';

const ToastContext = createContext(null);

const STYLES = {
  success: { icon: CheckCircle2, tone: 'text-success-500 bg-success-50' },
  error: { icon: AlertCircle, tone: 'text-danger-500 bg-danger-50' },
  info: { icon: Info, tone: 'text-primary-600 bg-primary-50' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const push = useCallback(
    (type, title, message) => {
      const id = ++idRef.current;
      setToasts((t) => [...t.slice(-3), { id, type, title, message }]);
      setTimeout(() => dismiss(id), type === 'error' ? 6000 : 3800);
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      success: (title, message) => push('success', title, message),
      error: (title, message) => push('error', title, message),
      info: (title, message) => push('info', title, message),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-3 top-3 z-[100] flex flex-col items-end gap-2 sm:left-auto sm:right-5 sm:top-5 sm:w-[360px]"
        aria-live="polite"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const S = STYLES[t.type];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: -12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, transition: { duration: 0.18 } }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-surface-line bg-white p-3.5 shadow-pop"
                role="status"
              >
                <span className={cx('mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg', S.tone)}>
                  <S.icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-ink-900">{t.title}</p>
                  {t.message && <p className="mt-0.5 text-[13px] leading-snug text-ink-500">{t.message}</p>}
                </div>
                <button onClick={() => dismiss(t.id)} className="rounded-md p-1 text-ink-400 hover:bg-surface-muted" aria-label="Tutup">
                  <X size={15} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
