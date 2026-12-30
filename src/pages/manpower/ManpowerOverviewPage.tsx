import {
  Award,
  BarChart3,
  Download,
  Filter,
  GraduationCap,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { DashboardKpiTile } from '../../components/ui/DashboardKpiTile';
import {
  useAttendanceService,
  useDojoRequirementsService,
  useHierarchyService,
  useManpowerRequirementsService,
  useTrainingService,
  useWorkersService,
  type AttendanceRecord as ApiAttendanceRecord,
  type DojoRequirementRecord,
  type FullHierarchyData,
  type ManpowerRequirementRecord,
  type TrainingEnrollmentRecord,
  type WorkerRecord,
} from '../../services';
import { BarChartCard, type ChartDatum } from './components/BarChartCard';

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const MONTH_FULL = [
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
] as const;

const SKILL_LEVEL_DETAILS = [
  {
    level: 'L0',
    title: 'Initial / Basic Level',
    description: 'Initial onboarding & basic DOJO classroom orientation',
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-700',
  },
  {
    level: 'L1',
    title: 'Basic Training Completed',
    description: 'Classroom training completed; eligible for supervised OJT',
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-700',
  },
  {
    level: 'L2',
    title: 'OJT & Practical Completed',
    description: 'OJT & station practical competency completed',
    badgeClass: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  },
  {
    level: 'L3',
    title: 'Certified Operator',
    description: 'Licensed operator qualified for independent operation',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  {
    level: 'L4',
    title: 'Multi-Skilled / Trainer',
    description: 'Multi-process expert qualified to train & evaluate',
    badgeClass: 'border-purple-200 bg-purple-50 text-purple-700',
  },
];

const SKILL_LEVEL_TITLE_MAP: Record<string, string> = Object.fromEntries(
  SKILL_LEVEL_DETAILS.map((item) => [item.level, item.title])
);

function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDefaultDateRange(): { from: string; to: string } {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    from: formatIsoDate(firstDay),
    to: formatIsoDate(lastDay),
  };
}

function normalizeShift(value: string | null | undefined): string {
  if (!value) return '';
  const cleaned = value.trim().toLowerCase();
  if (cleaned === 'a' || cleaned === 'shift a') return 'shift a';
  if (cleaned === 'b' || cleaned === 'shift b') return 'shift b';
  if (cleaned === 'c' || cleaned === 'shift c') return 'shift c';
  if (cleaned === 'general' || cleaned === 'g') return 'general';
  return cleaned;
}

function parseMonthIndex(monthStr: string): number {
  const normalized = monthStr.trim().toLowerCase();
  const fullIdx = MONTH_FULL.findIndex((m) => m.toLowerCase() === normalized);
  if (fullIdx !== -1) return fullIdx;
  const shortIdx = MONTH_SHORT.findIndex((m) => m.toLowerCase() === normalized);
  if (shortIdx !== -1) return shortIdx;
  const numeric = Number(normalized);
  if (!Number.isNaN(numeric) && numeric >= 1 && numeric <= 12) {
    return numeric - 1;
  }
  return -1;
}

function buildDateBuckets(
  fromDate: string,
  toDate: string
): Array<{ iso: string; label: string }> {
  const start = new Date(`${fromDate}T00:00:00`);
  const end = new Date(`${toDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    return [];
  }

  const buckets: Array<{ iso: string; label: string }> = [];
  const cursor = new Date(start);
  const maxDays = 62;
  while (cursor <= end && buckets.length < maxDays) {
    const iso = formatIsoDate(cursor);
    const day = String(cursor.getDate()).padStart(2, '0');
    const mon = MONTH_SHORT[cursor.getMonth()] ?? '';
    buckets.push({ iso, label: `${day} ${mon}` });
    cursor.setDate(cursor.getDate() + 1);
  }
  return buckets;
}

export function ManpowerOverviewPage() {
  const navigate = useNavigate();
  const attendanceService = useAttendanceService();
  const hierarchyService = useHierarchyService();
  const workersService = useWorkersService();
  const manpowerRequirementsService = useManpowerRequirementsService();
  const dojoRequirementsService = useDojoRequirementsService();
  const trainingService = useTrainingService();

  const defaultRange = useMemo(() => getDefaultDateRange(), []);
  const [fromDate, setFromDate] = useState(defaultRange.from);
  const [toDate, setToDate] = useState(defaultRange.to);

  const [liveAttendance, setLiveAttendance] = useState<ApiAttendanceRecord[]>(
    []
  );
  const [liveHierarchy, setLiveHierarchy] = useState<FullHierarchyData | null>(
    null
  );
  const [liveWorkers, setLiveWorkers] = useState<WorkerRecord[]>([]);
  const [liveManpowerReqs, setLiveManpowerReqs] = useState<
    ManpowerRequirementRecord[]
  >([]);
  const [liveDojoReqs, setLiveDojoReqs] = useState<DojoRequirementRecord[]>([]);
  const [liveEnrollments, setLiveEnrollments] = useState<
    TrainingEnrollmentRecord[]
  >([]);

  const regionalUnits = useMemo(
    () =>
      liveHierarchy
        ? liveHierarchy.regionalUnits.map((r) => ({
            id: String(r.id),
            name: r.name,
          }))
        : [],
    [liveHierarchy]
  );
  const plants = useMemo(
    () =>
      liveHierarchy
        ? liveHierarchy.units.map((u) => ({
            id: String(u.id),
            regionalUnitId: String(u.regionalUnitId),
            name: u.name,
          }))
        : [],
    [liveHierarchy]
  );
  const departments = useMemo(
    () =>
      liveHierarchy
        ? liveHierarchy.departments.map((d) => ({
            id: String(d.id),
            plantId: String(d.unitId),
            name: d.name,
          }))
        : [],
    [liveHierarchy]
  );
  const subDepartments = useMemo(
    () =>
      liveHierarchy
        ? liveHierarchy.subDepartments.map((s) => ({
            id: String(s.id),
            departmentId: String(s.departmentId),
            name: s.name,
          }))
        : [],
    [liveHierarchy]
  );
  const ycCategories = useMemo(
    () =>
      liveHierarchy
        ? liveHierarchy.ycCategories.map((yc) => ({
            id: String(yc.id),
            subDepartmentId: String(yc.subDepartmentId),
            name: yc.name,
          }))
        : [],
    [liveHierarchy]
  );
  const customers = useMemo(
    () =>
      liveHierarchy
        ? liveHierarchy.customers.map((c) => ({
            id: String(c.id),
            ycCategoryId: String(c.ycCategoryId),
            name: c.name,
          }))
        : [],
    [liveHierarchy]
  );
  const lines = useMemo(() => {
    if (!liveHierarchy) return [];
    const custMap = new Map(customers.map((c) => [c.id, c]));
    const ycMap = new Map(ycCategories.map((yc) => [yc.id, yc]));
    return liveHierarchy.lines.map((l) => {
      const cId = String(l.customerId);
      const cust = custMap.get(cId);
      const yc = cust?.ycCategoryId ? ycMap.get(cust.ycCategoryId) : undefined;
      return {
        id: String(l.id),
        customerIds: [cId],
        ycCategoryId: cust?.ycCategoryId ?? '',
        subDepartmentId: yc?.subDepartmentId ?? '',
        name: l.name,
      };
    });
  }, [liveHierarchy, customers, ycCategories]);
  const processes = useMemo(
    () =>
      liveHierarchy
        ? liveHierarchy.processes.map((p) => ({
            id: String(p.id),
            lineId: String(p.lineId),
            name: p.name,
          }))
        : [],
    [liveHierarchy]
  );

  const [regionFilter, setRegionFilter] = useState('ALL');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [subDeptFilter, setSubDeptFilter] = useState('ALL');
  const [ycCategoryFilter, setYcCategoryFilter] = useState('ALL');
  const [customerFilter, setCustomerFilter] = useState('ALL');
  const [lineFilter, setLineFilter] = useState('ALL');
  const [processFilter, setProcessFilter] = useState('ALL');
  const [shiftFilter, setShiftFilter] = useState('ALL');

  // Load hierarchy, workers, manpower requirements, dojo requirements, and enrollments
  useEffect(() => {
    let active = true;

    Promise.allSettled([
      hierarchyService.getFullHierarchy(),
      workersService.getAllWorkers({ pageSize: 1000 }),
      manpowerRequirementsService.getAll(),
      dojoRequirementsService.getAll(),
      trainingService.getEnrollments(),
    ]).then(([hierRes, workersRes, mpRes, dojoRes, enrollRes]) => {
      if (!active) return;
      if (hierRes.status === 'fulfilled') setLiveHierarchy(hierRes.value);
      if (workersRes.status === 'fulfilled')
        setLiveWorkers(workersRes.value.items);
      if (mpRes.status === 'fulfilled') setLiveManpowerReqs(mpRes.value);
      if (dojoRes.status === 'fulfilled') setLiveDojoReqs(dojoRes.value);
      if (enrollRes.status === 'fulfilled') setLiveEnrollments(enrollRes.value);
    });

    return () => {
      active = false;
    };
  }, [
    hierarchyService,
    workersService,
    manpowerRequirementsService,
    dojoRequirementsService,
    trainingService,
  ]);

  // Load attendance for selected date range
  useEffect(() => {
    let active = true;
    attendanceService
      .getAll({ dateFrom: fromDate, dateTo: toDate })
      .then((rows) => {
        if (active) setLiveAttendance(rows);
      })
      .catch(() => {
        if (active) setLiveAttendance([]);
      });
    return () => {
      active = false;
    };
  }, [attendanceService, fromDate, toDate]);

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

  const customerOptions = useMemo(() => {
    const allowedYcIds = new Set(ycCategoryOptions.map((yc) => yc.id));
    return customers.filter((c) =>
      ycCategoryFilter !== 'ALL'
        ? c.ycCategoryId === ycCategoryFilter
        : allowedYcIds.has(c.ycCategoryId)
    );
  }, [customers, ycCategoryFilter, ycCategoryOptions]);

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

  const hasFilters =
    regionFilter !== 'ALL' ||
    plantFilter !== 'ALL' ||
    deptFilter !== 'ALL' ||
    subDeptFilter !== 'ALL' ||
    ycCategoryFilter !== 'ALL' ||
    customerFilter !== 'ALL' ||
    lineFilter !== 'ALL' ||
    processFilter !== 'ALL' ||
    shiftFilter !== 'ALL';

  const handleClear = () => {
    setRegionFilter('ALL');
    setPlantFilter('ALL');
    setDeptFilter('ALL');
    setSubDeptFilter('ALL');
    setYcCategoryFilter('ALL');
    setCustomerFilter('ALL');
    setLineFilter('ALL');
    setProcessFilter('ALL');
    setShiftFilter('ALL');
  };

  // Date buckets derived directly from selected fromDate -> toDate
  const dateBuckets = useMemo(
    () => buildDateBuckets(fromDate, toDate),
    [fromDate, toDate]
  );

  // Set of (year-month) keys covered by selected [fromDate, toDate]
  const selectedYearMonths = useMemo(() => {
    const keys = new Set<string>();
    for (const b of dateBuckets) {
      keys.add(b.iso.slice(0, 7)); // YYYY-MM
    }
    return keys;
  }, [dateBuckets]);

  // Filter live workers by selected hierarchy & shift
  const filteredWorkers = useMemo(() => {
    const normalizedShiftFilter =
      shiftFilter === 'ALL' ? '' : normalizeShift(shiftFilter);
    return liveWorkers.filter((w) => {
      if (regionFilter !== 'ALL' && String(w.regionId ?? '') !== regionFilter)
        return false;
      if (plantFilter !== 'ALL' && String(w.plantId ?? '') !== plantFilter)
        return false;
      if (deptFilter !== 'ALL' && String(w.departmentId ?? '') !== deptFilter)
        return false;
      if (
        subDeptFilter !== 'ALL' &&
        String(w.subDepartmentId ?? '') !== subDeptFilter
      )
        return false;
      if (
        ycCategoryFilter !== 'ALL' &&
        String(w.ycCategoryId ?? '') !== ycCategoryFilter
      )
        return false;
      if (
        customerFilter !== 'ALL' &&
        String(w.customerId ?? '') !== customerFilter
      )
        return false;
      if (lineFilter !== 'ALL' && String(w.lineId ?? '') !== lineFilter)
        return false;
      if (
        processFilter !== 'ALL' &&
        String(w.processId ?? '') !== processFilter
      )
        return false;
      if (
        normalizedShiftFilter &&
        normalizeShift(w.shiftId) !== normalizedShiftFilter
      )
        return false;
      return true;
    });
  }, [
    liveWorkers,
    regionFilter,
    plantFilter,
    deptFilter,
    subDeptFilter,
    ycCategoryFilter,
    customerFilter,
    lineFilter,
    processFilter,
    shiftFilter,
  ]);

  const filteredWorkerIds = useMemo(
    () => new Set(filteredWorkers.map((w) => w.id)),
    [filteredWorkers]
  );

  const workerById = useMemo(
    () => new Map(liveWorkers.map((w) => [w.id, w])),
    [liveWorkers]
  );

  // Filter live attendance by selected hierarchy/shift (when filters are active)
  const filteredAttendance = useMemo(() => {
    if (!hasFilters) return liveAttendance;
    return liveAttendance.filter((rec) => filteredWorkerIds.has(rec.workerId));
  }, [liveAttendance, hasFilters, filteredWorkerIds]);

  // Filter live manpower requirements by hierarchy/shift, preferring selected period
  const filteredManpowerReqs = useMemo(() => {
    const normalizedShiftFilter =
      shiftFilter === 'ALL' ? '' : normalizeShift(shiftFilter);
    const byHierarchy = liveManpowerReqs.filter((req) => {
      if (regionFilter !== 'ALL' && String(req.regionalUnitId) !== regionFilter)
        return false;
      if (plantFilter !== 'ALL' && String(req.plantId) !== plantFilter)
        return false;
      if (deptFilter !== 'ALL' && String(req.departmentId) !== deptFilter)
        return false;
      if (
        subDeptFilter !== 'ALL' &&
        String(req.subDepartmentId) !== subDeptFilter
      )
        return false;
      if (customerFilter !== 'ALL' && String(req.customerId) !== customerFilter)
        return false;
      if (lineFilter !== 'ALL' && String(req.lineId) !== lineFilter)
        return false;
      if (processFilter !== 'ALL' && String(req.processId) !== processFilter)
        return false;
      if (
        normalizedShiftFilter &&
        normalizeShift(req.shift) !== normalizedShiftFilter
      )
        return false;
      return true;
    });

    const inPeriod = byHierarchy.filter((req) => {
      const mIdx = parseMonthIndex(req.month);
      if (mIdx === -1) return false;
      const ym = `${req.year}-${String(mIdx + 1).padStart(2, '0')}`;
      return selectedYearMonths.has(ym);
    });

    return inPeriod.length > 0 ? inPeriod : byHierarchy;
  }, [
    liveManpowerReqs,
    regionFilter,
    plantFilter,
    deptFilter,
    subDeptFilter,
    customerFilter,
    lineFilter,
    processFilter,
    shiftFilter,
    selectedYearMonths,
  ]);

  // Filter live DOJO requirements by region/plant name, preferring selected period
  const filteredDojoReqs = useMemo(() => {
    const selectedRegionName =
      regionFilter === 'ALL'
        ? null
        : regionalUnits.find((r) => r.id === regionFilter)?.name.toLowerCase() ??
          null;
    const selectedPlantName =
      plantFilter === 'ALL'
        ? null
        : plants.find((p) => p.id === plantFilter)?.name.toLowerCase() ?? null;

    const byHierarchy = liveDojoReqs.filter((req) => {
      if (
        selectedRegionName &&
        req.region.trim().toLowerCase() !== selectedRegionName
      )
        return false;
      if (
        selectedPlantName &&
        req.plant.trim().toLowerCase() !== selectedPlantName
      )
        return false;
      return true;
    });

    const inPeriod = byHierarchy.filter((req) => {
      const mIdx = parseMonthIndex(req.month);
      if (mIdx === -1) return false;
      const ym = `${req.year}-${String(mIdx + 1).padStart(2, '0')}`;
      return selectedYearMonths.has(ym);
    });

    return inPeriod.length > 0 ? inPeriod : byHierarchy;
  }, [
    liveDojoReqs,
    regionFilter,
    plantFilter,
    regionalUnits,
    plants,
    selectedYearMonths,
  ]);

  // Filter enrollments by filtered workers
  const filteredEnrollments = useMemo(() => {
    if (!hasFilters) return liveEnrollments;
    return liveEnrollments.filter((e) => filteredWorkerIds.has(e.workerId));
  }, [liveEnrollments, hasFilters, filteredWorkerIds]);

  const activeEmployees = useMemo(
    () => filteredWorkers.filter((w) => w.status === 'EMPLOYEE'),
    [filteredWorkers]
  );

  const activeTrainees = useMemo(
    () => filteredWorkers.filter((w) => w.status === 'TRAINEE'),
    [filteredWorkers]
  );

  // 5 Executive KPI tiles computed directly from live backend records
  const kpis = useMemo(() => {
    const totalStations = processOptions.length;
    const operatorsRequired = filteredManpowerReqs.reduce(
      (sum, r) => sum + (Number(r.requirementCount) || 0),
      0
    );
    const operatorsAvailable = activeEmployees.length;
    const bufferRequired = filteredDojoReqs.reduce(
      (sum, r) => sum + (Number(r.requirementCount) || 0),
      0
    );
    const bufferAvailable = activeTrainees.length;
    return {
      totalStations,
      operatorsRequired,
      operatorsAvailable,
      bufferRequired,
      bufferAvailable,
    };
  }, [
    processOptions.length,
    filteredManpowerReqs,
    activeEmployees.length,
    filteredDojoReqs,
    activeTrainees.length,
  ]);

  // Right-side panel: Operators Required vs Available (L1–L4) from live backend
  const levelBreakdown = useMemo(() => {
    const reqByLevel: Record<string, number> = { L1: 0, L2: 0, L3: 0, L4: 0 };
    for (const req of filteredManpowerReqs) {
      if (req.skillLevel in reqByLevel) {
        reqByLevel[req.skillLevel] += Number(req.requirementCount) || 0;
      }
    }
    return [
      { level: 'L1', required: reqByLevel.L1, available: activeEmployees.length },
      { level: 'L2', required: reqByLevel.L2, available: 0 },
      { level: 'L3', required: reqByLevel.L3, available: 0 },
      { level: 'L4', required: reqByLevel.L4, available: 0 },
    ];
  }, [filteredManpowerReqs, activeEmployees.length]);

  const handleDownloadAvailableEmployees = (
    level: string,
    availableCount: number
  ) => {
    const employeesForLevel = level === 'L1' ? activeEmployees : [];

    if (employeesForLevel.length === 0) {
      toast.info(`No available ${level} employees found for the current filters.`);
      return;
    }

    const headers = [
      'Sr. No.',
      'Employee ID',
      'Worker Code',
      'Employee Name',
      'Skill Level',
      'Skill Description',
      'Regional Unit',
      'Plant',
      'Department',
      'Sub-Department',
      'Line',
      'Process',
      'Shift',
      'Status',
      'Period',
    ];

    const rows = employeesForLevel.map((emp, idx) => [
      idx + 1,
      emp.employeeCode ?? emp.workerCode,
      emp.workerCode,
      emp.fullName,
      level,
      SKILL_LEVEL_TITLE_MAP[level] ?? level,
      emp.regionName ?? '—',
      emp.plantName ?? '—',
      emp.departmentName ?? '—',
      emp.subDepartmentName ?? '—',
      emp.lineName ?? '—',
      emp.processName ?? '—',
      emp.shiftId ?? '—',
      emp.status,
      `${fromDate} to ${toDate}`,
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Available_${level}_Employees_${toDate}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(
      `Downloaded CSV for ${availableCount} available ${level} employees.`
    );
  };

  // 1. Daily Manpower Trend (Live Manpower Requirements + Live Employee Attendance)
  const dailyManpowerData: ChartDatum[] = useMemo(() => {
    const presentByDate = new Map<string, number>();
    const allocatedByDate = new Map<string, number>();

    for (const rec of filteredAttendance) {
      if (rec.type !== 'REGULAR_EMPLOYEE') continue;
      const iso = rec.date.slice(0, 10);
      if (
        rec.status === 'PRESENT' ||
        rec.status === 'HALF_DAY' ||
        rec.status === 'ABSENT' ||
        rec.status === 'APPROVED_LEAVE'
      ) {
        allocatedByDate.set(iso, (allocatedByDate.get(iso) ?? 0) + 1);
      }
      if (rec.status === 'PRESENT' || rec.status === 'HALF_DAY') {
        presentByDate.set(iso, (presentByDate.get(iso) ?? 0) + 1);
      }
    }

    const totalRequired = kpis.operatorsRequired;
    return dateBuckets.map((bucket) => ({
      label: bucket.label,
      values: {
        required: totalRequired,
        allocation: allocatedByDate.get(bucket.iso) ?? 0,
        actual: presentByDate.get(bucket.iso) ?? 0,
      },
    }));
  }, [dateBuckets, filteredAttendance, kpis.operatorsRequired]);

  // 2. Daily Absenteeism (Live Attendance ABSENT records per day)
  const dailyAbsenteeismData: ChartDatum[] = useMemo(() => {
    const absentByDate = new Map<string, number>();
    for (const rec of filteredAttendance) {
      if (rec.status === 'ABSENT') {
        const iso = rec.date.slice(0, 10);
        absentByDate.set(iso, (absentByDate.get(iso) ?? 0) + 1);
      }
    }
    return dateBuckets.map((bucket) => ({
      label: bucket.label,
      values: {
        absent: absentByDate.get(bucket.iso) ?? 0,
      },
    }));
  }, [dateBuckets, filteredAttendance]);

  const avgAbsenteeism = useMemo(() => {
    if (dailyAbsenteeismData.length === 0) return '0.0';
    const totalAbs = dailyAbsenteeismData.reduce(
      (sum, d) => sum + (d.values.absent ?? 0),
      0
    );
    return (totalAbs / dailyAbsenteeismData.length).toFixed(1);
  }, [dailyAbsenteeismData]);

  // 3. Weekly Attrition (Live INACTIVE / lastWorkingDate workers bucketed by week in range)
  const weeklyAttritionData: ChartDatum[] = useMemo(() => {
    const totalDays = dateBuckets.length;
    const weekCount = Math.max(4, Math.ceil(totalDays / 7));
    const counts = Array.from({ length: weekCount }, () => 0);

    if (totalDays > 0) {
      const startMs = new Date(`${dateBuckets[0].iso}T00:00:00`).getTime();
      const endMs = new Date(
        `${dateBuckets[totalDays - 1].iso}T23:59:59`
      ).getTime();

      for (const w of filteredWorkers) {
        const exitDateStr =
          w.lastWorkingDate ??
          (w.status === 'INACTIVE' ? w.updatedAt.slice(0, 10) : null);
        if (!exitDateStr) continue;
        const exitMs = new Date(`${exitDateStr.slice(0, 10)}T00:00:00`).getTime();
        if (Number.isNaN(exitMs) || exitMs < startMs || exitMs > endMs) continue;
        const dayOffset = Math.floor((exitMs - startMs) / (1000 * 60 * 60 * 24));
        const wkIdx = Math.min(weekCount - 1, Math.floor(dayOffset / 7));
        counts[wkIdx] += 1;
      }
    }

    return counts.map((count, idx) => ({
      label: `Wk ${idx + 1}`,
      values: { attrition: count },
    }));
  }, [dateBuckets, filteredWorkers]);

  const totalAttrition = useMemo(
    () =>
      weeklyAttritionData.reduce((sum, d) => sum + (d.values.attrition ?? 0), 0),
    [weeklyAttritionData]
  );

  // 4. DOJO Manpower Trend (Live DOJO Requirements + Enrollments + DOJO Attendance/Conversions)
  const dojoTrendData: ChartDatum[] = useMemo(() => {
    const planned = kpis.bufferRequired;
    const dojoPresentByDate = new Map<string, number>();

    for (const rec of filteredAttendance) {
      if (
        rec.type === 'DOJO_TRAINING' &&
        (rec.status === 'PRESENT' || rec.status === 'HALF_DAY')
      ) {
        const iso = rec.date.slice(0, 10);
        dojoPresentByDate.set(iso, (dojoPresentByDate.get(iso) ?? 0) + 1);
      }
    }

    return dateBuckets.map((bucket) => {
      const presentCount = dojoPresentByDate.get(bucket.iso) ?? 0;
      const activeEnrolledOnDate = filteredEnrollments.filter((e) => {
        const startIso = (e.trainingStartDate ?? e.createdAt).slice(0, 10);
        return startIso <= bucket.iso && e.trainingStatus !== 'FAILED';
      }).length;
      const deployedOnDate = filteredWorkers.filter((w) => {
        if (!w.convertedAt) return false;
        return w.convertedAt.slice(0, 10) <= bucket.iso;
      }).length;

      return {
        label: bucket.label,
        values: {
          planned,
          optimal: Math.max(presentCount, activeEnrolledOnDate),
          deployed: deployedOnDate,
        },
      };
    });
  }, [
    dateBuckets,
    kpis.bufferRequired,
    filteredAttendance,
    filteredEnrollments,
    filteredWorkers,
  ]);

  // 5. Skill Level Distribution (Live Manpower/DOJO Requirements + Live Workers & Attendance)
  const skillDistributionData: ChartDatum[] = useMemo(() => {
    const reqByLevel: Record<string, number> = {
      L0: 0,
      L1: 0,
      L2: 0,
      L3: 0,
      L4: 0,
    };

    for (const req of filteredDojoReqs) {
      if (req.skillLevel in reqByLevel) {
        reqByLevel[req.skillLevel] += Number(req.requirementCount) || 0;
      }
    }
    for (const req of filteredManpowerReqs) {
      if (req.skillLevel in reqByLevel) {
        reqByLevel[req.skillLevel] += Number(req.requirementCount) || 0;
      }
    }

    const presentTraineeIds = new Set<string>();
    const presentEmployeeIds = new Set<string>();
    for (const rec of filteredAttendance) {
      if (rec.status !== 'PRESENT' && rec.status !== 'HALF_DAY') continue;
      const worker = workerById.get(rec.workerId);
      if (rec.type === 'DOJO_TRAINING' || worker?.status === 'TRAINEE') {
        presentTraineeIds.add(rec.workerId);
      } else {
        presentEmployeeIds.add(rec.workerId);
      }
    }

    return [
      {
        label: 'L0',
        values: {
          required: reqByLevel.L0,
          allocation: activeTrainees.length,
          actual: presentTraineeIds.size,
        },
      },
      {
        label: 'L1',
        values: {
          required: reqByLevel.L1,
          allocation: activeEmployees.length,
          actual: presentEmployeeIds.size,
        },
      },
      {
        label: 'L2',
        values: { required: reqByLevel.L2, allocation: 0, actual: 0 },
      },
      {
        label: 'L3',
        values: { required: reqByLevel.L3, allocation: 0, actual: 0 },
      },
      {
        label: 'L4',
        values: { required: reqByLevel.L4, allocation: 0, actual: 0 },
      },
    ];
  }, [
    filteredDojoReqs,
    filteredManpowerReqs,
    filteredAttendance,
    workerById,
    activeTrainees.length,
    activeEmployees.length,
  ]);

  return (
    <div className="flex flex-1 flex-col gap-3">
      {/* Compact Header Banner + Inline Hierarchy Filters */}
      <div className="dojo-card shrink-0 overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-navy-900 px-3.5 py-1.5 text-white">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand-600" />
            <h1 className="text-sm font-extrabold tracking-tight">
              DOJO 2.0 Monitoring Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-300">
            <span>FROM</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-6 rounded-md border border-white/15 bg-white/10 px-2 text-[10.5px] font-medium text-white focus:border-white/40 focus:outline-none"
            />
            <span>TO</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-6 rounded-md border border-white/15 bg-white/10 px-2 text-[10.5px] font-medium text-white focus:border-white/40 focus:outline-none"
            />
          </div>
        </div>

        {/* Compact Cascading Hierarchy Filter Strip */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 bg-white px-3 py-1.5">
          <span className="inline-flex items-center gap-1 pr-0.5 text-[10.5px] font-bold text-navy-900">
            <Filter className="h-3 w-3 text-brand-600" />
            Filters
          </span>

          <select
            aria-label="Filter by Regional Unit"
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
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Regions</option>
            {regionalUnits.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Plant"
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
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Plants</option>
            {plantOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Department"
            disabled={plantFilter === 'ALL'}
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setSubDeptFilter('ALL');
              setYcCategoryFilter('ALL');
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Depts</option>
            {deptOptions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Sub-Department"
            disabled={deptFilter === 'ALL'}
            value={subDeptFilter}
            onChange={(e) => {
              setSubDeptFilter(e.target.value);
              setYcCategoryFilter('ALL');
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Sub-Depts</option>
            {subDeptOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by YC Category"
            disabled={subDeptFilter === 'ALL'}
            value={ycCategoryFilter}
            onChange={(e) => {
              setYcCategoryFilter(e.target.value);
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All YC Categories</option>
            {ycCategoryOptions.map((yc) => (
              <option key={yc.id} value={yc.id}>
                {yc.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Customer"
            disabled={ycCategoryFilter === 'ALL'}
            value={customerFilter}
            onChange={(e) => {
              setCustomerFilter(e.target.value);
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Customers</option>
            {customerOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Line"
            disabled={subDeptFilter === 'ALL'}
            value={lineFilter}
            onChange={(e) => {
              setLineFilter(e.target.value);
              setProcessFilter('ALL');
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Lines</option>
            {lineOptions.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Process"
            disabled={lineFilter === 'ALL'}
            value={processFilter}
            onChange={(e) => setProcessFilter(e.target.value)}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Processes</option>
            {processOptions.map((pr) => (
              <option key={pr.id} value={pr.id}>
                {pr.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Shift"
            value={shiftFilter}
            onChange={(e) => setShiftFilter(e.target.value)}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Shifts</option>
            <option value="A">A</option>
            <option value="General">General</option>
            <option value="B">B</option>
            <option value="C">C</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2 text-[10.5px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-navy-900"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* SINGLE-SCREEN EXECUTIVE COCKPIT */}
      <div className="grid flex-1 grid-cols-1 gap-3 xl:grid-cols-12">
        {/* LEFT 9 COLUMNS */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 xl:col-span-9">
          {/* 5 Compact Clickable KPI Tiles */}
          <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:grid-cols-5">
            <DashboardKpiTile
              compact
              label="Total Stations"
              value={kpis.totalStations}
              tone="slate"
              onClick={() => navigate('/manpower/critical-station-monitoring')}
            />
            <DashboardKpiTile
              compact
              label="Total Operators Required"
              value={kpis.operatorsRequired}
              tone="indigo"
              onClick={() => navigate('/manpower/requirements')}
            />
            <DashboardKpiTile
              compact
              label="Total Operators Available"
              value={kpis.operatorsAvailable}
              tone="blue"
              onClick={() => navigate('/manpower/requirements')}
            />
            <DashboardKpiTile
              compact
              label="Buffer Manpower Required"
              value={kpis.bufferRequired}
              tone="navy"
              onClick={() => navigate('/manpower/dojo-requirements')}
            />
            <DashboardKpiTile
              compact
              label="Buffer Manpower Available"
              value={kpis.bufferAvailable}
              tone="crimson"
              onClick={() => navigate('/manpower/dojo-requirements')}
            />
          </div>

          {/* Row 1 Graphs: Daily Manpower Trend + DOJO Manpower Trend */}
          <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-2">
            <BarChartCard
              title="Daily Manpower Trend"
              icon={BarChart3}
              iconClass="bg-slate-100 text-navy-900"
              compact
              scrollable
              barWidth={10}
              height={120}
              series={[
                { key: 'required', label: 'Required', color: '#0e1a35' },
                {
                  key: 'allocation',
                  label: 'Allocation',
                  tooltipLabel: 'Allocation (Absent + Present)',
                  color: '#64748b',
                },
                { key: 'actual', label: 'Actual Present', color: '#10b981' },
              ]}
              data={dailyManpowerData}
            />

            <BarChartCard
              title="DOJO Manpower Trend"
              icon={GraduationCap}
              iconClass="bg-purple-50 text-purple-600"
              compact
              scrollable
              barWidth={10}
              height={120}
              series={[
                { key: 'planned', label: 'Planned', color: '#0e1a35' },
                { key: 'optimal', label: 'Optimal', color: '#10b981' },
                { key: 'deployed', label: 'Deployed', color: '#7c3aed' },
              ]}
              data={dojoTrendData}
            />
          </div>

          {/* Row 2 Graphs: Weekly Attrition + Daily Absenteeism + Skill Level Distribution */}
          <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-3">
            <BarChartCard
              title="Weekly Attrition"
              icon={TrendingUp}
              iconClass="bg-purple-50 text-purple-600"
              badgeText={`Total: ${totalAttrition} left`}
              badgeClass="border-purple-200 bg-purple-50 text-purple-700"
              compact
              barWidth={24}
              height={120}
              series={[
                {
                  key: 'attrition',
                  label: 'Weekly Attrition',
                  color: '#7c3aed',
                },
              ]}
              data={weeklyAttritionData}
            />

            <BarChartCard
              title="Daily Absenteeism"
              icon={TrendingDown}
              iconClass="bg-red-50 text-brand-600"
              badgeText={`Avg ${avgAbsenteeism}/day`}
              badgeClass="border-red-200 bg-red-50 text-brand-600"
              compact
              scrollable
              barWidth={14}
              height={120}
              series={[
                {
                  key: 'absent',
                  label: 'Daily Absenteeism',
                  color: '#d1151a',
                },
              ]}
              data={dailyAbsenteeismData}
            />

            <BarChartCard
              title="Skill Level Distribution"
              icon={Award}
              iconClass="bg-slate-100 text-navy-900"
              compact
              barWidth={11}
              height={120}
              series={[
                { key: 'required', label: 'Required', color: '#0e1a35' },
                { key: 'allocation', label: 'Allocation', color: '#64748b' },
                {
                  key: 'actual',
                  label: 'Actual',
                  tooltipLabel: 'Actual Present',
                  color: '#10b981',
                },
              ]}
              data={skillDistributionData}
            />
          </div>
        </div>

        {/* RIGHT 3 COLUMNS: Operators Required vs Available (L1-L4) + Skill Level Details */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 xl:col-span-3">
          {/* Operators Required Vs Available Panel */}
          <div className="dojo-card flex flex-1 flex-col justify-between rounded-2xl p-3">
            <div className="mb-2 border-b border-slate-100 pb-1.5 text-center">
              <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-navy-900">
                Operators Required Vs Available
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {levelBreakdown.map((item) => {
                const hasGap = item.available < item.required;
                return (
                  <div key={item.level} className="contents">
                    <div className="rounded-lg border border-slate-200 bg-slate-50/90 px-2 py-1.5 text-center">
                      <p className="text-base font-extrabold leading-none text-navy-900">
                        {item.required}
                      </p>
                      <p className="mt-0.5 text-[10px] font-semibold text-slate-600">
                        {item.level} Required
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleDownloadAvailableEmployees(
                          item.level,
                          item.available
                        )
                      }
                      title={`Download CSV of ${item.available} available ${item.level} employees`}
                      className={
                        hasGap
                          ? 'group cursor-pointer rounded-lg border border-red-200/80 bg-red-50/60 px-2 py-1.5 text-center transition-all hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-brand-500/30'
                          : 'group cursor-pointer rounded-lg border border-emerald-200/80 bg-emerald-50/60 px-2 py-1.5 text-center transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50 hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30'
                      }
                    >
                      <p
                        className={
                          hasGap
                            ? 'text-base font-extrabold leading-none text-brand-700'
                            : 'text-base font-extrabold leading-none text-emerald-700'
                        }
                      >
                        {item.available}
                      </p>
                      <p className="mt-0.5 inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-slate-600">
                        <span>{item.level} Available</span>
                        <Download className="h-2.5 w-2.5 opacity-60 transition-opacity group-hover:opacity-100" />
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Skill Level Details */}
          <div className="dojo-card flex flex-1 flex-col overflow-hidden rounded-2xl">
            <div className="bg-navy-900 px-3 py-1.5 text-white">
              <h2 className="text-[11px] font-bold leading-snug">
                Skill Level Details
              </h2>
            </div>
            <ul className="flex flex-1 flex-col justify-between divide-y divide-slate-100 bg-white">
              {SKILL_LEVEL_DETAILS.map((item, idx) => (
                <li
                  key={item.level}
                  className={
                    idx % 2 === 0
                      ? 'flex items-start gap-2 bg-slate-50/70 px-3 py-1.5'
                      : 'flex items-start gap-2 bg-white px-3 py-1.5'
                  }
                >
                  <span
                    className={`mt-0.5 inline-flex shrink-0 items-center justify-center rounded-md border px-1.5 py-0.5 text-[9.5px] font-extrabold leading-none ${item.badgeClass}`}
                  >
                    {item.level}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold leading-tight text-navy-900">
                      {item.title}
                    </p>
                    <p className="truncate text-[10px] leading-snug text-slate-500">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
