import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpDown, ChevronRight, Download, Filter, Lightbulb, Search, TrendingDown, TrendingUp, LineChart, SearchX, Check, X } from 'lucide-react';
import walletImage from '../assets/wallet.svg';
import transactionImage from '../assets/transaksi.svg';
import PageHeader from '../components/PageHeader';
import MonthSelect from '../components/MonthSelect';
import TrendChart from '../components/TrendChart';
import PrediksiCard from '../components/PrediksiCard';
import ChatbotWidget from '../components/ChatbotWidget';
import { AnimatedNumber } from '../components/Counter';
import { EmptyState, ErrorState, Skeleton, Spinner, TableSkeleton } from '../components/States';
import { fadeUp, rowVariant, stagger } from '../components/motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce, useFetch } from '../hooks/hooks';
import { analyticsService } from '../services/analyticsService';
import { dashboardService } from '../services/dashboardService';
import { transactionService } from '../services/transactionService';
import { summarizeItems } from '../utils/calc';
import { avatarColor, cx, dateShort, downloadText, formatPercent, initials, monthKey, monthLabel, numberId, rupiah, timeWib } from '../utils/format';
import { reportToCsv } from '../utils/report';

function WalletImage({ size }) {
  return <img src={walletImage} alt="" width={size} height={size} />;
}

function TransactionImage({ size }) {
  return <img src={transactionImage} alt="" width={size} height={size} />;
}

function KpiCard({ title, value, change, icon: Icon, tone, to, loading, error }) {
  const up = change > 0;
  const flat = !change;
  return (
    <motion.div variants={fadeUp} whileHover={{ y: -3 }} className="card min-w-0 p-5 transition-all hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-ink-500">{title}</p>
          {loading ? (
            <Skeleton className="mt-2 h-8 w-36" />
          ) : (
            <p className="mt-1.5 break-words text-[22px] font-bold tabular-nums tracking-tight text-ink-900 sm:text-[24px] lg:text-[26px]">
              {error ? '—' : <AnimatedNumber value={value} format="rupiah" />}
            </p>
          )}
        </div>
        <span className={cx('grid h-12 w-12 place-items-center rounded-2xl shadow-sm', tone)}>
          <Icon size={22} />
        </span>
      </div>
      <div className="mt-3 flex items-center gap-2">
        {loading ? (
          <Skeleton className="h-5 w-32" />
        ) : error ? (
          <p className="text-xs text-danger-500">Gagal memuat</p>
        ) : (
          <>
            <span
              className={cx(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-bold',
                flat
                  ? 'bg-surface-muted text-ink-500'
                  : up
                  ? 'bg-success-50 text-success-600'
                  : 'bg-danger-50 text-danger-600'
              )}
            >
              {flat ? null : up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
              {formatPercent(change)}
            </span>
            <span className="text-[12px] font-medium text-ink-400">dari bulan lalu</span>
          </>
        )}
      </div>
      <div className="mt-3.5 border-t border-surface-line pt-3">
        <Link to={to} className="group flex items-center justify-between text-[13px] font-bold text-primary-600">
          Lihat lebih detail
          <ChevronRight size={16} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </motion.div>
  );
}

function InsightsCard({ month }) {
  const { data, loading, error, reload } = useFetch(() => analyticsService.insights(month), [month]);
  const ICON = { produk: TrendingUp, waktu: LineChart, rekomendasi: Lightbulb };
  return (
    <motion.div variants={fadeUp} className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-surface-line px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-[17px] font-bold text-ink-900">Insight &amp; Rekomendasi</h2>
          <p className="text-[12.5px] text-ink-500">Hasil analisis data penjualan toko Anda</p>
        </div>
      </div>
      {loading ? (
        <div className="grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : error ? (
        <ErrorState compact error={error} title="Insight belum dapat ditampilkan" onRetry={reload} />
      ) : !data?.insights || data.insights.length === 0 ? (
        <EmptyState icon={Lightbulb} title="Belum ada insight" message="Insight akan muncul setelah ada cukup data transaksi bulan ini." />
      ) : (
        <div className="grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
          {data.insights.map((i) => {
            const Icon = ICON[i.type] || Lightbulb;
            return (
              <div key={i.id} className="rounded-xl border border-surface-line bg-surface-muted/50 p-4">
                <div className="flex items-center gap-2 text-primary-600">
                  <Icon size={16} />
                  <p className="text-[12px] font-bold uppercase tracking-wide">{i.type}</p>
                </div>
                <p className="mt-2 text-sm font-semibold text-ink-900">{i.title}</p>
                <p className="mt-1 text-[13px] leading-snug text-ink-500">{i.description}</p>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [month, setMonth] = useState(monthKey());
  const [search, setSearch] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const term = useDebounce(search, 350);

  const summary = useFetch(() => dashboardService.summary(month), [month]);
  const trend = useFetch(() => dashboardService.trend(month), [month]);
  const recent = useFetch(() => transactionService.list({ month, limit: 5, search: term, employeeId }), [month, term, employeeId]);
  const monthTrx = useFetch(() => transactionService.list({ month, limit: 100 }), [month]);

  const staffOptions = useMemo(() => {
    const map = new Map();
    if (user?.id) map.set(String(user.id), { id: String(user.id), nama: user.nama });
    (monthTrx.data?.data || []).forEach((t) => {
      if (t.employeeId && !map.has(String(t.employeeId))) {
        map.set(String(t.employeeId), { id: String(t.employeeId), nama: t.employeeName });
      }
    });
    return [...map.values()];
  }, [monthTrx.data, user]);

  const s = summary.data;
  const trendEmpty = trend.data && (trend.data.penjualan || []).every((v) => v === null || v === undefined || v === 0);

  const download = async () => {
    setDownloading(true);
    try {
      const report = await dashboardService.report(month);
      downloadText(`laporan-marindal-${month}.csv`, reportToCsv(report));
      toast.success('Laporan diunduh', `Rekap ${monthLabel(month)} tersimpan sebagai file CSV.`);
    } catch (e) {
      toast.error('Laporan gagal diunduh', e.message);
    } finally {
      setDownloading(false);
    }
  };

  const detailLink = `/riwayat-transaksi?month=${month}`;
  const shown = recent.data ? recent.data.data.length : 0;

  return (
    <>
      <PageHeader
        title="Performa Penjualan"
        subtitle="Pantau secara real-time total modal, total penjualan, dan keuntungan di sini."
        actions={
          <>
            <MonthSelect value={month} onChange={setMonth} />
            <button className="btn-primary" onClick={download} disabled={downloading}>
              {downloading ? <Spinner size={16} /> : <Download size={16} />} Unduh Laporan
            </button>
          </>
        }
      />

      <motion.div variants={stagger(0.08)} initial="hidden" animate="show" className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <KpiCard title="Total Modal" value={s?.modal} change={s?.change.modal} icon={WalletImage} tone="bg-primary-50 text-primary-600" to={detailLink} loading={summary.loading} error={summary.error} />
          <KpiCard title="Total Penjualan" value={s?.penjualan} change={s?.change.penjualan} icon={TransactionImage} tone="bg-sky-50 text-sky-600" to={detailLink} loading={summary.loading} error={summary.error} />
          <KpiCard title="Total Keuntungan" value={s?.keuntungan} change={s?.change.keuntungan} icon={TrendingUp} tone="bg-success-50 text-success-500" to={detailLink} loading={summary.loading} error={summary.error} />
        </div>
        {summary.error && <ErrorState compact error={summary.error} title="Ringkasan gagal dimuat" onRetry={summary.reload} />}

        {/* Grafik */}
        <motion.div variants={fadeUp} className="card p-5 sm:p-6">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[13px] font-semibold text-ink-500">Pendapatan</p>
              <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                <span className="text-[28px] font-bold tracking-tight text-ink-900 sm:text-[32px]">
                  {summary.loading ? <Skeleton className="h-9 w-44" /> : <AnimatedNumber value={s?.penjualan} format="rupiah" />}
                </span>
                {s?.change && !summary.loading && (
                  <span
                    className={cx(
                      'inline-flex items-center gap-1 text-[13px] font-semibold',
                      s.change.penjualan < 0 ? 'text-danger-500' : 'text-success-500'
                    )}
                  >
                    {s.change.penjualan < 0 ? <TrendingDown size={15} /> : <TrendingUp size={15} />}
                    {formatPercent(s.change.penjualan)}
                  </span>
                )}
                {!summary.loading && (
                  <span className="text-[12.5px] font-medium text-ink-400">
                    dari bulan lalu
                  </span>
                )}
              </div>
            </div>

            {/* Legend pill ala referensi */}
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-surface-line bg-surface-muted/40 p-1 text-[12px] font-semibold">
              <span className="flex items-center gap-1.5 rounded-lg border border-surface-line/70 bg-white px-2.5 py-1 text-ink-900 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-[#FFA022]" /> Total Penjualan
              </span>
              <span className="flex items-center gap-1.5 px-2.5 py-1 text-ink-500">
                <span className="inline-block w-3.5 border-t-2 border-dashed border-[#94A3B8]" /> Total Keuntungan
              </span>
            </div>
          </div>

          {trend.loading ? (
            <Skeleton className="h-[320px] w-full" />
          ) : trend.error ? (
            <ErrorState error={trend.error} title="Grafik gagal dimuat" onRetry={trend.reload} compact />
          ) : (
            <div className="relative">
              <TrendChart data={trend.data} height={320} />
              {trendEmpty && (
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  <p className="rounded-xl bg-white/90 px-4 py-2 text-[13px] font-semibold text-ink-500 shadow-card">
                    Belum ada transaksi pada {monthLabel(month)}
                  </p>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* Transaksi terbaru */}
        <motion.div variants={fadeUp} className="card overflow-hidden">
          <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-2.5">
              <h2 className="text-[18px] font-bold text-ink-900">Transaksi Terbaru</h2>
              <span className="rounded-full border border-surface-line bg-surface-muted/80 px-2.5 py-0.5 text-xs font-bold text-ink-500">
                {recent.data?.data.length ?? 0} transaksi
              </span>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <div className="relative flex-1 sm:w-60 sm:flex-none">
                <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari ID struk…"
                  aria-label="Cari ID struk"
                  className="input rounded-xl bg-surface-muted py-2 pl-9 pr-8 text-sm"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-ink-400 hover:bg-surface-line hover:text-ink-700"
                    aria-label="Hapus kata kunci pencarian"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <div className="relative">
                <button onClick={() => setFilterOpen((o) => !o)} className={cx('btn-outline rounded-lg py-2', employeeId && 'border-primary-400 text-primary-600')}>
                  <Filter size={15} /> Filter
                </button>
                {filterOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setFilterOpen(false)} />
                    <div className="absolute right-0 top-full z-20 mt-2 w-60 rounded-2xl border border-surface-line bg-white p-2 shadow-pop">
                      <p className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-400">Nama Karyawan</p>
                      {[{ id: '', nama: 'Semua karyawan' }, ...staffOptions].map((u) => (
                        <button
                          key={u.id}
                          onClick={() => {
                            setEmployeeId(u.id);
                            setFilterOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] font-semibold text-ink-700 hover:bg-surface-muted"
                        >
                          {u.nama}
                          {employeeId === u.id && <Check size={15} className="text-primary-500" />}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border-t border-surface-line">
            <table className="hidden w-full lg:table">
              <thead className="bg-surface-muted/60">
                <tr>
                  {[
                    { label: 'ID', align: 'text-left' },
                    { label: 'Waktu', align: 'text-left' },
                    { label: 'Karyawan', align: 'text-left' },
                    { label: 'Item Terjual', align: 'text-left' },
                    { label: 'Modal', align: 'text-right' },
                    { label: 'Penjualan', align: 'text-right' },
                    { label: 'Keuntungan', align: 'text-right' },
                  ].map((h) => (
                    <th key={h.label} className={cx('th !px-2.5 xl:!px-8', h.align)}>
                      <span className={cx('inline-flex items-center gap-1', h.align === 'text-right' && 'justify-end')}>
                        {h.label}
                        <ArrowUpDown size={11} className="text-ink-400" />
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              {!recent.loading && !recent.error && recent.data?.data.length > 0 && (
                <motion.tbody key={`${month}-${term}-${employeeId}`} variants={stagger(0.035, 0)} initial="hidden" animate="show" className="divide-y divide-surface-line">
                  {recent.data.data.map((t) => {
                    const sum = summarizeItems(t.items);
                    return (
                      <motion.tr key={t.id} variants={rowVariant} className="transition-colors hover:bg-primary-50/25">
                        <td className="td !px-2.5 whitespace-nowrap tabular-nums xl:!px-8">
                          <Link to={`/riwayat-transaksi?q=${t.id}`} className="font-bold text-ink-900 hover:text-primary-600 hover:underline">
                            #{t.id}
                          </Link>
                        </td>
                        <td className="td !px-2.5 whitespace-nowrap xl:!px-8">
                          <p className="font-semibold text-ink-900">{dateShort(t.createdAt)}</p>
                          <p className="text-[11px] tabular-nums text-ink-400">{timeWib(t.createdAt)}</p>
                        </td>
                        <td className="td !px-2.5 xl:!px-8">
                          <div className="flex items-center gap-2">
                            <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10.5px] font-bold tracking-wider shadow-2xs', avatarColor(t.employeeName))}>
                              {initials(t.employeeName)}
                            </span>
                            <div className="min-w-0">
                              <p className="max-w-[115px] truncate text-[12.5px] font-bold text-ink-900 xl:max-w-[150px]">{t.employeeName}</p>
                              <p className="truncate text-[11px] text-ink-400">Kasir Toko</p>
                            </div>
                          </div>
                        </td>
                        <td className="td !px-2.5 xl:!px-8">
                          <div className="flex items-center gap-1.5">
                            <span className="max-w-[105px] truncate rounded-md border border-surface-line/80 bg-white px-2 py-0.5 text-[11.5px] font-semibold text-ink-700 shadow-2xs xl:max-w-[150px]">
                              {sum.label}
                            </span>
                            <span className="whitespace-nowrap text-[11px] font-medium tabular-nums text-ink-400">{numberId(sum.count)} item</span>
                          </div>
                        </td>
                        <td className="td !px-2.5 whitespace-nowrap text-right font-medium tabular-nums text-ink-700 xl:!px-8">{rupiah(t.totalModal)}</td>
                        <td className="td !px-2.5 whitespace-nowrap text-right font-bold tabular-nums text-ink-900 xl:!px-8">{rupiah(t.totalPenjualan)}</td>
                        <td className="td !px-2.5 whitespace-nowrap text-right tabular-nums xl:!px-8">
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/50 bg-emerald-50 px-2 py-0.5 text-[11.5px] font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            {rupiah(t.keuntungan)}
                          </span>
                        </td>
                      </motion.tr>
                    );
                  })}
                </motion.tbody>
              )}
            </table>
            {!recent.loading && !recent.error && recent.data?.data.length > 0 && (
              <div className="flex min-w-0 flex-col gap-3 p-3 sm:p-4 lg:hidden">
                {recent.data.data.map((t) => {
                  const sum = summarizeItems(t.items);
                  return (
                    <div key={t.id} className="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-surface-line bg-white p-3.5 shadow-2xs">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <Link to={`/riwayat-transaksi?q=${t.id}`} className="font-bold text-ink-900 hover:underline">#{t.id}</Link>
                        <span className="text-[11.5px] text-ink-400">{dateShort(t.createdAt)} · {timeWib(t.createdAt)}</span>
                      </div>
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold tracking-wider shadow-2xs', avatarColor(t.employeeName))}>{initials(t.employeeName)}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-bold text-ink-900">{t.employeeName}</p>
                          <p className="line-clamp-2 text-[11.5px] text-ink-400">{sum.label} · {numberId(sum.count)} item</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-end justify-between gap-2 border-t border-surface-line pt-2.5 text-[12px]">
                        <div className="min-w-0"><p className="text-ink-400">Modal</p><p className="font-medium tabular-nums text-ink-700">{rupiah(t.totalModal)}</p></div>
                        <div className="min-w-0"><p className="text-ink-400">Penjualan</p><p className="font-bold tabular-nums text-ink-900">{rupiah(t.totalPenjualan)}</p></div>
                        <div className="min-w-0"><p className="text-ink-400">Keuntungan</p><p className="font-bold tabular-nums text-emerald-700">{rupiah(t.keuntungan)}</p></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {recent.loading && <TableSkeleton rows={5} cols={6} />}
            {recent.error && <ErrorState compact error={recent.error} title="Transaksi gagal dimuat" onRetry={recent.reload} />}
            {!recent.loading && !recent.error && recent.data?.data.length === 0 && (
              <EmptyState icon={SearchX} title={term || employeeId ? 'Transaksi tidak ditemukan' : `Belum ada transaksi di ${monthLabel(month)}`} message={term || employeeId ? 'Ubah kata kunci atau filter pencarian Anda.' : 'Transaksi yang dicatat kasir akan tampil di sini.'} />
            )}
          </div>

          <div className="flex flex-col items-start justify-between gap-2 border-t border-surface-line px-5 py-3.5 text-[12px] text-ink-500 sm:flex-row sm:items-center sm:px-6">
            <p>
              Menampilkan <b className="text-ink-900">{shown > 0 ? `1-${shown}` : 0}</b> dari <b className="text-ink-900">{recent.data?.meta.total ?? 0}</b> transaksi
            </p>
            <Link to={detailLink} className="inline-flex items-center gap-1 font-bold text-primary-600 hover:underline">
              Lihat semua riwayat <ArrowRight size={13} />
            </Link>
          </div>
        </motion.div>

        <InsightsCard month={month} />
        <PrediksiCard month={month} />
      </motion.div>

      <ChatbotWidget />
    </>
  );
}
