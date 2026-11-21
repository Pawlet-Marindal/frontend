import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpDown, Plus, Printer, ReceiptText, Search, SearchX, X } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import MonthSelect from '../components/MonthSelect';
import Pagination from '../components/Pagination';
import { Modal } from '../components/Modal';
import { EmptyState, ErrorState, TableSkeleton } from '../components/States';
import { rowVariant, stagger } from '../components/motion';
import { useAuth } from '../context/AuthContext';
import { usePrefs } from '../context/PrefsContext';
import { useDebounce, useFetch, useMediaQuery } from '../hooks/hooks';
import { transactionService } from '../services/transactionService';
import { settingsService, userService } from '../services/userService';
import { summarizeItems } from '../utils/calc';
import { avatarColor, cx, dateShort, dateTimeLong, initials, monthLabel, numberId, rupiah, timeWib } from '../utils/format';

function DetailPanel({ trx, onClose, showClose = true }) {
  const store = useFetch(() => settingsService.getStore(), []);

  return (
    <>
      <div className="no-print flex h-full flex-col justify-between overflow-hidden">
        <div className="shrink-0">
          <div className="flex items-center justify-between px-5 pb-3 pt-5">
            <h2 className="text-[16px] font-bold text-ink-900">Detail Transaksi</h2>
            {showClose && (
              <button onClick={onClose} className="rounded-lg bg-surface-muted p-1.5 text-ink-500 hover:text-ink-900" aria-label="Tutup detail">
                <X size={15} />
              </button>
            )}
          </div>
          <div className="space-y-2 px-5 text-[13px]">
            <Line label="ID Transaksi" value={<b className="text-ink-900">#{trx.id}</b>} />
            <Line label="Waktu & Tanggal" value={<b className="text-ink-900">{dateTimeLong(trx.createdAt)}</b>} />
            <Line label="Nama Karyawan" value={<b className="text-ink-900">{trx.employeeName}</b>} />
          </div>
          <div className="my-3 h-px bg-surface-line" />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-1 space-y-3">
          {trx.items.map((i) => (
            <div key={i.productId} className="flex items-start justify-between gap-3 text-[13px]">
              <div className="min-w-0">
                <p className="font-bold text-ink-900">{i.name}</p>
                <p className="text-[12px] text-ink-500">
                  {numberId(i.qty)} item × {rupiah(i.hargaJual)}
                </p>
              </div>
              <p className="shrink-0 font-bold text-ink-900">{rupiah(i.hargaJual * i.qty)}</p>
            </div>
          ))}
        </div>

        <div className="shrink-0 border-t border-surface-line bg-surface-muted/40">
          <div className="space-y-2 px-5 pt-3.5 pb-2 text-[13px]">
            <Line label="Total Modal" value={rupiah(trx.totalModal)} />
            <Line label="Keuntungan" value={<b className="text-success-500">{rupiah(trx.keuntungan)}</b>} />
            <div className="flex items-center justify-between pt-1">
              <span className="text-[15px] font-bold text-ink-900">Total Penjualan</span>
              <span className="text-[19px] font-bold text-ink-900">{rupiah(trx.totalPenjualan)}</span>
            </div>
          </div>
          <div className="px-5 pb-5 pt-2">
            <button
              onClick={() => {
                const oldTitle = document.title;
                document.title = `Struk-${trx.id}`;
                window.requestAnimationFrame(() => {
                  window.print();
                  document.title = oldTitle;
                });
              }}
              className="btn-accent w-full py-3 text-[14px]"
            >
              <Printer size={16} /> Cetak Transaksi
            </button>
            <p className="mt-1.5 text-center text-[11px] text-ink-400">Harga modal tercatat sesuai saat transaksi terjadi.</p>
          </div>
        </div>
      </div>

      <div className="print-area receipt-print hidden print:block">
        <header className="receipt-header">
          <img src="/pawlet-clear-text-logo.png" alt="Pawlet" className="receipt-logo" />
          <h1>{store.data?.nama || 'Marindal Petshop'}</h1>
          {store.data?.alamat && <p>{store.data.alamat}</p>}
          {store.data?.telepon && <p>Telp. {store.data.telepon}</p>}
          {store.data?.jamOperasional && <p>{store.data.jamOperasional}</p>}
        </header>

        <div className="receipt-divider" />
        <div className="receipt-meta">
          <div><span>No. Transaksi</span><b>#{trx.id}</b></div>
          <div><span>Tanggal</span><b>{dateTimeLong(trx.createdAt)}</b></div>
          <div><span>Kasir</span><b>{trx.employeeName}</b></div>
        </div>
        <div className="receipt-divider" />

        <div className="receipt-items">
          {trx.items.map((i) => (
            <div className="receipt-item" key={i.productId}>
              <p className="receipt-item-name">{i.name}</p>
              <div>
                <span>{numberId(i.qty)} × {rupiah(i.hargaJual)}</span>
                <b>{rupiah(i.hargaJual * i.qty)}</b>
              </div>
            </div>
          ))}
        </div>

        <div className="receipt-divider" />
        <div className="receipt-totals">
          <div><span>Total Item</span><b>{numberId(trx.items.reduce((sum, i) => sum + i.qty, 0))}</b></div>
          <div className="receipt-grand-total"><span>Total</span><b>{rupiah(trx.totalPenjualan)}</b></div>
        </div>

        {store.data?.catatanStruk && (
          <footer className="receipt-footer">
            <p>{store.data.catatanStruk}</p>
            <p>*** Terima kasih ***</p>
          </footer>
        )}
      </div>
    </>
  );
}

const Line = ({ label, value }) => (
  <div className="flex items-center justify-between gap-3">
    <span className="text-ink-500">{label}</span>
    <span className="text-right text-ink-700">{value}</span>
  </div>
);

export default function History() {
  const { user } = useAuth();
  const { prefs } = usePrefs();
  const [params, setParams] = useSearchParams();
  const isWide = useMediaQuery('(min-width: 1280px)');
  const [search, setSearch] = useState(params.get('q') || '');
  const [month, setMonth] = useState(params.get('month') || '');
  const [employeeId, setEmployeeId] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const term = useDebounce(search, 350);

  // Sinkronkan filter dari URL (mis. dari pencarian global / dashboard)
  useEffect(() => {
    setSearch(params.get('q') || '');
    setMonth(params.get('month') || '');
    setPage(1);
  }, [params]);

  useEffect(() => {
    setPage(1);
  }, [term, month, employeeId]);

  const { data, loading, error, reload } = useFetch(
    () => transactionService.list({ search: term, month, employeeId, page, limit: prefs.rowsPerPage }),
    [term, month, employeeId, page, prefs.rowsPerPage]
  );
  const staff = useFetch(() => userService.list(), [], { enabled: user.role === 'Pemilik' });

  const rows = data?.data || [];
  const selected = useMemo(() => rows.find((r) => r.id === selectedId) || null, [rows, selectedId]);

  useEffect(() => {
    if (isWide && rows.length && !rows.some((r) => r.id === selectedId)) setSelectedId(rows[0].id);
    if (!rows.length) setSelectedId(null);
  }, [rows, isWide, selectedId]);

  const select = (t) => {
    setSelectedId(t.id);
    if (!isWide) setModalOpen(true);
  };

  const hasFilter = term || month || employeeId;
  const resetFilter = () => {
    setParams({});
    setSearch('');
    setMonth('');
    setEmployeeId('');
  };

  return (
    <>
      <PageHeader
        title="Semua Transaksi"
        subtitle="Pantau secara real-time total modal, total penjualan, dan keuntungan di sini."
        actions={
          <Link to="/catat-transaksi" className="btn-primary">
            <Plus size={16} /> Tambah Transaksi
          </Link>
        }
      />

      <div className={cx('grid items-start gap-5', isWide && 'xl:grid-cols-[minmax(0,1fr)_360px]')}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-surface-line p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari ID struk, karyawan, atau produk…"
                aria-label="Cari transaksi"
                className="input bg-surface-muted pl-10 pr-8"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-ink-400 hover:bg-surface-line hover:text-ink-700"
                  aria-label="Hapus pencarian"
                >
                  <X size={13} />
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <MonthSelect value={month} onChange={setMonth} allLabel="Semua Periode" ariaLabel="Periode" className="w-full sm:w-auto" />
              {user.role === 'Pemilik' && (
                <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} aria-label="Karyawan" className="input w-full sm:w-48">
                  <option value="">Semua karyawan</option>
                  {(staff.data || [])?.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nama}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="bg-surface-muted/60">
                <tr>
                  <th className="th w-10">
                    <input type="checkbox" className="h-4 w-4 rounded-md border-surface-line accent-primary-500" readOnly />
                  </th>
                  {['ID Transaksi', 'Waktu & Tanggal', 'Nama Karyawan', 'Item Terjual', 'Total Penjualan'].map((h) => (
                    <th key={h} className="th">
                      <span className="inline-flex items-center gap-1.5">
                        {h}
                        <ArrowUpDown size={11} className="text-ink-400" />
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              {!loading && !error && rows.length > 0 && (
                <motion.tbody key={`${term}-${month}-${employeeId}-${page}`} variants={stagger(0.03, 0)} initial="hidden" animate="show" className="divide-y divide-surface-line">
                  {rows.map((t) => {
                    const sum = summarizeItems(t.items);
                    const active = t.id === selectedId;
                    return (
                      <motion.tr key={t.id} variants={rowVariant} onClick={() => select(t)} className={cx('cursor-pointer transition-colors', active && isWide ? 'bg-primary-50/60' : 'hover:bg-surface-muted/50')}>
                        <td className="td w-10 relative">
                          {active && isWide && <motion.span layoutId="history-row-bar" className="absolute inset-y-0 left-0 w-[3px] bg-primary-500" />}
                          <input type="checkbox" checked={active} onChange={() => {}} className="h-4 w-4 rounded-md border-surface-line accent-primary-500" />
                        </td>
                        <td className="td">
                          <span className="font-bold text-ink-900">#{t.id}</span>
                        </td>
                        <td className="td">
                          <p className="font-semibold text-ink-900">{dateShort(t.createdAt)}</p>
                          <p className="text-[11.5px] text-ink-400">{timeWib(t.createdAt)}</p>
                        </td>
                        <td className="td">
                          <div className="flex items-center gap-2.5">
                            <span className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold tracking-wider shadow-2xs', avatarColor(t.employeeName))}>
                              {initials(t.employeeName)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[13.5px] font-bold text-ink-900">{t.employeeName}</p>
                              <p className="truncate text-[11.5px] text-ink-400">Kasir Toko</p>
                            </div>
                          </div>
                        </td>
                        <td className="td">
                          <div className="flex items-center gap-2">
                            <span className="hidden rounded-md border border-surface-line/80 bg-white px-2.5 py-0.5 text-xs font-semibold text-ink-700 shadow-2xs">
                              {sum.label}
                            </span>
                            <span className="text-[11.5px] font-medium text-ink-400">{numberId(sum.count)} item</span>
                          </div>
                        </td>
                        <td className="td font-bold text-ink-900">{rupiah(t.totalPenjualan)}</td>
                      </motion.tr>
                    );
                  })}
                </motion.tbody>
              )}
            </table>
            {loading && <TableSkeleton rows={8} cols={5} />}
            {error && <ErrorState error={error} title="Riwayat transaksi gagal dimuat" onRetry={reload} />}
            {!loading && !error && rows.length === 0 && (
              <EmptyState
                icon={hasFilter ? SearchX : ReceiptText}
                title={hasFilter ? 'Transaksi tidak ditemukan' : 'Belum ada transaksi'}
                message={hasFilter ? `Tidak ada transaksi yang cocok${month ? ` pada ${monthLabel(month)}` : ''}.` : 'Transaksi yang disimpan dari menu Catat Transaksi akan muncul di sini.'}
                action={hasFilter ? <button className="btn-outline" onClick={resetFilter}>Reset Filter</button> : <Link to="/catat-transaksi" className="btn-primary">Catat Transaksi</Link>}
              />
            )}
          </div>
          {!error && <Pagination meta={data?.meta} onPage={setPage} noun="data" />}
        </motion.div>

        {isWide && (
          <motion.aside initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} className="card sticky top-[80px] h-[calc(100vh-104px)] overflow-hidden flex flex-col shadow-card">
            {selected ? (
              <DetailPanel trx={selected} onClose={() => setSelectedId(null)} showClose={false} />
            ) : (
              <EmptyState icon={ReceiptText} title="Pilih transaksi" message="Klik salah satu baris untuk melihat rincian item dan perhitungannya." />
            )}
          </motion.aside>
        )}
      </div>

      {!isWide && (
        <Modal open={modalOpen && Boolean(selected)} onClose={() => setModalOpen(false)} title="Detail Transaksi" size="sm">
          {selected && (
            <div className="-mx-5 -mb-5 -mt-5 sm:-mx-6">
              <DetailPanel trx={selected} onClose={() => setModalOpen(false)} showClose={false} />
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
