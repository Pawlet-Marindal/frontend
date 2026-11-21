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

export default function Report() {
  const toast = useToast();
  const [month, setMonth] = useState(monthKey());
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
                      <table className="w-full min-w-[560px]">
                        <thead className="bg-surface-muted/70">
                          <tr>{['Tanggal', 'Transaksi', 'Total Modal', 'Total Penjualan', 'Keuntungan'].map((h) => <th key={h} className="th">{h}</th>)}</tr>
                        </thead>
                        <tbody className="divide-y divide-surface-line">
                          {data.daily.filter((d) => d.transaksi > 0).map((d) => (
                            <tr key={d.tanggal}>
                              <td className="td font-semibold text-ink-900">{d.tanggal} {monthLabel(month)}</td>
                              <td className="td">{numberId(d.transaksi)}</td>
                              <td className="td">{rupiah(d.modal)}</td>
                              <td className="td font-bold text-ink-900">{rupiah(d.penjualan)}</td>
                              <td className="td font-bold text-success-500">{rupiah(d.keuntungan)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </motion.div>

                <motion.div variants={fadeUp} className="card overflow-hidden">
                  <h2 className="px-5 py-4 text-[17px] font-bold text-ink-900">Produk Terlaris</h2>
                  <div className="overflow-x-auto border-t border-surface-line">
                    {loading ? <TableSkeleton rows={4} cols={4} /> : (
                      <table className="w-full min-w-[480px]">
                        <thead className="bg-surface-muted/70">
                          <tr>{['Produk', 'Terjual', 'Penjualan', 'Keuntungan'].map((h) => <th key={h} className="th">{h}</th>)}</tr>
                        </thead>
                        <tbody className="divide-y divide-surface-line">
                          {data.topProducts.map((p) => (
                            <tr key={p.productId}>
                              <td className="td font-semibold text-ink-900">{p.name}</td>
                              <td className="td">{numberId(p.qty)}</td>
                              <td className="td">{rupiah(p.penjualan)}</td>
                              <td className="td font-bold text-success-500">{rupiah(p.keuntungan)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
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
