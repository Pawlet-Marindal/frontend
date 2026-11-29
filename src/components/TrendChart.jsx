import { useMemo } from 'react';
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { monthLabel, num, rupiah, rupiahSingkat } from '../utils/format';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

// Palet warna sesuai referensi Sightline Dashboard
export const CHART_COLORS = {
  penjualan: '#FFA022', // Blue solid curve
  keuntungan: '#94A3B8', // Slate dashed curve (comparison / previous)
};

const gradient = (hex) => (context) => {
  const { chart } = context;
  const { ctx, chartArea } = chart;
  if (!chartArea) return 'transparent';
  const g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
  g.addColorStop(0, 'rgba(255, 160, 34, 0.25)');    // Bagian paling atas (sedikit lebih tegas agar terlihat premium)
  g.addColorStop(0.65, 'rgba(255, 160, 34, 0.06)'); // Bagian tengah memudar lembut
  g.addColorStop(1, 'rgba(255, 160, 34, 0.0)'); 
  return g;
};

// Tampilkan titik untuk tanggal transaksi yang terisolasi (kiri & kanan null) agar tetap terlihat saat spanGaps: false
const isolatedPointRadius = (ctx) => {
  const arr = ctx.dataset?.data || [];
  const i = ctx.dataIndex;
  if (arr[i] === null || arr[i] === undefined) return 0;
  const prevNull = i === 0 || arr[i - 1] === null || arr[i - 1] === undefined;
  const nextNull = i === arr.length - 1 || arr[i + 1] === null || arr[i + 1] === undefined;
  return prevNull && nextNull ? 4 : 0;
};

export default function TrendChart({ data, height = 320 }) {
  const monthText = data?.month ? monthLabel(data.month) : '';

  const chartData = useMemo(() => {
    const clean = (arr = []) => arr.map((v) => (v === null || v === undefined ? null : num(v)));
    return {
      labels: data?.labels || [],
      datasets: [
        {
          label: 'Total Penjualan',
          data: clean(data?.penjualan),
          borderColor: CHART_COLORS.penjualan,
          backgroundColor: gradient(CHART_COLORS.penjualan),
          fill: true,
          tension: 0.45,
          borderWidth: 2.5,
          pointRadius: isolatedPointRadius,
          pointBackgroundColor: CHART_COLORS.penjualan,
          pointHoverRadius: 6,
          pointHoverBorderWidth: 2.5,
          pointHoverBackgroundColor: '#FFFFFF',
          pointHoverBorderColor: CHART_COLORS.penjualan,
          spanGaps: false,
          order: 1,
        },
        {
          label: 'Total Keuntungan',
          data: clean(data?.keuntungan),
          borderColor: CHART_COLORS.keuntungan,
          fill: false,
          borderDash: [5, 4],
          tension: 0.45,
          borderWidth: 2,
          pointRadius: isolatedPointRadius,
          pointBackgroundColor: CHART_COLORS.keuntungan,
          pointHoverRadius: 5,
          pointHoverBorderWidth: 2,
          pointHoverBackgroundColor: '#FFFFFF',
          pointHoverBorderColor: CHART_COLORS.keuntungan,
          spanGaps: false,
          order: 2,
        },
      ],
    };
  }, [data]);

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      animation: { duration: 600, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1E2330',
          titleColor: '#FFFFFF',
          bodyColor: '#E2E8F0',
          padding: { top: 10, bottom: 10, left: 14, right: 14 },
          cornerRadius: 10,
          boxPadding: 6,
          usePointStyle: true,
          titleFont: { size: 12, weight: '700', family: 'Nunito Sans, sans-serif' },
          bodyFont: { size: 12, family: 'Nunito Sans, sans-serif' },
          callbacks: {
            title: (items) => {
              const raw = items?.[0]?.label ?? '';
              if (!raw) return '';
              return /^\d+$/.test(String(raw)) && monthText ? `${raw} ${monthText}` : String(raw);
            },
            label: (c) => {
              const val = c.parsed?.y;
              if (val === null || val === undefined) return `  ${c.dataset.label}: Tidak ada transaksi`;
              return `  ${c.dataset.label}: ${rupiah(val)}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: '#94A3B8',
            font: { size: 11, weight: '500', family: 'Nunito Sans, sans-serif' },
            padding: 10,
            maxTicksLimit: 12,
            autoSkip: true,
          },
        },
        y: {
          beginAtZero: true,
          suggestedMax: 100000,
          border: { display: false },
          grid: {
            color: 'rgba(226, 232, 240, 0.75)',
            borderDash: [4, 4],
            tickLength: 0,
          },
          ticks: {
            color: '#94A3B8',
            font: { size: 11, weight: '500', family: 'Nunito Sans, sans-serif' },
            padding: 12,
            maxTicksLimit: 5,
            callback: (v) => (v === 0 ? 'Rp 0' : rupiahSingkat(v)),
          },
        },
      },
    }),
    [monthText]
  );

  return (
    <div className="relative h-56 w-full min-w-0 sm:h-64 lg:h-80" role="img" aria-label="Grafik tren penjualan dan keuntungan harian">
      <Line data={chartData} options={options} />
    </div>
  );
}
