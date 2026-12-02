const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const BULAN_SINGKAT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/** 62000 -> "Rp 62.000" (selalu aman: NaN/undefined menjadi Rp 0) */
export const rupiah = (v) => {
  const n = Math.round(num(v));
  const abs = Math.abs(n).toLocaleString('id-ID');
  return `${n < 0 ? '-' : ''}Rp ${abs}`;
};

export const numberId = (v) => num(v).toLocaleString('id-ID');

/** Sumbu grafik: 20.000.000 -> "20 Jt", 500.000 -> "500 rb" */
export const rupiahSingkat = (v) => {
  const n = num(v);
  if (Math.abs(n) >= 1_000_000) return `${+(n / 1_000_000).toFixed(1).replace('.0', '')} Jt`;
  if (Math.abs(n) >= 1_000) return `${Math.round(n / 1_000)} rb`;
  return `${n}`;
};

export const pad = (n) => String(n).padStart(2, '0');

export const monthKey = (date = new Date()) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};

export const parseMonthKey = (key) => {
  const [y, m] = String(key).split('-').map(Number);
  return { year: y, month: m };
};

export const daysInMonth = (key) => {
  const { year, month } = parseMonthKey(key);
  return new Date(year, month, 0).getDate();
};

export const shiftMonth = (key, delta) => {
  const { year, month } = parseMonthKey(key);
  const d = new Date(year, month - 1 + delta, 1);
  return monthKey(d);
};

export const monthLabel = (key) => {
  const { year, month } = parseMonthKey(key);
  return `${BULAN[month - 1]} ${year}`;
};

export const monthName = (key) => BULAN[parseMonthKey(key).month - 1];

/** 14 Nov 2026 */
export const dateShort = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return `${d.getDate()} ${BULAN_SINGKAT[d.getMonth()]} ${d.getFullYear()}`;
};

/** 10:30 WIB */
export const timeWib = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return `${pad(d.getHours())}:${pad(d.getMinutes())} WIB`;
};

export const dateTimeLong = (iso) => `${dateShort(iso)}, ${timeWib(iso)}`;

export const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() || '')
    .join('') || '?';

export const AVATAR_COLORS = [
  'bg-sky-500 text-white',
  'bg-pink-500 text-white',
  'bg-amber-500 text-white',
  'bg-indigo-600 text-white',
  'bg-purple-600 text-white',
  'bg-rose-500 text-white',
  'bg-blue-600 text-white',
  'bg-emerald-600 text-white',
  'bg-teal-600 text-white',
  'bg-orange-500 text-white',
];

export const avatarColor = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
};

export const percentChange = (current, previous) => {
  const c = num(current);
  const p = num(previous);
  if (p === 0) return c === 0 ? 0 : 100;
  return ((c - p) / Math.abs(p)) * 100;
};

export const formatPercent = (v) => {
  const n = num(v);
  const rounded = Math.round(n * 10) / 10;
  return `${rounded > 0 ? '+' : ''}${rounded.toString().replace('.', ',')}%`;
};

export const cx = (...c) => c.filter(Boolean).join(' ');

/** Unduh teks sebagai file di browser (dipakai untuk laporan CSV) */
export const downloadText = (filename, text, mime = 'text/csv;charset=utf-8') => {
  const blob = new Blob(['\uFEFF' + text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
};

export const toCsv = (rows) =>
  rows
    .map((r) =>
      r
        .map((cell) => {
          const s = String(cell ?? '');
          return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(',')
    )
    .join('\n');
