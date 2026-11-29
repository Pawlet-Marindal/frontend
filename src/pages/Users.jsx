import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpDown, Eye, EyeOff, Pencil, Search, SearchX, Trash2, UserPlus, Users as UsersIcon, X } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { ConfirmDialog, Modal } from '../components/Modal';
import { Field } from '../components/Field';
import { EmptyState, ErrorState, Spinner, TableSkeleton } from '../components/States';
import { rowVariant, stagger } from '../components/motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce, useFetch } from '../hooks/hooks';
import { userService } from '../services/userService';
import { avatarColor, cx, dateShort, initials } from '../utils/format';

const EMPTY = { nama: '', email: '', role: 'Karyawan', status: 'Aktif', password: '' };

function UserForm({ open, user, onClose, onSaved }) {
  const toast = useToast();
  const editing = Boolean(user);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(user ? { nama: user.nama, email: user.email, role: user.role, status: user.status, password: '' } : EMPTY);
    setErrors({});
    setShow(false);
  }, [open, user]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.nama.trim()) errs.nama = 'Nama wajib diisi.';
    if (!form.email.trim()) errs.email = 'Email wajib diisi.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Format email tidak valid.';
    if (!editing && form.password.length < 8) errs.password = 'Password minimal 8 karakter.';
    if (editing && form.password && form.password.length < 8) errs.password = 'Password baru minimal 8 karakter.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const payload = { ...form, nama: form.nama.trim(), email: form.email.trim() };
      if (editing) await userService.update(user.id, payload);
      else await userService.create(payload);
      toast.success(editing ? 'Pengguna diperbarui' : 'Pengguna ditambahkan', payload.nama);
      onSaved();
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error('Pengguna gagal disimpan', err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={busy}
      title={editing ? 'Edit Pengguna' : 'Tambah Pengguna'}
      subtitle="Atur akun dan peran untuk karyawan atau pemilik."
      footer={
        <>
          <button type="button" className="btn-outline" onClick={onClose} disabled={busy}>Batal</button>
          <button type="submit" form="user-form" className="btn-primary" disabled={busy}>
            {busy && <Spinner size={16} />} {editing ? 'Simpan Perubahan' : 'Tambah Pengguna'}
          </button>
        </>
      }
    >
      <form id="user-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama Lengkap" htmlFor="uf-nama" error={errors.nama} className="sm:col-span-2">
          <input id="uf-nama" className={cx('input', errors.nama && 'input-error')} value={form.nama} onChange={(e) => set('nama', e.target.value)} autoFocus />
        </Field>
        <Field label="Email" htmlFor="uf-email" error={errors.email} className="sm:col-span-2">
          <input id="uf-email" type="email" className={cx('input', errors.email && 'input-error')} value={form.email} onChange={(e) => set('email', e.target.value)} />
        </Field>
        <Field label="Peran" htmlFor="uf-role" error={errors.role}>
          <select id="uf-role" className="input" value={form.role} onChange={(e) => set('role', e.target.value)}>
            <option value="Karyawan">Karyawan (kasir)</option>
            <option value="Pemilik">Pemilik Usaha</option>
          </select>
        </Field>
        <Field label="Status" htmlFor="uf-status">
          <select id="uf-status" className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
            <option value="Aktif">Aktif</option>
            <option value="Nonaktif">Nonaktif</option>
          </select>
        </Field>
        <Field label={editing ? 'Password Baru' : 'Password'} htmlFor="uf-pass" error={errors.password} hint={editing ? 'Kosongkan jika tidak ingin mengubah password.' : 'Minimal 8 karakter.'} className="sm:col-span-2">
          <div className="relative">
            <input id="uf-pass" type={show ? 'text' : 'password'} autoComplete="new-password" className={cx('input pr-11', errors.password && 'input-error')} value={form.password} onChange={(e) => set('password', e.target.value)} />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-ink-400 hover:bg-surface-muted" aria-label="Tampilkan password">
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </Field>
      </form>
    </Modal>
  );
}

export default function Users() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ open: false, user: null });
  const [del, setDel] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const term = useDebounce(search, 300);
  const { data, loading, error, reload } = useFetch(() => userService.list({ search: term }), [term]);
  const rows = data || [];

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await userService.remove(del.id);
      toast.success('Pengguna dihapus', del.nama);
      setDel(null);
      reload({ silent: true });
    } catch (e) {
      toast.error('Pengguna gagal dihapus', e.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Kelola Pengguna"
        subtitle="Atur akun karyawan dan pemilik yang dapat masuk ke aplikasi."
        actions={
          <button className="btn-primary" onClick={() => setForm({ open: true, user: null })}>
            <UserPlus size={16} /> Tambah Pengguna
          </button>
        }
      />

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-surface-line p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-2">
            <h2 className="text-[17px] font-bold text-ink-900">Semua Pengguna</h2>
            <span className="rounded-full border border-surface-line bg-surface-muted/80 px-2.5 py-0.5 text-xs font-semibold text-ink-500">
              {rows.length} akun
            </span>
          </div>
          <div className="relative sm:w-64">
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau email…"
              aria-label="Cari pengguna"
              className="input bg-surface-muted py-2 pl-9 pr-8 text-sm"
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
        </div>
        <div className="overflow-x-auto">
          <table className="hidden w-full min-w-[700px] lg:table">
            <thead className="bg-surface-muted/60">
              <tr>
                {[
                  { label: 'Pengguna', align: 'text-left' },
                  { label: 'Peran', align: 'text-left' },
                  { label: 'Status', align: 'text-left' },
                  { label: 'Dibuat', align: 'text-left' },
                  { label: 'Aksi', align: 'text-right' },
                ].map((h) => (
                  <th key={h.label} className={cx('th', h.align)}>
                    <span className={cx('inline-flex items-center gap-1.5', h.align === 'text-right' && 'justify-end')}>
                      {h.label}
                      {h.label !== 'Aksi' && <ArrowUpDown size={11} className="text-ink-400" />}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            {!loading && !error && rows.length > 0 && (
              <motion.tbody key={term} variants={stagger(0.035, 0)} initial="hidden" animate="show" className="divide-y divide-surface-line">
                {rows.map((u) => (
                  <motion.tr key={u.id} variants={rowVariant} className="transition-colors hover:bg-surface-muted/50">
                    <td className="td">
                      <div className="flex items-center gap-3">
                        {u.avatar ? (
                          <img src={u.avatar} alt={u.nama} className="h-9 w-9 shrink-0 rounded-full border border-surface-line object-cover" />
                        ) : (
                          <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-full text-[12px] font-bold tracking-wider shadow-2xs', avatarColor(u.nama))}>
                            {initials(u.nama)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-ink-900">
                            {u.nama}
                            {u.id === me.id && <span className="ml-1.5 rounded bg-primary-100 px-1.5 py-0.2 text-[10.5px] font-bold text-primary-800">Anda</span>}
                          </p>
                          <p className="truncate text-xs text-ink-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td whitespace-nowrap">
                      <span className="rounded-md border border-surface-line/80 bg-white px-2.5 py-1 text-xs font-semibold text-ink-700 shadow-2xs">
                        {u.role === 'Pemilik' ? 'Pemilik Usaha' : 'Karyawan'}
                      </span>
                    </td>
                    <td className="td whitespace-nowrap">
                      <span
                        className={cx(
                          'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                          u.status === 'Aktif'
                            ? 'border-emerald-200/50 bg-emerald-50 text-emerald-700'
                            : 'border-surface-line bg-surface-muted text-ink-500'
                        )}
                      >
                        <span className={cx('h-1.5 w-1.5 rounded-full', u.status === 'Aktif' ? 'bg-emerald-500' : 'bg-ink-400')} />
                        {u.status}
                      </span>
                    </td>
                    <td className="td whitespace-nowrap text-xs font-medium tabular-nums text-ink-500">{dateShort(u.createdAt)}</td>
                    <td className="td text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setForm({ open: true, user: u })} className="grid h-8 w-8 place-items-center rounded-lg border border-surface-line text-ink-500 transition hover:bg-surface-muted hover:text-ink-900" aria-label={`Edit ${u.nama}`}>
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => setDel(u)} disabled={u.id === me.id} title={u.id === me.id ? 'Tidak dapat menghapus akun sendiri' : undefined} className="grid h-8 w-8 place-items-center rounded-lg border border-surface-line text-danger-500 transition hover:bg-danger-50 disabled:cursor-not-allowed disabled:opacity-40" aria-label={`Hapus ${u.nama}`}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </motion.tbody>
            )}
          </table>
          {!loading && !error && rows.length > 0 && (
            <div className="flex min-w-0 flex-col gap-3 p-3 sm:p-4 lg:hidden">
              {rows.map((u) => (
                <div key={u.id} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-surface-line bg-white p-3.5 shadow-2xs">
                  <div className="flex items-start gap-3">
                    {u.avatar ? (
                      <img src={u.avatar} alt={u.nama} className="h-10 w-10 shrink-0 rounded-full border border-surface-line object-cover" />
                    ) : (
                      <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-full text-[12px] font-bold tracking-wider shadow-2xs', avatarColor(u.nama))}>{initials(u.nama)}</span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-bold text-ink-900">
                        {u.nama}
                        {u.id === me.id && <span className="ml-1.5 rounded bg-primary-100 px-1.5 text-[10.5px] font-bold text-primary-800">Anda</span>}
                      </p>
                      <p className="break-all text-xs text-ink-400">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t border-surface-line pt-2.5">
                    <span className="rounded-md border border-surface-line/80 bg-white px-2.5 py-1 text-xs font-semibold text-ink-700 shadow-2xs">{u.role === 'Pemilik' ? 'Pemilik Usaha' : 'Karyawan'}</span>
                    <span className={cx('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold', u.status === 'Aktif' ? 'border-emerald-200/50 bg-emerald-50 text-emerald-700' : 'border-surface-line bg-surface-muted text-ink-500')}>
                      <span className={cx('h-1.5 w-1.5 rounded-full', u.status === 'Aktif' ? 'bg-emerald-500' : 'bg-ink-400')} />
                      {u.status}
                    </span>
                    <span className="text-xs font-medium text-ink-500">Dibuat {dateShort(u.createdAt)}</span>
                  </div>
                  <div className="flex items-center justify-end gap-2 border-t border-surface-line pt-2.5">
                    <button className="btn-outline min-h-[40px] flex-1 sm:flex-none" onClick={() => setForm({ open: true, user: u })}>
                      <Pencil size={15} /> Edit
                    </button>
                    <button className="btn-danger min-h-[40px] flex-1 disabled:opacity-40 sm:flex-none" disabled={u.id === me.id} onClick={() => setDel(u)}>
                      <Trash2 size={15} /> Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {loading && <TableSkeleton rows={4} cols={5} />}
          {error && (
            <ErrorState
              error={error.status === 404 ? { message: 'Endpoint manajemen pengguna (/api/v1/users) belum tersedia pada server Back-End.' } : error}
              title={error.status === 404 ? 'Manajemen pengguna belum tersedia' : 'Daftar pengguna gagal dimuat'}
              onRetry={reload}
            />
          )}
          {!loading && !error && rows.length === 0 && <EmptyState icon={term ? SearchX : UsersIcon} title={term ? 'Pengguna tidak ditemukan' : 'Belum ada pengguna'} message={term ? 'Coba kata kunci lain.' : 'Tambahkan akun karyawan agar dapat mencatat transaksi.'} />}
        </div>
      </motion.div>

      <UserForm open={form.open} user={form.user} onClose={() => setForm({ open: false, user: null })} onSaved={() => { setForm({ open: false, user: null }); reload({ silent: true }); }} />
      <ConfirmDialog open={Boolean(del)} danger busy={deleting} title="Hapus pengguna?" message={`Akun ${del?.nama ?? ''} akan dihapus dan tidak dapat masuk lagi. Riwayat transaksi tetap tersimpan.`} confirmLabel="Ya, Hapus" onClose={() => setDel(null)} onConfirm={confirmDelete} />
    </>
  );
}
