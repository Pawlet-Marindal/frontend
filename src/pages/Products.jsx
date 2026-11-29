import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Boxes, Check, Filter, MoreVertical, Package, PackagePlus, Pencil, Search, SearchX, ShoppingCart, Trash2, TrendingDown, TrendingUp, Users2, X } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Pagination from '../components/Pagination';
import ProductThumb from '../components/ProductThumb';
import { AnimatedNumber } from '../components/Counter';
import { ConfirmDialog, Modal } from '../components/Modal';
import { Field, MoneyInput } from '../components/Field';
import { EmptyState, ErrorState, Skeleton, Spinner, TableSkeleton } from '../components/States';
import { easeOutExpo, fadeUp, rowVariant, stagger } from '../components/motion';
import { useAuth } from '../context/AuthContext';
import { usePrefs } from '../context/PrefsContext';
import { useToast } from '../context/ToastContext';
import { useClickOutside, useDebounce, useFetch } from '../hooks/hooks';
import { productService } from '../services/productService';
import { cx, dateShort, formatPercent, numberId, rupiah } from '../utils/format';

const EMPTY = { nama: '', kategori: '', hargaModal: '', hargaJual: '', stok: '', imageUrl: '' };

function validate(f) {
  const e = {};
  if (!f.nama.trim()) e.nama = 'Nama produk wajib diisi.';
  else if (f.nama.trim().length < 2) e.nama = 'Nama produk minimal 2 karakter.';
  else if (f.nama.trim().length > 100) e.nama = 'Nama produk maksimal 100 karakter.';
  if (!f.kategori.trim()) e.kategori = 'Kategori wajib diisi.';
  for (const k of ['hargaModal', 'hargaJual']) {
    if (f[k] === '' || f[k] === null) e[k] = 'Harga wajib diisi.';
    else if (!Number.isFinite(Number(f[k]))) e[k] = 'Harga harus berupa angka.';
    else if (Number(f[k]) <= 0) e[k] = 'Harga harus lebih dari 0 (tidak boleh negatif).';
  }
  if (f.stok === '' || f.stok === null) e.stok = 'Stok wajib diisi.';
  else if (!Number.isInteger(Number(f.stok)) || Number(f.stok) < 0) e.stok = 'Stok harus bilangan bulat 0 atau lebih.';
  if (f.imageUrl && !/^https?:\/\/\S+$/i.test(f.imageUrl.trim())) e.imageUrl = 'Gunakan tautan gambar yang diawali http:// atau https://.';
  return e;
}

function ProductForm({ open, product, categories, onClose, onSaved }) {
  const toast = useToast();
  const editing = Boolean(product);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [newCat, setNewCat] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(product ? { nama: product.nama, kategori: product.kategori, hargaModal: product.hargaModal, hargaJual: product.hargaJual, stok: product.stok, imageUrl: product.imageUrl || '' } : EMPTY);
    setErrors({});
    setNewCat(false);
  }, [open, product]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const payload = { ...form, nama: form.nama.trim(), kategori: form.kategori.trim(), hargaModal: Number(form.hargaModal), hargaJual: Number(form.hargaJual), stok: Number(form.stok), imageUrl: form.imageUrl.trim() };
    try {
      if (editing) await productService.update(product.id, payload);
      else await productService.create(payload);
      toast.success(editing ? 'Produk diperbarui' : 'Produk ditambahkan', payload.nama);
      onSaved();
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error('Produk gagal disimpan', err.message);
    } finally {
      setBusy(false);
    }
  };

  const margin = Number(form.hargaJual) - Number(form.hargaModal);
  const showMargin = form.hargaJual !== '' && form.hargaModal !== '' && Number(form.hargaJual) > 0 && Number(form.hargaModal) > 0;
  const modalChanged = editing && Number(form.hargaModal) !== product.hargaModal;

  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={busy}
      title={editing ? 'Edit Produk' : 'Tambah Produk'}
      subtitle={editing ? 'Perbarui data produk. Harga modal diperbarui manual.' : 'Isi data produk dengan harga modal dan harga jual.'}
      footer={
        <>
          <button type="button" className="btn-outline" onClick={onClose} disabled={busy}>Batal</button>
          <button type="submit" form="product-form" className="btn-primary" disabled={busy}>
            {busy && <Spinner size={16} />} {editing ? 'Simpan Perubahan' : 'Tambah Produk'}
          </button>
        </>
      }
    >
      <form id="product-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama Produk" htmlFor="pf-nama" error={errors.nama} className="sm:col-span-2">
          <input id="pf-nama" className={cx('input', errors.nama && 'input-error')} value={form.nama} onChange={(e) => set('nama', e.target.value)} placeholder="Contoh: Whiskas Tuna 1,2 kg" autoFocus />
        </Field>
        <Field label="Kategori" htmlFor="pf-kat" error={errors.kategori} className="sm:col-span-2">
          {newCat ? (
            <div className="flex gap-2">
              <input id="pf-kat" className={cx('input', errors.kategori && 'input-error')} value={form.kategori} onChange={(e) => set('kategori', e.target.value)} placeholder="Nama kategori baru" />
              <button type="button" className="btn-outline shrink-0" onClick={() => { setNewCat(false); set('kategori', ''); }}>Pilih</button>
            </div>
          ) : (
            <select id="pf-kat" className={cx('input', errors.kategori && 'input-error')} value={form.kategori} onChange={(e) => (e.target.value === '__new' ? (setNewCat(true), set('kategori', '')) : set('kategori', e.target.value))}>
              <option value="">Pilih kategori…</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              <option value="__new">+ Kategori baru…</option>
            </select>
          )}
        </Field>
        <Field label="Harga Modal" htmlFor="pf-modal" error={errors.hargaModal}>
          <MoneyInput id="pf-modal" value={form.hargaModal} onChange={(v) => set('hargaModal', v)} invalid={errors.hargaModal} />
        </Field>
        <Field label="Harga Jual" htmlFor="pf-jual" error={errors.hargaJual}>
          <MoneyInput id="pf-jual" value={form.hargaJual} onChange={(v) => set('hargaJual', v)} invalid={errors.hargaJual} />
        </Field>
        {showMargin && (
          <p className={cx('rounded-xl px-3.5 py-2.5 text-[13px] font-semibold sm:col-span-2', margin >= 0 ? 'bg-success-50 text-success-600' : 'bg-danger-50 text-danger-600')}>
            {margin >= 0 ? `Keuntungan per unit: ${rupiah(margin)} (${Math.round((margin / Number(form.hargaJual)) * 100)}%)` : `Perhatian: harga jual lebih rendah dari modal (rugi ${rupiah(-margin)} per unit).`}
          </p>
        )}
        {modalChanged && (
          <p className="rounded-xl bg-primary-50 px-3.5 py-2.5 text-[13px] text-primary-800 sm:col-span-2">
            Perubahan harga modal hanya berlaku untuk <b>transaksi baru</b>. Transaksi yang sudah tersimpan tetap memakai harga modal lamanya.
          </p>
        )}
        <Field label="Stok" htmlFor="pf-stok" error={errors.stok}>
          <input id="pf-stok" inputMode="numeric" className={cx('input', errors.stok && 'input-error')} value={form.stok} onChange={(e) => set('stok', e.target.value.replace(/[^\d-]/g, ''))} placeholder="0" />
        </Field>
        <Field label="Tautan Gambar (opsional)" htmlFor="pf-img" error={errors.imageUrl} hint="Kosongkan untuk memakai ikon kategori.">
          <input id="pf-img" className={cx('input', errors.imageUrl && 'input-error')} value={form.imageUrl} onChange={(e) => set('imageUrl', e.target.value)} placeholder="https://…" />
        </Field>
      </form>
    </Modal>
  );
}

/** Menu aksi baris. Dirender via portal agar tidak terpotong tabel yang bisa di-scroll. */
function RowMenu({ onEdit, onDelete }) {
  const [pos, setPos] = useState(null);
  const btn = useRef(null);
  const menu = useRef(null);
  useClickOutside(menu, () => setPos(null), Boolean(pos));
  useEffect(() => {
    if (!pos) return undefined;
    const close = () => setPos(null);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [pos]);

  return (
    <>
      <button
        ref={btn}
        onClick={(e) => {
          e.stopPropagation();
          const r = btn.current.getBoundingClientRect();
          const below = window.innerHeight - r.bottom > 120;
          setPos({ right: window.innerWidth - r.right, top: below ? r.bottom + 6 : undefined, bottom: below ? undefined : window.innerHeight - r.top + 6 });
        }}
        className="grid h-8 w-8 place-items-center rounded-lg border border-surface-line text-ink-500 transition hover:bg-surface-muted"
        aria-label="Aksi produk"
      >
        <MoreVertical size={15} />
      </button>
      {createPortal(
        <AnimatePresence>
          {pos && (
            <motion.div ref={menu} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.12 }} style={{ position: 'fixed', ...pos }} className="z-[80] w-40 rounded-xl border border-surface-line bg-white p-1.5 shadow-pop">
              <button onClick={() => { setPos(null); onEdit(); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-ink-700 hover:bg-surface-muted">
                <Pencil size={15} /> Edit
              </button>
              <button onClick={() => { setPos(null); onDelete(); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-danger-500 hover:bg-danger-50">
                <Trash2 size={15} /> Hapus
              </button>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}

function StatCard({ icon: Icon, label, value, change, loading }) {
  const up = change >= 0;
  return (
    <motion.div variants={fadeUp} whileHover={{ y: -2 }} className="card p-4">
      <div className="flex items-center gap-2 text-[13px] font-semibold text-ink-700">
        <Icon size={16} className="text-ink-400" /> {label}
      </div>
      <div className="mt-3 flex items-end justify-between rounded-xl bg-surface-muted/70 px-3.5 py-3">
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <>
            <p className="text-[24px] font-bold tracking-tight leading-none text-ink-900">
              <AnimatedNumber value={value} format="number" />
            </p>
            <div className="text-right">
              <p className={cx('flex items-center justify-end gap-1 text-xs font-bold', change === 0 ? 'text-ink-400' : up ? 'text-success-500' : 'text-danger-500')}>
                {change === 0 ? null : up ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {formatPercent(change)}
              </p>
              <p className="text-[11px] text-ink-400">7 hari terakhir</p>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}

export default function Products() {
  const { user } = useAuth();
  const canManage = user?.role === 'Pemilik';
  const toast = useToast();
  const { prefs } = usePrefs();
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') || '');
  const [category, setCategory] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [draftCategory, setDraftCategory] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [form, setForm] = useState({ open: false, product: null });
  const [del, setDel] = useState(null); // { ids, label }
  const [deleting, setDeleting] = useState(false);
  const term = useDebounce(search, 350);
  const selectAllRef = useRef(null);

  const openFilterModal = () => {
    setDraftCategory(category);
    setFilterOpen(true);
  };
  const applyFilter = () => {
    setCategory(draftCategory);
    setFilterOpen(false);
  };
  const resetFilter = () => {
    setDraftCategory('');
    setCategory('');
    setFilterOpen(false);
  };

  useEffect(() => {
    setSearch(params.get('q') || '');
  }, [params]);
  useEffect(() => {
    setPage(1);
    setSelected([]);
  }, [term, category]);

  const list = useFetch(() => productService.list({ search: term, category, page, limit: prefs.rowsPerPage }), [term, category, page, prefs.rowsPerPage]);
  const summary = useFetch(() => productService.summary(), []);
  const cats = useFetch(() => productService.categories(), []);

  const rows = list.data?.data || [];
  const allChecked = rows.length > 0 && rows.every((r) => selected.includes(r.id));
  const someChecked = rows.some((r) => selected.includes(r.id));
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = someChecked && !allChecked;
  }, [someChecked, allChecked]);

  const refresh = () => {
    list.reload({ silent: true });
    summary.reload({ silent: true });
    cats.reload({ silent: true });
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      if (del.ids.length === 1) await productService.remove(del.ids[0]);
      else await productService.bulkRemove(del.ids);
      toast.success('Produk dihapus', del.label);
      setSelected((s) => s.filter((id) => !del.ids.includes(id)));
      setDel(null);
      if (rows.length === del.ids.length && page > 1) setPage((p) => p - 1);
      else refresh();
    } catch (e) {
      toast.error('Produk gagal dihapus', e.message);
    } finally {
      setDeleting(false);
    }
  };

  const s = summary.data;

  return (
    <>
      <PageHeader title="Produk" subtitle="Kelola stok, harga modal, harga jual, dan ketersediaan produk di toko." />

      <motion.div variants={stagger(0.06, 0)} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
        <StatCard icon={Package} label="Total Produk" value={s?.totalProduk} change={s?.totalProdukChange ?? 0} loading={summary.loading} />
        <StatCard icon={Boxes} label="Total Stok Produk" value={s?.totalStok} change={s?.totalStokChange ?? 0} loading={summary.loading} />
        <StatCard icon={ShoppingCart} label="Stok Terjual" value={s?.stokTerjual} change={s?.stokTerjualChange ?? 0} loading={summary.loading} />
        <StatCard icon={Users2} label="Pembeli" value={s?.pembeli} change={s?.pembeliChange ?? 0} loading={summary.loading} />
      </motion.div>
      {summary.error && <ErrorState compact error={summary.error} title="Ringkasan produk gagal dimuat" onRetry={summary.reload} />}

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card mt-5 overflow-hidden">
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <h2 className="text-[17px] font-bold text-ink-900">Semua Produk</h2>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">
            <div className="relative w-full min-w-0 sm:w-60 sm:flex-none">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari Produk…"
                aria-label="Cari produk"
                className="input bg-surface-muted py-2 pl-9 pr-8"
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
            <button
              type="button"
              onClick={openFilterModal}
              className={cx('btn-outline min-h-[40px] px-3 py-2', category && 'border-primary-400 bg-primary-50/50 text-primary-700')}
              aria-label="Filter kategori"
            >
              <Filter size={16} />
              <span>Filter</span>
              {category && (
                <span className="max-w-[110px] truncate rounded-md bg-primary-100 px-1.5 py-0.5 text-[11px] font-bold text-primary-800">
                  {category}
                </span>
              )}
            </button>
            {canManage && (
              <button className="btn-primary min-h-[40px]" onClick={() => setForm({ open: true, product: null })}>
                <PackagePlus size={16} /> Tambah Produk
              </button>
            )}
          </div>
        </div>

        <AnimatePresence>
          {canManage && selected.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: easeOutExpo }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 bg-primary-50 px-5 py-2.5 text-[13px]">
                <span className="font-bold text-primary-800">{selected.length} produk dipilih</span>
                <div className="flex gap-2">
                  <button className="btn-ghost px-3 py-1.5 text-[13px]" onClick={() => setSelected([])}>Batal pilih</button>
                  <button className="btn-danger px-3 py-1.5 text-[13px]" onClick={() => setDel({ ids: selected, label: `${selected.length} produk` })}>
                    <Trash2 size={14} /> Hapus
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="overflow-x-auto border-t border-surface-line">
          <table className="hidden w-full min-w-[840px] lg:table">
            <thead>
              <tr className="bg-surface-muted/50">
                {canManage && (
                  <th className="th w-12">
                    <input
                      ref={selectAllRef}
                      type="checkbox"
                      checked={allChecked}
                      onChange={() => setSelected(allChecked ? [] : rows.map((r) => r.id))}
                      className="h-4 w-4 cursor-pointer rounded border-surface-line accent-primary-500"
                      aria-label="Pilih semua"
                    />
                  </th>
                )}
                <th className="th text-left">Produk</th>
                <th className="th !pl-1.5 text-left">ID &amp; Waktu</th>
                <th className="th !pr-5 text-right">Harga Modal</th>
                <th className="th !pr-5 text-right">Harga Jual</th>
                <th className="th !pr-5 text-right">Stok</th>
                {canManage && <th className="th !pr-5 text-right">Aksi</th>}
              </tr>
            </thead>
            {!list.loading && !list.error && rows.length > 0 && (
              <motion.tbody key={`${term}-${category}-${page}`} variants={stagger(0.03, 0)} initial="hidden" animate="show" className="divide-y divide-surface-line">
                {rows.map((p) => {
                  const checked = canManage && selected.includes(p.id);
                  return (
                    <motion.tr key={p.id} variants={rowVariant} className={cx('transition-colors', checked ? 'bg-primary-50/50' : 'hover:bg-surface-muted/50')}>
                      {canManage && (
                        <td className="td relative w-12">
                          {checked && <span className="absolute inset-y-0 left-0 w-[3px] bg-primary-500" />}
                          <input type="checkbox" checked={checked} onChange={() => toggle(p.id)} className="h-4 w-4 cursor-pointer rounded border-surface-line accent-primary-500" aria-label={`Pilih ${p.nama}`} />
                        </td>
                      )}
                      <td className="td">
                        <div className="flex items-center gap-3">
                          <ProductThumb product={p} className="h-11 w-11 shrink-0" />
                          <div className="min-w-0">
                            <p className="max-w-[240px] truncate text-[13.5px] font-bold text-ink-900">{p.nama}</p>
                            <p className="text-[11.5px] text-ink-400">{p.kategori}</p>
                          </div>
                        </div>
                      </td>
                      <td className="td !pl-1.5 whitespace-nowrap">
                        <p className="font-medium tabular-nums text-ink-700">{p.kode}</p>
                        <p className="text-[11.5px] tabular-nums text-ink-400">{dateShort(p.createdAt)}</p>
                      </td>
                      <td className="td !pr-5 whitespace-nowrap text-right tabular-nums text-ink-700">{rupiah(p.hargaModal)}</td>
                      <td className="td !pr-5 whitespace-nowrap text-right font-bold tabular-nums text-ink-900">{rupiah(p.hargaJual)}</td>
                      <td className="td !pr-5 whitespace-nowrap text-right tabular-nums">
                        {p.stok <= 0 ? (
                          <span className="badge border border-danger-200/50 bg-danger-50 text-danger-600">Habis</span>
                        ) : p.stok <= 5 ? (
                          <span className="badge border border-amber-300/60 bg-amber-50 font-semibold text-amber-800">
                            {numberId(p.stok)} (Menipis)
                          </span>
                        ) : (
                          <span className="font-semibold text-ink-900">{numberId(p.stok)}</span>
                        )}
                      </td>
                      {canManage && (
                        <td className="td !pr-5 text-right">
                          <div className="inline-flex justify-end">
                            <RowMenu onEdit={() => setForm({ open: true, product: p })} onDelete={() => setDel({ ids: [p.id], label: p.nama })} />
                          </div>
                        </td>
                      )}
                    </motion.tr>
                  );
                })}
              </motion.tbody>
            )}
          </table>
          {!list.loading && !list.error && rows.length > 0 && (
            <div className="flex flex-col gap-3 p-3 sm:p-4 lg:hidden">
              {rows.map((p) => {
                const checked = canManage && selected.includes(p.id);
                const margin = p.hargaJual - p.hargaModal;
                return (
                  <div key={p.id} className={cx('flex min-w-0 flex-col gap-3 rounded-2xl border bg-white p-3.5 shadow-2xs', checked ? 'border-primary-300 bg-primary-50/40' : 'border-surface-line')}>
                    <div className="flex items-start justify-between gap-3">
                      {canManage && (
                        <input type="checkbox" checked={checked} onChange={() => toggle(p.id)} className="mt-1 h-4 w-4 shrink-0 accent-primary-500" aria-label={`Pilih ${p.nama}`} />
                      )}
                      <ProductThumb product={p} className="h-11 w-11 shrink-0" />
                      <div className="min-w-0 flex-1 break-words">
                        <p className="text-[13.5px] font-bold leading-snug text-ink-900">{p.nama}</p>
                        <p className="text-[11.5px] text-ink-400">{p.kategori} · {p.kode}</p>
                      </div>
                      <div className="shrink-0">
                        {p.stok <= 0 ? (
                          <span className="badge bg-danger-50 text-danger-600 border border-danger-200/50">Habis</span>
                        ) : p.stok <= 5 ? (
                          <span className="badge bg-amber-50 text-amber-800 border border-amber-300/60 font-semibold">{numberId(p.stok)} (Menipis)</span>
                        ) : (
                          <span className="badge border border-surface-line bg-surface-muted font-semibold text-ink-900">{numberId(p.stok)} stok</span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-surface-line pt-2.5 text-[12px]">
                      <div className="min-w-0">
                        <p className="text-ink-400">Harga Modal</p>
                        <p className="font-semibold tabular-nums text-ink-700">{rupiah(p.hargaModal)}</p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-ink-400">Harga Jual</p>
                        <p className="font-bold tabular-nums text-ink-900">{rupiah(p.hargaJual)}</p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-ink-400">Margin / Laba</p>
                        <p className={cx('font-bold tabular-nums', margin >= 0 ? 'text-success-500' : 'text-danger-500')}>{rupiah(margin)}</p>
                      </div>
                    </div>
                    {canManage && (
                      <div className="flex items-center justify-end gap-2 border-t border-surface-line pt-2.5">
                        <button className="btn-outline min-h-[40px] flex-1 sm:flex-none" onClick={() => setForm({ open: true, product: p })}>
                          <Pencil size={15} /> Edit
                        </button>
                        <button className="btn-danger min-h-[40px] flex-1 sm:flex-none" onClick={() => setDel({ ids: [p.id], label: p.nama })}>
                          <Trash2 size={15} /> Hapus
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          {list.loading && <TableSkeleton rows={8} cols={6} />}
          {list.error && <ErrorState error={list.error} title="Daftar produk gagal dimuat" onRetry={list.reload} />}
          {!list.loading && !list.error && rows.length === 0 && (
            <EmptyState
              icon={term || category ? SearchX : Package}
              title={term || category ? 'Produk tidak ditemukan' : 'Belum ada produk'}
              message={term || category ? 'Coba kata kunci atau kategori lain.' : canManage ? 'Tambahkan produk pertama Anda untuk mulai mencatat transaksi.' : 'Belum ada produk yang tersedia di toko saat ini.'}
              action={canManage && !term && !category && <button className="btn-primary" onClick={() => setForm({ open: true, product: null })}><PackagePlus size={16} /> Tambah Produk</button>}
            />
          )}
        </div>
        {!list.error && <Pagination meta={list.data?.meta} onPage={setPage} noun="data" />}
      </motion.div>

      <Modal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        size="sm"
        title="Filter Produk"
        subtitle="Pilih kategori produk yang ingin ditampilkan."
        footer={
          <>
            <button type="button" className="btn-outline min-h-[42px] w-full sm:w-auto" onClick={resetFilter}>
              Reset
            </button>
            <button type="button" className="btn-primary min-h-[42px] w-full sm:w-auto" onClick={applyFilter}>
              Terapkan Filter
            </button>
          </>
        }
      >
        <div className="space-y-1.5">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-400">Kategori</p>
          {['', ...(cats.data || [])].map((c) => {
            const active = draftCategory === c;
            return (
              <button
                key={c || 'all'}
                type="button"
                onClick={() => setDraftCategory(c)}
                className={cx(
                  'flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors',
                  active
                    ? 'border-primary-300 bg-primary-50/70 text-primary-800'
                    : 'border-surface-line bg-white text-ink-700 hover:bg-surface-muted'
                )}
              >
                <span className="truncate">{c || 'Semua kategori'}</span>
                {active && <Check size={16} className="shrink-0 text-primary-600" />}
              </button>
            );
          })}
        </div>
      </Modal>

      <ProductForm open={form.open} product={form.product} categories={cats.data || []} onClose={() => setForm({ open: false, product: null })} onSaved={() => { setForm({ open: false, product: null }); refresh(); }} />
      <ConfirmDialog
        open={Boolean(del)}
        danger
        busy={deleting}
        title="Hapus produk?"
        message={`${del?.label ?? ''} akan dihapus dari daftar produk. Riwayat transaksi yang sudah tersimpan tidak terpengaruh.`}
        confirmLabel="Ya, Hapus"
        onClose={() => setDel(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
