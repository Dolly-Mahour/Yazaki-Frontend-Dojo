import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '../../../../utils/cn';
import type { EntityStatus, TreeNodeView } from '../types';

export interface LevelKpiCard {
  label: string;
  value: number | string;
  subtitle: string;
  subtitleColor: string;
  topBarClass: string;
  icon: LucideIcon;
  iconBgClass: string;
}

export interface LevelTableRow {
  indexNumber: number;
  node: TreeNodeView;
  name: string;
  subText?: string;
  badgeIcon: LucideIcon;
  badgeText: string;
  status: EntityStatus;
  drillButtonLabel?: string;
  drillTo?: string;
}

interface HierarchyLevelViewProps {
  title: string;
  subtitle: string;
  addButtonLabel: string;
  breadcrumbs: Array<{ label: string; path?: string }>;
  backPath?: string;
  kpis: LevelKpiCard[];
  registryTitle: string;
  registrySubtitle: string;
  searchPlaceholder: string;
  nameColumnLabel: string;
  childColumnLabel: string;
  itemPluralLabel: string;
  rows: LevelTableRow[];
  onAddClick: () => void;
  onRowClick: (node: TreeNodeView) => void;
  onEditClick: (node: TreeNodeView) => void;
  onDeleteClick: (node: TreeNodeView) => void;
}

/**
 * Reusable Drill-Down Registry Page Layout matching the exact visual style
 * of the uploaded Units Hierarchy Registry screenshot.
 */
export function HierarchyLevelView({
  title,
  subtitle,
  addButtonLabel,
  breadcrumbs,
  registryTitle,
  registrySubtitle,
  searchPlaceholder,
  itemPluralLabel,
  rows,
  onAddClick,
  onEditClick,
  onDeleteClick,
}: HierarchyLevelViewProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        `#${r.indexNumber}`.includes(q) ||
        (r.node.code?.toLowerCase().includes(q) ?? false) ||
        (r.subText?.toLowerCase().includes(q) ?? false)
    );
  }, [rows, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedRows = filteredRows.slice(startIdx, startIdx + pageSize);

  return (
    <div className="space-y-6">
      {/* Top Text Navigation Breadcrumbs (No Back Button) */}
      {breadcrumbs.length > 0 && (
        <nav
          aria-label="Hierarchy Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span
                key={`${crumb.label}-${idx}`}
                className="inline-flex items-center gap-1.5"
              >
                {idx > 0 && (
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                )}
                {crumb.path && !isLast ? (
                  <Link
                    to={crumb.path}
                    className="font-semibold text-slate-600 transition-colors hover:text-brand-600 hover:underline"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="font-bold text-navy-900">
                    {crumb.label}
                  </span>
                )}
              </span>
            );
          })}
        </nav>
      )}

      {/* Top Header Row (Matched to Screenshot: Bold Title + Subtitle + Soft Red Pill + Add Button) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-[26px]">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onAddClick}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-red-200/90 bg-red-50/75 px-4 py-2 text-xs font-semibold text-[#d1151a] shadow-2xs transition-all hover:border-red-300 hover:bg-red-50 active:scale-[0.99]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          <span>{addButtonLabel}</span>
        </button>
      </div>

      {/* Grey Surface Container so White Hierarchy Cards Pop Out */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100/80">
        {/* Registry Header + Rounded Search */}
        <div className="flex flex-col gap-3 border-b border-slate-200/80 px-6 py-4.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[15px] font-bold text-navy-900">
              {registryTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{registrySubtitle}</p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-9.5 w-full rounded-full border border-slate-200 bg-white pl-9 pr-4 text-xs text-slate-800 placeholder:text-slate-400 shadow-2xs focus:border-navy-700 focus:outline-none"
            />
          </div>
        </div>

        {/* Pure White Cards Grid on Grey Background */}
        <div className="p-6">
          {paginatedRows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white/80 px-6 py-12 text-center text-xs text-slate-500">
              No {itemPluralLabel} found. Click &ldquo;{addButtonLabel}
              &rdquo; to create one.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {paginatedRows.map((row) => {
                const BadgeIcon = row.badgeIcon;
                const canDrill = Boolean(row.drillTo);

                return (
                  <div
                    key={row.node.key}
                    role={canDrill ? 'button' : undefined}
                    tabIndex={canDrill ? 0 : undefined}
                    onClick={() => {
                      if (row.drillTo) navigate(row.drillTo);
                    }}
                    onKeyDown={(e) => {
                      if (
                        row.drillTo &&
                        (e.key === 'Enter' || e.key === ' ')
                      ) {
                        e.preventDefault();
                        navigate(row.drillTo);
                      }
                    }}
                    className={cn(
                      'group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700/30',
                      canDrill
                        ? 'cursor-pointer hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md'
                        : ''
                    )}
                  >
                    <div>
                      {/* Card Header: Title + Edit/Delete (No #number, No Status badge) */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-[15px] font-bold text-navy-900 transition-colors group-hover:text-brand-600">
                            {row.name}
                          </h3>
                          {row.subText && (
                            <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                              {row.subText}
                            </p>
                          )}
                        </div>

                        <div
                          className="flex shrink-0 items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            title={`Edit ${row.name}`}
                            aria-label={`Edit ${row.name}`}
                            onClick={() => onEditClick(row.node)}
                            className="inline-flex h-7.5 w-7.5 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            title={`Delete ${row.name}`}
                            aria-label={`Delete ${row.name}`}
                            onClick={() => onDeleteClick(row.node)}
                            className="inline-flex h-7.5 w-7.5 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer: Child Count Pill + Drill-Down Button */}
                    <div
                      className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50/90 px-3 py-1 text-xs font-semibold text-blue-700">
                        <BadgeIcon className="h-3.5 w-3.5" />
                        <span>{row.badgeText}</span>
                      </span>

                      {row.drillButtonLabel && row.drillTo && (
                        <button
                          type="button"
                          onClick={() => navigate(row.drillTo!)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-700 transition-colors hover:border-blue-300 hover:bg-blue-50"
                        >
                          <span>{row.drillButtonLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Pagination Footer (Exact Match to Screenshot) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span>
              Showing{' '}
              <strong className="text-navy-900">
                {filteredRows.length === 0 ? 0 : startIdx + 1}
              </strong>{' '}
              to{' '}
              <strong className="text-navy-900">
                {Math.min(startIdx + pageSize, filteredRows.length)}
              </strong>{' '}
              of <strong className="text-navy-900">{filteredRows.length}</strong>{' '}
              {itemPluralLabel}
            </span>

            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-navy-900 focus:outline-none"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>

            <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#d1151a] px-2.5 text-xs font-bold text-white shadow-xs">
              {safePage}
            </span>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
