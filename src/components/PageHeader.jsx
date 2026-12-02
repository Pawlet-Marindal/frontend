export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="min-w-0">
        <h1 className="text-[24px] font-bold leading-tight tracking-tight text-ink-900 sm:text-[26px]">{title}</h1>
        {subtitle && <p className="mt-1 text-[13px] text-ink-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">{actions}</div>}
    </div>
  );
}
