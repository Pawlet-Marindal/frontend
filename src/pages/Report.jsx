import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, Printer } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import MonthSelect from '../components/MonthSelect';
import { AnimatedNumber } from '../components/Counter';
import { EmptyState, ErrorState, Skeleton, TableSkeleton } from '../components/States';
import { fadeUp, stagger } from '../components/motion';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/hooks';
import { dashboardService } from '../services/dashboardService';
import { downloadText, monthKey, monthLabel, numberId, rupiah } from '../utils/format';
import { reportToCsv } from '../utils/report';
import { DEFAULT_MONTH } from '../mocks/seed';

export default function Report() {
  const toast = useToast();
  const [month, setMonth] = useState(DEFAULT_MONTH);
  const { data, loading, error, reload } = useFetch(() => dashboardService.report(month), [month]);

  const csv = () => {
    downloadText(`laporan-marindal-${month}.csv`, reportToCsv(data));
    toast.success('Laporan diunduh', `Rekap ${monthLabel(month)} tersimpan sebagai file CSV.`);
  };

  const empty = data && data.summary.transaksi === 0;

  return (
    <>
      <div className="no-print">
        <PageHeader
          title="Cetak Laporan"
          subtitle="Rekap bulanan modal, penjualan, dan keuntungan — siap dicetak atau diunduh."
          actions={
            <>
              <MonthSelect value={month} onChange={setMonth} />
              <button className="btn-outline" disabled={!data || empty} onClick={csv}><Download size={16} /> Unduh CSV</button>
              <button className="btn-primary" disabled={!data || empty} onClick={() => window.print()}><Printer size={16} /> Cetak</button>
            </>
          }
        />
      </div>

      <div className="print-area">
        <div className="mb-4 hidden print:block">
          <h1 className="text-xl font-bold">Laporan Penjualan — Marindal Petshop</h1>
          <p className="text-sm">Periode {monthLabel(month)}</p>
        </div>

        {error ? (
          <div className="card"><ErrorState error={error} title="Laporan gagal dimuat" onRetry={reload} /></div>
        ) : (
          <motion.div key={month} variants={stagger(0.07, 0)} initial="hidden" animate="show" className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ['Total Modal', data?.summary.modal, 'text-ink-900'],
                ['Total Penjualan', data?.summary.penjualan, 'text-ink-900'],
                ['Total Keuntungan', data?.summary.keuntungan, 'text-success-500'],
                ['Jumlah Transaksi', data?.summary.transaksi, 'text-ink-900'],
              ].map(([label, value, tone], i) => (
                <motion.div key={label} variants={fadeUp} className="card p-5">
                  <p className="text-[13px] font-semibold text-ink-700">{label}</p>
                  {loading ? (
                    <Skeleton className="mt-2 h-8 w-32" />
                  ) : (
                    <p className={`mt-1.5 text-2xl font-bold tracking-tight ${tone}`}>
                      <AnimatedNumber value={value} format={i === 3 ? 'number' : 'rupiah'} />
                    </p>
                  )}
                </motion.div>
              ))}
            </div>

            {empty ? (
              <div className="card"><EmptyState icon={FileText} title={`Belum ada transaksi di ${monthLabel(month)}`} message="Laporan akan tersedia setelah ada transaksi pada bulan ini." /></div>
            ) : (
              <>
                <motion.div variants={fadeUp} className="card overflow-hidden">
                  <h2 className="px-5 py-4 text-[17px] font-bold text-ink-900">Rekap Harian</h2>
                  <div className="overflow-x-auto border-t border-surface-line">
                    {loading ? <TableSkeleton rows={6} cols={5} /> : (
                      <>
                      <table className="hidden w-full lg:table print:table">
                        <thead className="bg-surface-muted/70">
                          <tr>
                            <th className="th !px-3 text-left xl:!px-4">Tanggal</th>
                            <th className="th !px-3 text-right xl:!px-4">Transaksi</th>
                            <th className="th !px-3 text-right xl:!px-4">Total Modal</th>
                            <th className="th !px-3 text-right xl:!px-4">Total Penjualan</th>
                            <th className="th !px-3 text-right xl:!px-4">Keuntungan</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-surface-line">
                          {data.daily.filter((d) => d.transaksi > 0).map((d) => (
                            <tr key={d.tanggal} className="transition-colors hover:bg-surface-muted/40">
                              <td className="td !px-3 whitespace-nowrap font-semibold text-ink-900 xl:!px-4">{d.tanggal} {monthLabel(month)}</td>
                              <td className="td !px-3 whitespace-nowrap text-right tabular-nums xl:!px-4">{numberId(d.transaksi)}</td>
                              <td className="td !px-3 whitespace-nowrap text-right tabular-nums xl:!px-4">{rupiah(d.modal)}</td>
                              <td className="td !px-3 whitespace-nowrap text-right font-bold tabular-nums text-ink-900 xl:!px-4">{rupiah(d.penjualan)}</td>
                              <td className="td !px-3 whitespace-nowrap text-right font-bold tabular-nums text-success-500 xl:!px-4">{rupiah(d.keuntungan)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="flex min-w-0 flex-col gap-3 p-3 sm:p-4 lg:hidden print:hidden">
                        {data.daily.filter((d) => d.transaksi > 0).map((d) => (
                          <div key={d.tanggal} className="flex min-w-0 flex-col gap-2 rounded-2xl border border-surface-line bg-white p-3.5 shadow-2xs">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-bold text-ink-900">{d.tanggal} {monthLabel(month)}</p>
                              <span className="text-[12px] text-ink-500">{numberId(d.transaksi)} transaksi</span>
                            </div>
                            <div className="flex flex-wrap items-end justify-between gap-2 border-t border-surface-line pt-2.5 text-[12px]">
                              <div className="min-w-0"><p className="text-ink-400">Modal</p><p className="tabular-nums text-ink-700">{rupiah(d.modal)}</p></div>
                              <div className="min-w-0"><p className="text-ink-400">Penjualan</p><p className="font-bold tabular-nums text-ink-900">{rupiah(d.penjualan)}</p></div>
                              <div className="min-w-0"><p className="text-ink-400">Keuntungan</p><p className="font-bold tabular-nums text-success-500">{rupiah(d.keuntungan)}</p></div>
                            </div>
                          </div>
                        ))}
                      </div>
                      </>
                    )}
                  </div>
                </motion.div>

                <motion.div variants={fadeUp} className="card overflow-hidden">
                  <h2 className="px-5 py-4 text-[17px] font-bold text-ink-900">Produk Terlaris</h2>
                  <div className="overflow-x-auto border-t border-surface-line">
                    {loading ? <TableSkeleton rows={4} cols={4} /> : (
                      <>
                      <table className="hidden w-full lg:table print:table">
                        <thead className="bg-surface-muted/70">
                          <tr>
                            <th className="th !px-3 text-left xl:!px-4">Produk</th>
                            <th className="th !px-3 text-right xl:!px-4">Terjual</th>
                            <th className="th !px-3 text-right xl:!px-4">Penjualan</th>
                            <th className="th !px-3 text-right xl:!px-4">Keuntungan</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-surface-line">
                          {data.topProducts.map((p) => (
                            <tr key={p.productId} className="transition-colors hover:bg-surface-muted/40">
                              <td className="td !px-3 font-semibold text-ink-900 xl:!px-4">{p.name}</td>
                              <td className="td !px-3 whitespace-nowrap text-right tabular-nums xl:!px-4">{numberId(p.qty)}</td>
                              <td className="td !px-3 whitespace-nowrap text-right tabular-nums xl:!px-4">{rupiah(p.penjualan)}</td>
                              <td className="td !px-3 whitespace-nowrap text-right font-bold tabular-nums text-success-500 xl:!px-4">{rupiah(p.keuntungan)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="flex min-w-0 flex-col gap-3 p-3 sm:p-4 lg:hidden print:hidden">
                        {data.topProducts.map((p) => (
                          <div key={p.productId} className="flex min-w-0 flex-col gap-2 rounded-2xl border border-surface-line bg-white p-3.5 shadow-2xs">
                            <div className="flex items-start justify-between gap-2">
                              <p className="min-w-0 flex-1 break-words font-bold text-ink-900">{p.name}</p>
                              <span className="shrink-0 text-[12px] text-ink-500">{numberId(p.qty)} terjual</span>
                            </div>
                            <div className="flex flex-wrap items-end justify-between gap-2 border-t border-surface-line pt-2.5 text-[12px]">
                              <div className="min-w-0"><p className="text-ink-400">Penjualan</p><p className="font-bold tabular-nums text-ink-900">{rupiah(p.penjualan)}</p></div>
                              <div className="min-w-0"><p className="text-ink-400">Keuntungan</p><p className="font-bold tabular-nums text-success-500">{rupiah(p.keuntungan)}</p></div>
                            </div>
                          </div>
                        ))}
                      </div>
                      </>
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </motion.div>
        )}
      </div>
    </>
  );
}
