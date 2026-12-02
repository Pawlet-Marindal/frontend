import { cx } from '../utils/format';

export function Field({ label, error, hint, htmlFor, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label className="label" htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-semibold text-danger-500" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-ink-400">{hint}</p>
      )}
    </div>
  );
}

/** Input angka Rupiah dengan prefix "Rp" */
export function MoneyInput({ value, onChange, invalid, id, placeholder = '0', ...rest }) {
  const display = value === '' || value === null || value === undefined ? '' : value === '-' || Number.isNaN(Number(value)) ? '-' : Number(value).toLocaleString('id-ID');
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-400">Rp</span>
      <input
        id={id}
        inputMode="numeric"
        className={cx('input pl-10', invalid && 'input-error')}
        value={display}
        placeholder={placeholder}
        onChange={(e) => {
          const digits = e.target.value.replace(/[^\d-]/g, '');
          onChange(digits === '' ? '' : digits);
        }}
        {...rest}
      />
    </div>
  );
}

export function Toggle({ checked, onChange, label, description }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
      <span>
        <span className="block text-sm font-bold text-ink-900">{label}</span>
        {description && <span className="mt-0.5 block text-[13px] text-ink-500">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cx('relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors', checked ? 'bg-primary-500' : 'bg-ink-300')}
      >
        <span className={cx('absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform', checked && 'translate-x-5')} />
      </button>
    </label>
  );
}
