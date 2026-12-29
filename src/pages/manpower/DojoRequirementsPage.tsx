import * as Dialog from '@radix-ui/react-dialog';
import {
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { DashboardKpiTile } from '../../components/ui/DashboardKpiTile';
import { FilterPanelCard } from '../../components/ui/FilterPanelCard';
import {
  createDojoRequirementApi,
  deleteDojoRequirementApi,
  getDojoRequirementsApi,
  updateDojoRequirementApi,
  type DojoRequirementRecord,
} from '../../lib/api';
import { INITIAL_HIERARCHY_DATA } from '../lms/RegionalHierarchy/mockData';

type DojoRequirementItem = DojoRequirementRecord;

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

export function DojoRequirementsPage() {
  const { regionalUnits, plants } = INITIAL_HIERARCHY_DATA;

  const defaultRegion = regionalUnits[0]?.name ?? '';
  const defaultPlant =
    plants.find((p) => p.regionalUnitId === regionalUnits[0]?.id)?.name ??
    plants[0]?.name ??
    '';

  const [records, setRecords] = useState<DojoRequirementItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Filters
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [monthFilter, setMonthFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [skillFilter, setSkillFilter] = useState('ALL');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formRegion, setFormRegion] = useState(defaultRegion);
  const [formPlant, setFormPlant] = useState(defaultPlant);
  const [formMonth, setFormMonth] = useState('December');
  const [formYear, setFormYear] = useState(2026);
  const [formCount, setFormCount] = useState(12);
  const [formSkill, setFormSkill] =
    useState<DojoRequirementItem['skillLevel']>('L0');

  const filterPlantOptions = useMemo(() => {
    if (regionFilter === 'ALL') return plants;
    const selectedRegion = regionalUnits.find((r) => r.name === regionFilter);
    if (!selectedRegion) return plants;
    return plants.filter((p) => p.regionalUnitId === selectedRegion.id);
  }, [plants, regionalUnits, regionFilter]);

  const modalPlantOptions = useMemo(() => {
    const selectedRegion = regionalUnits.find((r) => r.name === formRegion);
    if (!selectedRegion) return plants;
    return plants.filter((p) => p.regionalUnitId === selectedRegion.id);
  }, [plants, regionalUnits, formRegion]);

  useEffect(() => {
    let active = true;
    const loadRequirements = async () => {
      setIsLoading(true);
      try {
        const data = await getDojoRequirementsApi({
          region: regionFilter,
          plant: plantFilter,
          month: monthFilter,
          year: yearFilter,
          skillLevel: skillFilter,
        });
        if (active) {
          setRecords(data);
        }
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof Error
              ? err.message
              : 'Failed to load DOJO requirements.'
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    void loadRequirements();
    return () => {
      active = false;
    };
  }, [regionFilter, plantFilter, monthFilter, yearFilter, skillFilter]);

  const kpis = useMemo(() => {
    const totalRecords = records.length;
    const totalCount = records.reduce((sum, r) => sum + r.requirementCount, 0);
    const avgTarget =
      totalRecords > 0 ? Math.round(totalCount / totalRecords) : 0;
    const peakRecord = records.reduce<DojoRequirementItem | null>(
      (best, cur) =>
        !best || cur.requirementCount > best.requirementCount ? cur : best,
      null
    );
    return { totalRecords, totalCount, avgTarget, peakRecord };
  }, [records]);

  const totalPages = Math.max(1, Math.ceil(records.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginated = records.slice(startIdx, startIdx + pageSize);

  const openAddModal = () => {
    setEditingId(null);
    const initialRegion =
      regionFilter !== 'ALL' ? regionFilter : defaultRegion;
    const regionObj = regionalUnits.find((r) => r.name === initialRegion);
    const matchingPlants = regionObj
      ? plants.filter((p) => p.regionalUnitId === regionObj.id)
      : plants;
    const initialPlant =
      plantFilter !== 'ALL' &&
      matchingPlants.some((p) => p.name === plantFilter)
        ? plantFilter
        : matchingPlants[0]?.name ?? defaultPlant;

    setFormRegion(initialRegion);
    setFormPlant(initialPlant);
    setFormMonth('January');
    setFormYear(2027);
    setFormCount(15);
    setFormSkill('L0');
    setModalOpen(true);
  };

  const openEditModal = (item: DojoRequirementItem) => {
    setEditingId(item.id);
    setFormRegion(item.region);
    setFormPlant(item.plant);
    setFormMonth(item.month);
    setFormYear(item.year);
    setFormCount(item.requirementCount);
    setFormSkill(item.skillLevel);
    setModalOpen(true);
  };

  const handleModalRegionChange = (nextRegion: string) => {
    setFormRegion(nextRegion);
    const regionObj = regionalUnits.find((r) => r.name === nextRegion);
    const nextPlants = regionObj
      ? plants.filter((p) => p.regionalUnitId === regionObj.id)
      : plants;
    setFormPlant(nextPlants[0]?.name ?? '');
  };

  const handleSave = async () => {
    if (!formRegion.trim() || !formPlant.trim()) {
      toast.error('Please select both Region and Plant.');
      return;
    }
    if (formCount < 1) {
      toast.error('Requirement count must be at least 1.');
      return;
    }

    const payload = {
      region: formRegion,
      plant: formPlant,
      month: formMonth,
      year: formYear,
      requirementCount: formCount,
      skillLevel: formSkill,
    };

    setIsSaving(true);
    try {
      if (editingId !== null) {
        const updated = await updateDojoRequirementApi(editingId, payload);
        setRecords((prev) =>
          prev.map((r) => (r.id === editingId ? updated : r))
        );
        toast.success('DOJO requirement updated.');
      } else {
        const created = await createDojoRequirementApi(payload);
        const matchesActiveFilters =
          (regionFilter === 'ALL' || created.region === regionFilter) &&
          (plantFilter === 'ALL' || created.plant === plantFilter) &&
          (monthFilter === 'ALL' || created.month === monthFilter) &&
          (yearFilter === 'ALL' || String(created.year) === yearFilter) &&
          (skillFilter === 'ALL' || created.skillLevel === skillFilter);

        if (matchesActiveFilters) {
          setRecords((prev) => [created, ...prev]);
        }
        toast.success('DOJO requirement added.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to save DOJO requirement.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteDojoRequirementApi(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
      toast.info('DOJO requirement removed.');
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Failed to delete DOJO requirement.'
      );
    }
  };

  return (
    <div className="space-y-5">
      {/* Unified Filter Panel Card (Above KPIs so KPIs update dynamically) */}
      <FilterPanelCard title="DOJO Requirements">
        <select
          value={regionFilter}
          onChange={(e) => {
            setRegionFilter(e.target.value);
            setPlantFilter('ALL');
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Regions</option>
          {regionalUnits.map((r) => (
            <option key={r.id} value={r.name}>
              {r.name}
            </option>
          ))}
        </select>

        <select
          value={plantFilter}
          onChange={(e) => {
            setPlantFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Plants</option>
          {filterPlantOptions.map((p) => (
            <option key={p.id} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>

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
          subtitle="Active requirement records"
          tone="slate"
        />
        <DashboardKpiTile
          label="Total Requirement Count"
          value={kpis.totalCount}
          subtitle="Cumulative planned targets"
          tone="indigo"
        />
        <DashboardKpiTile
          label="Avg Monthly Target"
          value={kpis.avgTarget}
          subtitle="Average count per entry"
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
                <th className="px-5 py-3">Region</th>
                <th className="px-5 py-3">Plant</th>
                <th className="px-5 py-3">Month</th>
                <th className="px-5 py-3">Year</th>
                <th className="px-5 py-3 text-center">Requirement Count</th>
                <th className="px-5 py-3">Skill Level</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    Loading DOJO requirements...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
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
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {row.region}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {row.plant}
                      </span>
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
                {records.length === 0 ? 0 : startIdx + 1}
              </strong>{' '}
              to{' '}
              <strong className="text-navy-900">
                {Math.min(startIdx + pageSize, records.length)}
              </strong>{' '}
              of <strong className="text-navy-900">{records.length}</strong>{' '}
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
                  Set monthly DOJO trainee intake targets by region, plant, and
                  skill level.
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
                  Region
                </label>
                <select
                  value={formRegion}
                  onChange={(e) => handleModalRegionChange(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900"
                >
                  {regionalUnits.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Plant
                </label>
                <select
                  value={formPlant}
                  onChange={(e) => setFormPlant(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900"
                >
                  {modalPlantOptions.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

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
              <Button
                variant="primary"
                size="sm"
                disabled={isSaving}
                onClick={handleSave}
              >
                {isSaving
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Save Changes'
                    : 'Add Requirement'}
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
