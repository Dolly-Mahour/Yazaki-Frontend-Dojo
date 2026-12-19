import * as Dialog from '@radix-ui/react-dialog';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { DashboardKpiTile } from '../../components/ui/DashboardKpiTile';
import { FilterPanelCard } from '../../components/ui/FilterPanelCard';

interface DojoRequirementItem {
  id: string;
  month: string;
  year: number;
  requirementCount: number;
  skillLevel: 'L0' | 'L1' | 'L2';
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const YEARS = [2025, 2026, 2027];

const INITIAL_DOJO_REQUIREMENTS: DojoRequirementItem[] = [
  {
    id: 'dojo-req-1',
    month: 'December',
    year: 2026,
    requirementCount: 12,
    skillLevel: 'L0',
  },
];

export function DojoRequirementsPage() {
  const [records, setRecords] = useState<DojoRequirementItem[]>(
    INITIAL_DOJO_REQUIREMENTS
  );

  // Filters
  const [monthFilter, setMonthFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [skillFilter, setSkillFilter] = useState('ALL');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formMonth, setFormMonth] = useState('December');
  const [formYear, setFormYear] = useState(2026);
  const [formCount, setFormCount] = useState(12);
  const [formSkill, setFormSkill] =
    useState<DojoRequirementItem['skillLevel']>('L0');

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (monthFilter !== 'ALL' && r.month !== monthFilter) return false;
      if (yearFilter !== 'ALL' && String(r.year) !== yearFilter) return false;
      if (skillFilter !== 'ALL' && r.skillLevel !== skillFilter) return false;
      return true;
    });
  }, [records, monthFilter, yearFilter, skillFilter]);

  const kpis = useMemo(() => {
    const totalRecords = filteredRecords.length;
    const totalCount = filteredRecords.reduce(
      (sum, r) => sum + r.requirementCount,
      0
    );
    const avgTarget =
      totalRecords > 0 ? Math.round(totalCount / totalRecords) : 0;
    const peakRecord = filteredRecords.reduce<DojoRequirementItem | null>(
      (best, cur) =>
        !best || cur.requirementCount > best.requirementCount ? cur : best,
      null
    );
    return { totalRecords, totalCount, avgTarget, peakRecord };
  }, [filteredRecords]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginated = filteredRecords.slice(startIdx, startIdx + pageSize);

  const openAddModal = () => {
    setEditingId(null);
    setFormMonth('January');
    setFormYear(2027);
    setFormCount(15);
    setFormSkill('L0');
    setModalOpen(true);
  };

  const openEditModal = (item: DojoRequirementItem) => {
    setEditingId(item.id);
    setFormMonth(item.month);
    setFormYear(item.year);
    setFormCount(item.requirementCount);
    setFormSkill(item.skillLevel);
    setModalOpen(true);
  };

  const handleSave = () => {
    if (formCount < 1) {
      toast.error('Requirement count must be at least 1.');
      return;
    }
    const payload: DojoRequirementItem = {
      id: editingId ?? `dojo-req-${Date.now()}`,
      month: formMonth,
      year: formYear,
      requirementCount: formCount,
      skillLevel: formSkill,
    };

    if (editingId) {
      setRecords((prev) =>
        prev.map((r) => (r.id === editingId ? payload : r))
      );
      toast.success('DOJO requirement updated.');
    } else {
      setRecords((prev) => [payload, ...prev]);
      toast.success('DOJO requirement added.');
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    toast.info('DOJO requirement removed.');
  };

  return (
    <div className="space-y-5">
      {/* Unified Filter Panel Card (Above KPIs so KPIs update dynamically) */}
      <FilterPanelCard title="DOJO Requirements">
        <select
          value={monthFilter}
          onChange={(e) => {
            setMonthFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Months</option>
          {MONTHS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          value={yearFilter}
          onChange={(e) => {
            setYearFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Years</option>
          {YEARS.map((y) => (
            <option key={y} value={String(y)}>
              {y}
            </option>
          ))}
        </select>

        <select
          value={skillFilter}
          onChange={(e) => {
            setSkillFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Skill Levels</option>
          <option value="L0">L0</option>
          <option value="L1">L1</option>
          <option value="L2">L2</option>
        </select>
      </FilterPanelCard>

      {/* 4 Compact KPI Tiles */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <DashboardKpiTile
          label="Total DOJO Requirements"
          value={kpis.totalRecords}
          subtitle="Active L0 requirement records"
          tone="slate"
        />
        <DashboardKpiTile
          label="Total Requirement Count"
          value={kpis.totalCount}
          subtitle="Cumulative L0 planned targets"
          tone="indigo"
        />
        <DashboardKpiTile
          label="Avg Monthly Target"
          value={kpis.avgTarget}
          subtitle="Average L0 count per entry"
          tone="blue"
        />
        <DashboardKpiTile
          label="Peak Monthly Target"
          value={kpis.peakRecord?.requirementCount ?? 0}
          subtitle={
            kpis.peakRecord
              ? `${kpis.peakRecord.month} ${kpis.peakRecord.year} • ${kpis.peakRecord.skillLevel}`
              : 'No records'
          }
          tone="navy"
        />
      </div>

      {/* Main Table Card */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-white">
              <FileText className="h-4.5 w-4.5" />
            </div>
            <h2 className="text-base font-bold text-navy-900">
              DOJO Requirements
            </h2>
          </div>

          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openAddModal}
          >
            Add DOJO Requirement
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[10.5px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Month</th>
                <th className="px-5 py-3">Year</th>
                <th className="px-5 py-3 text-center">Requirement Count</th>
                <th className="px-5 py-3">Skill Level</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No DOJO requirement records found.
                  </td>
                </tr>
              ) : (
                paginated.map((row, idx) => (
                  <tr
                    key={row.id}
                    className="whitespace-nowrap transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-3.5 font-medium text-slate-500">
                      {startIdx + idx + 1}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-navy-900">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {row.month}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-navy-900">
                        {row.year}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="inline-flex min-w-[36px] justify-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-navy-900">
                        {row.requirementCount}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-bold text-purple-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-purple-600" />
                        {row.skillLevel}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(row)}
                          aria-label="Edit DOJO requirement"
                          className="flex h-7.5 w-7.5 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(row.id)}
                          aria-label="Delete DOJO requirement"
                          className="flex h-7.5 w-7.5 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-brand-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span>
              Showing{' '}
              <strong className="text-navy-900">
                {filteredRecords.length === 0 ? 0 : startIdx + 1}
              </strong>{' '}
              to{' '}
              <strong className="text-navy-900">
                {Math.min(startIdx + pageSize, filteredRecords.length)}
              </strong>{' '}
              of <strong className="text-navy-900">{filteredRecords.length}</strong>{' '}
              requirements
            </span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="h-8 rounded-full border border-slate-200 bg-white px-2.5 text-xs font-medium text-navy-900"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white">
              {safePage}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Dialog.Root open={modalOpen} onOpenChange={setModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  {editingId ? 'Edit DOJO Requirement' : 'Add DOJO Requirement'}
                </Dialog.Title>
                <Dialog.Description className="mt-0.5 text-xs text-slate-500">
                  Set monthly DOJO trainee intake targets by skill level.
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

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Month
                </label>
                <select
                  value={formMonth}
                  onChange={(e) => setFormMonth(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900"
                >
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Year
                </label>
                <select
                  value={formYear}
                  onChange={(e) => setFormYear(Number(e.target.value))}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900"
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Skill Level
                </label>
                <select
                  value={formSkill}
                  onChange={(e) =>
                    setFormSkill(
                      e.target.value as DojoRequirementItem['skillLevel']
                    )
                  }
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900"
                >
                  <option value="L0">L0</option>
                  <option value="L1">L1</option>
                  <option value="L2">L2</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Requirement Count
                </label>
                <input
                  type="number"
                  min={1}
                  value={formCount}
                  onChange={(e) =>
                    setFormCount(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleSave}>
                {editingId ? 'Save Changes' : 'Add Requirement'}
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
