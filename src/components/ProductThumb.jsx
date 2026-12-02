import { Cat, Dog, Package, Pill, Sparkles, Tag } from 'lucide-react';
import { cx } from '../utils/format';

const THEME = {
  'Makanan Kucing': { icon: Cat, bg: 'from-[#FFE9C7] to-[#FFD08A]', fg: 'text-[#B76A00]' },
  'Obat Kucing': { icon: Pill, bg: 'from-[#DDF3EC] to-[#B4E4D3]', fg: 'text-[#15876A]' },
  'Aksesoris Kucing': { icon: Tag, bg: 'from-[#FFE0EA] to-[#FFBDD3]', fg: 'text-[#C2406F]' },
  'Perawatan Kucing': { icon: Sparkles, bg: 'from-[#E3E8FF] to-[#C5CFFF]', fg: 'text-[#4452C9]' },
  'Makanan Anjing': { icon: Dog, bg: 'from-[#F3E6D8] to-[#E3C9AB]', fg: 'text-[#8A5A2B]' },
};

export const categoryTheme = (kategori) => THEME[kategori] || { icon: Package, bg: 'from-[#EEF0F4] to-[#DCE0E8]', fg: 'text-ink-500' };

/** Foto produk. Jika `imageUrl` kosong/gagal dimuat → tile ikon sesuai kategori. */
export default function ProductThumb({ product, className = 'h-10 w-10', iconSize = 20 }) {
  const t = categoryTheme(product.kategori);
  return (
    <div className={cx('relative grid shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br', t.bg, className)}>
      <t.icon size={iconSize} className={t.fg} strokeWidth={1.8} />
      {product.imageUrl && (
        <img
          src={product.imageUrl}
          alt={product.nama}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full bg-white object-contain"
          onError={(e) => (e.currentTarget.style.display = 'none')}
        />
      )}
    </div>
  );
}
