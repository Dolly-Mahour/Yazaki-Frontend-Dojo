import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../../utils/cn';

export interface ChartSeries {
  key: string;
  label: string;
  color: string; // hex or CSS color for bar & legend swatch
  tooltipLabel?: string;
}

export interface ChartDatum {
  label: string;
  values: Record<string, number>;
}

interface BarChartCardProps {
  title: string;
  icon: LucideIcon;
  iconClass?: string;
  badgeText?: string;
  badgeClass?: string;
  series: ChartSeries[];
  data: ChartDatum[];
  maxY?: number;
  height?: number;
  scrollable?: boolean;
  barWidth?: number;
  compact?: boolean;
}

export function BarChartCard({
  title,
  icon: Icon,
  iconClass = 'bg-slate-100 text-navy-900',
  badgeText,
  badgeClass = 'border-slate-200 bg-slate-50 text-slate-700',
  series,
  data,
  maxY: forcedMaxY,
  height = 220,
  scrollable = false,
  barWidth = 14,
  compact = false,
}: BarChartCardProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const computedMax = Math.max(
    1,
    ...data.flatMap((d) => series.map((s) => d.values[s.key] ?? 0))
  );
  const maxY =
    forcedMaxY ??
    (computedMax <= 5
      ? 5
      : computedMax <= 10
      ? 10
      : Math.ceil(computedMax / 2) * 2);

  const tickCount = 5;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) =>
    Math.round((maxY / tickCount) * (tickCount - i))
  );

  const minGroupWidth = scrollable
    ? Math.max(58, series.length * (barWidth + 4) + 26)
    : undefined;

  return (
    <div className={cn('dojo-card rounded-2xl', compact ? 'p-3.5' : 'p-5')}>
      {/* Header */}
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-2',
          compact ? 'pb-2' : 'pb-4'
        )}
      >
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'flex items-center justify-center rounded-full',
              compact ? 'h-6.5 w-6.5' : 'h-8 w-8',
              iconClass
            )}
          >
            <Icon className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
          </div>
          <h3
            className={cn(
              'font-bold text-navy-900',
              compact ? 'text-xs' : 'text-sm'
            )}
          >
            {title}
          </h3>
        </div>

        {badgeText && (
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold',
              badgeClass
            )}
          >
            {badgeText}
          </span>
        )}
      </div>

      {/* Chart Area */}
      <div className="relative flex">
        {/* Y-Axis */}
        <div
          className="flex shrink-0 flex-col justify-between pr-3 pb-7 text-right text-[10px] font-medium text-slate-400 select-none"
          style={{ height: height + 28 }}
        >
          {ticks.map((t, idx) => (
            <span key={`${t}-${idx}`} className="leading-none">
              {t}
            </span>
          ))}
        </div>

        {/* Plot Area (scrollable if dense daily data) */}
        <div
          className={cn(
            'relative flex-1',
            scrollable ? 'overflow-x-auto pb-2' : 'overflow-visible'
          )}
        >
          <div
            className="relative"
            style={{
              minWidth: scrollable
                ? `${data.length * (minGroupWidth ?? 64)}px`
                : '100%',
            }}
          >
            {/* Gridlines */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 flex flex-col justify-between"
              style={{ height }}
            >
              {ticks.map((_, idx) => (
                <div
                  key={idx}
                  className={cn(
                    'w-full border-t',
                    idx === ticks.length - 1
                      ? 'border-slate-200'
                      : 'border-dashed border-slate-100'
                  )}
                />
              ))}
            </div>

            {/* Bars */}
            <div
              className="relative flex items-end justify-around px-2"
              style={{ height }}
            >
              {data.map((datum, idx) => {
                const isHovered = hoveredIdx === idx;
                return (
                  <div
                    key={datum.label}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="relative flex h-full flex-1 flex-col items-center justify-end px-1"
                  >
                    {/* Hover Tooltip */}
                    {isHovered && (
                      <div className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-max min-w-[140px] -translate-x-1/2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left shadow-lg">
                        <p className="mb-1 text-[11px] font-bold text-navy-900">
                          {datum.label}
                        </p>
                        <div className="space-y-0.5">
                          {series.map((s) => (
                            <div
                              key={s.key}
                              className="flex items-center justify-between gap-3 text-[11px]"
                            >
                              <span className="inline-flex items-center gap-1.5 text-slate-600">
                                <span
                                  className="h-2 w-2 rounded-xs shrink-0"
                                  style={{ backgroundColor: s.color }}
                                />
                                {s.tooltipLabel ?? s.label}
                              </span>
                              <span className="font-bold text-navy-900">
                                {datum.values[s.key] ?? 0}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Bar Group */}
                    <div
                      className={cn(
                        'flex h-full items-end justify-center gap-1 rounded-t-md px-1 transition-colors',
                        isHovered && 'bg-slate-100/70'
                      )}
                    >
                      {series.map((s) => {
                        const val = datum.values[s.key] ?? 0;
                        const pct = Math.min(100, (val / maxY) * 100);
                        return (
                          <div
                            key={s.key}
                            className="flex h-full flex-col items-center justify-end"
                          >
                            <span className="mb-0.5 text-[9.5px] font-semibold text-slate-500">
                              {val}
                            </span>
                            <div
                              className="rounded-t-[4px] transition-all duration-300"
                              style={{
                                width: `${barWidth}px`,
                                height: `${Math.max(val > 0 ? 4 : 0, (pct / 100) * (height - 20))}px`,
                                backgroundColor: s.color,
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* X-Axis Labels */}
            <div className="mt-2 flex items-center justify-around px-2">
              {data.map((datum) => (
                <div
                  key={datum.label}
                  className="flex-1 truncate px-1 text-center text-[10.5px] font-medium text-slate-500"
                >
                  {datum.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div
        className={cn(
          'flex flex-wrap items-center justify-center gap-4 border-t border-slate-100',
          compact ? 'mt-2 pt-2' : 'mt-4 pt-3'
        )}
      >
        {series.map((s) => (
          <div
            key={s.key}
            className={cn(
              'inline-flex items-center gap-1.5 font-medium text-slate-600',
              compact ? 'text-[10px]' : 'text-[11px]'
            )}
          >
            <span
              className="h-2 w-2 rounded-xs"
              style={{ backgroundColor: s.color }}
            />
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
