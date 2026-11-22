import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { pauseSmoothScroll, resumeSmoothScroll } from '../hooks/useSmoothScroll';
import { backdropVariants, modalVariants } from './motion';
import { cx } from '../utils/format';

export function Modal({ open, onClose, title, subtitle, children, footer, size = 'md', busy = false }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && !busy && onClose?.();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    pauseSmoothScroll();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      resumeSmoothScroll();
    };
  }, [open, onClose, busy]);

  const width = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' }[size];

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true">
          <motion.div
            className="absolute inset-0 bg-ink-900/40 backdrop-blur-[2px]"
            variants={backdropVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            onClick={() => !busy && onClose?.()}
          />
          <motion.div
            className={cx(
              'relative flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-pop sm:max-h-[90dvh] sm:rounded-2xl',
              width
            )}
            variants={modalVariants}
            initial="hidden"
            animate="show"
            exit="exit"
          >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-surface-line px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <h3 className="text-lg font-bold text-ink-900">{title}</h3>
                {subtitle && <p className="mt-0.5 text-[13px] text-ink-500">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink-400 transition hover:bg-surface-muted hover:text-ink-700"
                aria-label="Tutup"
              >
                <X size={18} />
              </button>
            </div>
            <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {children}
            </div>
            {footer && (
              <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-surface-line bg-surface-muted/50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Ya, Lanjutkan', danger = false, busy = false, onConfirm, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      busy={busy}
      title={title}
      footer={
        <>
          <button type="button" className="btn-outline" onClick={onClose} disabled={busy}>
            Batal
          </button>
          <button type="button" className={danger ? 'btn-danger' : 'btn-primary'} onClick={onConfirm} disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" />}
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex gap-3">
        <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-full', danger ? 'bg-danger-50 text-danger-500' : 'bg-primary-50 text-primary-600')}>
          <AlertTriangle size={20} />
        </span>
        <p className="pt-1 text-sm leading-relaxed text-ink-700">{message}</p>
      </div>
    </Modal>
  );
}
