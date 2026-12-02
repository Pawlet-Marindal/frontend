import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ meta, onPage, noun = 'data' }) {
  if (!meta) return null;
  const { page, limit, total, totalPages } = meta;
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex w-full min-w-0 flex-col items-center justify-between gap-2 border-t border-surface-line px-4 py-3.5 text-[12.5px] text-ink-500 sm:flex-row sm:px-5">
      <p className="font-medium text-ink-500">
        <span className="font-semibold text-ink-700">{from}–{to}</span> dari <span className="font-semibold text-ink-900">{total}</span> {noun}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center rounded-lg border border-surface-line bg-white shadow-2xs">
          <button
            className="flex h-8 w-8 items-center justify-center rounded-l-lg border-r border-surface-line text-ink-600 transition hover:bg-surface-muted disabled:opacity-30 disabled:hover:bg-transparent"
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-r-lg text-ink-600 transition hover:bg-surface-muted disabled:opacity-30 disabled:hover:bg-transparent"
            disabled={page >= totalPages}
            onClick={() => onPage(page + 1)}
            aria-label="Halaman berikutnya"
          >
            <ChevronRight size={15} />
          </button>
        </div>
        <span className="text-[12.5px] font-medium text-ink-600">
          Halaman {page} dari {totalPages || 1}
        </span>
      </div>
    </div>
  );
}
