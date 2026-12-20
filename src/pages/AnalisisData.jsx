import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { Spinner } from '../components/States';

// Dasbor analisis dari tim Data Science (repo Pawlet-Marindal/data-science).
const DASBOR_URL = 'https://pawlet-dasbor.streamlit.app';

export default function AnalisisData() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div>
      <PageHeader
        title="Analisis Data"
        subtitle="Pantau pola penjualan, produk terlaris, stok minimum, dan perkiraan penjualan 7 hari ke depan. Saat ini memakai data contoh; data toko dapat diunggah di dalam dasbor."
        actions={
          <a href={DASBOR_URL} target="_blank" rel="noopener noreferrer" className="btn-outline">
            <ExternalLink size={16} /> Buka di tab baru
          </a>
        }
      />

      <div className="card relative overflow-hidden p-0">
        {!loaded && (
          <div className="absolute inset-0 grid place-items-center bg-white">
            <div className="flex flex-col items-center gap-2 text-sm text-ink-500">
              <Spinner size={24} />
              Memuat dasbor… (bisa sampai 1 menit jika dasbor sedang tidur)
            </div>
          </div>
        )}
        <iframe
          src={`${DASBOR_URL}/?embed=true`}
          title="Dasbor Analisis Data Pawlet"
          onLoad={() => setLoaded(true)}
          className="block h-[80vh] w-full border-0"
        />
      </div>
    </div>
  );
}
