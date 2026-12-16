import yazakiLogo from '../../assets/yazaki-logo.png';
import { cn } from '../../utils/cn';

interface BrandLogoProps {
  compact?: boolean;
  stacked?: boolean;
  showDojoBadge?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandLogo({
  compact = false,
  stacked = false,
  showDojoBadge = true,
  size = 'md',
  className,
}: BrandLogoProps) {
  const imgHeight =
    size === 'sm' ? 'h-5' : size === 'lg' ? 'h-7' : 'h-6';

  if (compact) {
    return (
      <div className={cn('flex items-center justify-center', className)}>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-xs font-extrabold tracking-tight text-navy-900">
            D<span className="text-brand-600">2</span>
          </span>
        </div>
      </div>
    );
  }

  if (stacked) {
    return (
      <div className={cn('flex flex-col items-center justify-center', className)}>
        <img
          src={yazakiLogo}
          alt="YAZAKI"
          className={cn(imgHeight, 'w-auto object-contain select-none')}
        />
        {showDojoBadge && (
          <span className="mt-1 text-xs font-extrabold tracking-wider text-navy-900">
            DOJO 2.0
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <img
        src={yazakiLogo}
        alt="YAZAKI"
        className={cn(imgHeight, 'w-auto object-contain select-none')}
      />
      {showDojoBadge && (
        <div className="flex items-center border-l border-slate-300 pl-2.5">
          <span className="text-sm font-extrabold tracking-tight text-navy-900">
            DOJO <span className="text-brand-600">2.0</span>
          </span>
        </div>
      )}
    </div>
  );
}
