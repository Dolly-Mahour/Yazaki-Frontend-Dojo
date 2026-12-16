import {
  ArrowLeft,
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
  backPath,
  kpis,
  registryTitle,
  registrySubtitle,
  searchPlaceholder,
  nameColumnLabel,
  childColumnLabel,
  itemPluralLabel,
  rows,
  onAddClick,
  onRowClick,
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
      {/* Breadcrumb Trail & Back Button */}
      {breadcrumbs.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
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
                      className="font-medium transition-colors hover:text-navy-900"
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

          {backPath && (
            <button
              type="button"
              onClick={() => navigate(backPath)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 shadow-2xs transition-colors hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          )}
        </div>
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

      {/* 4 Top-Accented KPI Cards (Exact Visual Match to Screenshot) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className={cn(
                'dojo-card relative flex items-center justify-between overflow-hidden rounded-2xl border-t-[3.5px] px-5 py-4.5',
                kpi.topBarClass
              )}
            >
              <div className="min-w-0">
                <p className="truncate text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </p>
                <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-navy-900">
                  {kpi.value}
                </p>
                <p
                  className={cn(
                    'mt-1.5 truncate text-[11px] font-semibold',
                    kpi.subtitleColor
                  )}
                >
                  {kpi.subtitle}
                </p>
              </div>

              <div
                className={cn(
                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-full',
                  kpi.iconBgClass
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={1.9} />
              </div>
            </div>
          );
        })}
      </div>

      {/* White Registry Card (Exact Visual Match to Screenshot) */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        {/* Registry Header + Rounded Search */}
        <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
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
              className="h-9.5 w-full rounded-full border border-slate-200 bg-white pl-9 pr-4 text-xs text-slate-800 placeholder:text-slate-400 focus:border-navy-700 focus:outline-none"
            />
          </div>
        </div>

        {/* Registry Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-white text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="w-24 px-6 py-3.5">ID</th>
                <th className="px-4 py-3.5">{nameColumnLabel}</th>
                <th className="px-4 py-3.5">{childColumnLabel}</th>
                <th className="px-6 py-3.5 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-12 text-center text-xs text-slate-500"
                  >
                    No {itemPluralLabel} found. Click &ldquo;{addButtonLabel}
                    &rdquo; to create one.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((row) => {
                  const BadgeIcon = row.badgeIcon;
                  return (
                    <tr
                      key={row.node.key}
                      onClick={() => onRowClick(row.node)}
                      className="cursor-pointer transition-colors hover:bg-slate-50/80"
                    >
                      {/* #1 Pill */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                          #{row.indexNumber}
                        </span>
                      </td>

                      {/* Name + optional code/subtitle */}
                      <td className="px-4 py-4">
                        <p className="text-[13.5px] font-bold text-navy-900">
                          {row.name}
                        </p>
                        {row.subText && (
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {row.subText}
                          </p>
                        )}
                      </td>

                      {/* Soft Blue Count / Info Pill */}
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50/90 px-3 py-1 text-xs font-semibold text-blue-700">
                          <BadgeIcon className="h-3.5 w-3.5" />
                          <span>{row.badgeText}</span>
                        </span>
                      </td>

                      {/* Right Actions: Drill-Down Pill Button + Edit + Delete */}
                      <td
                        className="px-6 py-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-end gap-2">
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

                          <button
                            type="button"
                            title={`Edit ${row.name}`}
                            aria-label={`Edit ${row.name}`}
                            onClick={() => onEditClick(row.node)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            title={`Delete ${row.name}`}
                            aria-label={`Delete ${row.name}`}
                            onClick={() => onDeleteClick(row.node)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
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
