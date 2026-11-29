import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
} from 'lucide-react';
import mockupFallback from '../assets/mockup.png';
import Logo from '../components/Logo';
import { Modal } from '../components/Modal';
import { Field } from '../components/Field';
import { Spinner } from '../components/States';
import { ROLE_HOME, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';
import { USE_MOCK } from '../services/http';
import { easeOutExpo, fadeUp, stagger } from '../components/motion';
import { cx } from '../utils/format';

const DEMO = [
  { label: 'Masuk sebagai Pemilik', email: 'pemilik@marindal.id', password: 'pemilik123' },
  { label: 'Masuk sebagai Karyawan', email: 'karyawan@marindal.id', password: 'karyawan123' },
];

function ForgotPassword({ open, onClose }) {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Masukkan email yang valid.');
    setError('');
    setBusy(true);
    try {
      const res = await authService.forgotPassword(email.trim());
      toast.success('Permintaan terkirim', res.message);
      onClose();
      setEmail('');
    } catch (err) {
      setError(err.status === 404 ? 'Fitur reset password belum tersedia di server. Silakan hubungi Pemilik Usaha.' : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} busy={busy} size="sm" title="Lupa Password?" subtitle="Masukkan email akun Anda untuk menerima tautan reset password.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Email" htmlFor="fp-email" error={error}>
          <input id="fp-email" type="email" className={cx('input', error && 'input-error')} placeholder="nama@marindal.id" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
        </Field>
        <button className="btn-primary w-full" disabled={busy}>
          {busy && <Spinner size={16} />} Kirim Tautan Reset
        </button>
      </form>
    </Modal>
  );
}

export default function Login() {
  const { user, login, sessionExpired, clearExpired } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', remember: true });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [mockupLoaded, setMockupLoaded] = useState(false);
  const mockupRef = useRef(null);

  useEffect(() => {
    if (mockupRef.current?.complete && mockupRef.current?.naturalWidth > 0) {
      setMockupLoaded(true);
    }
  }, []);

  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />;

  const submit = async (e) => {
    e?.preventDefault();
    const errs = {};
    if (!form.email.trim()) errs.email = 'Email wajib diisi.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Format email tidak valid.';
    if (!form.password) errs.password = 'Password wajib diisi.';
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;
    setBusy(true);
    clearExpired();
    try {
      const u = await login({ email: form.email.trim(), password: form.password, remember: form.remember });
      navigate(ROLE_HOME[u.role], { replace: true });
    } catch (err) {
      setErrors(err.errors || {});
      setFormError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[44%_56%]">
      <div className="flex flex-col justify-center px-5 py-8 sm:px-12 lg:px-[88px]">
        <motion.div variants={stagger(0.07)} initial="hidden" animate="show" className="mx-auto mt-6 w-full max-w-[400px] lg:mt-10">
          <motion.div variants={fadeUp}>
            <Logo size={42} textSize={24} subtitle="Kelola Kasir Marindal Petshop" />
          </motion.div>

          <motion.h1 variants={fadeUp} className="mt-20 text-[32px] font-bold tracking-tight text-[#272A2C]">
            Log in
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-1 text-[13px] text-ink-700">
            Mohon untuk masukkan Email dan Password Anda
          </motion.p>

          {sessionExpired && (
            <motion.div variants={fadeUp} className="mt-4 flex items-start gap-2 rounded-xl bg-primary-50 px-3.5 py-3 text-[13px] text-primary-800" role="alert">
              <AlertCircle size={16} className="mt-0.5 shrink-0" /> Sesi Anda berakhir. Silakan masuk kembali.
            </motion.div>
          )}
          {formError && (
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-start gap-2 rounded-xl bg-danger-50 px-3.5 py-3 text-[13px] font-semibold text-danger-600" role="alert">
              <AlertCircle size={16} className="mt-0.5 shrink-0" /> {formError}
            </motion.div>
          )}

          <form onSubmit={submit} noValidate className="mt-6 space-y-6">
            <motion.div variants={fadeUp}>
              <Field label="Email" htmlFor="email" error={errors.email}>
                <div className="relative">
                  <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7B7C7D]" />
                  <input id="email" type="email" autoComplete="email" className={cx('input pl-10', errors.email && 'input-error')} placeholder="Masukkan Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </Field>
            </motion.div>
            <motion.div variants={fadeUp}>
              <Field label="Password" htmlFor="password" error={errors.password}>
                <div className="relative">
                  <KeyRound size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7B7C7D]" />
                  <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" className={cx('input pl-10 pr-11', errors.password && 'input-error')} placeholder="Masukkan Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                  <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-ink-400 hover:bg-surface-muted" aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}>
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </Field>
            </motion.div>

            <motion.div variants={fadeUp} className="flex items-center justify-between text-[13px]">
              <label className="flex cursor-pointer items-center gap-2 text-ink-700">
                <input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} className="h-4 w-4 rounded border-surface-line accent-primary-500" />
                Ingat Saya
              </label>
              <button type="button" onClick={() => setForgot(true)} className="font-semibold text-primary-600 hover:underline">
                Lupa Password?
              </button>
            </motion.div>

            <motion.button variants={fadeUp} whileTap={{ scale: 0.98 }} className="btn-primary w-full py-3 text-[15px]" disabled={busy}>
              {busy ? <Spinner size={18} /> : null}
              {busy ? 'Memproses…' : 'Masuk'}
              {!busy && <ArrowRight size={16} />}
            </motion.button>
          </form>

          {USE_MOCK && (
            <motion.div variants={fadeUp} className="hidden mt-6 rounded-xl border border-dashed border-primary-300 bg-primary-50/50 p-3.5">
              <p className="text-[12px] font-bold text-primary-700">Mode demo (data mock lokal)</p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                {DEMO.map((d) => (
                  <button key={d.email} type="button" onClick={() => setForm({ ...form, email: d.email, password: d.password })} className="flex-1 rounded-lg bg-white px-3 py-2 text-xs font-bold text-ink-700 ring-1 ring-surface-line transition hover:ring-primary-300">
                    {d.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11.5px] text-ink-500">Pemilik → Dashboard · Karyawan → Catat Transaksi</p>
            </motion.div>
          )}
        </motion.div>

        <p className="mt-10 text-center text-[13px] text-ink-500">© 2026 Marindal Petshop</p>
      </div>

      {/* Panel kanan: visual dashboard mockup persis referensi */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#F5F7FA] via-[#EDF2F7] to-[#E2E8F0] lg:block select-none">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-200/35 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 h-96 w-96 rounded-full bg-sky-200/35 blur-3xl pointer-events-none" />

        {/* Framed window mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.985, x: 14 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.34, ease: easeOutExpo }}
          className="absolute top-8 bottom-8 left-16 right-0 origin-left rounded-l-2xl border-y-[3.5px] border-l-[3.5px] border-[#181C26] bg-[#F8FAFC] shadow-[-16px_24px_50px_rgba(15,23,42,0.14)] overflow-hidden xl:left-20 xl:top-12 xl:bottom-12"
        >
          {!mockupLoaded && (
            <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#F8FAFC] via-[#EEF2F7] to-[#E2E8F0]" aria-hidden="true" />
          )}
          <picture className="block h-full w-full">
            <source srcSet="/mockup.webp" type="image/webp" />
            <img
              ref={mockupRef}
              src={mockupFallback}
              alt="Dashboard Mockup"
              width={1920}
              height={1080}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              onLoad={() => setMockupLoaded(true)}
              className={cx(
                'h-full w-auto min-w-full max-w-none object-cover object-left-top pointer-events-none transition-opacity duration-150',
                mockupLoaded ? 'opacity-100' : 'opacity-0'
              )}
            />
          </picture>
        </motion.div>
      </div>

      <ForgotPassword open={forgot} onClose={() => setForgot(false)} />
    </div>
  );
}
