import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, Settings } from 'lucide-react';
import Logo from '../components/Logo';
import { ConfirmDialog } from '../components/Modal';
import { spring } from '../components/motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cx } from '../utils/format';
import { NAV_ITEMS } from './nav';

function NavItem({ item, collapsed, onNavigate }) {
  return (
    <NavLink to={item.to} onClick={onNavigate} title={collapsed ? item.label : undefined} className="relative block rounded-xl outline-none">
      {({ isActive }) => (
        <motion.div whileTap={{ scale: 0.97 }} className="relative">
          {isActive && (
            <motion.span
              layoutId="sidebar-active-pill"
              className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#FFA022] to-primary-400 shadow-[0px_5px_10px_-1px_rgba(0,_0,_0,_0.1)]"
              transition={spring}
            />
          )}
          <span
            className={cx(
              'relative z-10 flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-semibold transition-colors',
              collapsed && 'justify-center px-0',
              isActive ? 'text-white' : 'text-ink-500 hover:bg-surface-muted hover:text-ink-900'
            )}
          >
            <item.icon size={20} strokeWidth={isActive ? 2.2 : 1.8} className="shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </span>
        </motion.div>
      )}
    </NavLink>
  );
}

export default function SidebarContent({ collapsed = false, onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const items = NAV_ITEMS.filter((i) => i.roles.includes(user?.role));

  const doLogout = async () => {
    setBusy(true);
    await logout();
    setBusy(false);
    setConfirm(false);
    toast.info('Anda telah keluar', 'Sampai jumpa lagi!');
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-full flex-col">
      <div className={cx('flex h-[65px] shrink-0 items-center border-b border-surface-line', collapsed ? 'justify-center' : 'px-5')}>
        <Logo size={30} textSize={18} textClassName="-mt-1" collapsed={collapsed} />
      </div>

      <nav data-lenis-prevent className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Navigasi utama">
        {items.map((item) => (
          <NavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="space-y-1 border-t border-surface-line px-3 py-4">
        <NavItem item={{ to: '/pengaturan', label: 'Pengaturan', icon: Settings }} collapsed={collapsed} onNavigate={onNavigate} />
        <button
          onClick={() => setConfirm(true)}
          title={collapsed ? 'Keluar' : undefined}
          className={cx(
            'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold text-danger-500 transition-colors hover:bg-danger-50',
            collapsed && 'justify-center px-0'
          )}
        >
          <LogOut size={20} strokeWidth={1.8} className="shrink-0" />
          {!collapsed && 'Keluar'}
        </button>
      </div>

      <ConfirmDialog
        open={confirm}
        danger
        busy={busy}
        title="Keluar dari Pawlet?"
        message="Anda perlu masuk kembali untuk mengakses aplikasi. Transaksi yang belum disimpan di kasir akan hilang."
        confirmLabel="Ya, Keluar"
        onConfirm={doLogout}
        onClose={() => setConfirm(false)}
      />
    </div>
  );
}
