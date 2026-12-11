import { CalendarDays, ChevronDown } from 'lucide-react';
import { DEFAULT_MONTH } from '../mocks/seed';
import { monthKey, monthLabel, shiftMonth, cx } from '../utils/format';

/** Dropdown bulan (N bulan terakhir). Nilai: "YYYY-MM". */
export default function MonthSelect({ value, onChange, months = 12, icon = true, className = '', align = 'pill', ariaLabel = 'Pilih bulan', allLabel }) {
  const current = monthKey();
  const base = current > DEFAULT_MONTH ? current : DEFAULT_MONTH;
  const options = Array.from({ length: months }, (_, i) => shiftMonth(base, -i));
  if (value && !options.includes(value)) options.unshift(value);
  return (
    <div className={cx('relative inline-flex items-center', className)}>
      {icon && <CalendarDays size={16} className="pointer-events-none absolute left-3 text-ink-700" />}
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cx(
          'appearance-none rounded-xl border border-surface-line bg-white py-2.5 pr-9 text-sm font-semibold text-ink-900 outline-none transition hover:bg-surface-muted focus:border-primary-400 focus:ring-4 focus:ring-primary-100',
          icon ? 'pl-9' : 'pl-3.5',
          align === 'compact' && 'py-1.5 text-[13px]'
        )}
      >
        {allLabel && <option value="">{allLabel}</option>}
        {options.map((m) => (
          <option key={m} value={m}>
            {monthLabel(m)}
          </option>
        ))}
      </select>
      <ChevronDown size={15} className="pointer-events-none absolute right-3 text-ink-400" />
    </div>
  );
}
