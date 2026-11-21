import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { cx } from '../utils/format';

export function Modal({ open, onClose, title, subtitle, children, footer, size = 'md', busy = false }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && !busy && onClose?.();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose, busy]);

  const width = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' }[size];

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true">
          <motion.div
            className="absolute inset-0 bg-ink-900/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !busy && onClose?.()}
          />
          <motion.div
            className={cx('relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-pop sm:rounded-2xl', width)}
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-surface-line px-5 py-4 sm:px-6">
              <div>
                <h3 className="text-lg font-bold text-ink-900">{title}</h3>
                {subtitle && <p className="mt-0.5 text-[13px] text-ink-500">{subtitle}</p>}
              </div>
              <button onClick={onClose} disabled={busy} className="rounded-lg p-1.5 text-ink-400 hover:bg-surface-muted" aria-label="Tutup">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
            {footer && <div className="flex flex-col-reverse gap-2 border-t border-surface-line bg-surface-muted/50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">{footer}</div>}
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
          <button className="btn-outline" onClick={onClose} disabled={busy}>
            Batal
          </button>
          <button className={danger ? 'btn-danger' : 'btn-primary'} onClick={onConfirm} disabled={busy}>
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
