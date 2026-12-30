import * as Dialog from '@radix-ui/react-dialog';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { FilterPanelCard } from '../../components/ui/FilterPanelCard';
import {
  useHierarchyService,
  useManpowerRequirementsService,
  type FullHierarchyData,
  type ManpowerRequirementRecord,
} from '../../services';
import { cn } from '../../utils/cn';

type ManpowerRequirementItem = ManpowerRequirementRecord;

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
const SKILL_LEVELS: ManpowerRequirementItem['skillLevel'][] = [
  'L1',
  'L2',
  'L3',
  'L4',
];

const EMPTY_HIERARCHY: FullHierarchyData = {
  regionalUnits: [],
  units: [],
  departments: [],
  subDepartments: [],
  ycCategories: [],
  customers: [],
  lines: [],
  processes: [],
};

export function ManpowerRequirementsPage() {
  const manpowerRequirementsService = useManpowerRequirementsService();
  const hierarchyService = useHierarchyService();

  const [hierarchy, setHierarchy] =
    useState<FullHierarchyData>(EMPTY_HIERARCHY);

  const regionalUnits = useMemo(
    () =>
      hierarchy.regionalUnits.map((r) => ({
        id: String(r.id),
        name: r.name,
      })),
    [hierarchy.regionalUnits]
  );
  const plants = useMemo(
    () =>
      hierarchy.units.map((u) => ({
        id: String(u.id),
        regionalUnitId: String(u.regionalUnitId),
        name: u.name,
      })),
    [hierarchy.units]
  );
  const departments = useMemo(
    () =>
      hierarchy.departments.map((d) => ({
        id: String(d.id),
        plantId: String(d.unitId),
        name: d.name,
      })),
    [hierarchy.departments]
  );
  const subDepartments = useMemo(
    () =>
      hierarchy.subDepartments.map((s) => ({
        id: String(s.id),
        departmentId: String(s.departmentId),
        name: s.name,
      })),
    [hierarchy.subDepartments]
  );
  const ycCategories = useMemo(
    () =>
      hierarchy.ycCategories.map((yc) => ({
        id: String(yc.id),
        subDepartmentId: String(yc.subDepartmentId),
        name: yc.name,
      })),
    [hierarchy.ycCategories]
  );
  const customers = useMemo(
    () =>
      hierarchy.customers.map((c) => ({
        id: String(c.id),
        ycCategoryId: String(c.ycCategoryId),
        name: c.name,
      })),
    [hierarchy.customers]
  );
  const lines = useMemo(() => {
    const custMap = new Map(customers.map((c) => [c.id, c]));
    const ycMap = new Map(ycCategories.map((yc) => [yc.id, yc]));
    return hierarchy.lines.map((l) => {
      const custId = String(l.customerId);
      const cust = custMap.get(custId);
      const yc = cust ? ycMap.get(cust.ycCategoryId) : undefined;
      return {
        id: String(l.id),
        customerId: custId,
        customerIds: [custId],
        ycCategoryId: cust?.ycCategoryId ?? '',
        subDepartmentId: yc?.subDepartmentId ?? '',
        name: l.name,
      };
    });
  }, [hierarchy.lines, customers, ycCategories]);
  const processes = useMemo(
    () =>
      hierarchy.processes.map((p) => ({
        id: String(p.id),
        lineId: String(p.lineId),
        name: p.name,
      })),
    [hierarchy.processes]
  );

  const [records, setRecords] = useState<ManpowerRequirementItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Full 8-level hierarchy filters + shift/month/year/skill
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [subDeptFilter, setSubDeptFilter] = useState('ALL');
  const [ycCategoryFilter, setYcCategoryFilter] = useState('ALL');
  const [customerFilter, setCustomerFilter] = useState('ALL');
  const [lineFilter, setLineFilter] = useState('ALL');
  const [processFilter, setProcessFilter] = useState('ALL');
  const [shiftFilter, setShiftFilter] = useState('ALL');
  const [monthFilter, setMonthFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [skillFilter, setSkillFilter] = useState('ALL');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Add / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formRegionId, setFormRegionId] = useState('');
  const [formPlantId, setFormPlantId] = useState('');
  const [formDeptId, setFormDeptId] = useState('');
  const [formSubDeptId, setFormSubDeptId] = useState('');
  const [formCustomerId, setFormCustomerId] = useState('');
  const [formLineId, setFormLineId] = useState('');
  const [formProcessId, setFormProcessId] = useState('');
  const [formShift, setFormShift] =
    useState<ManpowerRequirementItem['shift']>('Shift A');
  const [formMonth, setFormMonth] = useState('December');
  const [formYear, setFormYear] = useState(2026);
  const [formSkill, setFormSkill] =
    useState<ManpowerRequirementItem['skillLevel']>('L1');
  const [formCount, setFormCount] = useState('');

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [hierarchyData, recordsData] = await Promise.all([
          hierarchyService.getFullHierarchy(),
          manpowerRequirementsService.getAll(),
        ]);
        if (active) {
          setHierarchy(hierarchyData);
          setRecords(recordsData);
        }
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof Error
              ? err.message
              : 'Failed to load manpower requirements.'
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    void loadData();
    return () => {
      active = false;
    };
  }, [hierarchyService, manpowerRequirementsService]);

  // Lookup maps
  const regionMap = useMemo(
    () => new Map(regionalUnits.map((r) => [r.id, r.name])),
    [regionalUnits]
  );
  const plantMap = useMemo(
    () => new Map(plants.map((p) => [p.id, p.name])),
    [plants]
  );
  const deptMap = useMemo(
    () => new Map(departments.map((d) => [d.id, d.name])),
    [departments]
  );
  const subDeptMap = useMemo(
    () => new Map(subDepartments.map((s) => [s.id, s.name])),
    [subDepartments]
  );
  const customerMap = useMemo(
    () => new Map(customers.map((c) => [c.id, c.name])),
    [customers]
  );
  const lineMap = useMemo(
    () => new Map(lines.map((l) => [l.id, l.name])),
    [lines]
  );
  const processMap = useMemo(
    () => new Map(processes.map((p) => [p.id, p.name])),
    [processes]
  );

  // Cascading filter options
  const plantOptions = useMemo(
    () =>
      regionFilter === 'ALL'
        ? plants
        : plants.filter((p) => p.regionalUnitId === regionFilter),
    [plants, regionFilter]
  );

  const deptOptions = useMemo(() => {
    const allowedPlantIds = new Set(plantOptions.map((p) => p.id));
    return departments.filter((d) =>
      plantFilter !== 'ALL'
        ? d.plantId === plantFilter
        : allowedPlantIds.has(d.plantId)
    );
  }, [departments, plantFilter, plantOptions]);

  const subDeptOptions = useMemo(() => {
    const allowedDeptIds = new Set(deptOptions.map((d) => d.id));
    return subDepartments.filter((s) =>
      deptFilter !== 'ALL'
        ? s.departmentId === deptFilter
        : allowedDeptIds.has(s.departmentId)
    );
  }, [subDepartments, deptFilter, deptOptions]);

  const ycCategoryOptions = useMemo(() => {
    const allowedSubIds = new Set(subDeptOptions.map((s) => s.id));
    return ycCategories.filter((yc) =>
      subDeptFilter !== 'ALL'
        ? yc.subDepartmentId === subDeptFilter
        : allowedSubIds.has(yc.subDepartmentId)
    );
  }, [ycCategories, subDeptFilter, subDeptOptions]);

  const lineOptions = useMemo(() => {
    const allowedSubIds = new Set(subDeptOptions.map((s) => s.id));
    return lines.filter((l) => {
      const matchesSub =
        subDeptFilter !== 'ALL'
          ? l.subDepartmentId === subDeptFilter
          : allowedSubIds.has(l.subDepartmentId);
      const matchesYc =
        ycCategoryFilter === 'ALL' || l.ycCategoryId === ycCategoryFilter;
      const matchesCustomer =
        customerFilter === 'ALL' || l.customerIds.includes(customerFilter);
      return matchesSub && matchesYc && matchesCustomer;
    });
  }, [lines, subDeptFilter, subDeptOptions, ycCategoryFilter, customerFilter]);

  const processOptions = useMemo(() => {
    const allowedLineIds = new Set(lineOptions.map((l) => l.id));
    return processes.filter((p) =>
      lineFilter !== 'ALL'
        ? p.lineId === lineFilter
        : allowedLineIds.has(p.lineId)
    );
  }, [processes, lineFilter, lineOptions]);

  // Cascading modal form options
  const formPlantOptions = useMemo(
    () =>
      formRegionId
        ? plants.filter((p) => p.regionalUnitId === formRegionId)
        : [],
    [plants, formRegionId]
  );
  const formDeptOptions = useMemo(
    () =>
      formPlantId ? departments.filter((d) => d.plantId === formPlantId) : [],
    [departments, formPlantId]
  );
  const formSubDeptOptions = useMemo(
    () =>
      formDeptId
        ? subDepartments.filter((s) => s.departmentId === formDeptId)
        : [],
    [subDepartments, formDeptId]
  );
  const formCustomerOptions = useMemo(() => {
    if (!formSubDeptId) return [];
    const ycIdsForSub = new Set(
      ycCategories
        .filter((yc) => yc.subDepartmentId === formSubDeptId)
        .map((yc) => yc.id)
    );
    return customers.filter((c) => ycIdsForSub.has(c.ycCategoryId));
  }, [customers, ycCategories, formSubDeptId]);
  const formLineOptions = useMemo(
    () =>
      formCustomerId
        ? lines.filter((l) => l.customerId === formCustomerId)
        : [],
    [lines, formCustomerId]
  );
  const formProcessOptions = useMemo(
    () => (formLineId ? processes.filter((p) => p.lineId === formLineId) : []),
    [processes, formLineId]
  );

  const filteredRecords = useMemo(() => {
    const lineYcMap = new Map(lines.map((l) => [l.id, l.ycCategoryId]));
    const normalizeShift = (s: string) => s.replace(/^Shift\s+/i, '');
    return records.filter((r) => {
      if (regionFilter !== 'ALL' && r.regionalUnitId !== regionFilter)
        return false;
      if (plantFilter !== 'ALL' && r.plantId !== plantFilter) return false;
      if (deptFilter !== 'ALL' && r.departmentId !== deptFilter) return false;
      if (subDeptFilter !== 'ALL' && r.subDepartmentId !== subDeptFilter)
        return false;
      if (
        ycCategoryFilter !== 'ALL' &&
        lineYcMap.get(r.lineId) !== ycCategoryFilter
      )
        return false;
      if (customerFilter !== 'ALL' && r.customerId !== customerFilter)
        return false;
      if (lineFilter !== 'ALL' && r.lineId !== lineFilter) return false;
      if (processFilter !== 'ALL' && r.processId !== processFilter)
        return false;
      if (shiftFilter !== 'ALL' && normalizeShift(r.shift) !== shiftFilter)
        return false;
      if (monthFilter !== 'ALL' && r.month !== monthFilter) return false;
      if (yearFilter !== 'ALL' && String(r.year) !== yearFilter) return false;
      if (skillFilter !== 'ALL' && r.skillLevel !== skillFilter) return false;
      return true;
    });
  }, [
    records,
    lines,
    regionFilter,
    plantFilter,
    deptFilter,
    subDeptFilter,
    ycCategoryFilter,
    customerFilter,
    lineFilter,
    processFilter,
    shiftFilter,
    monthFilter,
    yearFilter,
    skillFilter,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginated = filteredRecords.slice(startIdx, startIdx + pageSize);

  const hasFilters =
    regionFilter !== 'ALL' ||
    plantFilter !== 'ALL' ||
    deptFilter !== 'ALL' ||
    subDeptFilter !== 'ALL' ||
    ycCategoryFilter !== 'ALL' ||
    customerFilter !== 'ALL' ||
    lineFilter !== 'ALL' ||
    processFilter !== 'ALL' ||
    shiftFilter !== 'ALL' ||
    monthFilter !== 'ALL' ||
    yearFilter !== 'ALL' ||
    skillFilter !== 'ALL';

  const openAddModal = () => {
    setEditingId(null);
    setFormRegionId('');
    setFormPlantId('');
    setFormDeptId('');
    setFormSubDeptId('');
    setFormCustomerId('');
    setFormLineId('');
    setFormProcessId('');
    setFormShift('Shift A');
    setFormMonth('December');
    setFormYear(2026);
    setFormSkill('L1');
    setFormCount('');
    setModalOpen(true);
  };

  const openEditModal = (item: ManpowerRequirementItem) => {
    setEditingId(item.id);
    setFormRegionId(item.regionalUnitId);
    setFormPlantId(item.plantId);
    setFormDeptId(item.departmentId);
    setFormSubDeptId(item.subDepartmentId);
    setFormCustomerId(item.customerId);
    setFormLineId(item.lineId);
    setFormProcessId(item.processId);
    setFormShift(item.shift);
    setFormMonth(item.month);
    setFormYear(item.year);
    setFormSkill(item.skillLevel === 'L0' ? 'L1' : item.skillLevel);
    setFormCount(String(item.requirementCount));
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!formRegionId || !formPlantId || !formDeptId || !formSubDeptId || !formLineId || !formProcessId) {
      toast.error('Please select the complete hierarchy from Regional Unit to Process.');
      return;
    }
    const parsedCount = Number(formCount);
    if (!formCount.trim() || !Number.isInteger(parsedCount) || parsedCount < 1) {
      toast.error('Requirement count must be at least 1.');
      return;
    }

    const payload = {
      regionalUnitId: formRegionId,
      plantId: formPlantId,
      departmentId: formDeptId,
      subDepartmentId: formSubDeptId,
      customerId: formCustomerId,
      lineId: formLineId,
      processId: formProcessId,
      shift: formShift,
      month: formMonth,
      year: formYear,
      skillLevel: formSkill,
      requirementCount: parsedCount,
    };

    setIsSaving(true);
    try {
      if (editingId !== null) {
        const updated = await manpowerRequirementsService.update(
          editingId,
          payload
        );
        setRecords((prev) =>
          prev.map((r) => (r.id === editingId ? updated : r))
        );
        toast.success('Manpower requirement updated.');
      } else {
        const created = await manpowerRequirementsService.create(payload);
        setRecords((prev) => [created, ...prev]);
        toast.success('New manpower requirement added.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Failed to save manpower requirement.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await manpowerRequirementsService.remove(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
      toast.info('Manpower requirement removed.');
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Failed to delete manpower requirement.'
      );
    }
  };

  return (
    <div className="space-y-5">
      {/* Unified Filter Panel Card */}
      <FilterPanelCard title="Manpower Requirements">

        <select
          aria-label="Regional Unit"
          value={regionFilter}
          onChange={(e) => {
            setRegionFilter(e.target.value);
            setPlantFilter('ALL');
            setDeptFilter('ALL');
            setSubDeptFilter('ALL');
            setYcCategoryFilter('ALL');
            setCustomerFilter('ALL');
            setLineFilter('ALL');
            setProcessFilter('ALL');
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Regional Units</option>
          {regionalUnits.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Plant"
          disabled={regionFilter === 'ALL'}
          value={plantFilter}
          onChange={(e) => {
            setPlantFilter(e.target.value);
            setDeptFilter('ALL');
            setSubDeptFilter('ALL');
            setYcCategoryFilter('ALL');
            setCustomerFilter('ALL');
            setLineFilter('ALL');
            setProcessFilter('ALL');
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Plants</option>
          {plantOptions.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Department"
          disabled={plantFilter === 'ALL'}
          value={deptFilter}
          onChange={(e) => {
            setDeptFilter(e.target.value);
            setSubDeptFilter('ALL');
            setYcCategoryFilter('ALL');
            setCustomerFilter('ALL');
            setLineFilter('ALL');
            setProcessFilter('ALL');
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Departments</option>
          {deptOptions.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Sub-Department"
          disabled={deptFilter === 'ALL'}
          value={subDeptFilter}
          onChange={(e) => {
            setSubDeptFilter(e.target.value);
            setYcCategoryFilter('ALL');
            setCustomerFilter('ALL');
            setLineFilter('ALL');
            setProcessFilter('ALL');
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Sub-Departments</option>
          {subDeptOptions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          aria-label="YC Category"
          disabled={subDeptFilter === 'ALL'}
          value={ycCategoryFilter}
          onChange={(e) => {
            setYcCategoryFilter(e.target.value);
            setCustomerFilter('ALL');
            setLineFilter('ALL');
            setProcessFilter('ALL');
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All YC Categories</option>
          {ycCategoryOptions.map((yc) => (
            <option key={yc.id} value={yc.id}>
              {yc.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Customer"
          disabled={ycCategoryFilter === 'ALL'}
          value={customerFilter}
          onChange={(e) => {
            setCustomerFilter(e.target.value);
            setLineFilter('ALL');
            setProcessFilter('ALL');
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Customers</option>
          {(ycCategoryFilter === 'ALL'
            ? customers
            : customers.filter((c) => c.ycCategoryId === ycCategoryFilter)
          ).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Line"
          disabled={customerFilter === 'ALL'}
          value={lineFilter}
          onChange={(e) => {
            setLineFilter(e.target.value);
            setProcessFilter('ALL');
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Lines</option>
          {lineOptions.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Process"
          disabled={lineFilter === 'ALL'}
          value={processFilter}
          onChange={(e) => {
            setProcessFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Processes</option>
          {processOptions.map((pr) => (
            <option key={pr.id} value={pr.id}>
              {pr.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Shift"
          value={shiftFilter}
          onChange={(e) => {
            setShiftFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Shifts</option>
          <option value="A">A</option>
          <option value="General">General</option>
          <option value="B">B</option>
          <option value="C">C</option>
        </select>

        <select
          aria-label="Month"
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
          aria-label="Year"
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
          aria-label="Skill Level"
          value={skillFilter}
          onChange={(e) => {
            setSkillFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Skill Levels</option>
          {SKILL_LEVELS.map((sk) => (
            <option key={sk} value={sk}>
              {sk}
            </option>
          ))}
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setRegionFilter('ALL');
              setPlantFilter('ALL');
              setDeptFilter('ALL');
              setSubDeptFilter('ALL');
              setYcCategoryFilter('ALL');
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
              setShiftFilter('ALL');
              setMonthFilter('ALL');
              setYearFilter('ALL');
              setSkillFilter('ALL');
              setCurrentPage(1);
            }}
            className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 text-[11px] font-semibold text-brand-600 transition-colors hover:bg-red-100"
          >
            <X className="h-3 w-3" />
            Clear Filters
          </button>
        )}
      </FilterPanelCard>

      {/* Main Records Table Card */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-white">
              <Users className="h-4.5 w-4.5" />
            </div>
            <h2 className="text-base font-bold text-navy-900">
              Manpower Requirement Records
            </h2>
          </div>

          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openAddModal}
          >
            Add Requirement
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[10.5px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Regional Unit &amp; Plant</th>
                <th className="px-4 py-3">Department &amp; Sub-Dept</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Line &amp; Process</th>
                <th className="px-4 py-3">Shift</th>
                <th className="px-4 py-3">Month &amp; Year</th>
                <th className="px-4 py-3">Skill Level</th>
                <th className="px-4 py-3 text-center">Requirement Count</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    Loading manpower requirements...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No manpower requirement records match the selected filters.
                  </td>
                </tr>
              ) : (
                paginated.map((row, idx) => (
                  <tr
                    key={row.id}
                    className="whitespace-nowrap transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-3.5 font-medium text-slate-500">
                      {startIdx + idx + 1}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-navy-900">
                        {plantMap.get(row.plantId) ?? row.plantId}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {regionMap.get(row.regionalUnitId) ??
                          row.regionalUnitId}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-navy-900">
                        {deptMap.get(row.departmentId) ?? row.departmentId}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {subDeptMap.get(row.subDepartmentId) ??
                          row.subDepartmentId}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700">
                      {customerMap.get(row.customerId) ?? row.customerId}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-navy-900">
                        {lineMap.get(row.lineId) ?? row.lineId}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {processMap.get(row.processId) ?? row.processId}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {row.shift}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="inline-flex items-center gap-1.5 font-semibold text-navy-900">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>{row.month}</span>
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-bold text-navy-900">
                          {row.year}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                          row.skillLevel === 'L3' || row.skillLevel === 'L4'
                            ? 'border-purple-200 bg-purple-50 text-purple-700'
                            : 'border-blue-200 bg-blue-50 text-blue-700'
                        )}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {row.skillLevel}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex min-w-[36px] justify-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-navy-900">
                        {row.requirementCount}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(row)}
                          aria-label="Edit requirement"
                          className="flex h-7.5 w-7.5 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(row.id)}
                          aria-label="Delete requirement"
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

      {/* Add / Edit Modal (Full 7-Level Cascading Hierarchy) */}
      <Dialog.Root open={modalOpen} onOpenChange={setModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-full max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  {editingId
                    ? 'Edit Manpower Requirement'
                    : 'Add Manpower Requirement'}
                </Dialog.Title>
                <Dialog.Description className="mt-0.5 text-xs text-slate-500">
                  Select hierarchy from Regional Unit down to Process and set
                  shift and skill targets.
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

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Regional Unit
                </label>
                <select
                  value={formRegionId}
                  onChange={(e) => {
                    setFormRegionId(e.target.value);
                    setFormPlantId('');
                    setFormDeptId('');
                    setFormSubDeptId('');
                    setFormCustomerId('');
                    setFormLineId('');
                    setFormProcessId('');
                  }}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900"
                >
                  <option value="">Select Regional Unit</option>
                  {regionalUnits.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Plant / Unit
                </label>
                <select
                  value={formPlantId}
                  disabled={!formRegionId}
                  onChange={(e) => {
                    setFormPlantId(e.target.value);
                    setFormDeptId('');
                    setFormSubDeptId('');
                    setFormCustomerId('');
                    setFormLineId('');
                    setFormProcessId('');
                  }}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <option value="">
                    {!formRegionId
                      ? 'Select Regional Unit first'
                      : 'Select Plant / Unit'}
                  </option>
                  {formPlantOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Department
                </label>
                <select
                  value={formDeptId}
                  disabled={!formPlantId}
                  onChange={(e) => {
                    setFormDeptId(e.target.value);
                    setFormSubDeptId('');
                    setFormCustomerId('');
                    setFormLineId('');
                    setFormProcessId('');
                  }}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <option value="">
                    {!formPlantId
                      ? 'Select Plant / Unit first'
                      : 'Select Department'}
                  </option>
                  {formDeptOptions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Sub-Department
                </label>
                <select
                  value={formSubDeptId}
                  disabled={!formDeptId}
                  onChange={(e) => {
                    setFormSubDeptId(e.target.value);
                    setFormCustomerId('');
                    setFormLineId('');
                    setFormProcessId('');
                  }}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <option value="">
                    {!formDeptId
                      ? 'Select Department first'
                      : 'Select Sub-Department'}
                  </option>
                  {formSubDeptOptions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Customer
                </label>
                <select
                  value={formCustomerId}
                  disabled={!formSubDeptId}
                  onChange={(e) => {
                    setFormCustomerId(e.target.value);
                    setFormLineId('');
                    setFormProcessId('');
                  }}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <option value="">
                    {!formSubDeptId
                      ? 'Select Sub-Department first'
                      : formCustomerOptions.length === 0
                        ? 'No customers for selected sub-department'
                        : 'Select Customer'}
                  </option>
                  {formCustomerOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Line
                </label>
                <select
                  value={formLineId}
                  disabled={!formCustomerId}
                  onChange={(e) => {
                    setFormLineId(e.target.value);
                    setFormProcessId('');
                  }}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <option value="">
                    {!formCustomerId
                      ? 'Select Customer first'
                      : formLineOptions.length === 0
                        ? 'No lines for selected customer'
                        : 'Select Line'}
                  </option>
                  {formLineOptions.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Process
                </label>
                <select
                  value={formProcessId}
                  disabled={!formLineId}
                  onChange={(e) => setFormProcessId(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <option value="">
                    {!formLineId
                      ? 'Select Line first'
                      : formProcessOptions.length === 0
                        ? 'No processes for selected line'
                        : 'Select Process'}
                  </option>
                  {formProcessOptions.map((pr) => (
                    <option key={pr.id} value={pr.id}>
                      {pr.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Shift
                </label>
                <select
                  value={formShift}
                  onChange={(e) =>
                    setFormShift(
                      e.target.value as ManpowerRequirementItem['shift']
                    )
                  }
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900"
                >
                  <option value="Shift A">A</option>
                  <option value="General">General</option>
                  <option value="Shift B">B</option>
                  <option value="Shift C">C</option>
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
                      e.target.value as ManpowerRequirementItem['skillLevel']
                    )
                  }
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900"
                >
                  {SKILL_LEVELS.map((sk) => (
                    <option key={sk} value={sk}>
                      {sk}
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

              <div className="sm:col-span-2">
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
