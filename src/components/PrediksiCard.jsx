import { useMemo, useState } from 'react';
import { Calendar } from 'lucide-react';
import Pagination from './Pagination';
import { EmptyState, ErrorState, Skeleton } from './States';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/hooks';
import { analyticsService } from '../services/analyticsService';
import { numberId, monthLabel, dateShort } from '../utils/format';

/**
 * Kartu prediksi penjualan 7 hari ke depan dari Data Science API (lewat backend).
 * @param {string} month - Format "YYYY-MM"
 */
export default function PrediksiCard({ month }) {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const ROWS_PER_PAGE = 7;

  const { data, loading, error, reload } = useFetch(
    () => analyticsService.prediksi(month),
    [month]
  );

  const prediksi = data?.prediksi || [];
  const total = useMemo(
    () => prediksi.reduce((sum, p) => sum + Number(p.prediksi_qty ?? 0), 0),
    [prediksi]
  );

  const totalPages = Math.max(1, Math.ceil(prediksi.length / ROWS_PER_PAGE));
  // Reset ke halaman 1 jika pindah bulan atau halaman melebihi total
  const currentPage = Math.min(Math.max(page, 1), totalPages);

  const start = (currentPage - 1) * ROWS_PER_PAGE;
  const pageData = prediksi.slice(start, start + ROWS_PER_PAGE);

  const empty = prediksi.length === 0;

  // Header kartu (selalu ditampilkan, juga saat loading/error)
  const header = (
    <div className="flex items-center justify-between border-b border-surface-line px-5 py-4 sm:px-6">
      <div>
        <h2 className="text-[17px] font-bold text-ink-900">Prediksi Penjualan</h2>
        <p className="text-[12.5px] text-ink-500">
          Perkiraan {monthLabel(month)} &bull; model{' '}
          <span className="font-mono text-[11px]">{data?.model ?? '-'}</span>
        </p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="card overflow-hidden">
        {header}
        <div className="grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card overflow-hidden">
        {header}
        <div className="px-5 py-8 sm:px-6">
          <ErrorState
            error={error}
            title="Prediksi gagal dimuat"
            onRetry={reload}
            compact
          />
        </div>
      </div>
    );
  }

  if (empty) {
    return (
      <div className="card overflow-hidden">
        {header}
        <div className="px-5 py-8 sm:px-6">
          <EmptyState
            icon={Calendar}
            title="Belum ada data prediksi"
            message={
              data?.message ||
              'Data transaksi belum cukup untuk menghasilkan prediksi periode ini.'
            }
            action={
              <button className="btn-outline" onClick={reload}>
                Coba Lagi
              </button>
            }
          />
        </div>
      </div>
    );
  }

  const meta = {
    page: currentPage,
    limit: ROWS_PER_PAGE,
    total: prediksi.length,
    totalPages,
  };

  return (
    <div className="card overflow-hidden">
      {header}
      <div className="border-t border-surface-line">
        <div className="flex items-center justify-between gap-4 px-5 py-3 sm:px-6 bg-surface-muted/50">
          <div>
            <p className="text-[12px] font-semibold text-ink-500">Total Prediksi 7 Hari</p>
            <p className="text-[20px] font-bold tabular-nums text-ink-900">
              {numberId(total)} unit
            </p>
          </div>
          <p className="text-[12px] text-ink-500">
            Diperbarui{' '}
            <span className="font-semibold text-ink-700">
              {new Date(data?.generatedAt).toLocaleString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-muted/60 text-[11px] uppercase tracking-wider text-ink-400">
              <tr>
                <th className="px-5 py-3 font-medium text-ink-600">Tanggal</th>
                <th className="px-5 py-3 font-medium text-ink-600">Produk</th>
                <th className="px-5 py-3 font-medium text-ink-600 text-right">
                  Prediksi Qty
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-line">
              {pageData.map((p) => (
                <tr
                  key={`${p.tanggal}-${p.produk ?? ''}`}
                  className="hover:bg-primary-50/25 transition-colors"
                >
                  <td className="px-5 py-3 text-sm font-semibold text-ink-900">
                    {dateShort(p.tanggal)}
                  </td>
                  <td className="px-5 py-3 text-sm text-ink-700">
                    {p.produk ?? '-'}
                  </td>
                  <td className="px-5 py-3 text-sm tabular-nums text-right font-semibold text-ink-900">
                    {numberId(p.prediksi_qty ?? 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination meta={meta} onPage={setPage} noun="prediksi" />
      </div>
    </div>
  );
}
