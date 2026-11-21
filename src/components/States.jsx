import { motion } from 'framer-motion';
import { AlertCircle, Inbox, Loader2, RefreshCw } from 'lucide-react';
import { cx } from '../utils/format';

export const Skeleton = ({ className = '' }) => <div className={cx('skeleton', className)} />;

export const Spinner = ({ size = 18, className = '' }) => <Loader2 size={size} className={cx('animate-spin', className)} />;

export function EmptyState({ icon: Icon = Inbox, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-500">
        <Icon size={26} />
      </span>
      <p className="text-[15px] font-bold text-ink-900">{title}</p>
      {message && <p className="mt-1 max-w-sm text-[13px] text-ink-500">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = 'Data gagal dimuat', compact = false }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cx('flex flex-col items-center justify-center text-center', compact ? 'px-4 py-8' : 'px-6 py-14')}
      role="alert"
    >
      <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-danger-50 text-danger-500">
        <AlertCircle size={24} />
      </span>
      <p className="text-[15px] font-bold text-ink-900">{title}</p>
      <p className="mt-1 max-w-sm text-[13px] text-ink-500">{error?.message || 'Terjadi kesalahan. Silakan coba lagi.'}</p>
      {onRetry && (
        <button className="btn-outline mt-4" onClick={() => onRetry()}>
          <RefreshCw size={15} /> Coba Lagi
        </button>
      )}
    </motion.div>
  );
}

export function TableSkeleton({ rows = 6, cols = 5 }) {
  return (
    <div className="divide-y divide-surface-line">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-6 px-4 py-4">
          {Array.from({ length: cols }).map((__, c) => (
            <Skeleton key={c} className={cx('h-4', c === 0 ? 'w-24' : 'flex-1')} />
          ))}
        </div>
      ))}
    </div>
  );
}
