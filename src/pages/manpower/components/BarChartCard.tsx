import type { LucideIcon } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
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
  const [tooltipPos, setTooltipPos] = useState<{
    left: number;
    top: number;
  } | null>(null);

  const handleBarEnter = (idx: number, e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredIdx(idx);
    setTooltipPos({
      left: rect.left + rect.width / 2,
      top: rect.top - 8,
    });
  };

  const handleBarLeave = () => {
    setHoveredIdx(null);
    setTooltipPos(null);
  };

  const hoveredDatum = hoveredIdx !== null ? data[hoveredIdx] ?? null : null;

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
    ? Math.max(48, series.length * (barWidth + 3) + 18)
    : undefined;

  return (
    <div
      className={cn(
        'dojo-card flex h-full min-w-0 flex-col rounded-2xl',
        compact ? 'p-3' : 'p-5'
      )}
    >
      {/* Header */}
      <div
        className={cn(
          'flex items-center justify-between gap-2',
          compact ? 'pb-2' : 'pb-4'
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <div
            className={cn(
              'flex shrink-0 items-center justify-center rounded-full',
              compact ? 'h-6.5 w-6.5' : 'h-8 w-8',
              iconClass
            )}
          >
            <Icon className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
          </div>
          <h3
            className={cn(
              'truncate font-bold text-navy-900',
              compact ? 'text-xs' : 'text-sm'
            )}
          >
            {title}
          </h3>
        </div>

        {badgeText && (
          <span
            className={cn(
              'inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold',
              badgeClass
            )}
          >
            {badgeText}
          </span>
        )}
      </div>

      {/* Chart Area */}
      <div className="relative flex min-w-0 flex-1">
        {/* Y-Axis */}
        <div
          className={cn(
            'flex shrink-0 flex-col justify-between text-right text-[10px] font-medium text-slate-400 select-none',
            compact ? 'pr-2 pb-5' : 'pr-3 pb-7'
          )}
          style={{ minHeight: height + (compact ? 20 : 28) }}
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
            'relative flex min-w-0 flex-1 flex-col',
            scrollable
              ? compact
                ? 'overflow-x-auto pb-1'
                : 'overflow-x-auto pb-2'
              : 'overflow-visible'
          )}
        >
          <div
            className="relative flex w-full flex-1 flex-col"
            style={{
              minWidth: scrollable
                ? `${data.length * (minGroupWidth ?? 56)}px`
                : '100%',
            }}
          >
            {/* Plot Grid + Bars Wrapper (stretches with card height) */}
            <div
              className="relative flex flex-1"
              style={{ minHeight: height }}
            >
              {/* Gridlines */}
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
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
                className={cn(
                  'relative flex flex-1 items-end justify-around pt-3.5',
                  compact ? 'px-1' : 'px-2'
                )}
              >
                {data.map((datum, idx) => {
                  const isHovered = hoveredIdx === idx;
                  return (
                    <div
                      key={datum.label}
                      onMouseEnter={(e) => handleBarEnter(idx, e)}
                      onMouseLeave={handleBarLeave}
                      className={cn(
                        'relative flex h-full min-w-0 flex-1 flex-col items-center justify-end',
                        compact ? 'px-0.5' : 'px-1'
                      )}
                    >
                      {/* Bar Group */}
                      <div
                        className={cn(
                          'flex h-full w-full items-end justify-center rounded-t-md transition-colors',
                          compact && series.length > 1
                            ? 'gap-[2px] px-0.5'
                            : 'gap-1 px-1',
                          isHovered && 'bg-slate-100/70'
                        )}
                      >
                        {series.map((s) => {
                          const val = datum.values[s.key] ?? 0;
                          const pct = Math.min(100, (val / maxY) * 100);
                          return (
                            <div
                              key={s.key}
                              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                              style={{ maxWidth: `${barWidth + 4}px` }}
                            >
                              <span className="mb-0.5 shrink-0 text-[9px] font-semibold leading-none text-slate-500">
                                {val}
                              </span>
                              <div
                                className="w-full rounded-t-[4px] transition-all duration-300"
                                style={{
                                  maxWidth: `${barWidth}px`,
                                  minWidth: '4px',
                                  height:
                                    val > 0 ? `max(4px, ${pct}%)` : '0px',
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
            </div>

            {/* X-Axis Labels */}
            <div
              className={cn(
                'flex shrink-0 items-center justify-around',
                compact ? 'mt-1 px-1' : 'mt-2 px-2'
              )}
            >
              {data.map((datum) => (
                <div
                  key={datum.label}
                  className={cn(
                    'min-w-0 flex-1 truncate px-0.5 text-center font-medium text-slate-500',
                    compact ? 'text-[9.5px]' : 'text-[10.5px]'
                  )}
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
          'flex flex-wrap items-center justify-center border-t border-slate-100',
          compact ? 'mt-1.5 gap-x-2.5 gap-y-1 pt-1.5' : 'mt-4 gap-4 pt-3'
        )}
      >
        {series.map((s) => (
          <div
            key={s.key}
            className={cn(
              'inline-flex items-center gap-1 whitespace-nowrap font-medium text-slate-600',
              compact ? 'text-[10px]' : 'text-[11px]'
            )}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-xs"
              style={{ backgroundColor: s.color }}
            />
            <span>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Portal Hover Tooltip (never clipped by scrollable chart containers) */}
      {hoveredDatum &&
        tooltipPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="pointer-events-none fixed z-50 w-max min-w-[144px] -translate-x-1/2 -translate-y-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left shadow-lg"
            style={{
              left: `${tooltipPos.left}px`,
              top: `${tooltipPos.top}px`,
            }}
          >
            <p className="mb-1 text-[11px] font-bold text-navy-900">
              {hoveredDatum.label}
            </p>
            <div className="space-y-0.5">
              {series.map((s) => (
                <div
                  key={s.key}
                  className="flex items-center justify-between gap-4 text-[11px]"
                >
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <span
                      className="h-2 w-2 shrink-0 rounded-xs"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.tooltipLabel ?? s.label}
                  </span>
                  <span className="font-bold text-navy-900">
                    {hoveredDatum.values[s.key] ?? 0}
                  </span>
                </div>
              ))}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
