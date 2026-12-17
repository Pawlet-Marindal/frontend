import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { CheckCircle2, ChevronLeft, ChevronRight, Minus, PackageSearch, Plus, Search, ShoppingBasket, Trash2, X } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ProductThumb from '../components/ProductThumb';
import { ConfirmDialog, Modal } from '../components/Modal';
import { EmptyState, ErrorState, Skeleton, Spinner } from '../components/States';
import { easeOutExpo, rowVariant, spring, stagger } from '../components/motion';
import { usePrefs } from '../context/PrefsContext';
import { useToast } from '../context/ToastContext';
import { useDebounce, useFetch, useMediaQuery } from '../hooks/hooks';
import { productService } from '../services/productService';
import { transactionService } from '../services/transactionService';
import { calcCart, validateQty } from '../utils/calc';
import { cx, numberId, rupiah } from '../utils/format';

const parseQty = (raw) => {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : 0;
};

function Stepper({ value, onMinus, onPlus, plusDisabled, minusDisabled, filled = false }) {
  const btn = filled ? 'text-white hover:bg-white/20' : 'text-ink-700 hover:bg-white';
  return (
    <div className={cx('flex items-center justify-between rounded-lg', filled ? 'bg-brand-orange text-white' : 'bg-surface-muted')}>
      <button onClick={onMinus} disabled={minusDisabled} className={cx('grid h-10 w-10 place-items-center rounded-lg transition disabled:opacity-40 lg:h-9 lg:w-9', btn)} aria-label="Kurangi">
        <Minus size={15} />
      </button>
      <span className="text-sm font-bold tabular-nums">{value}</span>
      <button onClick={onPlus} disabled={plusDisabled} className={cx('grid h-10 w-10 place-items-center rounded-lg transition disabled:opacity-40 lg:h-9 lg:w-9', btn)} aria-label="Tambah">
        <Plus size={15} />
      </button>
    </div>
  );
}

function ProductCard({ p, qty, onAdd, onInc, onDec }) {
  const soldOut = p.stok <= 0;
  const lowStock = !soldOut && p.stok <= 5;
  const n = parseQty(qty);
  return (
    <motion.div
      variants={rowVariant}
      whileHover={{ y: -3 }}
      className={cx(
        'card flex flex-col p-3 transition-all hover:shadow-md sm:p-3.5',
        soldOut && 'opacity-65'
      )}
    >
      <div className="relative">
        <span
          className={cx(
            'absolute left-0 top-0 z-10 rounded-md px-2 py-0.5 text-[11px] font-semibold shadow-xs',
            soldOut
              ? 'bg-danger-50 text-danger-600 border border-danger-200/50'
              : lowStock
              ? 'bg-amber-100 text-amber-900 border border-amber-300/60'
              : 'bg-[#FFE29A] text-[#8A5A00]'
          )}
        >
          {soldOut ? 'Habis' : lowStock ? `Sisa ${numberId(p.stok)} Stok` : `${numberId(p.stok)} Stok`}
        </span>
        <ProductThumb product={p} className="mt-5 aspect-[4/3] w-full rounded-xl" iconSize={46} />
      </div>
      <p className="mt-2.5 line-clamp-2 text-[13.5px] font-bold leading-snug text-ink-900 sm:mt-3 sm:text-[14px]">{p.nama}</p>
      <p className="mt-1 text-[13px] font-semibold tabular-nums text-ink-700">{rupiah(p.hargaJual)}</p>
      <div className="mt-auto pt-3">
        {qty === undefined ? (
          <motion.button
            whileTap={{ scale: 0.97 }}
            disabled={soldOut}
            onClick={onAdd}
            className="btn-outline-primary w-full rounded-xl py-2 text-[13px]"
          >
            <Plus size={14} /> Keranjang
          </motion.button>
        ) : (
          <Stepper filled value={n || qty || 0} onMinus={onDec} onPlus={onInc} plusDisabled={n >= p.stok} />
        )}
      </div>
    </motion.div>
  );
}

function CartPanel({ lines, errors, totals, saving, onQty, onInc, onDec, onRemove, onClear, onSave, serverErrors }) {
  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex shrink-0 items-center justify-between border-b border-surface-line bg-white px-5 py-4">
        <h2 className="text-[16px] font-bold text-ink-900">Detail Transaksi</h2>
        {lines.length > 0 && (
          <button onClick={onClear} className="rounded-lg p-1.5 text-ink-400 transition hover:bg-surface-muted hover:text-ink-900" aria-label="Kosongkan keranjang">
            <X size={18} />
          </button>
        )}
      </div>

      <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto px-5 py-3">
        {lines.length === 0 ? (
          <EmptyState icon={ShoppingBasket} title="Keranjang masih kosong" message="Pilih produk di samping lalu tekan “Keranjang” untuk memulai transaksi." />
        ) : (
          <AnimatePresence initial={false}>
            {lines.map(({ product: p, qty }) => {
              const err = errors[p.id] || serverErrors[p.id];
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2, ease: easeOutExpo }}
                >
                  <div className="flex gap-3 py-3">
                    <ProductThumb product={p} className="h-14 w-14" iconSize={24} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-bold text-ink-900">{p.nama}</p>
                      <p className="text-[12.5px] text-ink-500">{rupiah(p.hargaJual)}</p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <div className="flex items-center rounded-lg bg-surface-muted">
                          <button onClick={() => onDec(p)} className="grid h-8 w-8 place-items-center text-ink-700 hover:text-primary-600" aria-label="Kurangi">
                            <Minus size={13} />
                          </button>
                          <input
                            inputMode="numeric"
                            aria-label={`Jumlah ${p.nama}`}
                            value={qty}
                            onChange={(e) => onQty(p, e.target.value)}
                            className={cx('h-8 w-11 bg-transparent text-center text-[13px] font-bold outline-none', err && 'text-danger-500')}
                          />
                          <button onClick={() => onInc(p)} disabled={parseQty(qty) >= p.stok} className="grid h-8 w-8 place-items-center text-ink-700 hover:text-primary-600 disabled:opacity-40" aria-label="Tambah">
                            <Plus size={13} />
                          </button>
                        </div>
                        <span className="text-xs text-ink-400">× {rupiah(p.hargaJual)}</span>
                      </div>
                      {err && <p className="mt-1 text-xs font-semibold text-danger-500" role="alert">{err}</p>}
                    </div>
                    <button onClick={() => onRemove(p)} className="self-start rounded-lg p-1.5 text-danger-500 transition hover:bg-danger-50" aria-label={`Hapus ${p.nama}`}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="h-px bg-surface-line" />
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      <div className="shrink-0 space-y-2.5 border-t border-surface-line bg-surface-muted/60 px-5 py-4">
        <Row label="Subtotal" value={rupiah(totals.penjualan)} />
        <Row label="Total Modal (Capital)" value={rupiah(totals.modal)} muted />
        <Row label="Total Keuntungan (Profit)" value={`+ ${rupiah(totals.keuntungan)}`} tone="text-success-500" muted />
        <div className="flex items-end justify-between border-t border-surface-line pt-3">
          <span className="text-[15px] font-bold text-ink-900">Total</span>
          <motion.span key={totals.penjualan} initial={{ scale: 1.08, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} className="text-[24px] font-bold tracking-tight leading-none text-brand-orange">
            {rupiah(totals.penjualan)}
          </motion.span>
        </div>
        <motion.button whileTap={{ scale: 0.98 }} onClick={onSave} disabled={saving || lines.length === 0} className="btn-accent mt-1 w-full py-3 text-[15px]">
          {saving ? <Spinner size={17} /> : <CheckCircle2 size={17} />} {saving ? 'Menyimpan…' : 'Simpan Transaksi'}
        </motion.button>
        {lines.length === 0 && <p className="text-center text-xs text-ink-400">Pilih minimal satu produk untuk menyimpan.</p>}
      </div>
    </div>
  );
}

const Row = ({ label, value, tone = 'text-ink-700', muted }) => (
  <div className="flex items-center justify-between gap-2 text-[13px]">
    <span className={cx('min-w-0', muted ? 'italic text-ink-500' : 'text-ink-500')}>{label}</span>
    <span className={cx('shrink-0 font-semibold tabular-nums', tone)}>{value}</span>
  </div>
);

export default function Cashier() {
  const toast = useToast();
  const { prefs } = usePrefs();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const { data, loading, error, reload } = useFetch(() => productService.list({ limit: 'all' }), []);
  const categories = useFetch(() => productService.categories(), []);

  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 9;
  const term = useDebounce(search, 200).trim().toLowerCase();

  useEffect(() => {
    setPage(1);
  }, [category, term]);
  const [cart, setCart] = useState({}); // { productId: "qty" }
  const [sheet, setSheet] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [saved, setSaved] = useState(null);

  const products = data?.data || [];
  const byId = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);

  const lines = useMemo(
    () => Object.entries(cart).filter(([id]) => byId[id]).map(([id, qty]) => ({ product: byId[id], qty })),
    [cart, byId]
  );
  const errors = useMemo(() => {
    const e = {};
    lines.forEach(({ product, qty }) => {
      const m = validateQty(qty, product.stok);
      if (m) e[product.id] = m;
    });
    return e;
  }, [lines]);
  const totals = useMemo(() => calcCart(lines.map((l) => ({ product: l.product, qty: errors[l.product.id] ? 0 : Number(l.qty) }))), [lines, errors]);
  const itemCount = lines.length;

  const visible = useMemo(
    () => products.filter((p) => (!category || p.kategori === category) && (!term || p.nama.toLowerCase().includes(term))),
    [products, category, term]
  );

  const totalPages = Math.ceil(visible.length / PAGE_SIZE) || 1;
  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return visible.slice(start, start + PAGE_SIZE);
  }, [visible, page, PAGE_SIZE]);

  const tabs = ['Semua Produk', ...(categories.data || [...new Set(products.map((p) => p.kategori))])];

  const clearServer = (id) => setServerErrors((s) => (s[id] ? { ...s, [id]: undefined } : s));
  const add = (p) => setCart((c) => ({ ...c, [p.id]: '1' }));
  const inc = (p) => {
    clearServer(p.id);
    setCart((c) => ({ ...c, [p.id]: String(Math.min(p.stok, parseQty(c[p.id]) + 1)) }));
  };
  const dec = (p) => {
    clearServer(p.id);
    setCart((c) => {
      const n = parseQty(c[p.id]);
      if (n <= 1 && c[p.id] !== '' && c[p.id] !== '0') {
        const { [p.id]: _drop, ...rest } = c;
        return rest;
      }
      return { ...c, [p.id]: String(Math.max(1, n - 1)) };
    });
  };
  const setQty = (p, raw) => {
    clearServer(p.id);
    setCart((c) => ({ ...c, [p.id]: raw.replace(/\D/g, '').slice(0, 5) }));
  };
  const remove = (p) =>
    setCart((c) => {
      const { [p.id]: _drop, ...rest } = c;
      return rest;
    });

  const trySave = () => {
    if (!lines.length) return toast.error('Keranjang kosong', 'Pilih minimal satu produk terlebih dahulu.');
    if (Object.keys(errors).length) return toast.error('Jumlah belum valid', Object.values(errors)[0]);
    if (prefs.confirmBeforeSave) setConfirmSave(true);
    else save();
  };

  const save = async () => {
    setConfirmSave(false);
    setSaving(true);
    setServerErrors({});
    try {
      const trx = await transactionService.create(lines.map((l) => ({ productId: l.product.id, qty: Number(l.qty) })));
      setSaved(trx);
      setCart({});
      setSheet(false);
      toast.success('Transaksi tersimpan', `#${trx.id} — ${rupiah(trx.totalPenjualan)}`);
      reload({ silent: true });
    } catch (e) {
      if (e.errors) setServerErrors(e.errors);
      toast.error('Transaksi gagal disimpan', e.message);
      if (e.status === 404 || e.status === 422) reload({ silent: true });
    } finally {
      setSaving(false);
    }
  };

  const panel = (
    <CartPanel
      lines={lines}
      errors={errors}
      serverErrors={serverErrors}
      totals={totals}
      saving={saving}
      onQty={setQty}
      onInc={inc}
      onDec={dec}
      onRemove={remove}
      onClear={() => setConfirmClear(true)}
      onSave={trySave}
    />
  );

  return (
    <>
      <PageHeader title="Transaksi Baru" subtitle="Pilih produk untuk disimpan menjadi transaksi baru" />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_370px]">
        <div className="min-w-0">
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama produk…"
              aria-label="Cari nama produk"
              className="input rounded-xl py-3 pl-11 pr-10"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-400 hover:bg-surface-muted hover:text-ink-700"
                aria-label="Hapus kata kunci pencarian"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <LayoutGroup id="cashier-tabs">
            <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist">
              {tabs.map((t, i) => {
                const value = i === 0 ? '' : t;
                const active = category === value;
                return (
                  <button key={t} role="tab" aria-selected={active} onClick={() => setCategory(value)} className={cx('relative shrink-0 rounded-lg border px-3.5 py-1.5 text-[13px] font-semibold transition-colors', active ? 'border-transparent text-white' : 'border-surface-line bg-white text-ink-700 hover:bg-surface-muted')}>
                    {active && <motion.span layoutId="cashier-tab" className="absolute inset-0 rounded-lg bg-ink-900" transition={spring} />}
                    <span className="relative z-10">{t}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          <div className="mt-5">
            {loading ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-[270px]" />
                ))}
              </div>
            ) : error ? (
              <div className="card">
                <ErrorState error={error} title="Produk gagal dimuat" onRetry={reload} />
              </div>
            ) : visible.length === 0 ? (
              <div className="card">
                <EmptyState icon={PackageSearch} title="Produk tidak ditemukan" message={products.length ? 'Coba kata kunci atau kategori lain.' : 'Belum ada produk. Tambahkan produk di menu Daftar Produk.'} action={!products.length && <Link to="/produk" className="btn-primary">Ke Daftar Produk</Link>} />
              </div>
            ) : (
              <>
                <motion.div key={`${category}-${term}-${page}`} variants={stagger(0.03, 0)} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                  {paginated.map((p) => (
                    <ProductCard key={p.id} p={p} qty={cart[p.id]} onAdd={() => add(p)} onInc={() => inc(p)} onDec={() => dec(p)} />
                  ))}
                </motion.div>

                {visible.length > PAGE_SIZE && (
                  <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl border border-surface-line bg-white px-4 py-3 sm:flex-row">
                    <p className="text-xs font-medium text-ink-500">
                      <span className="font-semibold text-ink-700">{(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, visible.length)}</span> dari <span className="font-semibold text-ink-900">{visible.length}</span> produk
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center rounded-lg border border-surface-line bg-white shadow-2xs">
                        <button
                          disabled={page <= 1}
                          onClick={() => setPage((p) => p - 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-l-lg border-r border-surface-line text-ink-600 transition hover:bg-surface-muted disabled:opacity-30 disabled:hover:bg-transparent"
                          aria-label="Halaman sebelumnya"
                        >
                          <ChevronLeft size={15} />
                        </button>
                        <button
                          disabled={page >= totalPages}
                          onClick={() => setPage((p) => p + 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-r-lg text-ink-600 transition hover:bg-surface-muted disabled:opacity-30 disabled:hover:bg-transparent"
                          aria-label="Halaman berikutnya"
                        >
                          <ChevronRight size={15} />
                        </button>
                      </div>
                      <span className="text-xs font-medium text-ink-600">
                        Halaman {page} dari {totalPages}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {isDesktop && (
          <aside className="card sticky top-[80px] h-[calc(100vh-104px)] overflow-hidden flex flex-col shadow-card">
            {panel}
          </aside>
        )}
      </div>

      {/* Mobile: bar keranjang + bottom sheet */}
      {!isDesktop && (
        <AnimatePresence>
          {itemCount > 0 && (
            <motion.div initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }} className="fixed inset-x-3 bottom-3 z-30">
              <button onClick={() => setSheet(true)} className="flex w-full items-center justify-between rounded-2xl bg-ink-900 px-4 py-3.5 text-white shadow-pop">
                <span className="flex items-center gap-2.5 text-sm font-bold">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-orange">
                    <ShoppingBasket size={17} />
                  </span>
                  {itemCount} produk · {numberId(totals.itemCount)} item
                </span>
                <span className="text-[15px] font-bold">{rupiah(totals.penjualan)}</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      )}
      {!isDesktop && (
        <Modal open={sheet} onClose={() => setSheet(false)} title="Keranjang">
          <div className="-mx-5 -my-5 sm:-mx-6">{panel}</div>
        </Modal>
      )}

      <ConfirmDialog open={confirmClear} danger title="Kosongkan keranjang?" message="Semua produk yang sudah dipilih akan dihapus dari transaksi ini." confirmLabel="Ya, Kosongkan" onClose={() => setConfirmClear(false)} onConfirm={() => { setCart({}); setConfirmClear(false); }} />
      <ConfirmDialog open={confirmSave} title="Simpan transaksi?" message={`Transaksi senilai ${rupiah(totals.penjualan)} akan disimpan dan stok produk berkurang otomatis.`} confirmLabel="Ya, Simpan" onClose={() => setConfirmSave(false)} onConfirm={save} />

      <Modal
        open={Boolean(saved)}
        onClose={() => setSaved(null)}
        size="sm"
        title="Transaksi Berhasil Disimpan"
        footer={
          <>
            <Link to={`/riwayat-transaksi?q=${saved?.id}`} className="btn-outline">Lihat Riwayat</Link>
            <button className="btn-primary" onClick={() => setSaved(null)}>Transaksi Baru</button>
          </>
        }
      >
        {saved && (
          <div className="text-center">
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 18 }} className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-success-50 text-success-500">
              <CheckCircle2 size={30} />
            </motion.span>
            <p className="text-sm font-bold text-primary-600">#{saved.id}</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-ink-900">{rupiah(saved.totalPenjualan)}</p>
            <div className="mt-4 space-y-2 rounded-xl bg-surface-muted p-3.5 text-left text-[13px]">
              <Row label="Total Modal" value={rupiah(saved.totalModal)} />
              <Row label="Keuntungan" value={rupiah(saved.keuntungan)} tone="text-success-500" />
              <Row label="Jumlah item" value={numberId(saved.items.reduce((s, i) => s + i.qty, 0))} />
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
