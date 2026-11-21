import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCheck, ChevronDown, CircleCheck, Info, LogOut, Menu, Package, Receipt, Search, Settings, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useClickOutside, useDebounce } from '../hooks/hooks';
import { productService } from '../services/productService';
import { transactionService } from '../services/transactionService';
import { avatarColor, cx, initials, rupiah } from '../utils/format';
import { roleLabel } from './nav';
import { ErrorState, Spinner } from '../components/States';

const timeAgo = (iso) => {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Baru saja';
  if (m < 60) return `${m} menit lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.floor(h / 24);
  return `${d} hari lalu`;
};

const popVariants = {
  hidden: { opacity: 0, y: -8, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 420, damping: 30 } },
  exit: { opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.12 } },
};

/* ---------- Pencarian global ---------- */
function GlobalSearch() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [state, setState] = useState({ loading: false, error: null, products: [], trx: [] });
  const ref = useRef(null);
  const navigate = useNavigate();
  const term = useDebounce(q.trim(), 300);
  useClickOutside(ref, () => setOpen(false), open);

  useEffect(() => {
    if (term.length < 2) {
      setState({ loading: false, error: null, products: [], trx: [] });
      return undefined;
    }
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    Promise.all([productService.list({ search: term, limit: 4 }), transactionService.list({ search: term, limit: 4 })])
      .then(([p, t]) => alive && setState({ loading: false, error: null, products: p.data, trx: t.data }))
      .catch((error) => alive && setState({ loading: false, error, products: [], trx: [] }));
    return () => {
      alive = false;
    };
  }, [term]);

  const go = (to) => {
    setOpen(false);
    setQ('');
    navigate(to);
  };
  const empty = !state.loading && !state.error && !state.products.length && !state.trx.length;

  return (
    <div ref={ref} className="relative hidden max-w-[300px] flex-1 sm:block">
      <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Cari produk atau ID struk…"
        aria-label="Pencarian"
        className="w-full rounded-xl border border-transparent bg-surface-muted py-2 pl-10 pr-8 text-sm outline-none transition placeholder:text-ink-400 focus:border-primary-300 focus:bg-white focus:ring-4 focus:ring-primary-100"
      />
      {q && (
        <button
          onClick={() => {
            setQ('');
            setOpen(false);
          }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-ink-400 hover:bg-surface-line hover:text-ink-700"
          aria-label="Hapus pencarian"
        >
          <X size={13} />
        </button>
      )}
      <AnimatePresence>
        {open && term.length >= 2 && (
          <motion.div variants={popVariants} initial="hidden" animate="show" exit="exit" className="absolute left-0 top-full z-50 mt-2 w-[360px] overflow-hidden rounded-2xl border border-surface-line bg-white shadow-pop">
            {state.loading && (
              <div className="flex items-center gap-2 px-4 py-4 text-sm text-ink-500">
                <Spinner size={16} /> Mencari…
              </div>
            )}
            {state.error && <ErrorState compact error={state.error} title="Pencarian gagal" />}
            {empty && <p className="px-4 py-5 text-center text-sm text-ink-500">Tidak ada hasil untuk “{term}”.</p>}
            {state.products.length > 0 && (
              <div className="p-2">
                <p className="px-2 pb-1 pt-1 text-[11px] font-bold uppercase tracking-wide text-ink-400">Produk</p>
                {state.products.map((p) => (
                  <button key={p.id} onClick={() => go(`/produk?q=${encodeURIComponent(p.nama)}`)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-surface-muted">
                    <Package size={16} className="text-primary-500" />
                    <span className="flex-1 truncate text-sm font-semibold text-ink-900">{p.nama}</span>
                    <span className="text-xs text-ink-500">{rupiah(p.hargaJual)}</span>
                  </button>
                ))}
              </div>
            )}
            {state.trx.length > 0 && (
              <div className="border-t border-surface-line p-2">
                <p className="px-2 pb-1 pt-1 text-[11px] font-bold uppercase tracking-wide text-ink-400">Transaksi</p>
                {state.trx.map((t) => (
                  <button key={t.id} onClick={() => go(`/riwayat-transaksi?q=${encodeURIComponent(t.id)}`)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-surface-muted">
                    <Receipt size={16} className="text-primary-500" />
                    <span className="flex-1 text-sm font-bold text-primary-600">#{t.id}</span>
                    <span className="text-xs text-ink-500">{rupiah(t.totalPenjualan)}</span>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Modal/Popover Notifikasi ---------- */
function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { items, unread, loading, error, reload, markRead, markAllRead } = useNotifications();
  useClickOutside(ref, () => setOpen(false), open);

  return (
    <div ref={ref} className="relative">
      <motion.button
        whileTap={{ scale: 0.92 }}
        onClick={() => {
          setOpen((o) => !o);
          if (!open) reload();
        }}
        className="relative grid h-10 w-10 place-items-center rounded-xl bg-surface-muted text-ink-700 transition hover:bg-primary-50 hover:text-primary-600"
        aria-label="Notifikasi"
        aria-expanded={open}
      >
        <Bell size={19} />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-danger-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            variants={popVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            className="fixed inset-x-3 top-[72px] z-50 overflow-hidden rounded-2xl border border-surface-line bg-white shadow-pop sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[390px]"
          >
            <div className="flex items-center justify-between border-b border-surface-line px-4 py-3.5">
              <div>
                <h4 className="text-[15px] font-bold text-ink-900">Notifikasi</h4>
                <p className="text-xs text-ink-500">{unread > 0 ? `${unread} belum dibaca` : 'Semua sudah dibaca'}</p>
              </div>
              <button disabled={unread === 0} onClick={markAllRead} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-primary-600 hover:bg-primary-50 disabled:opacity-40">
                <CheckCheck size={14} /> Tandai dibaca
              </button>
            </div>
            <div className="max-h-[380px] overflow-y-auto">
              {error && <ErrorState compact error={error} title="Notifikasi gagal dimuat" onRetry={reload} />}
              {loading && !items.length && (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-ink-500">
                  <Spinner size={16} /> Memuat…
                </div>
              )}
              {!loading && !error && items.length === 0 && (
                <div className="px-6 py-10 text-center">
                  <Bell className="mx-auto mb-2 text-ink-300" />
                  <p className="text-sm font-bold text-ink-900">Belum ada notifikasi</p>
                  <p className="text-[13px] text-ink-500">Aktivitas penting toko akan muncul di sini.</p>
                </div>
              )}
              {items.map((n) => (
                <button key={n.id} onClick={() => markRead(n.id)} className={cx('flex w-full gap-3 border-b border-surface-line px-4 py-3.5 text-left transition last:border-0 hover:bg-surface-muted', !n.read && 'bg-primary-50/50')}>
                  <span className={cx('mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl', n.type === 'success' ? 'bg-success-50 text-success-500' : 'bg-primary-50 text-primary-600')}>
                    {n.type === 'success' ? <CircleCheck size={18} /> : <Info size={18} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[13.5px] font-bold text-ink-900">{n.title}</span>
                      {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-500" />}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-ink-500">{n.message}</span>
                    <span className="mt-1 block text-[11.5px] font-semibold text-ink-400">{timeAgo(n.createdAt)}</span>
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Menu pengguna ---------- */
function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  useClickOutside(ref, () => setOpen(false), open);

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-3 rounded-xl px-1.5 py-1 transition hover:bg-surface-muted" aria-expanded={open}>
        {user.avatar ? (
          <img src={user.avatar} alt={user.nama} className="h-10 w-10 rounded-full object-cover border border-surface-line shadow-xs" />
        ) : (
          <span className={cx('grid h-10 w-10 place-items-center rounded-full text-sm font-bold text-white shadow-xs', avatarColor(user.nama))}>
            {initials(user.nama)}
          </span>
        )}
        <span className="hidden text-left leading-tight md:block">
          <span className="block text-[13px] font-bold text-ink-900">{user.nama}</span>
          <span className="block text-[11.5px] text-ink-500">{roleLabel(user.role)}</span>
        </span>
        <ChevronDown size={15} className={cx('hidden text-ink-400 transition md:block', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div variants={popVariants} initial="hidden" animate="show" exit="exit" className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-surface-line bg-white p-1.5 shadow-pop">
            <div className="flex items-center gap-3 px-3 pb-2 pt-2.5">
              {user.avatar ? (
                <img src={user.avatar} alt={user.nama} className="h-9 w-9 rounded-full object-cover border border-surface-line" />
              ) : (
                <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold text-white', avatarColor(user.nama))}>
                  {initials(user.nama)}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-ink-900">{user.nama}</p>
                <p className="truncate text-xs text-ink-500">{user.email}</p>
              </div>
            </div>
            <div className="my-1 h-px bg-surface-line" />
            <Link to="/pengaturan" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-ink-700 hover:bg-surface-muted">
              <Settings size={16} /> Pengaturan
            </Link>
            <button
              onClick={async () => {
                await logout();
                navigate('/login', { replace: true });
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-danger-500 hover:bg-danger-50"
            >
              <LogOut size={16} /> Keluar
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Topbar({ onToggleSidebar }) {
  return (
    <header className="sticky top-0 z-30 flex h-[65px] items-center gap-3 border-b border-surface-line bg-white/85 px-4 backdrop-blur-md sm:px-6">
      <button onClick={onToggleSidebar} className="grid h-10 w-10 place-items-center rounded-xl text-ink-700 transition hover:bg-surface-muted" aria-label="Buka atau tutup menu">
        <Menu size={20} />
      </button>
      <GlobalSearch />
      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <NotificationMenu />
        <UserMenu />
      </div>
    </header>
  );
}
