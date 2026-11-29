import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpDown, Download, Plus, Printer, ReceiptText, Search, SearchX, Trash2, X } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import MonthSelect from '../components/MonthSelect';
import Pagination from '../components/Pagination';
import { Modal } from '../components/Modal';
import { EmptyState, ErrorState, Spinner, TableSkeleton } from '../components/States';
import { easeOutExpo, rowVariant, spring, stagger } from '../components/motion';
import { useAuth } from '../context/AuthContext';
import { usePrefs } from '../context/PrefsContext';
import { useToast } from '../context/ToastContext';
import { useDebounce, useFetch, useMediaQuery } from '../hooks/hooks';
import { transactionService } from '../services/transactionService';
import { settingsService } from '../services/userService';
import { summarizeItems } from '../utils/calc';
import { avatarColor, cx, dateShort, dateTimeLong, downloadText, initials, monthLabel, numberId, rupiah, timeWib, toCsv } from '../utils/format';

function DetailPanel({ trx, onClose, showClose = true, canManage = false, onReturnItem, onDeleteTrx }) {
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

        <div data-lenis-prevent className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-1">
          {trx.items.map((i) => (
            <div key={i.productId} className="flex items-start justify-between gap-3 text-[13px]">
              <div className="min-w-0">
                <p className="font-bold text-ink-900">{i.name}</p>
                <p className="text-[12px] text-ink-500">
                  {numberId(i.qty)} item × {rupiah(i.hargaJual)}
                </p>
              </div>
              <p className="shrink-0 font-bold text-ink-900">{rupiah(i.hargaJual * i.qty)}</p>
              {canManage && (
                <button
                  type="button"
                  onClick={() => onReturnItem(trx, i)}
                  title="Retur / Hapus Item"
                  aria-label={`Retur / Hapus Item ${i.name}`}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-ink-400 transition hover:bg-danger-50 hover:text-danger-500"
                >
                  <Trash2 size={14} />
                </button>
              )}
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
            {canManage && (
              <button type="button" onClick={() => onDeleteTrx(trx)} className="btn-danger mt-2 w-full py-2.5 text-[13px]">
                <Trash2 size={15} /> Hapus / Retur Transaksi
              </button>
            )}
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

        {(store.data?.catatanStruk || store.data?.footerStruk) && (
          <footer className="receipt-footer">
            <p>{store.data.catatanStruk || store.data.footerStruk}</p>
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
  const staffTrx = useFetch(() => transactionService.list({ limit: 100 }), [], { enabled: user.role === 'Pemilik' });

  const staffOptions = useMemo(() => {
    const map = new Map();
    if (user?.id) map.set(String(user.id), { id: String(user.id), nama: user.nama });
    (staffTrx.data?.data || []).forEach((t) => {
      if (t.employeeId && !map.has(String(t.employeeId))) {
        map.set(String(t.employeeId), { id: String(t.employeeId), nama: t.employeeName });
      }
    });
    return [...map.values()];
  }, [staffTrx.data, user]);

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

  const toast = useToast();
  const canManage = user.role === 'Pemilik';
  const [checkedIds, setCheckedIds] = useState([]);
  const selectAllRef = useRef(null);
  const [action, setAction] = useState(null); // { kind: 'item' | 'trx' | 'bulk', trx?, item?, transactions? }
  const [reason, setReason] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const visibleIds = useMemo(() => rows.map((r) => r.id), [rows]);
  const allChecked = visibleIds.length > 0 && visibleIds.every((id) => checkedIds.includes(id));
  const someChecked = visibleIds.some((id) => checkedIds.includes(id));

  // Set native indeterminate state on Select-All checkbox
  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someChecked && !allChecked;
    }
  }, [someChecked, allChecked]);

  // Reset bulk selection when filters or page change
  useEffect(() => {
    setCheckedIds([]);
  }, [term, month, employeeId, page]);

  // Keep selection synced if rows disappear after delete
  useEffect(() => {
    setCheckedIds((prev) => {
      if (!prev.length) return prev;
      const valid = prev.filter((id) => visibleIds.includes(id));
      return valid.length === prev.length ? prev : valid;
    });
  }, [visibleIds]);

  const toggleAll = () => {
    setCheckedIds(allChecked ? [] : visibleIds);
  };

  const toggleOne = (id) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectedRows = useMemo(() => rows.filter((r) => checkedIds.includes(r.id)), [rows, checkedIds]);

  const exportSelectedCsv = () => {
    if (!selectedRows.length) return;
    const header = ['ID Transaksi', 'Tanggal', 'Waktu', 'Karyawan', 'Ringkasan Item', 'Jumlah Item', 'Total Modal', 'Total Penjualan', 'Keuntungan'];
    const csvRows = selectedRows.map((t) => {
      const sum = summarizeItems(t.items);
      return [
        `#${t.id}`,
        dateShort(t.createdAt),
        timeWib(t.createdAt),
        t.employeeName,
        t.items.map((i) => `${i.name} (${i.qty})`).join('; '),
        sum.count,
        t.totalModal,
        t.totalPenjualan,
        t.keuntungan,
      ];
    });
    downloadText(`transaksi-terpilih-marindal.csv`, toCsv([header, ...csvRows]));
    toast.success('CSV diekspor', `${selectedRows.length} transaksi terpilih berhasil diunduh.`);
  };

  const openAction = (next) => {
    setReason('');
    setActionError('');
    setAction(next);
  };
  const closeAction = () => !actionBusy && setAction(null);

  const confirmAction = async () => {
    if (!action || actionBusy) return;
    setActionBusy(true);
    setActionError('');
    try {
      const payload = reason.trim() ? { reason: reason.trim() } : {};
      let voided = true;
      if (action.kind === 'item') {
        const res = await transactionService.returnTransactionItem(action.trx.id, action.item.productId, payload);
        voided = res.voided;
        toast.success(
          voided ? 'Transaksi dihapus' : 'Item berhasil diretur',
          voided ? `Item terakhir diretur, transaksi #${action.trx.id} dihapus.` : `${action.item.name} dihapus dari transaksi #${action.trx.id}.`
        );
      } else if (action.kind === 'bulk') {
        const targets = action.transactions || [];
        for (const t of targets) {
          await transactionService.deleteTransaction(t.id, payload);
        }
        toast.success('Transaksi dihapus', `${targets.length} transaksi terpilih berhasil dihapus.`);
        setCheckedIds([]);
      } else {
        await transactionService.deleteTransaction(action.trx.id, payload);
        toast.success('Transaksi dihapus', `Transaksi #${action.trx.id} berhasil dihapus.`);
        setCheckedIds((prev) => prev.filter((id) => id !== action.trx.id));
      }
      setAction(null);
      if (voided) {
        setSelectedId(null);
        setModalOpen(false);
      }
      reload({ silent: true });
    } catch (e) {
      const fieldMsg = e.errors ? Object.values(e.errors)[0] : '';
      setActionError(fieldMsg || e.message || 'Permintaan gagal diproses.');
      toast.error('Retur / hapus gagal', fieldMsg || e.message);
    } finally {
      setActionBusy(false);
    }
  };

  const panelProps = { canManage, onReturnItem: (trx, item) => openAction({ kind: 'item', trx, item }), onDeleteTrx: (trx) => openAction({ kind: 'trx', trx }) };
  const actionAmount = action
    ? action.kind === 'item'
      ? action.item.hargaJual * action.item.qty
      : action.kind === 'bulk'
      ? (action.transactions || []).reduce((s, t) => s + t.totalPenjualan, 0)
      : action.trx.totalPenjualan
    : 0;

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

      <div className={cx('grid items-start gap-4 2xl:gap-5', isWide && 'xl:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_360px]')}>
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
                  {staffOptions.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nama}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <AnimatePresence>
            {checkedIds.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: easeOutExpo }}
                className="flex flex-wrap items-center justify-between gap-2.5 border-b border-primary-200/70 bg-primary-50/90 px-4 py-2.5 text-[13px] sm:px-5"
              >
                <span className="font-bold text-primary-900">{checkedIds.length} transaksi dipilih</span>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" className="btn-ghost px-3 py-1.5 text-xs" onClick={() => setCheckedIds([])}>
                    Batal Pilih
                  </button>
                  <button type="button" className="btn-outline px-3 py-1.5 text-xs" onClick={exportSelectedCsv}>
                    <Download size={14} /> Export Terpilih (CSV)
                  </button>
                  {canManage && (
                    <button
                      type="button"
                      className="btn-danger px-3 py-1.5 text-xs"
                      onClick={() => openAction({ kind: 'bulk', transactions: selectedRows })}
                    >
                      <Trash2 size={14} /> Hapus / Retur Terpilih
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="overflow-x-auto">
            <table className="hidden w-full lg:table">
              <thead className="bg-surface-muted/60">
                <tr>
                  <th className="th w-9 !pl-3 !pr-1.5">
                    <input
                      ref={selectAllRef}
                      type="checkbox"
                      checked={allChecked}
                      onChange={toggleAll}
                      disabled={rows.length === 0}
                      className="h-4 w-4 cursor-pointer rounded border-surface-line accent-primary-500 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Pilih semua transaksi di halaman ini"
                    />
                  </th>
                  {[
                    { label: 'ID', align: 'text-left', padding: '!px-2.5 2xl:!px-3.5' },
                    { label: 'Waktu', align: 'text-left', padding: '!px-2.5 2xl:!px-3.5' },
                    { label: 'Karyawan', align: 'text-left', padding: '!px-2.5 2xl:!px-3.5' },
                    { label: 'Item', align: 'text-left', padding: '!pl-1.5 !pr-2.5 2xl:!pl-1.5 2xl:!pr-3.5' },
                    { label: 'Total', align: 'text-right', padding: '!pl-2.5 !pr-5 2xl:!pl-3.5 2xl:!pr-5' },
                  ].map((h) => (
                    <th key={h.label} className={cx('th', h.padding, h.align)}>
                      <span className={cx('inline-flex items-center gap-1', h.align === 'text-right' && 'justify-end')}>
                        {h.label}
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
                    const checked = checkedIds.includes(t.id);
                    return (
                      <motion.tr
                        key={t.id}
                        variants={rowVariant}
                        onClick={() => select(t)}
                        className={cx(
                          'cursor-pointer transition-colors',
                          checked ? 'bg-primary-50/70' : active && isWide ? 'bg-primary-50/45' : 'hover:bg-surface-muted/50'
                        )}
                      >
                        <td
                          className="td relative w-9 !pl-3 !pr-1.5"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleOne(t.id);
                          }}
                        >
                          {active && isWide && <motion.span layoutId="history-row-bar" transition={spring} className="absolute inset-y-0 left-0 w-[3px] bg-primary-500" />}
                          <input
                            type="checkbox"
                            checked={checked}
                            onClick={(e) => e.stopPropagation()}
                            onChange={() => toggleOne(t.id)}
                            className="h-4 w-4 cursor-pointer rounded border-surface-line accent-primary-500"
                            aria-label={`Pilih transaksi #${t.id}`}
                          />
                        </td>
                        <td className="td !px-2.5 whitespace-nowrap tabular-nums 2xl:!px-3.5">
                          <span className="font-bold text-ink-900">#{t.id}</span>
                        </td>
                        <td className="td !px-2.5 whitespace-nowrap 2xl:!px-3.5">
                          <p className="font-semibold text-ink-900">{dateShort(t.createdAt)}</p>
                          <p className="text-[11px] tabular-nums text-ink-400">{timeWib(t.createdAt)}</p>
                        </td>
                        <td className="td !px-2.5 2xl:!px-3.5">
                          <div className="flex items-center gap-2">
                            <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10.5px] font-bold tracking-wider shadow-2xs', avatarColor(t.employeeName))}>
                              {initials(t.employeeName)}
                            </span>
                            <div className="min-w-0">
                              <p className="max-w-[110px] truncate text-[12.5px] font-bold text-ink-900 2xl:max-w-[155px]">{t.employeeName}</p>
                              <p className="truncate text-[11px] text-ink-400">Kasir Toko</p>
                            </div>
                          </div>
                        </td>
                        <td className="td !pl-1.5 !pr-2.5 whitespace-nowrap 2xl:!pl-1.5 2xl:!pr-3.5">
                          <span className="text-[12px] font-medium tabular-nums text-ink-500">{numberId(sum.count)} item</span>
                        </td>
                        <td className="td !pl-2.5 !pr-5 whitespace-nowrap text-right font-bold tabular-nums text-ink-900 2xl:!pl-3.5 2xl:!pr-5">{rupiah(t.totalPenjualan)}</td>
                      </motion.tr>
                    );
                  })}
                </motion.tbody>
              )}
            </table>
            {!loading && !error && rows.length > 0 && (
              <div className="flex min-w-0 flex-col gap-3 p-3 sm:p-4 lg:hidden">
                <label className="flex cursor-pointer items-center gap-2.5 px-1 text-xs font-semibold text-ink-600">
                  <input
                    type="checkbox"
                    checked={allChecked}
                    onChange={toggleAll}
                    className="h-4 w-4 cursor-pointer rounded border-surface-line accent-primary-500"
                  />
                  <span>Pilih semua transaksi di halaman ini ({rows.length})</span>
                </label>
                {rows.map((t) => {
                  const sum = summarizeItems(t.items);
                  const checked = checkedIds.includes(t.id);
                  return (
                    <div
                      key={t.id}
                      onClick={() => select(t)}
                      className={cx(
                        'flex min-w-0 cursor-pointer flex-col gap-2.5 rounded-2xl border bg-white p-3.5 shadow-2xs transition-colors',
                        checked ? 'border-primary-300 bg-primary-50/40' : 'border-surface-line hover:bg-surface-muted/50'
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleOne(t.id)}
                            className="h-4 w-4 cursor-pointer rounded border-surface-line accent-primary-500"
                            aria-label={`Pilih transaksi #${t.id}`}
                          />
                          <span className="font-bold tabular-nums text-ink-900">#{t.id}</span>
                        </div>
                        <span className="text-[11.5px] tabular-nums text-ink-400">{dateShort(t.createdAt)} · {timeWib(t.createdAt)}</span>
                      </div>
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold tracking-wider shadow-2xs', avatarColor(t.employeeName))}>{initials(t.employeeName)}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-bold text-ink-900">{t.employeeName}</p>
                          <p className="line-clamp-2 text-[11.5px] text-ink-400">{sum.label} · {numberId(sum.count)} item</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-end justify-between gap-2 border-t border-surface-line pt-2.5 text-[12px]">
                        <div className="min-w-0"><p className="text-ink-400">Penjualan</p><p className="font-bold tabular-nums text-ink-900">{rupiah(t.totalPenjualan)}</p></div>
                        <div className="min-w-0"><p className="text-ink-400">Modal</p><p className="font-medium tabular-nums text-ink-700">{rupiah(t.totalModal)}</p></div>
                        <div className="min-w-0"><p className="text-ink-400">Keuntungan</p><p className="font-bold tabular-nums text-emerald-700">{rupiah(t.keuntungan)}</p></div>
                      </div>
                      <div className="flex items-center justify-end gap-2 border-t border-surface-line pt-2.5">
                        <button type="button" className="btn-outline min-h-[40px] flex-1 sm:flex-none" onClick={(e) => { e.stopPropagation(); select(t); }}>
                          <ReceiptText size={15} /> Lihat Detail
                        </button>
                        {canManage && (
                          <button type="button" className="btn-danger min-h-[40px] flex-1 sm:flex-none" onClick={(e) => { e.stopPropagation(); openAction({ kind: 'trx', trx: t }); }}>
                            <Trash2 size={15} /> Retur / Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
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
              <DetailPanel trx={selected} onClose={() => setSelectedId(null)} showClose={false} {...panelProps} />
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
              <DetailPanel trx={selected} onClose={() => setModalOpen(false)} showClose={false} {...panelProps} />
            </div>
          )}
        </Modal>
      )}

      <Modal
        open={Boolean(action)}
        onClose={closeAction}
        busy={actionBusy}
        size="sm"
        title={
          action?.kind === 'item'
            ? 'Retur / Hapus Item'
            : action?.kind === 'bulk'
            ? 'Hapus / Retur Transaksi Terpilih'
            : 'Hapus / Retur Transaksi'
        }
        subtitle={
          action
            ? action.kind === 'bulk'
              ? `${action.transactions?.length || 0} transaksi dipilih`
              : `Transaksi #${action.trx.id}`
            : undefined
        }
        footer={
          <>
            <button type="button" className="btn-outline" onClick={closeAction} disabled={actionBusy}>
              Batal
            </button>
            <button type="button" className="btn-danger" onClick={confirmAction} disabled={actionBusy}>
              {actionBusy && <Spinner size={16} />}{' '}
              {action?.kind === 'item'
                ? 'Ya, Retur Item'
                : action?.kind === 'bulk'
                ? `Ya, Hapus ${action.transactions?.length || 0} Transaksi`
                : 'Ya, Hapus Transaksi'}
            </button>
          </>
        }
      >
        {action && (
          <div className="space-y-4">
            <div className="rounded-xl bg-surface-muted p-3.5 text-[13px]">
              <p className="font-bold text-ink-900">
                {action.kind === 'item'
                  ? `${action.item.name} (${numberId(action.item.qty)} item)`
                  : action.kind === 'bulk'
                  ? `${action.transactions?.length || 0} transaksi terpilih (${(action.transactions || []).map((t) => `#${t.id}`).slice(0, 4).join(', ')}${(action.transactions?.length || 0) > 4 ? ', …' : ''})`
                  : `Seluruh transaksi #${action.trx.id}`}
              </p>
              <p className="mt-0.5 text-ink-500">
                Nominal yang dihapus: <b className="tabular-nums text-danger-600">{rupiah(actionAmount)}</b>
              </p>
              {action.kind === 'item' && action.trx.items.length === 1 && (
                <p className="mt-1 text-ink-500">Ini item terakhir, sehingga seluruh transaksi akan dihapus.</p>
              )}
            </div>
            <div>
              <label htmlFor="retur-alasan" className="label">
                Alasan (opsional)
              </label>
              <textarea
                id="retur-alasan"
                rows={2}
                maxLength={200}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={actionBusy}
                placeholder="Contoh: Pembeli retur barang / salah input"
                className="input resize-none"
              />
            </div>
            <p className="rounded-xl bg-primary-50 px-3.5 py-2.5 text-[13px] text-primary-800">
              Omzet, modal, dan keuntungan di dasbor akan otomatis dihitung ulang. Stok produk dikembalikan.
            </p>
            {actionError && (
              <p className="rounded-xl bg-danger-50 px-3.5 py-2.5 text-[13px] font-semibold text-danger-600" role="alert">
                {actionError}
              </p>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
