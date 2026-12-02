import { cx } from '../utils/format';

export function PawIcon({ size = 36, className = '' }) {
  return (
    <img
      src="/pawlet-logo-clear.png"
      alt="Pawlet icon"
      className={cx('shrink-0 select-none object-contain -mt-2', className)}
      style={{ height: size, width: 'auto' }}
    />
  );
}

export default function Logo({ collapsed = false, size = 36, textSize, textClassName = '', subtitle, className = '' }) {
  const textHeight = textSize ?? Math.round(size * 0.72);

  return (
    <div className={cx('flex items-center gap-2.5 select-none', className)}>
      <PawIcon size={size} />
      {!collapsed && (
        <div className="flex flex-col items-start justify-center">
          <img
            src="/pawlet-clear-text-logo.png"
            alt="Pawlet"
            style={{ height: textHeight, width: 'auto' }}
            className={cx('object-contain', textClassName)}
          />
          {subtitle && (
            <p className="mt-2.5 text-[13px] font-medium leading-none text-ink-700">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
