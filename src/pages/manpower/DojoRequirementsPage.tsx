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
  useDojoRequirementsService,
  useHierarchyService,
  type DojoRequirementRecord,
  type HierarchyRegionalUnitRecord,
  type HierarchyUnitRecord,
} from '../../services';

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
  const dojoRequirementsService = useDojoRequirementsService();
  const hierarchyService = useHierarchyService();

  const [regionalUnits, setRegionalUnits] = useState<
    HierarchyRegionalUnitRecord[]
  >([]);
  const [plants, setPlants] = useState<HierarchyUnitRecord[]>([]);
  const [modalPlants, setModalPlants] = useState<HierarchyUnitRecord[]>([]);
  const [isLoadingModalPlants, setIsLoadingModalPlants] = useState(false);

  const [records, setRecords] = useState<DojoRequirementItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Filters
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [monthFilter, setMonthFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Modal state (unfilled by default; skillLevel defaults to L0)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formRegion, setFormRegion] = useState('');
  const [formPlant, setFormPlant] = useState('');
  const [formMonth, setFormMonth] = useState('');
  const [formYear, setFormYear] = useState('');
  const [formCount, setFormCount] = useState('');
  const [formSkill, setFormSkill] =
    useState<DojoRequirementItem['skillLevel']>('L0');

  useEffect(() => {
    let active = true;
    const loadHierarchy = async () => {
      try {
        const [regionsData, unitsData] = await Promise.all([
          hierarchyService.regionalUnits.getAll(),
          hierarchyService.units.getAll(),
        ]);
        if (active) {
          setRegionalUnits(regionsData);
          setPlants(unitsData);
        }
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof Error
              ? err.message
              : 'Failed to load regions and plants.'
          );
        }
      }
    };
    void loadHierarchy();
    return () => {
      active = false;
    };
  }, [hierarchyService]);

  const filterPlantOptions = useMemo(() => {
    if (regionFilter === 'ALL') return plants;
    const selectedRegion = regionalUnits.find((r) => r.name === regionFilter);
    if (!selectedRegion) return plants;
    return plants.filter((p) => p.regionalUnitId === selectedRegion.id);
  }, [plants, regionalUnits, regionFilter]);

  useEffect(() => {
    let active = true;
    if (!formRegion) {
      setModalPlants([]);
      return;
    }
    const selectedRegion = regionalUnits.find((r) => r.name === formRegion);
    if (!selectedRegion) {
      setModalPlants([]);
      return;
    }

    // Immediate local filter while fetching fresh units for the selected region
    setModalPlants(
      plants.filter((p) => p.regionalUnitId === selectedRegion.id)
    );

    const loadPlantsForRegion = async () => {
      setIsLoadingModalPlants(true);
      try {
        const unitsData = await hierarchyService.units.getAll(
          selectedRegion.id
        );
        if (active) {
          setModalPlants(unitsData);
        }
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof Error
              ? err.message
              : 'Failed to load plants for selected region.'
          );
        }
      } finally {
        if (active) {
          setIsLoadingModalPlants(false);
        }
      }
    };
    void loadPlantsForRegion();
    return () => {
      active = false;
    };
  }, [formRegion, regionalUnits, plants, hierarchyService]);

  useEffect(() => {
    let active = true;
    const loadRequirements = async () => {
      setIsLoading(true);
      try {
        const data = await dojoRequirementsService.getAll({
          region: regionFilter,
          plant: plantFilter,
          month: monthFilter,
          year: yearFilter,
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
  }, [
    regionFilter,
    plantFilter,
    monthFilter,
    yearFilter,
    dojoRequirementsService,
  ]);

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
    setFormRegion('');
    setFormPlant('');
    setFormMonth('');
    setFormYear('');
    setFormCount('');
    setFormSkill('L0');
    setModalOpen(true);
  };

  const openEditModal = (item: DojoRequirementItem) => {
    setEditingId(item.id);
    setFormRegion(item.region);
    setFormPlant(item.plant);
    setFormMonth(item.month);
    setFormYear(String(item.year));
    setFormCount(String(item.requirementCount));
    setFormSkill(item.skillLevel);
    setModalOpen(true);
  };

  const handleModalRegionChange = (nextRegion: string) => {
    setFormRegion(nextRegion);
    setFormPlant('');
  };

  const handleSave = async () => {
    if (!formRegion.trim()) {
      toast.error('Please select a Region.');
      return;
    }
    if (!formPlant.trim()) {
      toast.error('Please select a Plant.');
      return;
    }
    if (!formMonth.trim()) {
      toast.error('Please select a Month.');
      return;
    }
    const parsedYear = Number(formYear);
    if (!formYear.trim() || Number.isNaN(parsedYear)) {
      toast.error('Please select a Year.');
      return;
    }
    const parsedCount = Number(formCount);
    if (!formCount.trim() || !Number.isInteger(parsedCount) || parsedCount < 1) {
      toast.error('Requirement count must be at least 1.');
      return;
    }

    const payload = {
      region: formRegion,
      plant: formPlant,
      month: formMonth,
      year: parsedYear,
      requirementCount: parsedCount,
      skillLevel: editingId !== null ? formSkill : ('L0' as const),
    };

    setIsSaving(true);
    try {
      if (editingId !== null) {
        const updated = await dojoRequirementsService.update(
          editingId,
          payload
        );
        setRecords((prev) =>
          prev.map((r) => (r.id === editingId ? updated : r))
        );
        toast.success('DOJO requirement updated.');
      } else {
        const created = await dojoRequirementsService.create(payload);
        const matchesActiveFilters =
          (regionFilter === 'ALL' || created.region === regionFilter) &&
          (plantFilter === 'ALL' || created.plant === plantFilter) &&
          (monthFilter === 'ALL' || created.month === monthFilter) &&
          (yearFilter === 'ALL' || String(created.year) === yearFilter);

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
      await dojoRequirementsService.remove(id);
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
          disabled={regionFilter === 'ALL'}
          onChange={(e) => {
            setPlantFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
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

        {(regionFilter !== 'ALL' ||
          plantFilter !== 'ALL' ||
          monthFilter !== 'ALL' ||
          yearFilter !== 'ALL') && (
          <button
            type="button"
            onClick={() => {
              setRegionFilter('ALL');
              setPlantFilter('ALL');
              setMonthFilter('ALL');
              setYearFilter('ALL');
              setCurrentPage(1);
            }}
            className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 text-[11px] font-semibold text-brand-600 transition-colors hover:bg-red-100"
          >
            <X className="h-3 w-3" />
            Clear Filters
          </button>
        )}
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
                  Set monthly DOJO trainee intake targets by region and plant.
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
                  <option value="">Select Region</option>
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
                  disabled={!formRegion || isLoadingModalPlants}
                  onChange={(e) => setFormPlant(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <option value="">
                    {!formRegion
                      ? 'Select Region first'
                      : isLoadingModalPlants
                        ? 'Loading plants...'
                        : 'Select Plant'}
                  </option>
                  {modalPlants.map((p) => (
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
                  <option value="">Select Month</option>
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
                  onChange={(e) => setFormYear(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900"
                >
                  <option value="">Select Year</option>
                  {YEARS.map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Requirement Count
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Enter requirement count"
                  value={formCount}
                  onChange={(e) =>
                    setFormCount(e.target.value.replace(/\D/g, ''))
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
