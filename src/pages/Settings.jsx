import { useEffect, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import { Camera, SlidersHorizontal, Store, Trash2, Upload, UserCog } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { Field, Toggle } from '../components/Field';
import { ErrorState, Skeleton, Spinner } from '../components/States';
import { useAuth } from '../context/AuthContext';
import { usePrefs } from '../context/PrefsContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/hooks';
import { settingsService, userService } from '../services/userService';
import { avatarColor, cx, initials } from '../utils/format';

const TABS = [
  { id: 'toko', label: 'Profil Toko', icon: Store },
  { id: 'akun', label: 'Akun Saya', icon: UserCog },
  { id: 'preferensi', label: 'Preferensi Aplikasi', icon: SlidersHorizontal },
];

function StoreTab({ canEdit }) {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(() => settingsService.getStore(), []);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.nama.trim()) errs.nama = 'Nama toko wajib diisi.';
    else if (form.nama.trim().length < 2) errs.nama = 'Nama toko minimal 2 karakter.';
    const phone = /^[0-9+\-\s()]{6,20}$/;
    if (form.telepon && !phone.test(form.telepon)) errs.telepon = 'Nomor telepon tidak valid.';
    if (form.whatsapp && !phone.test(form.whatsapp)) errs.whatsapp = 'Nomor WhatsApp tidak valid.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await settingsService.updateStore({
        ...form,
        footerStruk: form.catatanStruk ?? form.footerStruk ?? '',
        catatanStruk: form.catatanStruk ?? form.footerStruk ?? '',
      });
      toast.success('Profil toko disimpan');
      reload({ silent: true });
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error('Profil toko gagal disimpan', err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading || (!form && !error)) return <div className="space-y-4"><Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-24" /></div>;
  if (error) return <ErrorState compact error={error} title="Profil toko gagal dimuat" onRetry={reload} />;

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      {!canEdit && <p className="rounded-xl bg-primary-50 px-3.5 py-2.5 text-[13px] text-primary-800 sm:col-span-2">Hanya Pemilik Usaha yang dapat mengubah profil toko.</p>}
      <Field label="Nama Toko" htmlFor="st-nama" error={errors.nama} className="sm:col-span-2">
        <input id="st-nama" disabled={!canEdit} className={cx('input', errors.nama && 'input-error')} value={form.nama} onChange={(e) => set('nama', e.target.value)} />
      </Field>
      <Field label="Alamat" htmlFor="st-alamat" className="sm:col-span-2">
        <textarea id="st-alamat" rows={2} disabled={!canEdit} className="input resize-none" value={form.alamat} onChange={(e) => set('alamat', e.target.value)} />
      </Field>
      <Field label="Telepon" htmlFor="st-tel" error={errors.telepon}>
        <input id="st-tel" disabled={!canEdit} className={cx('input', errors.telepon && 'input-error')} value={form.telepon} onChange={(e) => set('telepon', e.target.value)} placeholder="061-xxxxxxx" />
      </Field>
      <Field label="WhatsApp" htmlFor="st-wa" error={errors.whatsapp}>
        <input id="st-wa" disabled={!canEdit} className={cx('input', errors.whatsapp && 'input-error')} value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="08xxxxxxxxxx" />
      </Field>
      <Field label="Jam Operasional" htmlFor="st-jam" className="sm:col-span-2">
        <input id="st-jam" disabled={!canEdit} className="input" value={form.jamOperasional} onChange={(e) => set('jamOperasional', e.target.value)} />
      </Field>
      <Field label="Catatan pada Struk" htmlFor="st-catatan" className="sm:col-span-2" hint="Ditampilkan pada hasil cetak transaksi.">
        <input id="st-catatan" disabled={!canEdit} className="input" value={form.catatanStruk} onChange={(e) => set('catatanStruk', e.target.value)} />
      </Field>
      {canEdit && (
        <div className="sm:col-span-2">
          <button className="btn-primary w-full sm:w-auto" disabled={busy}>
            {busy && <Spinner size={16} />} Simpan Profil Toko
          </button>
        </div>
      )}
    </form>
  );
}

function AccountTab() {
  const toast = useToast();
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState({ nama: user.nama, email: user.email });
  const [avatar, setAvatar] = useState(user.avatar || '');
  const [pErr, setPErr] = useState({});
  const [pBusy, setPBusy] = useState(false);
  const [pw, setPw] = useState({ passwordLama: '', passwordBaru: '', konfirmasi: '' });
  const [wErr, setWErr] = useState({});
  const [wBusy, setWBusy] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('File terlalu besar', 'Ukuran foto maksimal 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setAvatar(event.target.result);
      toast.info('Foto terpilih', 'Klik "Simpan Perubahan" untuk menyimpan foto profil.');
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!profile.nama.trim()) errs.nama = 'Nama wajib diisi.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) errs.email = 'Format email tidak valid.';
    setPErr(errs);
    if (Object.keys(errs).length) return;
    setPBusy(true);
    try {
      const updated = await userService.updateMe({ ...profile, avatar });
      setUser(updated);
      toast.success('Profil akun diperbarui');
    } catch (err) {
      if (err.errors) setPErr(err.errors);
      const msg = err.status === 404 ? 'Fitur ubah profil akun belum tersedia di server.' : err.message;
      toast.error('Profil gagal diperbarui', msg);
    } finally {
      setPBusy(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!pw.passwordLama) errs.passwordLama = 'Password lama wajib diisi.';
    if (pw.passwordBaru.length < 6) errs.passwordBaru = 'Password baru minimal 6 karakter.';
    if (pw.konfirmasi !== pw.passwordBaru) errs.konfirmasi = 'Konfirmasi password tidak sama.';
    setWErr(errs);
    if (Object.keys(errs).length) return;
    setWBusy(true);
    try {
      await userService.changePassword({ passwordLama: pw.passwordLama, passwordBaru: pw.passwordBaru });
      toast.success('Password berhasil diubah');
      setPw({ passwordLama: '', passwordBaru: '', konfirmasi: '' });
    } catch (err) {
      if (err.errors) setWErr(err.errors);
      toast.error('Password gagal diubah', err.message);
    } finally {
      setWBusy(false);
    }
  };

  return (
    <div className="grid min-w-0 gap-8 lg:grid-cols-2">
      <form onSubmit={saveProfile} noValidate className="space-y-5">
        <div>
          <h3 className="text-[16px] font-bold text-ink-900">Foto Profil &amp; Data Akun</h3>
          <p className="text-xs text-ink-500">Kelola foto identitas dan informasi akun Anda</p>
        </div>

        {/* Pengaturan Foto Profil */}
        <div className="flex flex-col gap-4 rounded-2xl border border-surface-line bg-surface-muted/40 p-4 sm:flex-row sm:items-center">
          <div className="relative shrink-0">
            {avatar ? (
              <img
                src={avatar}
                alt={profile.nama}
                className="h-20 w-20 rounded-full border-2 border-white object-cover shadow-card"
              />
            ) : (
              <div
                className={cx(
                  'grid h-20 w-20 place-items-center rounded-full text-2xl font-bold text-white shadow-card',
                  avatarColor(profile.nama)
                )}
              >
                {initials(profile.nama)}
              </div>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full bg-primary-500 text-white shadow-sm hover:bg-primary-600"
              title="Ganti foto"
            >
              <Camera size={14} />
            </button>
          </div>

          <div className="flex-1 space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                <Upload size={14} /> Pilih Foto Baru
              </button>
              {avatar && (
                <button
                  type="button"
                  onClick={() => setAvatar('')}
                  className="btn-ghost py-1.5 px-3 text-xs text-danger-500 hover:bg-danger-50 hover:text-danger-600"
                >
                  <Trash2 size={14} /> Hapus Foto
                </button>
              )}
            </div>
            <p className="text-[11.5px] text-ink-400">Mendukung format JPG, PNG, atau WebP. Maksimal 2 MB.</p>
          </div>
        </div>

        <Field label="Nama Lengkap" htmlFor="ak-nama" error={pErr.nama}>
          <input
            id="ak-nama"
            className={cx('input', pErr.nama && 'input-error')}
            value={profile.nama}
            onChange={(e) => {
              setProfile({ ...profile, nama: e.target.value });
              setPErr({});
            }}
          />
        </Field>
        <Field label="Email" htmlFor="ak-email" error={pErr.email}>
          <input
            id="ak-email"
            type="email"
            className={cx('input', pErr.email && 'input-error')}
            value={profile.email}
            onChange={(e) => {
              setProfile({ ...profile, email: e.target.value });
              setPErr({});
            }}
          />
        </Field>
        <Field label="Peran">
          <input
            className="input"
            disabled
            value={user.role === 'Pemilik' ? 'Pemilik Usaha' : 'Karyawan'}
            readOnly
          />
        </Field>
        <button className="btn-primary w-full sm:w-auto" disabled={pBusy}>
          {pBusy && <Spinner size={16} />} Simpan Perubahan
        </button>
      </form>

      <form onSubmit={savePassword} noValidate className="space-y-4">
        <h3 className="text-[15px] font-bold text-ink-900">Ubah Password</h3>
        <Field label="Password Lama" htmlFor="pw-lama" error={wErr.passwordLama}>
          <input id="pw-lama" type="password" autoComplete="current-password" className={cx('input', wErr.passwordLama && 'input-error')} value={pw.passwordLama} onChange={(e) => { setPw({ ...pw, passwordLama: e.target.value }); setWErr({}); }} />
        </Field>
        <Field label="Password Baru" htmlFor="pw-baru" error={wErr.passwordBaru} hint="Minimal 6 karakter.">
          <input id="pw-baru" type="password" autoComplete="new-password" className={cx('input', wErr.passwordBaru && 'input-error')} value={pw.passwordBaru} onChange={(e) => { setPw({ ...pw, passwordBaru: e.target.value }); setWErr({}); }} />
        </Field>
        <Field label="Konfirmasi Password Baru" htmlFor="pw-konf" error={wErr.konfirmasi}>
          <input id="pw-konf" type="password" autoComplete="new-password" className={cx('input', wErr.konfirmasi && 'input-error')} value={pw.konfirmasi} onChange={(e) => { setPw({ ...pw, konfirmasi: e.target.value }); setWErr({}); }} />
        </Field>
        <button className="btn-outline-primary w-full sm:w-auto" disabled={wBusy}>{wBusy && <Spinner size={16} />} Ubah Password</button>
      </form>
    </div>
  );
}

function PrefsTab() {
  const { prefs, update } = usePrefs();
  const toast = useToast();
  return (
    <div className="max-w-xl divide-y divide-surface-line">
      <Toggle label="Kurangi animasi" description="Matikan efek gerak jika perangkat terasa berat atau Anda lebih nyaman tanpa animasi." checked={prefs.reduceMotion} onChange={(v) => update({ reduceMotion: v })} />
      <Toggle label="Konfirmasi sebelum menyimpan transaksi" description="Tampilkan dialog konfirmasi saat menekan Simpan Transaksi di kasir." checked={prefs.confirmBeforeSave} onChange={(v) => update({ confirmBeforeSave: v })} />
      <div className="py-3">
        <label className="label" htmlFor="rows">Jumlah baris per halaman</label>
        <select id="rows" className="input w-full sm:max-w-[200px]" value={prefs.rowsPerPage} onChange={(e) => { update({ rowsPerPage: Number(e.target.value) }); toast.success('Preferensi disimpan'); }}>
          {[10, 20, 50].map((n) => <option key={n} value={n}>{n} baris</option>)}
        </select>
        <p className="mt-1.5 text-xs text-ink-400">Berlaku untuk tabel Daftar Produk dan Riwayat Transaksi.</p>
      </div>
      <p className="pt-3 text-xs text-ink-400">Preferensi tersimpan di perangkat ini.</p>
    </div>
  );
}

export default function Settings() {
  const { user } = useAuth();
  const [tab, setTab] = useState('toko');

  return (
    <>
      <PageHeader title="Pengaturan" subtitle="Kelola profil toko, akun Anda, dan preferensi aplikasi." />
      <div className="card overflow-hidden">
        <LayoutGroup id="settings-tabs">
          <div className="flex gap-1 overflow-x-auto border-b border-surface-line px-3 pt-3 sm:px-5" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cx('relative flex shrink-0 items-center gap-2 px-3.5 pb-3 pt-2 text-[13.5px] font-bold transition-colors', tab === t.id ? 'text-primary-600' : 'text-ink-500 hover:text-ink-900')}>
                <t.icon size={16} /> {t.label}
                {tab === t.id && <motion.span layoutId="settings-tab-underline" className="absolute inset-x-2 -bottom-px h-[3px] rounded-full bg-primary-500" />}
              </button>
            ))}
          </div>
        </LayoutGroup>
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="p-5 sm:p-6">
          {tab === 'toko' && <StoreTab canEdit={user.role === 'Pemilik'} />}
          {tab === 'akun' && <AccountTab />}
          {tab === 'preferensi' && <PrefsTab />}
        </motion.div>
      </div>
    </>
  );
}
