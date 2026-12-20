import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import { ROLE_HOME, useAuth } from './context/AuthContext';
import { PawIcon } from './components/Logo';
import Login from './pages/Login';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Products = lazy(() => import('./pages/Products'));
const Cashier = lazy(() => import('./pages/Cashier'));
const History = lazy(() => import('./pages/History'));
const Report = lazy(() => import('./pages/Report'));
const Users = lazy(() => import('./pages/Users'));
const AnalisisData = lazy(() => import('./pages/AnalisisData'));
const Settings = lazy(() => import('./pages/Settings'));

function FullScreenLoader() {
  return (
    <div className="grid min-h-screen place-items-center bg-white">
      <div className="flex flex-col items-center gap-3">
        <PawIcon size={44} className="animate-bounce" />
        <p className="text-sm font-semibold text-ink-500">Memuat Pawlet…</p>
      </div>
    </div>
  );
}

function Protected({ roles, children }) {
  const { user, booting } = useAuth();
  const location = useLocation();
  if (booting) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role]} replace />;
  return children;
}

function Home() {
  const { user, booting } = useAuth();
  if (booting) return <FullScreenLoader />;
  return <Navigate to={user ? ROLE_HOME[user.role] : '/login'} replace />;
}

function NotFound() {
  const { user } = useAuth();
  return (
    <div className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <p className="text-6xl font-bold tracking-tight text-primary-500">404</p>
        <p className="mt-2 text-lg font-bold text-ink-900">Halaman tidak ditemukan</p>
        <p className="mt-1 text-sm text-ink-500">Alamat yang Anda buka tidak tersedia.</p>
        <Link to={user ? ROLE_HOME[user.role] : '/login'} className="btn-primary mt-5">
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  const both = ['Pemilik', 'Karyawan'];
  return (
    <Suspense fallback={<FullScreenLoader />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <Protected>
              <AppLayout />
            </Protected>
          }
        >
          <Route path="/dashboard" element={<Protected roles={['Pemilik']}><Dashboard /></Protected>} />
          <Route path="/produk" element={<Protected roles={both}><Products /></Protected>} />
          <Route path="/catat-transaksi" element={<Protected roles={both}><Cashier /></Protected>} />
          <Route path="/riwayat-transaksi" element={<Protected roles={both}><History /></Protected>} />
          <Route path="/cetak-laporan" element={<Protected roles={['Pemilik']}><Report /></Protected>} />
          <Route path="/analisis-data" element={<Protected roles={['Pemilik']}><AnalisisData /></Protected>} />
          <Route path="/kelola-pengguna" element={<Protected roles={['Pemilik']}><Users /></Protected>} />
          <Route path="/pengaturan" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
