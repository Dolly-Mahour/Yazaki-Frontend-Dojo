import * as Dialog from '@radix-ui/react-dialog';
import {
  CheckCircle2,
  Download,
  Eye,
  History,
  Link2,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../utils/cn';
import { INITIAL_HIERARCHY_DATA } from '../RegionalHierarchy/mockData';
import { useLmsDemo } from '../shared/LmsDemoContext';
import type { OperatorDeployStatus, OperatorRecord } from '../shared/types';
import { AssignOperatorModal } from './components/AssignOperatorModal';
import { AssignmentHistoryDrawer } from './components/AssignmentHistoryDrawer';

const DEPLOY_STATUS_BADGE: Record<OperatorDeployStatus, string> = {
  Assigned: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Unassigned: 'border-slate-200 bg-slate-100 text-slate-700',
  'Pending Deployment': 'border-amber-200 bg-amber-50 text-amber-700',
  'Under Training': 'border-blue-200 bg-blue-50 text-blue-700',
  Inactive: 'border-red-200 bg-red-50 text-brand-700',
};

export function OperatorAssignmentPage() {
  const { operators, operatorHistory, assignOperatorDeployment } = useLmsDemo();

  const {
    regionalUnits,
    plants,
    departments,
    subDepartments,
    customers,
    lines,
    processes,
  } = INITIAL_HIERARCHY_DATA;

  const plantMap = useMemo(
    () => new Map(plants.map((p) => [p.id, p.name])),
    [plants]
  );
  const deptMap = useMemo(
    () => new Map(departments.map((d) => [d.id, d.name])),
    [departments]
  );
  const lineMap = useMemo(
    () => new Map(lines.map((l) => [l.id, l.name])),
    [lines]
  );
  const processMap = useMemo(
    () => new Map(processes.map((p) => [p.id, p.name])),
    [processes]
  );

  // Cascading Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [subDeptFilter, setSubDeptFilter] = useState('ALL');
  const [customerFilter, setCustomerFilter] = useState('ALL');
  const [lineFilter, setLineFilter] = useState('ALL');
  const [processFilter, setProcessFilter] = useState('ALL');
  const [shiftFilter, setShiftFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [skillFilter, setSkillFilter] = useState('ALL');

  // Modals & Drawers
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [prefillOperator, setPrefillOperator] = useState<OperatorRecord | null>(
    null
  );
  const [historyOperator, setHistoryOperator] = useState<OperatorRecord | null>(
    null
  );
  const [profileOperator, setProfileOperator] = useState<OperatorRecord | null>(
    null
  );

  const plantOptions = useMemo(
    () =>
      regionFilter === 'ALL'
        ? plants
        : plants.filter((p) => p.regionalUnitId === regionFilter),
    [plants, regionFilter]
  );
  const deptOptions = useMemo(() => {
    if (plantFilter !== 'ALL')
      return departments.filter((d) => d.plantId === plantFilter);
    const allowed = new Set(plantOptions.map((p) => p.id));
    return departments.filter((d) => allowed.has(d.plantId));
  }, [departments, plantFilter, plantOptions]);
  const subDeptOptions = useMemo(() => {
    if (deptFilter !== 'ALL')
      return subDepartments.filter((s) => s.departmentId === deptFilter);
    const allowed = new Set(deptOptions.map((d) => d.id));
    return subDepartments.filter((s) => allowed.has(s.departmentId));
  }, [subDepartments, deptFilter, deptOptions]);
  const lineOptions = useMemo(() => {
    const allowedSubs = new Set(subDeptOptions.map((s) => s.id));
    return lines.filter((l) => {
      if (subDeptFilter !== 'ALL' && l.subDepartmentId !== subDeptFilter)
        return false;
      if (subDeptFilter === 'ALL' && !allowedSubs.has(l.subDepartmentId))
        return false;
      if (customerFilter !== 'ALL' && !l.customerIds.includes(customerFilter))
        return false;
      return true;
    });
  }, [lines, subDeptFilter, subDeptOptions, customerFilter]);
  const processOptions = useMemo(() => {
    if (lineFilter !== 'ALL')
      return processes.filter((p) => p.lineId === lineFilter);
    const allowed = new Set(lineOptions.map((l) => l.id));
    return processes.filter((p) => allowed.has(p.lineId));
  }, [processes, lineFilter, lineOptions]);

  // 5 Focused KPI Cards
  const kpis = useMemo(() => {
    const activeOperators = operators.filter(
      (o) => o.employmentStatus !== 'Inactive'
    ).length;
    const assigned = operators.filter(
      (o) => o.assignmentStatus === 'Assigned'
    ).length;
    const unassigned = operators.filter(
      (o) => o.assignmentStatus === 'Unassigned'
    ).length;
    const pending = operators.filter(
      (o) => o.assignmentStatus === 'Pending Deployment'
    ).length;
    const training = operators.filter(
      (o) => o.assignmentStatus === 'Under Training'
    ).length;
    return { activeOperators, assigned, unassigned, pending, training };
  }, [operators]);

  const filteredOperators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return operators.filter((op) => {
      if (regionFilter !== 'ALL' && op.regionalUnitId !== regionFilter)
        return false;
      if (plantFilter !== 'ALL' && op.plantId !== plantFilter) return false;
      if (deptFilter !== 'ALL' && op.departmentId !== deptFilter) return false;
      if (subDeptFilter !== 'ALL' && op.subDepartmentId !== subDeptFilter)
        return false;
      if (customerFilter !== 'ALL' && op.customerId !== customerFilter)
        return false;
      if (lineFilter !== 'ALL' && op.lineId !== lineFilter) return false;
      if (processFilter !== 'ALL' && op.processId !== processFilter)
        return false;
      if (shiftFilter !== 'ALL' && op.shift !== shiftFilter) return false;
      if (statusFilter !== 'ALL' && op.assignmentStatus !== statusFilter)
        return false;
      if (skillFilter !== 'ALL' && op.overallSkillLevel !== skillFilter)
        return false;
      if (
        q &&
        !op.fullName.toLowerCase().includes(q) &&
        !op.employeeId.toLowerCase().includes(q) &&
        !op.traineeId.toLowerCase().includes(q) &&
        !op.workstation.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    operators,
    searchQuery,
    regionFilter,
    plantFilter,
    deptFilter,
    subDeptFilter,
    customerFilter,
    lineFilter,
    processFilter,
    shiftFilter,
    statusFilter,
    skillFilter,
  ]);

  const hasFilters =
    searchQuery !== '' ||
    regionFilter !== 'ALL' ||
    plantFilter !== 'ALL' ||
    deptFilter !== 'ALL' ||
    subDeptFilter !== 'ALL' ||
    customerFilter !== 'ALL' ||
    lineFilter !== 'ALL' ||
    processFilter !== 'ALL' ||
    shiftFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    skillFilter !== 'ALL';

  const handleResetFilters = () => {
    setSearchQuery('');
    setRegionFilter('ALL');
    setPlantFilter('ALL');
    setDeptFilter('ALL');
    setSubDeptFilter('ALL');
    setCustomerFilter('ALL');
    setLineFilter('ALL');
    setProcessFilter('ALL');
    setShiftFilter('ALL');
    setStatusFilter('ALL');
    setSkillFilter('ALL');
  };

  const handleExportCsv = () => {
    if (filteredOperators.length === 0) {
      toast.warning('No operator assignments to export.');
      return;
    }
    const headers = [
      'Employee ID',
      'Employee Name',
      'Trainee ID',
      'Plant',
      'Department',
      'Line',
      'Process',
      'Workstation',
      'Shift',
      'Skill Level',
      'Operator Licence',
      'Assignment Status',
    ];
    const rows = filteredOperators.map((op) => {
      const qual = op.qualifications.find((q) => q.processId === op.processId);
      return [
        op.employeeId,
        op.fullName,
        op.traineeId,
        plantMap.get(op.plantId) ?? '',
        deptMap.get(op.departmentId) ?? '',
        lineMap.get(op.lineId) ?? '',
        processMap.get(op.processId) ?? '',
        op.workstation,
        `Shift ${op.shift}`,
        op.overallSkillLevel,
        qual?.licenceNumber ?? qual?.licenceStatus ?? 'Not Issued',
        op.assignmentStatus,
      ];
    });
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DOJO-Operator-Assignments-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredOperators.length} operator assignment(s).`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Operator Assignment"
        description="Manage employee deployment across plants, departments, lines and workstations."
        showBreadcrumbs
        breadcrumbs={[
          { label: 'LMS', path: '/lms/overview' },
          { label: 'Operator Assignment' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={handleExportCsv}
            >
              Export Assignments
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setPrefillOperator(null);
                setAssignModalOpen(true);
              }}
            >
              Assign Operator
            </Button>
          </div>
        }
      />

      {/* 5 Focused KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-5">
        <div className="dojo-card rounded-2xl border-l-[3px] border-l-navy-900 px-4 py-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Total Active Operators
          </p>
          <p className="mt-1 text-2xl font-extrabold text-navy-900">
            {kpis.activeOperators}
          </p>
        </div>
        <div className="dojo-card rounded-2xl border-l-[3px] border-l-emerald-500 px-4 py-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Assigned Operators
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">
            {kpis.assigned}
          </p>
        </div>
        <div className="dojo-card rounded-2xl border-l-[3px] border-l-slate-400 px-4 py-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Unassigned Operators
          </p>
          <p className="mt-1 text-2xl font-extrabold text-navy-900">
            {kpis.unassigned}
          </p>
        </div>
        <div className="dojo-card rounded-2xl border-l-[3px] border-l-amber-500 px-4 py-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Pending Deployment
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-700">
            {kpis.pending}
          </p>
        </div>
        <div className="dojo-card rounded-2xl border-l-[3px] border-l-blue-500 px-4 py-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Operators Under Training
          </p>
          <p className="mt-1 text-2xl font-extrabold text-blue-700">
            {kpis.training}
          </p>
        </div>
      </div>

      {/* Compact Cascading Filters */}
      <div className="dojo-card rounded-2xl p-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Employee, EmpID, Trainee ID, Workstation..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-8.5 pr-3 text-xs text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Regional Unit"
            value={regionFilter}
            onChange={(e) => {
              setRegionFilter(e.target.value);
              setPlantFilter('ALL');
              setDeptFilter('ALL');
              setSubDeptFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Regions</option>
            {regionalUnits.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Plant"
            value={plantFilter}
            onChange={(e) => {
              setPlantFilter(e.target.value);
              setDeptFilter('ALL');
              setSubDeptFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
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
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setSubDeptFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            {deptOptions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Sub-department"
            value={subDeptFilter}
            onChange={(e) => {
              setSubDeptFilter(e.target.value);
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Sub-depts</option>
            {subDeptOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Customer"
            value={customerFilter}
            onChange={(e) => {
              setCustomerFilter(e.target.value);
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Customers</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Line"
            value={lineFilter}
            onChange={(e) => {
              setLineFilter(e.target.value);
              setProcessFilter('ALL');
            }}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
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
            value={processFilter}
            onChange={(e) => setProcessFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Processes</option>
            {processOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Shift"
            value={shiftFilter}
            onChange={(e) => setShiftFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Shifts</option>
            <option value="A">Shift A</option>
            <option value="B">Shift B</option>
            <option value="C">Shift C</option>
          </select>

          <select
            aria-label="Assignment Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Assigned">Assigned</option>
            <option value="Unassigned">Unassigned</option>
            <option value="Pending Deployment">Pending Deployment</option>
            <option value="Under Training">Under Training</option>
            <option value="Inactive">Inactive</option>
          </select>

          <div className="flex items-center gap-2">
            <select
              aria-label="Skill Level"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              className="h-9 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Skills</option>
              <option value="L0">L0</option>
              <option value="L1">L1</option>
              <option value="L2">L2</option>
              <option value="L3">L3</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                title="Reset filters"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-navy-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main 13-Column Operator Deployment Table */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-navy-900">
              Operator Process Deployment Matrix
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {filteredOperators.length} operators
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Process-specific operator licence enforced on assignment
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1380px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Employee ID</th>
                <th className="px-4 py-3">Employee Name</th>
                <th className="px-4 py-3">Trainee ID</th>
                <th className="px-4 py-3">Plant</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Line</th>
                <th className="px-4 py-3">Process</th>
                <th className="px-4 py-3">Workstation</th>
                <th className="px-4 py-3">Shift</th>
                <th className="px-4 py-3">Skill Level</th>
                <th className="px-4 py-3">Operator Licence</th>
                <th className="px-4 py-3">Assignment Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredOperators.length === 0 ? (
                <tr>
                  <td
                    colSpan={13}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No operators match the active deployment filters.
                  </td>
                </tr>
              ) : (
                filteredOperators.map((op) => {
                  const qual = op.qualifications.find(
                    (q) => q.processId === op.processId
                  );
                  const isLicensed = qual?.licenceStatus === 'Certified';

                  return (
                    <tr
                      key={op.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-navy-900">
                        {op.employeeId}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-navy-900">
                        {op.fullName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                          <Link2 className="h-3 w-3 text-slate-400" />
                          {op.traineeId}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {plantMap.get(op.plantId) ?? '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {deptMap.get(op.departmentId) ?? '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {lineMap.get(op.lineId) ?? '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-navy-900">
                        {processMap.get(op.processId) ?? '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-700">
                        {op.workstation}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                        Shift {op.shift}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-navy-900">
                          {op.overallSkillLevel}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {isLicensed ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            {qual?.licenceNumber ?? 'Certified'}
                          </span>
                        ) : (
                          <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500">
                            {qual?.licenceStatus ?? 'Not Issued'}
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                            DEPLOY_STATUS_BADGE[op.assignmentStatus]
                          )}
                        >
                          {op.assignmentStatus}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setProfileOperator(op)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 hover:text-navy-900"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Profile</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPrefillOperator(op);
                              setAssignModalOpen(true);
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-navy-900 hover:border-slate-300 hover:bg-slate-50"
                          >
                            <UserCheck className="h-3 w-3 text-brand-600" />
                            <span>
                              {op.assignmentStatus === 'Assigned'
                                ? 'Reassign'
                                : 'Assign'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setHistoryOperator(op)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 hover:text-navy-900"
                          >
                            <History className="h-3 w-3" />
                            <span>History</span>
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
      </div>

      {/* Assign / Reassign Operator Drawer */}
      <AssignOperatorModal
        open={assignModalOpen}
        onOpenChange={setAssignModalOpen}
        operators={operators}
        prefillOperator={prefillOperator}
        onConfirmAssignment={(payload) => {
          assignOperatorDeployment(payload);
          toast.success(
            `Operator ${payload.employeeId} deployed to ${payload.workstation} (Shift ${payload.shift}).`
          );
        }}
      />

      {/* Assignment History Drawer */}
      <AssignmentHistoryDrawer
        operator={historyOperator}
        history={operatorHistory}
        open={Boolean(historyOperator)}
        onOpenChange={(open) => {
          if (!open) setHistoryOperator(null);
        }}
      />

      {/* Operator Qualification Profile Drawer */}
      <Dialog.Root
        open={Boolean(profileOperator)}
        onOpenChange={(open) => {
          if (!open) setProfileOperator(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/35 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl focus:outline-none">
            {profileOperator && (
              <>
                <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
                  <div>
                    <Dialog.Title className="text-base font-bold text-navy-900">
                      {profileOperator.fullName}
                    </Dialog.Title>
                    <Dialog.Description className="mt-0.5 font-mono text-xs text-slate-500">
                      {profileOperator.employeeId} · Trainee{' '}
                      {profileOperator.traineeId}
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 text-xs">
                  <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div>
                      <p className="text-[10px] text-slate-400">Employment</p>
                      <p className="font-bold text-navy-900">
                        {profileOperator.employmentStatus}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Skill Level</p>
                      <p className="font-bold text-navy-900">
                        {profileOperator.overallSkillLevel}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">OJT Status</p>
                      <p className="font-semibold text-navy-900">
                        {profileOperator.ojtStatus}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Appraisal</p>
                      <p className="font-semibold text-navy-900">
                        {profileOperator.appraisalStatus}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Process-Specific Qualifications &amp; Licences
                    </h4>
                    {profileOperator.qualifications.length === 0 ? (
                      <p className="mt-2 rounded-xl border border-dashed border-slate-200 p-4 text-slate-500">
                        No process qualifications on record.
                      </p>
                    ) : (
                      <div className="mt-2.5 space-y-2">
                        {profileOperator.qualifications.map((q) => (
                          <div
                            key={q.processId}
                            className="rounded-xl border border-slate-200 p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-navy-900">
                                {processMap.get(q.processId) ?? q.processId}
                              </span>
                              <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-navy-900">
                                {q.skillLevel}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] text-slate-500">
                              Line: {lineMap.get(q.lineId) ?? q.lineId}
                            </p>
                            <div className="mt-1.5 flex items-center justify-between text-[11px]">
                              <span
                                className={cn(
                                  'font-semibold',
                                  q.licenceStatus === 'Certified'
                                    ? 'text-emerald-700'
                                    : 'text-amber-700'
                                )}
                              >
                                Licence: {q.licenceStatus}
                                {q.licenceNumber ? ` (${q.licenceNumber})` : ''}
                              </span>
                              {q.validTill && (
                                <span className="text-slate-400">
                                  Valid till {q.validTill}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setProfileOperator(null)}
                  >
                    Close
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      const target = profileOperator;
                      setProfileOperator(null);
                      setPrefillOperator(target);
                      setAssignModalOpen(true);
                    }}
                  >
                    Assign / Reassign
                  </Button>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
