import {
  ArrowRight,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Download,
  Eye,
  History,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { DashboardKpiTile } from '../../../components/ui/DashboardKpiTile';
import { FilterPanelCard } from '../../../components/ui/FilterPanelCard';
import { cn } from '../../../utils/cn';
import { INITIAL_HIERARCHY_DATA } from '../RegionalHierarchy/mockData';
import {
  AssignEvaluationModal,
  type AssignEvaluationPayload,
} from './components/AssignEvaluationModal';
import {
  EmployeeSkillProfileDrawer,
  type SkillHierarchyLookups,
} from './components/EmployeeSkillProfileDrawer';
import {
  getInitials,
  INITIAL_SKILL_HISTORY,
  INITIAL_SKILL_RECORDS,
  SKILL_LEVEL_CONFIGS,
  SKILL_LEVEL_ORDER,
} from './mockData';
import type {
  ApprovalStatus,
  ProcessSkillRecord,
  SkillEvaluationHistoryItem,
  SkillLevel,
  SkillStatus,
} from './types';

type ActiveTab = 'matrix' | 'progression' | 'history';
type SortField =
  | 'employeeId'
  | 'employeeName'
  | 'currentLevel'
  | 'nextEvaluationDate';

const STATUS_BADGE: Record<SkillStatus, string> = {
  Certified: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'In Training': 'border-blue-200 bg-blue-50 text-blue-700',
  'Upgrade Required': 'border-amber-200 bg-amber-50 text-amber-700',
  'Pending Approval': 'border-indigo-200 bg-indigo-50 text-indigo-700',
};

const APPROVAL_BADGE: Record<ApprovalStatus, string> = {
  Approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Pending Approval': 'border-amber-200 bg-amber-50 text-amber-700',
  Scheduled: 'border-blue-200 bg-blue-50 text-blue-700',
  Rejected: 'border-red-200 bg-red-50 text-red-700',
};

export function SkillManagementPage() {
  const [records, setRecords] = useState<ProcessSkillRecord[]>(
    INITIAL_SKILL_RECORDS
  );
  const [history, setHistory] = useState<SkillEvaluationHistoryItem[]>(
    INITIAL_SKILL_HISTORY
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('matrix');

  // 10 Dynamic Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [subDepartmentFilter, setSubDepartmentFilter] = useState('ALL');
  const [ycCategoryFilter, setYcCategoryFilter] = useState('ALL');
  const [customerFilter, setCustomerFilter] = useState('ALL');
  const [lineFilter, setLineFilter] = useState('ALL');
  const [processFilter, setProcessFilter] = useState('ALL');
  const [shiftFilter, setShiftFilter] = useState('ALL');
  const [skillLevelFilter, setSkillLevelFilter] = useState<'ALL' | SkillLevel>(
    'ALL'
  );

  // Sorting & Pagination
  const [sortField, setSortField] = useState<SortField>('employeeId');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [pageSize, setPageSize] = useState(8);
  const [currentPage, setCurrentPage] = useState(1);

  // Drawer & Modal
  const [viewingRecordId, setViewingRecordId] = useState<string | null>(null);
  const [evalModalOpen, setEvalModalOpen] = useState(false);
  const [evalPrefillRecord, setEvalPrefillRecord] =
    useState<ProcessSkillRecord | null>(null);

  const {
    regionalUnits,
    plants,
    departments,
    subDepartments,
    ycCategories,
    customers,
    lines,
    processes,
  } = INITIAL_HIERARCHY_DATA;

  const lookups: SkillHierarchyLookups = useMemo(
    () => ({
      regionMap: new Map(regionalUnits.map((r) => [r.id, r.name])),
      plantMap: new Map(plants.map((p) => [p.id, p.name])),
      deptMap: new Map(departments.map((d) => [d.id, d.name])),
      subDeptMap: new Map(subDepartments.map((s) => [s.id, s.name])),
      customerMap: new Map(customers.map((c) => [c.id, c.name])),
      lineMap: new Map(lines.map((l) => [l.id, l.name])),
      processMap: new Map(processes.map((pr) => [pr.id, pr.name])),
    }),
    [
      regionalUnits,
      plants,
      departments,
      subDepartments,
      customers,
      lines,
      processes,
    ]
  );

  // Cascading Filter Options
  const plantOptions = useMemo(
    () =>
      regionFilter === 'ALL'
        ? plants
        : plants.filter((p) => p.regionalUnitId === regionFilter),
    [plants, regionFilter]
  );

  const departmentOptions = useMemo(() => {
    if (plantFilter !== 'ALL') {
      return departments.filter((d) => d.plantId === plantFilter);
    }
    const allowedPlantIds = new Set(plantOptions.map((p) => p.id));
    return departments.filter((d) => allowedPlantIds.has(d.plantId));
  }, [departments, plantFilter, plantOptions]);

  const subDepartmentOptions = useMemo(() => {
    if (departmentFilter !== 'ALL') {
      return subDepartments.filter((s) => s.departmentId === departmentFilter);
    }
    const allowedDeptIds = new Set(departmentOptions.map((d) => d.id));
    return subDepartments.filter((s) => allowedDeptIds.has(s.departmentId));
  }, [subDepartments, departmentFilter, departmentOptions]);

  const ycCategoryOptions = useMemo(() => {
    if (subDepartmentFilter !== 'ALL') {
      return ycCategories.filter(
        (yc) => yc.subDepartmentId === subDepartmentFilter
      );
    }
    const allowedSubIds = new Set(subDepartmentOptions.map((s) => s.id));
    return ycCategories.filter((yc) => allowedSubIds.has(yc.subDepartmentId));
  }, [ycCategories, subDepartmentFilter, subDepartmentOptions]);

  const lineOptions = useMemo(() => {
    const allowedSubIds = new Set(subDepartmentOptions.map((s) => s.id));
    return lines.filter((l) => {
      if (subDepartmentFilter !== 'ALL' && l.subDepartmentId !== subDepartmentFilter)
        return false;
      if (subDepartmentFilter === 'ALL' && !allowedSubIds.has(l.subDepartmentId))
        return false;
      if (ycCategoryFilter !== 'ALL' && l.ycCategoryId !== ycCategoryFilter)
        return false;
      if (customerFilter !== 'ALL' && !l.customerIds.includes(customerFilter))
        return false;
      return true;
    });
  }, [
    lines,
    subDepartmentFilter,
    subDepartmentOptions,
    ycCategoryFilter,
    customerFilter,
  ]);

  const processOptions = useMemo(() => {
    if (lineFilter !== 'ALL') {
      return processes.filter((p) => p.lineId === lineFilter);
    }
    const allowedLineIds = new Set(lineOptions.map((l) => l.id));
    return processes.filter((p) => allowedLineIds.has(p.lineId));
  }, [processes, lineFilter, lineOptions]);

  // Filtered + Sorted Skill Records
  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const lineYcMap = new Map(lines.map((l) => [l.id, l.ycCategoryId]));

    const matched = records.filter((rec) => {
      if (regionFilter !== 'ALL' && rec.regionalUnitId !== regionFilter)
        return false;
      if (plantFilter !== 'ALL' && rec.plantId !== plantFilter) return false;
      if (departmentFilter !== 'ALL' && rec.departmentId !== departmentFilter)
        return false;
      if (
        subDepartmentFilter !== 'ALL' &&
        rec.subDepartmentId !== subDepartmentFilter
      )
        return false;
      if (
        ycCategoryFilter !== 'ALL' &&
        lineYcMap.get(rec.lineId) !== ycCategoryFilter
      )
        return false;
      if (customerFilter !== 'ALL' && rec.customerId !== customerFilter)
        return false;
      if (lineFilter !== 'ALL' && rec.lineId !== lineFilter) return false;
      if (processFilter !== 'ALL' && rec.processId !== processFilter)
        return false;
      if (shiftFilter !== 'ALL' && rec.shift !== shiftFilter) return false;
      if (skillLevelFilter !== 'ALL' && rec.currentLevel !== skillLevelFilter)
        return false;

      if (q) {
        const matches =
          rec.employeeName.toLowerCase().includes(q) ||
          rec.employeeId.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      const valA = a[sortField].toLowerCase();
      const valB = b[sortField].toLowerCase();
      const cmp = valA.localeCompare(valB);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    records,
    lines,
    searchQuery,
    regionFilter,
    plantFilter,
    departmentFilter,
    subDepartmentFilter,
    ycCategoryFilter,
    customerFilter,
    lineFilter,
    processFilter,
    shiftFilter,
    skillLevelFilter,
    sortField,
    sortDir,
  ]);

  // 4 Top KPI Summary Stats (dynamically computed from filteredRecords)
  const kpiStats = useMemo(() => {
    const uniqueEmpIds = new Set(filteredRecords.map((r) => r.employeeId));
    const skilledEmpIds = new Set(
      filteredRecords
        .filter((r) => r.currentLevel === 'L2' || r.currentLevel === 'L3')
        .map((r) => r.employeeId)
    );
    const trainingEmpIds = new Set(
      filteredRecords
        .filter((r) => r.skillStatus === 'In Training')
        .map((r) => r.employeeId)
    );
    const upgradeEmpIds = new Set(
      filteredRecords
        .filter(
          (r) =>
            r.skillStatus === 'Upgrade Required' ||
            r.skillStatus === 'Pending Approval'
        )
        .map((r) => r.employeeId)
    );

    return {
      totalEmployees: uniqueEmpIds.size,
      skilledEmployees: skilledEmpIds.size,
      underTraining: trainingEmpIds.size,
      requiringUpgrade: upgradeEmpIds.size,
    };
  }, [filteredRecords]);

  // Filtered History (respects search & process filter)
  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history.filter((item) => {
      if (processFilter !== 'ALL' && item.processId !== processFilter)
        return false;
      if (skillLevelFilter !== 'ALL' && item.newLevel !== skillLevelFilter)
        return false;
      if (
        q &&
        !item.employeeName.toLowerCase().includes(q) &&
        !item.employeeId.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [history, searchQuery, processFilter, skillLevelFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedRecords = filteredRecords.slice(startIdx, startIdx + pageSize);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    regionFilter !== 'ALL' ||
    plantFilter !== 'ALL' ||
    departmentFilter !== 'ALL' ||
    subDepartmentFilter !== 'ALL' ||
    ycCategoryFilter !== 'ALL' ||
    customerFilter !== 'ALL' ||
    lineFilter !== 'ALL' ||
    processFilter !== 'ALL' ||
    shiftFilter !== 'ALL' ||
    skillLevelFilter !== 'ALL';

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setRegionFilter('ALL');
    setPlantFilter('ALL');
    setDepartmentFilter('ALL');
    setSubDepartmentFilter('ALL');
    setYcCategoryFilter('ALL');
    setCustomerFilter('ALL');
    setLineFilter('ALL');
    setProcessFilter('ALL');
    setShiftFilter('ALL');
    setSkillLevelFilter('ALL');
    setCurrentPage(1);
  };

  const handleAssignEvaluation = (payload: AssignEvaluationPayload) => {
    // Add to Skill History without automatically upgrading skill level
    const nextHistoryItem: SkillEvaluationHistoryItem = {
      id: `hist-${Date.now()}`,
      employeeId: payload.employeeId,
      employeeName: payload.employeeName,
      processId: payload.processId,
      processName: payload.processName,
      previousLevel: payload.currentLevel,
      newLevel: payload.targetLevel,
      evaluationType: payload.evaluationType,
      evaluationDate: payload.evaluationDate,
      evaluatedBy: payload.instructor,
      approvalStatus: 'Scheduled',
      remarks: payload.remarks,
    };

    setHistory((prev) => [nextHistoryItem, ...prev]);

    // Update next evaluation date & target level on existing process record (if present)
    setRecords((prev) =>
      prev.map((rec) =>
        rec.employeeId === payload.employeeId &&
        rec.processId === payload.processId
          ? {
              ...rec,
              targetLevel: payload.targetLevel,
              nextEvaluationDate: payload.evaluationDate,
              approvalStatus: 'Scheduled',
            }
          : rec
      )
    );

    toast.success(
      `Skill evaluation scheduled for ${payload.employeeName} (${payload.processName}). Skill level remains ${payload.currentLevel} until evaluated & approved.`
    );
  };

  const handleApproveUpgrade = (record: ProcessSkillRecord) => {
    const today = new Date().toISOString().slice(0, 10);
    const nextYear = `${Number(today.slice(0, 4)) + 1}${today.slice(4)}`;
    const isNowL3 = record.targetLevel === 'L3';
    const procName = lookups.processMap.get(record.processId) ?? record.processId;

    setRecords((prev) =>
      prev.map((r) =>
        r.id === record.id
          ? {
              ...r,
              currentLevel: r.targetLevel,
              skillStatus: isNowL3 ? 'Certified' : 'In Training',
              approvalStatus: 'Approved',
              lastEvaluationDate: today,
              certificationNumber: isNowL3
                ? r.certificationNumber ??
                  `CERT-DOJO-${Date.now().toString().slice(-4)}`
                : r.certificationNumber,
              certificationDate: isNowL3 ? today : r.certificationDate,
              operatorLicenseNumber: isNowL3
                ? r.operatorLicenseNumber ??
                  `OP-LIC-${Date.now().toString().slice(-4)}`
                : r.operatorLicenseNumber,
              operatorLicenseValidTill: isNowL3
                ? nextYear
                : r.operatorLicenseValidTill,
            }
          : r
      )
    );

    const approvalLog: SkillEvaluationHistoryItem = {
      id: `hist-app-${Date.now()}`,
      employeeId: record.employeeId,
      employeeName: record.employeeName,
      processId: record.processId,
      processName: procName,
      previousLevel: record.currentLevel,
      newLevel: record.targetLevel,
      evaluationType: 'Both',
      evaluationDate: today,
      evaluatedBy: 'Ananya Deshmukh (DOJO Head)',
      approvalStatus: 'Approved',
      remarks: isNowL3
        ? 'Authorized L3 approval completed; operator certification and licence issued.'
        : `Authorized skill upgrade approved from ${record.currentLevel} to ${record.targetLevel}.`,
    };
    setHistory((prev) => [approvalLog, ...prev]);

    toast.success(
      `Approved upgrade for ${record.employeeName} on ${procName} (${record.currentLevel} → ${record.targetLevel}).`
    );
  };

  const handleExportReport = () => {
    if (filteredRecords.length === 0) {
      toast.warning('No skill records available to export with current filters.');
      return;
    }

    const headers = [
      'Employee ID',
      'Employee Name',
      'Employment Category',
      'Skill Category',
      'Department',
      'Line',
      'Process',
      'Shift',
      'Current Skill Level',
      'Target Skill Level',
      'Last Evaluation Date',
      'Next Evaluation Date',
      'Skill Status',
    ];

    const rows = filteredRecords.map((r) => [
      r.employeeId,
      r.employeeName,
      r.employmentCategory,
      r.skillCategory,
      lookups.deptMap.get(r.departmentId) ?? '',
      lookups.lineMap.get(r.lineId) ?? '',
      lookups.processMap.get(r.processId) ?? '',
      `Shift ${r.shift}`,
      r.currentLevel,
      r.targetLevel,
      r.lastEvaluationDate,
      r.nextEvaluationDate,
      r.skillStatus,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `DOJO-Skill-Matrix-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(
      `Exported ${filteredRecords.length} process skill record(s) to CSV.`
    );
  };

  const viewingRecord =
    records.find((r) => r.id === viewingRecordId) ?? null;

  return (
    <div className="space-y-6">
      {/* 2. Top Section – Page Header */}
      <PageHeader
        title="Skill Management"
        description="Track employee competencies, skill levels, evaluations and skill development."
        showBreadcrumbs
        breadcrumbs={[
          { label: 'LMS', path: '/lms/overview' },
          { label: 'Skill Management' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={handleExportReport}
            >
              Export Report
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEvalPrefillRecord(null);
                setEvalModalOpen(true);
              }}
            >
              Assign Skill Evaluation
            </Button>
          </div>
        }
      />

      {/* 3. Unified Filter Panel Card (Above KPIs so KPIs update dynamically) */}
      <FilterPanelCard title="Skill Management">
          {/* Search Employee */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search Employee (Name / ID)..."
              aria-label="Search Employee"
              className="h-7.5 w-48 rounded-full border border-slate-200 bg-slate-50/80 pl-7 pr-2.5 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by Region"
            value={regionFilter}
            onChange={(e) => {
              setRegionFilter(e.target.value);
              setPlantFilter('ALL');
              setDepartmentFilter('ALL');
              setSubDepartmentFilter('ALL');
              setYcCategoryFilter('ALL');
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
              setCurrentPage(1);
            }}
            className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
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
              setDepartmentFilter('ALL');
              setSubDepartmentFilter('ALL');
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
            aria-label="Filter by Department"
            disabled={plantFilter === 'ALL'}
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setSubDepartmentFilter('ALL');
              setYcCategoryFilter('ALL');
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
              setCurrentPage(1);
            }}
            className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Departments</option>
            {departmentOptions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Sub-department"
            disabled={departmentFilter === 'ALL'}
            value={subDepartmentFilter}
            onChange={(e) => {
              setSubDepartmentFilter(e.target.value);
              setYcCategoryFilter('ALL');
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
              setCurrentPage(1);
            }}
            className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Sub-departments</option>
            {subDepartmentOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by YC Category"
            disabled={subDepartmentFilter === 'ALL'}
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
            aria-label="Filter by Customer"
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
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Line"
            disabled={subDepartmentFilter === 'ALL'}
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
            aria-label="Filter by Process"
            disabled={lineFilter === 'ALL'}
            value={processFilter}
            onChange={(e) => {
              setProcessFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Processes</option>
            {processOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Shift"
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
            aria-label="Filter by Skill Level"
            value={skillLevelFilter}
            onChange={(e) => {
              setSkillLevelFilter(e.target.value as 'ALL' | SkillLevel);
              setCurrentPage(1);
            }}
            className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Skill Levels (L0–L3)</option>
            {SKILL_LEVEL_ORDER.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl} – {SKILL_LEVEL_CONFIGS[lvl].title}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              title="Reset all filters"
              className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-navy-900"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Clear</span>
            </button>
          )}
      </FilterPanelCard>

      {/* 4. Four Compact KPI Tiles */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <DashboardKpiTile
          label="Total Employees"
          value={kpiStats.totalEmployees}
          tone="slate"
        />
        <DashboardKpiTile
          label="Skilled Employees"
          value={kpiStats.skilledEmployees}
          tone="indigo"
        />
        <DashboardKpiTile
          label="Employees Under Training"
          value={kpiStats.underTraining}
          tone="blue"
        />
        <DashboardKpiTile
          label="Requiring Skill Upgrade"
          value={kpiStats.requiringUpgrade}
          tone="crimson"
        />
      </div>

      {/* Section Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          {(
            [
              {
                id: 'matrix',
                label: 'Employee Skill Matrix',
                icon: ClipboardCheck,
                count: filteredRecords.length,
              },
              {
                id: 'progression',
                label: 'Skill Progression Workflow',
                icon: TrendingUp,
                count: filteredRecords.length,
              },
              {
                id: 'history',
                label: 'Skill History',
                icon: History,
                count: filteredHistory.length,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all',
                  active
                    ? 'bg-navy-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.2 text-[10px] font-bold',
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-600'
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Configurable Skill Level Legend */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
          {SKILL_LEVEL_ORDER.map((lvl) => (
            <span
              key={lvl}
              title={SKILL_LEVEL_CONFIGS[lvl].description}
              className="inline-flex items-center gap-1"
            >
              <span
                className={cn(
                  'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                  SKILL_LEVEL_CONFIGS[lvl].badgeClass
                )}
              >
                {lvl}
              </span>
              <span className="hidden sm:inline">
                {SKILL_LEVEL_CONFIGS[lvl].title}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* TAB 1: Employee Skill Matrix */}
      {activeTab === 'matrix' && (
        <div className="dojo-card overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-navy-900">
                Process-Wise Employee Skill Matrix
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                {filteredRecords.length} process record
                {filteredRecords.length === 1 ? '' : 's'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Each row tracks an employee&apos;s competency for a specific
              manufacturing process
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1340px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('employeeId')}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                    >
                      <span>Employee ID</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('employeeName')}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                    >
                      <span>Employee Name</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Employment Category</th>
                  <th className="px-4 py-3">Skill Category</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Line</th>
                  <th className="px-4 py-3">Process</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('currentLevel')}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                    >
                      <span>Current Level</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Target Level</th>
                  <th className="px-4 py-3">Last Evaluation</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('nextEvaluationDate')}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                    >
                      <span>Next Evaluation</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Skill Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedRecords.length === 0 ? (
                  <tr>
                    <td
                      colSpan={13}
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      <p className="text-sm font-semibold text-navy-900">
                        No matching skill records
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Adjust your search or filter selections to view records.
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedRecords.map((rec) => (
                    <tr
                      key={rec.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold text-navy-900">
                        {rec.employeeId}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={cn(
                              'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white',
                              rec.avatarColor
                            )}
                          >
                            {getInitials(rec.employeeName)}
                          </div>
                          <div>
                            <button
                              type="button"
                              onClick={() => setViewingRecordId(rec.id)}
                              className="cursor-pointer font-semibold text-navy-900 hover:text-brand-600 hover:underline"
                            >
                              {rec.employeeName}
                            </button>
                            <p className="text-[11px] text-slate-400">
                              Shift {rec.shift} •{' '}
                              {lookups.plantMap.get(rec.plantId) ?? ''}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {rec.employmentCategory}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                        {rec.skillCategory}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {lookups.deptMap.get(rec.departmentId) ?? '—'}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {lookups.lineMap.get(rec.lineId) ?? '—'}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-medium text-navy-900">
                        {lookups.processMap.get(rec.processId) ?? '—'}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          title={SKILL_LEVEL_CONFIGS[rec.currentLevel].description}
                          className={cn(
                            'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                            SKILL_LEVEL_CONFIGS[rec.currentLevel].badgeClass
                          )}
                        >
                          {rec.currentLevel}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                            SKILL_LEVEL_CONFIGS[rec.targetLevel].badgeClass
                          )}
                        >
                          {rec.targetLevel}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-600">
                        {rec.lastEvaluationDate}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-medium text-navy-900">
                        {rec.nextEvaluationDate}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                            STATUS_BADGE[rec.skillStatus]
                          )}
                        >
                          {rec.skillStatus}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingRecordId(rec.id)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900"
                          >
                            <Eye className="h-3 w-3" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEvalPrefillRecord(rec);
                              setEvalModalOpen(true);
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900"
                          >
                            <ClipboardCheck className="h-3 w-3" />
                            <span>Evaluate</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span>
                Showing{' '}
                <strong className="text-navy-900">
                  {filteredRecords.length === 0 ? 0 : startIdx + 1}
                </strong>{' '}
                –{' '}
                <strong className="text-navy-900">
                  {Math.min(startIdx + pageSize, filteredRecords.length)}
                </strong>{' '}
                of{' '}
                <strong className="text-navy-900">
                  {filteredRecords.length}
                </strong>{' '}
                records
              </span>
              <select
                aria-label="Rows per page"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-navy-700 focus:outline-none"
              >
                {[8, 12, 20].map((s) => (
                  <option key={s} value={s}>
                    {s} / page
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 font-semibold text-navy-900">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Skill Progression Workflow (L0 -> L1 -> L2 -> L3) */}
      {activeTab === 'progression' && (
        <div className="space-y-5">
          {/* Configurable Workflow Stages Overview */}
          <div className="dojo-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-sm font-bold text-navy-900">
                  Skill Progression Workflow (L0 → L1 → L2 → L3)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Progression milestones are configurable. Only authorized LMS
                  administrators and instructors can approve or update skill
                  levels.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-navy-900">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Authorized Approval Required
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
                  <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px]">
                    L0
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] text-blue-700">
                    L1
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold text-navy-900">
                  Initial Training &amp; Assessment Approval
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  Completion of DOJO Day 1–3 classroom training, safety
                  orientation, and basic assessment sign-off.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
                  <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] text-blue-700">
                    L1
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] text-indigo-700">
                    L2
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold text-navy-900">
                  15-Day OJT (Theory &amp; Practical)
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  Supervised 15-day On-the-Job Training involving process theory
                  and station practical competency assessment.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] text-indigo-700">
                    L2
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700">
                    L3
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold text-navy-900">
                  6-Day Appraisal, Certification &amp; Licence
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  Six-day quality &amp; productivity appraisal, authorized
                  instructor approval, formal certification, and operator
                  licence issuance.
                </p>
              </div>
            </div>
          </div>

          {/* Per-Employee Progression Tracker */}
          <div className="dojo-card overflow-hidden rounded-2xl">
            <div className="border-b border-slate-100 px-5 py-3.5">
              <h3 className="text-sm font-bold text-navy-900">
                Employee Progression &amp; Approval Queue
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Process</th>
                    <th className="px-4 py-3">Progression</th>
                    <th className="px-4 py-3">OJT / Appraisal Progress</th>
                    <th className="px-4 py-3">Approval Status</th>
                    <th className="px-4 py-3 text-right">Authorized Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredRecords.map((rec) => {
                    const isL2ToL3 =
                      rec.currentLevel === 'L2' && rec.targetLevel === 'L3';
                    const done = isL2ToL3
                      ? rec.appraisalDaysCompleted
                      : rec.ojtDaysCompleted;
                    const req = isL2ToL3
                      ? rec.appraisalDaysRequired
                      : rec.ojtDaysRequired;
                    const pct =
                      rec.currentLevel === 'L3'
                        ? 100
                        : Math.min(100, Math.round((done / req) * 100));
                    const canApprove =
                      rec.approvalStatus === 'Pending Approval' &&
                      rec.currentLevel !== rec.targetLevel;

                    return (
                      <tr
                        key={rec.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="font-semibold text-navy-900">
                            {rec.employeeName}
                          </div>
                          <div className="font-mono text-[11px] text-slate-400">
                            {rec.employeeId}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-navy-900">
                          {lookups.processMap.get(rec.processId) ?? '—'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="inline-flex items-center gap-1.5">
                            <span
                              className={cn(
                                'rounded-full border px-2 py-0.5 text-[11px] font-bold',
                                SKILL_LEVEL_CONFIGS[rec.currentLevel].badgeClass
                              )}
                            >
                              {rec.currentLevel}
                            </span>
                            <ArrowRight className="h-3 w-3 text-slate-400" />
                            <span
                              className={cn(
                                'rounded-full border px-2 py-0.5 text-[11px] font-bold',
                                SKILL_LEVEL_CONFIGS[rec.targetLevel].badgeClass
                              )}
                            >
                              {rec.targetLevel}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="w-48">
                            <div className="flex items-center justify-between text-[11px] text-slate-600">
                              <span>
                                {rec.currentLevel === 'L3'
                                  ? 'Certified L3'
                                  : isL2ToL3
                                    ? `${done}/${req} Appraisal Days`
                                    : `${done}/${req} OJT Days`}
                              </span>
                              <span className="font-mono font-semibold text-navy-900">
                                {pct}%
                              </span>
                            </div>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={cn(
                                  'h-full rounded-full',
                                  pct >= 100 ? 'bg-emerald-600' : 'bg-navy-800'
                                )}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span
                            className={cn(
                              'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                              APPROVAL_BADGE[rec.approvalStatus]
                            )}
                          >
                            {rec.approvalStatus}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          {canApprove ? (
                            <Button
                              variant="navy"
                              size="sm"
                              leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                              onClick={() => handleApproveUpgrade(rec)}
                            >
                              Approve Upgrade
                            </Button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setViewingRecordId(rec.id)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-navy-900"
                            >
                              <Eye className="h-3 w-3" />
                              <span>Inspect</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Skill History */}
      {activeTab === 'history' && (
        <div className="dojo-card overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-400" />
              <h2 className="text-sm font-bold text-navy-900">
                Chronological Skill Evaluation &amp; Change History
              </h2>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {filteredHistory.length} event
              {filteredHistory.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1060px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Process</th>
                  <th className="px-4 py-3">Previous Level</th>
                  <th className="px-4 py-3">New Level</th>
                  <th className="px-4 py-3">Evaluation Date</th>
                  <th className="px-4 py-3">Evaluated By</th>
                  <th className="px-4 py-3">Approval Status</th>
                  <th className="px-4 py-3">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredHistory.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      No skill history entries match the current filters.
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="font-semibold text-navy-900">
                          {item.employeeName}
                        </div>
                        <div className="font-mono text-[11px] text-slate-400">
                          {item.employeeId}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-navy-900">
                        {item.processName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                            SKILL_LEVEL_CONFIGS[item.previousLevel].badgeClass
                          )}
                        >
                          {item.previousLevel}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                            SKILL_LEVEL_CONFIGS[item.newLevel].badgeClass
                          )}
                        >
                          {item.newLevel}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-600">
                        {item.evaluationDate}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {item.evaluatedBy}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                            APPROVAL_BADGE[item.approvalStatus]
                          )}
                        >
                          {item.approvalStatus}
                        </span>
                      </td>
                      <td className="max-w-xs px-4 py-3 text-slate-600">
                        {item.remarks}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Employee Skill Profile Drawer */}
      <EmployeeSkillProfileDrawer
        selectedRecord={viewingRecord}
        allRecords={records}
        history={history}
        lookups={lookups}
        open={Boolean(viewingRecord)}
        onOpenChange={(open) => {
          if (!open) setViewingRecordId(null);
        }}
        onAssignEvaluation={(rec) => {
          setEvalPrefillRecord(rec);
          setEvalModalOpen(true);
        }}
        onApproveUpgrade={handleApproveUpgrade}
      />

      {/* Assign Skill Evaluation Modal */}
      <AssignEvaluationModal
        open={evalModalOpen}
        onOpenChange={setEvalModalOpen}
        records={records}
        prefillRecord={evalPrefillRecord}
        onSubmitEvaluation={handleAssignEvaluation}
      />
    </div>
  );
}
