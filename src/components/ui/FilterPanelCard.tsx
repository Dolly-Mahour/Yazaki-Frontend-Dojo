import { Filter } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface FilterPanelCardProps {
  title: string;
  headerRight?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function FilterPanelCard({
  title,
  headerRight,
  children,
  className,
}: FilterPanelCardProps) {
  return (
    <div className={cn('dojo-card overflow-hidden rounded-2xl', className)}>
      {/* Dark-Navy Top Header Bar with Red Status Dot */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-navy-900 px-4 py-2.5 text-white">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-600" />
          <h2 className="text-sm font-extrabold tracking-tight sm:text-base">
            {title}
          </h2>
        </div>

        {headerRight && (
          <div className="flex flex-wrap items-center gap-2">{headerRight}</div>
        )}
      </div>

      {/* White Pill Filter Strip */}
      <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 bg-white px-3.5 py-2.5">
        <span className="inline-flex items-center gap-1 pr-1 text-[11px] font-bold text-navy-900">
          <Filter className="h-3 w-3 text-brand-600" />
          Filters
        </span>
        {children}
      </div>
    </div>
  );
}
