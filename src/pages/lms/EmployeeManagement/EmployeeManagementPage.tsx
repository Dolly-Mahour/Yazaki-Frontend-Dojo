import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Download,
  Eye,
  Link2,
  MoreHorizontal,
  PauseCircle,
  Pencil,
  RotateCcw,
  Search,
  UserCheck,
  UserMinus,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../utils/cn';
import { INITIAL_HIERARCHY_DATA } from '../RegionalHierarchy/mockData';
import { EmployeeEditModal } from './components/EmployeeEditModal';
import {
  EmployeeProfileDrawer,
  type HierarchyLookupMaps,
} from './components/EmployeeProfileDrawer';
import {
  EMPLOYEE_STATUSES,
  getEmployeeInitials,
  INITIAL_EMPLOYEES,
  SHIFTS,
  SKILL_LEVELS,
} from './mockData';
import type {
  EmployeeRecord,
  EmployeeStatus,
  ShiftCode,
  SkillLevel,
} from './types';

type SortField = 'employeeId' | 'fullName' | 'joiningDate' | 'skillLevel';

const STATUS_BADGE: Record<EmployeeStatus, string> = {
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Under OJT': 'border-blue-200 bg-blue-50 text-blue-700',
  'On Hold': 'border-amber-200 bg-amber-50 text-amber-700',
  Inactive: 'border-slate-200 bg-slate-100 text-slate-600',
};

const SKILL_BADGE: Record<SkillLevel, string> = {
  L0: 'border-slate-200 bg-slate-100 text-slate-700',
  L1: 'border-blue-200 bg-blue-50 text-blue-700',
  L2: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  L3: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

export function EmployeeManagementPage() {
  const [employees, setEmployees] =
    useState<EmployeeRecord[]>(INITIAL_EMPLOYEES);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [skillFilter, setSkillFilter] = useState<'ALL' | SkillLevel>('ALL');
  const [shiftFilter, setShiftFilter] = useState<'ALL' | ShiftCode>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | EmployeeStatus>(
    'ALL'
  );

  // Sorting & Pagination
  const [sortField, setSortField] = useState<SortField>('employeeId');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [pageSize, setPageSize] = useState(8);
  const [currentPage, setCurrentPage] = useState(1);

  // Drawer & Modal
  const [viewingEmployeeId, setViewingEmployeeId] = useState<string | null>(
    null
  );
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(
    null
  );

  const {
    regionalUnits,
    plants,
    departments,
    subDepartments,
    lines,
    processes,
  } = INITIAL_HIERARCHY_DATA;

  // Hierarchy lookup maps
  const lookups: HierarchyLookupMaps = useMemo(
    () => ({
      regionMap: new Map(regionalUnits.map((r) => [r.id, r.name])),
      plantMap: new Map(plants.map((p) => [p.id, p.name])),
      deptMap: new Map(departments.map((d) => [d.id, d.name])),
      subDeptMap: new Map(subDepartments.map((s) => [s.id, s.name])),
      lineMap: new Map(lines.map((l) => [l.id, l.name])),
      processMap: new Map(processes.map((pr) => [pr.id, pr.name])),
    }),
    [regionalUnits, plants, departments, subDepartments, lines, processes]
  );

  // Cascading filter options
  const plantFilterOptions = useMemo(
    () =>
      regionFilter === 'ALL'
        ? plants
        : plants.filter((p) => p.regionalUnitId === regionFilter),
    [plants, regionFilter]
  );

  const departmentFilterOptions = useMemo(() => {
    if (plantFilter !== 'ALL') {
      return departments.filter((d) => d.plantId === plantFilter);
    }
    const allowedPlantIds = new Set(plantFilterOptions.map((p) => p.id));
    return departments.filter((d) => allowedPlantIds.has(d.plantId));
  }, [departments, plantFilter, plantFilterOptions]);

  // Top 4 KPI summary counts
  const summary = useMemo(() => {
    const total = employees.length;
    const active = employees.filter((e) => e.status === 'Active').length;
    const underOjt = employees.filter((e) => e.status === 'Under OJT').length;
    const onHoldOrInactive = employees.filter(
      (e) => e.status === 'On Hold' || e.status === 'Inactive'
    ).length;
    return { total, active, underOjt, onHoldOrInactive };
  }, [employees]);

  // Filtered + sorted list
  const processedEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = employees.filter((emp) => {
      if (regionFilter !== 'ALL' && emp.regionalUnitId !== regionFilter)
        return false;
      if (plantFilter !== 'ALL' && emp.plantId !== plantFilter) return false;
      if (departmentFilter !== 'ALL' && emp.departmentId !== departmentFilter)
        return false;
      if (skillFilter !== 'ALL' && emp.skillLevel !== skillFilter) return false;
      if (shiftFilter !== 'ALL' && emp.shift !== shiftFilter) return false;
      if (statusFilter !== 'ALL' && emp.status !== statusFilter) return false;

      if (q) {
        const plantName = (lookups.plantMap.get(emp.plantId) ?? '').toLowerCase();
        const deptName = (lookups.deptMap.get(emp.departmentId) ?? '').toLowerCase();
        const lineName = (lookups.lineMap.get(emp.lineId) ?? '').toLowerCase();
        const procName = (lookups.processMap.get(emp.processId) ?? '').toLowerCase();

        const matches =
          emp.fullName.toLowerCase().includes(q) ||
          emp.employeeId.toLowerCase().includes(q) ||
          emp.traineeId.toLowerCase().includes(q) ||
          plantName.includes(q) ||
          deptName.includes(q) ||
          lineName.includes(q) ||
          procName.includes(q);
        if (!matches) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      const valA = a[sortField].toLowerCase();
      const valB = b[sortField].toLowerCase();
      const cmp = valA.localeCompare(valB);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    employees,
    searchQuery,
    regionFilter,
    plantFilter,
    departmentFilter,
    skillFilter,
    shiftFilter,
    statusFilter,
    sortField,
    sortDir,
    lookups,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(processedEmployees.length / pageSize)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedEmployees = processedEmployees.slice(
    startIdx,
    startIdx + pageSize
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    regionFilter !== 'ALL' ||
    plantFilter !== 'ALL' ||
    departmentFilter !== 'ALL' ||
    skillFilter !== 'ALL' ||
    shiftFilter !== 'ALL' ||
    statusFilter !== 'ALL';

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
    setSkillFilter('ALL');
    setShiftFilter('ALL');
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  const handleSaveEmployee = (updated: EmployeeRecord) => {
    setEmployees((prev) =>
      prev.map((e) => (e.id === updated.id ? updated : e))
    );
    toast.success(`Updated employee record for ${updated.fullName}.`);
  };

  const handleQuickStatusChange = (
    emp: EmployeeRecord,
    nextStatus: EmployeeStatus
  ) => {
    if (emp.status === nextStatus) return;
    setEmployees((prev) =>
      prev.map((e) =>
        e.id === emp.id
          ? {
              ...e,
              status: nextStatus,
              lastUpdated: new Date().toISOString().slice(0, 10),
            }
          : e
      )
    );
    toast.info(`${emp.fullName} status updated to "${nextStatus}".`);
  };

  const handleExportCsv = () => {
    if (processedEmployees.length === 0) {
      toast.warning('No employee records match the current filters.');
      return;
    }

    const headers = [
      'Employee ID',
      'Employee Name',
      'Trainee ID',
      'Joining Date',
      'Regional Unit',
      'Plant',
      'Department',
      'Sub-department',
      'Line',
      'Process',
      'Shift',
      'Skill Level',
      'Operator License',
      'Employee Status',
    ];

    const rows = processedEmployees.map((emp) => [
      emp.employeeId,
      emp.fullName,
      emp.traineeId,
      emp.joiningDate,
      lookups.regionMap.get(emp.regionalUnitId) ?? '',
      lookups.plantMap.get(emp.plantId) ?? '',
      lookups.deptMap.get(emp.departmentId) ?? '',
      lookups.subDeptMap.get(emp.subDepartmentId) ?? '',
      lookups.lineMap.get(emp.lineId) ?? '',
      lookups.processMap.get(emp.processId) ?? '',
      emp.shift,
      emp.skillLevel,
      emp.operatorLicenseStatus,
      emp.status,
    ]);

    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `DOJO-Employees-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(
      `Exported ${processedEmployees.length} employee record(s) to CSV.`
    );
  };

  const viewingEmployee =
    employees.find((e) => e.id === viewingEmployeeId) ?? null;
  const editingEmployee =
    employees.find((e) => e.id === editingEmployeeId) ?? null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Employee Management"
        description="Manage converted employees, linked trainee records, organizational work assignments, skill levels, and status."
        showBreadcrumbs
        breadcrumbs={[
          { label: 'LMS', path: '/lms/overview' },
          { label: 'Employee Management' },
        ]}
        actions={
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Download className="h-3.5 w-3.5" />}
            onClick={handleExportCsv}
          >
            Export Employees
          </Button>
        }
      />

      {/* Four Top Summary KPI Cards (Single Row on Desktop) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="dojo-card flex items-center justify-between rounded-2xl border-t-[3px] border-t-navy-900 px-5 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Employees
            </p>
            <p className="mt-1 text-2xl font-extrabold text-navy-900">
              {summary.total}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-navy-900">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="dojo-card flex items-center justify-between rounded-2xl border-t-[3px] border-t-emerald-500 px-5 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Active Employees
            </p>
            <p className="mt-1 text-2xl font-extrabold text-navy-900">
              {summary.active}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <UserCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="dojo-card flex items-center justify-between rounded-2xl border-t-[3px] border-t-blue-500 px-5 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Employees Under OJT
            </p>
            <p className="mt-1 text-2xl font-extrabold text-navy-900">
              {summary.underOjt}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <ClipboardList className="h-5 w-5" />
          </div>
        </div>

        <div className="dojo-card flex items-center justify-between rounded-2xl border-t-[3px] border-t-slate-400 px-5 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              On Hold / Inactive
            </p>
            <p className="mt-1 text-2xl font-extrabold text-navy-900">
              {summary.onHoldOrInactive}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <PauseCircle className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Search & Filters Bar */}
      <div className="dojo-card rounded-2xl p-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
          <div className="relative sm:col-span-2 lg:col-span-2 xl:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search Employee Name, Employee ID, Trainee ID, Line..."
              aria-label="Search employees"
              className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-8.5 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by Regional Unit"
            value={regionFilter}
            onChange={(e) => {
              setRegionFilter(e.target.value);
              setPlantFilter('ALL');
              setDepartmentFilter('ALL');
              setCurrentPage(1);
            }}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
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
            value={plantFilter}
            onChange={(e) => {
              setPlantFilter(e.target.value);
              setDepartmentFilter('ALL');
              setCurrentPage(1);
            }}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Plants</option>
            {plantFilterOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Department"
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            {departmentFilterOptions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Skill Level"
            value={skillFilter}
            onChange={(e) => {
              setSkillFilter(e.target.value as 'ALL' | SkillLevel);
              setCurrentPage(1);
            }}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Skills</option>
            {SKILL_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                Skill {lvl}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Shift"
            value={shiftFilter}
            onChange={(e) => {
              setShiftFilter(e.target.value as 'ALL' | ShiftCode);
              setCurrentPage(1);
            }}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Shifts</option>
            {SHIFTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter by Employee Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'ALL' | EmployeeStatus);
                setCurrentPage(1);
              }}
              className="h-9.5 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              {EMPLOYEE_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                title="Reset filters"
                className="flex h-9.5 w-9.5 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Employee Data Table */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-navy-900">
              Converted Employees Directory
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {processedEmployees.length} record
              {processedEmployees.length === 1 ? '' : 's'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            Original Trainee IDs remain permanently linked after employee
            conversion
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1440px] border-collapse text-left">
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
                    onClick={() => handleSort('fullName')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                  >
                    <span>Employee Name</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">Trainee ID</th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('joiningDate')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                  >
                    <span>Joining Date</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">Regional Unit</th>
                <th className="px-4 py-3">Plant</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Sub-department</th>
                <th className="px-4 py-3">Line</th>
                <th className="px-4 py-3">Process</th>
                <th className="px-4 py-3">Shift</th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('skillLevel')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                  >
                    <span>Skill Level</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">Employee Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedEmployees.length === 0 ? (
                <tr>
                  <td
                    colSpan={14}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    <p className="text-sm font-semibold text-navy-900">
                      No employees found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try clearing or adjusting your search and filter criteria.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedEmployees.map((emp) => (
                  <tr
                    key={emp.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold text-navy-900">
                      {emp.employeeId}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={cn(
                            'flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white',
                            emp.avatarColor
                          )}
                        >
                          {getEmployeeInitials(emp.fullName)}
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setViewingEmployeeId(emp.id)}
                            className="cursor-pointer font-semibold text-navy-900 hover:text-brand-600 hover:underline"
                          >
                            {emp.fullName}
                          </button>
                          <p className="text-[11px] text-slate-400">
                            {emp.operatorLicenseStatus === 'Certified'
                              ? 'Licensed Operator'
                              : `License: ${emp.operatorLicenseStatus}`}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700">
                        <Link2 className="h-3 w-3 text-slate-400" />
                        {emp.traineeId}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-600">
                      {emp.joiningDate}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {lookups.regionMap.get(emp.regionalUnitId) ?? '—'}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 font-medium text-navy-900">
                      {lookups.plantMap.get(emp.plantId) ?? '—'}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {lookups.deptMap.get(emp.departmentId) ?? '—'}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {lookups.subDeptMap.get(emp.subDepartmentId) ?? '—'}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {lookups.lineMap.get(emp.lineId) ?? '—'}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {lookups.processMap.get(emp.processId) ?? '—'}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                      {emp.shift}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                          SKILL_BADGE[emp.skillLevel]
                        )}
                      >
                        {emp.skillLevel}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                          STATUS_BADGE[emp.status]
                        )}
                      >
                        {emp.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingEmployeeId(emp.id)}
                          title="View employee profile"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900"
                        >
                          <Eye className="h-3 w-3" />
                          <span>View</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingEmployeeId(emp.id)}
                          title="Edit employee record"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>

                        <DropdownMenu.Root>
                          <DropdownMenu.Trigger asChild>
                            <button
                              type="button"
                              aria-label={`More options for ${emp.fullName}`}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900"
                            >
                              <MoreHorizontal className="h-3.5 w-3.5" />
                            </button>
                          </DropdownMenu.Trigger>

                          <DropdownMenu.Portal>
                            <DropdownMenu.Content
                              align="end"
                              sideOffset={6}
                              className="z-50 min-w-[180px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
                            >
                              <DropdownMenu.Item
                                onSelect={() => setViewingEmployeeId(emp.id)}
                                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none hover:bg-slate-100 hover:text-navy-900"
                              >
                                <ClipboardList className="h-3.5 w-3.5 text-slate-400" />
                                <span>View Training Record</span>
                              </DropdownMenu.Item>

                              <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />

                              <DropdownMenu.Label className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Update Status
                              </DropdownMenu.Label>

                              <DropdownMenu.Item
                                onSelect={() =>
                                  handleQuickStatusChange(emp, 'Active')
                                }
                                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-emerald-700 outline-none hover:bg-emerald-50"
                              >
                                <UserCheck className="h-3.5 w-3.5" />
                                <span>Set Active</span>
                              </DropdownMenu.Item>

                              <DropdownMenu.Item
                                onSelect={() =>
                                  handleQuickStatusChange(emp, 'Under OJT')
                                }
                                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-blue-700 outline-none hover:bg-blue-50"
                              >
                                <ClipboardList className="h-3.5 w-3.5" />
                                <span>Set Under OJT</span>
                              </DropdownMenu.Item>

                              <DropdownMenu.Item
                                onSelect={() =>
                                  handleQuickStatusChange(emp, 'On Hold')
                                }
                                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-amber-700 outline-none hover:bg-amber-50"
                              >
                                <PauseCircle className="h-3.5 w-3.5" />
                                <span>Place On Hold</span>
                              </DropdownMenu.Item>

                              <DropdownMenu.Item
                                onSelect={() =>
                                  handleQuickStatusChange(emp, 'Inactive')
                                }
                                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 outline-none hover:bg-slate-100"
                              >
                                <UserMinus className="h-3.5 w-3.5" />
                                <span>Mark Inactive</span>
                              </DropdownMenu.Item>
                            </DropdownMenu.Content>
                          </DropdownMenu.Portal>
                        </DropdownMenu.Root>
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
                {processedEmployees.length === 0 ? 0 : startIdx + 1}
              </strong>{' '}
              –{' '}
              <strong className="text-navy-900">
                {Math.min(startIdx + pageSize, processedEmployees.length)}
              </strong>{' '}
              of{' '}
              <strong className="text-navy-900">
                {processedEmployees.length}
              </strong>{' '}
              employees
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
              {[8, 12, 20].map((size) => (
                <option key={size} value={size}>
                  {size} / page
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
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Employee Profile Drawer */}
      <EmployeeProfileDrawer
        employee={viewingEmployee}
        open={Boolean(viewingEmployee)}
        onOpenChange={(open) => {
          if (!open) setViewingEmployeeId(null);
        }}
        lookups={lookups}
        onEdit={(emp) => setEditingEmployeeId(emp.id)}
      />

      {/* Employee Edit Modal */}
      <EmployeeEditModal
        employee={editingEmployee}
        open={Boolean(editingEmployee)}
        onOpenChange={(open) => {
          if (!open) setEditingEmployeeId(null);
        }}
        onSave={handleSaveEmployee}
      />
    </div>
  );
}
