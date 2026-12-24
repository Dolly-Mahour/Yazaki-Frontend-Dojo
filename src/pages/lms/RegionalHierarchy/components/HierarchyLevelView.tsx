import * as Dialog from '@radix-ui/react-dialog';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import { INITIAL_EMPLOYEES } from '../../EmployeeManagement/mockData';
import { INITIAL_HIERARCHY_DATA } from '../mockData';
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
  itemPluralLabel,
  rows,
  onAddClick,
  onEditClick,
  onDeleteClick,
}: HierarchyLevelViewProps) {
  const navigate = useNavigate();
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLeafRow, setSelectedLeafRow] = useState<LevelTableRow | null>(
    null
  );

  const filteredRows = rows;

  const getEmployeesForNode = (node: TreeNodeView) => {
    return INITIAL_EMPLOYEES.filter((emp) => {
      if (node.level === 'process') return emp.processId === node.entityId;
      if (node.level === 'line') return emp.lineId === node.entityId;
      if (node.level === 'customer') {
        const customerLineIds = new Set(
          INITIAL_HIERARCHY_DATA.lines
            .filter(
              (l) =>
                l.customerIds.includes(node.entityId) &&
                (!node.contextIds.subDepartmentId ||
                  l.subDepartmentId === node.contextIds.subDepartmentId) &&
                (!node.contextIds.ycCategoryId ||
                  l.ycCategoryId === node.contextIds.ycCategoryId)
            )
            .map((l) => l.id)
        );
        return customerLineIds.has(emp.lineId);
      }
      if (node.level === 'yc-category') {
        const ycLineIds = new Set(
          INITIAL_HIERARCHY_DATA.lines
            .filter((l) => l.ycCategoryId === node.entityId)
            .map((l) => l.id)
        );
        return ycLineIds.has(emp.lineId);
      }
      if (node.level === 'sub-department')
        return emp.subDepartmentId === node.entityId;
      if (node.level === 'department')
        return emp.departmentId === node.entityId;
      if (node.level === 'plant') return emp.plantId === node.entityId;
      if (node.level === 'regional-unit')
        return emp.regionalUnitId === node.entityId;
      return false;
    });
  };

  const selectedLeafEmployees = selectedLeafRow
    ? getEmployeesForNode(selectedLeafRow.node)
    : [];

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
      <div className="overflow-hidden rounded-2xl bg-transparent">
        {/* Pure White Cards Grid on Grey Background */}
        <div className="p-4">
          {paginatedRows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white/80 px-6 py-12 text-center text-xs text-slate-500">
              No {itemPluralLabel} found. Click &ldquo;{addButtonLabel}
              &rdquo; to create one.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {paginatedRows.map((row) => {
                const BadgeIcon = row.badgeIcon;
                const nodeEmployeesCount = getEmployeesForNode(row.node).length;

                const handleCardActivate = () => {
                  if (row.drillTo) {
                    navigate(row.drillTo);
                  } else {
                    setSelectedLeafRow(row);
                  }
                };

                return (
                  <div
                    key={row.node.key}
                    role="button"
                    tabIndex={0}
                    onClick={handleCardActivate}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleCardActivate();
                      }
                    }}
                    className={cn(
                      'group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700/30'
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

                    {/* Card Footer: Child Count Pill + Employee View + Drill-Down Button */}
                    <div
                      className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50/90 px-3 py-1 text-xs font-semibold text-blue-700">
                        <BadgeIcon className="h-3.5 w-3.5" />
                        <span>{row.badgeText}</span>
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedLeafRow(row)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:border-slate-300 hover:bg-slate-100"
                        >
                          <Users className="h-3.5 w-3.5 text-brand-600" />
                          <span>Employees ({nodeEmployeesCount})</span>
                        </button>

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
      {/* Assigned Employees Modal for Clicked Process / Leaf Card */}
      <Dialog.Root
        open={Boolean(selectedLeafRow)}
        onOpenChange={(open) => {
          if (!open) setSelectedLeafRow(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[85vh] w-full max-w-4xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Employees in {selectedLeafRow?.name}
                </Dialog.Title>
                <Dialog.Description className="mt-0.5 text-xs text-slate-500">
                  {breadcrumbs.map((b) => b.label).join(' › ')} ›{' '}
                  <strong className="text-navy-900">
                    {selectedLeafRow?.name}
                  </strong>{' '}
                  · {selectedLeafEmployees.length} employee
                  {selectedLeafEmployees.length === 1 ? '' : 's'} assigned
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    <th className="px-3.5 py-2.5">Employee ID</th>
                    <th className="px-3.5 py-2.5">Employee Name</th>
                    <th className="px-3.5 py-2.5">Trainee ID</th>
                    <th className="px-3.5 py-2.5">Shift</th>
                    <th className="px-3.5 py-2.5">Skill Level</th>
                    <th className="px-3.5 py-2.5">Operator License</th>
                    <th className="px-3.5 py-2.5">Supervisor</th>
                    <th className="px-3.5 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedLeafEmployees.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        No employees are currently assigned to{' '}
                        <strong className="text-navy-900">
                          {selectedLeafRow?.name}
                        </strong>
                        .
                      </td>
                    </tr>
                  ) : (
                    selectedLeafEmployees.map((emp) => (
                      <tr
                        key={emp.id}
                        className="whitespace-nowrap hover:bg-slate-50/80"
                      >
                        <td className="px-3.5 py-3 font-mono font-bold text-navy-900">
                          {emp.employeeId}
                        </td>
                        <td className="px-3.5 py-3 font-semibold text-navy-900">
                          {emp.fullName}
                        </td>
                        <td className="px-3.5 py-3 font-mono text-slate-500">
                          {emp.traineeId}
                        </td>
                        <td className="px-3.5 py-3 text-slate-700">
                          {emp.shift}
                        </td>
                        <td className="px-3.5 py-3">
                          <span className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10.5px] font-bold text-blue-700">
                            {emp.skillLevel}
                          </span>
                        </td>
                        <td className="px-3.5 py-3 text-slate-700">
                          {emp.operatorLicenseStatus}
                        </td>
                        <td className="px-3.5 py-3 text-slate-600">
                          {emp.supervisorName}
                        </td>
                        <td className="px-3.5 py-3">
                          <span
                            className={cn(
                              'inline-flex rounded-full border px-2 py-0.5 text-[10.5px] font-semibold',
                              emp.status === 'Active'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : emp.status === 'Under OJT'
                                ? 'border-blue-200 bg-blue-50 text-blue-700'
                                : 'border-amber-200 bg-amber-50 text-amber-700'
                            )}
                          >
                            {emp.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedLeafRow(null)}
              >
                Close
              </Button>
              <Button
                variant="navy"
                size="sm"
                onClick={() => {
                  setSelectedLeafRow(null);
                  navigate('/lms/employees');
                }}
              >
                Open Employee Management
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
