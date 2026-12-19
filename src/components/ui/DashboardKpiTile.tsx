import { cn } from '../../utils/cn';

export type KpiTone =
  | 'slate'
  | 'navy'
  | 'indigo'
  | 'blue'
  | 'emerald'
  | 'crimson'
  | 'amber'
  | 'purple';

const TONE_CLASSES: Record<
  KpiTone,
  { bg: string; label: string; sub: string }
> = {
  slate: {
    bg: 'bg-slate-800 text-white',
    label: 'text-slate-300',
    sub: 'text-slate-400',
  },
  navy: {
    bg: 'bg-navy-900 text-white',
    label: 'text-slate-300',
    sub: 'text-slate-400',
  },
  indigo: {
    bg: 'bg-[#17284d] text-white',
    label: 'text-slate-200',
    sub: 'text-slate-300',
  },
  blue: {
    bg: 'bg-[#1e3a6d] text-white',
    label: 'text-sky-200',
    sub: 'text-sky-200/80',
  },
  emerald: {
    bg: 'bg-emerald-700 text-white',
    label: 'text-emerald-100',
    sub: 'text-emerald-200/90',
  },
  crimson: {
    bg: 'bg-brand-600 text-white',
    label: 'text-red-100',
    sub: 'text-red-200/90',
  },
  amber: {
    bg: 'bg-amber-600 text-white',
    label: 'text-amber-100',
    sub: 'text-amber-100/85',
  },
  purple: {
    bg: 'bg-purple-700 text-white',
    label: 'text-purple-100',
    sub: 'text-purple-200/85',
  },
};

interface DashboardKpiTileProps {
  label: string;
  value: string | number;
  subtitle?: string;
  tone?: KpiTone;
  onClick?: () => void;
  className?: string;
}

export function DashboardKpiTile({
  label,
  value,
  subtitle,
  tone = 'navy',
  onClick,
  className,
}: DashboardKpiTileProps) {
  const styles = TONE_CLASSES[tone];
  const baseClass = cn(
    'rounded-xl px-3 py-3 text-center shadow-xs transition-all',
    styles.bg,
    onClick &&
      'cursor-pointer hover:-translate-y-0.5 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-navy-900/30',
    className
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={baseClass}>
        <p className="text-2xl font-extrabold leading-none">{value}</p>
        <p className={cn('mt-1.5 text-[10.5px] font-semibold', styles.label)}>
          {label}
        </p>
        {subtitle && (
          <p className={cn('mt-0.5 truncate text-[10px]', styles.sub)}>
            {subtitle}
          </p>
        )}
      </button>
    );
  }

  return (
    <div className={baseClass}>
      <p className="text-2xl font-extrabold leading-none">{value}</p>
      <p className={cn('mt-1.5 text-[10.5px] font-semibold', styles.label)}>
        {label}
      </p>
      {subtitle && (
        <p className={cn('mt-0.5 truncate text-[10px]', styles.sub)}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
