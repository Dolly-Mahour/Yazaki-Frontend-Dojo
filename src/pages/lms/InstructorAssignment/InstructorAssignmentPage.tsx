import * as Dialog from '@radix-ui/react-dialog';
import {
  BarChart3,
  Eye,
  GraduationCap,
  Layers,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../utils/cn';
import { INITIAL_HIERARCHY_DATA } from '../RegionalHierarchy/mockData';
import { useLmsDemo } from '../shared/LmsDemoContext';
import type {
  InstructorAssignmentRecord,
  InstructorRecord,
} from '../shared/types';
import { AssignInstructorModal } from './components/AssignInstructorModal';
import { InstructorProfileDrawer } from './components/InstructorProfileDrawer';

export function InstructorAssignmentPage() {
  const {
    batches,
    instructors,
    instructorAssignments,
    assignInstructor,
    reassignInstructor,
    endInstructorAssignment,
  } = useLmsDemo();

  const { regionalUnits, plants, departments } = INITIAL_HIERARCHY_DATA;

  const plantMap = useMemo(
    () => new Map(plants.map((p) => [p.id, p.name])),
    [plants]
  );
  const deptMap = useMemo(
    () => new Map(departments.map((d) => [d.id, d.name])),
    [departments]
  );
  const instructorMap = useMemo(
    () => new Map(instructors.map((i) => [i.instructorId, i])),
    [instructors]
  );

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [gradeFilter, setGradeFilter] = useState('ALL');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [batchFilter, setBatchFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals & Drawers
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [prefillInstructorId, setPrefillInstructorId] = useState<string | null>(
    null
  );
  const [profileInstructor, setProfileInstructor] =
    useState<InstructorRecord | null>(null);
  const [workloadOpen, setWorkloadOpen] = useState(false);
  const [reassignTarget, setReassignTarget] =
    useState<InstructorAssignmentRecord | null>(null);
  const [reassignInstId, setReassignInstId] = useState('');
  const [detailsAssignment, setDetailsAssignment] =
    useState<InstructorAssignmentRecord | null>(null);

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

  // 5 KPI Cards
  const kpis = useMemo(() => {
    const total = instructors.length;
    const grade1 = instructors.filter((i) => i.grade === 'Grade 1').length;
    const grade2 = instructors.filter((i) => i.grade === 'Grade 2').length;
    const activeAssignments = instructorAssignments.filter(
      (a) => a.status === 'Active'
    );
    const assignedBatchSet = new Set(activeAssignments.map((a) => a.batchCode));
    const unassignedBatches = batches.filter(
      (b) => !assignedBatchSet.has(b.batchCode)
    ).length;

    return {
      total,
      grade1,
      grade2,
      activeCount: activeAssignments.length,
      unassignedBatches,
    };
  }, [instructors, instructorAssignments, batches]);

  // Filtered Instructor Directory
  const filteredInstructors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return instructors.filter((inst) => {
      if (regionFilter !== 'ALL' && inst.regionalUnitId !== regionFilter)
        return false;
      if (plantFilter !== 'ALL' && inst.plantId !== plantFilter) return false;
      if (deptFilter !== 'ALL' && inst.departmentId !== deptFilter)
        return false;
      if (gradeFilter !== 'ALL' && inst.grade !== gradeFilter) return false;
      if (
        q &&
        !inst.name.toLowerCase().includes(q) &&
        !inst.instructorId.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    instructors,
    searchQuery,
    regionFilter,
    plantFilter,
    deptFilter,
    gradeFilter,
  ]);

  // Filtered Active Assignments
  const filteredAssignments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return instructorAssignments.filter((asg) => {
      const inst = instructorMap.get(asg.instructorId);
      if (regionFilter !== 'ALL' && asg.regionalUnitId !== regionFilter)
        return false;
      if (plantFilter !== 'ALL' && asg.plantId !== plantFilter) return false;
      if (deptFilter !== 'ALL' && asg.departmentId !== deptFilter) return false;
      if (gradeFilter !== 'ALL' && inst?.grade !== gradeFilter) return false;
      if (stageFilter !== 'ALL' && asg.trainingStage !== stageFilter)
        return false;
      if (batchFilter !== 'ALL' && asg.batchCode !== batchFilter) return false;
      if (statusFilter !== 'ALL' && asg.status !== statusFilter) return false;
      if (
        q &&
        !asg.batchCode.toLowerCase().includes(q) &&
        !asg.assignmentId.toLowerCase().includes(q) &&
        !(inst?.name.toLowerCase().includes(q) ?? false)
      ) {
        return false;
      }
      return true;
    });
  }, [
    instructorAssignments,
    instructorMap,
    searchQuery,
    regionFilter,
    plantFilter,
    deptFilter,
    gradeFilter,
    stageFilter,
    batchFilter,
    statusFilter,
  ]);

  const hasFilters =
    searchQuery !== '' ||
    regionFilter !== 'ALL' ||
    plantFilter !== 'ALL' ||
    deptFilter !== 'ALL' ||
    gradeFilter !== 'ALL' ||
    stageFilter !== 'ALL' ||
    batchFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  const handleReset = () => {
    setSearchQuery('');
    setRegionFilter('ALL');
    setPlantFilter('ALL');
    setDeptFilter('ALL');
    setGradeFilter('ALL');
    setStageFilter('ALL');
    setBatchFilter('ALL');
    setStatusFilter('ALL');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Instructor Assignment"
        description="Assign qualified instructors to training batches, stages and assessment sessions."
        showBreadcrumbs
        breadcrumbs={[
          { label: 'LMS', path: '/lms/overview' },
          { label: 'Instructor Assignment' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<BarChart3 className="h-3.5 w-3.5" />}
              onClick={() => setWorkloadOpen(true)}
            >
              View Instructor Workload
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setPrefillInstructorId(null);
                setAssignModalOpen(true);
              }}
            >
              Assign Instructor
            </Button>
          </div>
        }
      />

      {/* 5 Compact KPIs */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-5">
        <div className="dojo-card rounded-2xl border-t-[3px] border-t-navy-900 px-4 py-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Total Instructors
          </p>
          <p className="mt-1 text-2xl font-extrabold text-navy-900">
            {kpis.total}
          </p>
        </div>
        <div className="dojo-card rounded-2xl border-t-[3px] border-t-indigo-600 px-4 py-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Grade 1 Instructors
          </p>
          <p className="mt-1 text-2xl font-extrabold text-indigo-700">
            {kpis.grade1}
          </p>
        </div>
        <div className="dojo-card rounded-2xl border-t-[3px] border-t-blue-500 px-4 py-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Grade 2 Instructors
          </p>
          <p className="mt-1 text-2xl font-extrabold text-blue-700">
            {kpis.grade2}
          </p>
        </div>
        <div className="dojo-card rounded-2xl border-t-[3px] border-t-emerald-500 px-4 py-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Active Assignments
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">
            {kpis.activeCount}
          </p>
        </div>
        <div className="dojo-card rounded-2xl border-t-[3px] border-t-amber-500 px-4 py-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Unassigned Batches
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-700">
            {kpis.unassignedBatches}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="dojo-card rounded-2xl p-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Instructor or Batch Code..."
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
            }}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700"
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
            }}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700"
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
            onChange={(e) => setDeptFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700"
          >
            <option value="ALL">All Departments</option>
            {deptOptions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Instructor Grade"
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700"
          >
            <option value="ALL">All Grades</option>
            <option value="Grade 1">Grade 1</option>
            <option value="Grade 2">Grade 2</option>
          </select>

          <select
            aria-label="Training Stage"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700"
          >
            <option value="ALL">All Stages</option>
            <option value="3-Day Foundation Training">3-Day Foundation</option>
            <option value="8-Day Safety & Quality Training">
              8-Day Safety &amp; Quality
            </option>
            <option value="15-Day OJT Supervision">15-Day OJT</option>
            <option value="6-Day Appraisal">6-Day Appraisal</option>
          </select>

          <div className="flex items-center gap-1.5">
            <select
              aria-label="Assignment Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Ended">Ended</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={handleReset}
                title="Reset filters"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-navy-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 1 — Instructor Directory */}
      <section className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-navy-900" />
            <h2 className="text-sm font-bold text-navy-900">
              Section 1 — Instructor Directory &amp; Workload
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">
            Grade 1 &amp; Grade 2 privilege matrix subject to client confirmation
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Instructor ID</th>
                <th className="px-4 py-3">Instructor Name</th>
                <th className="px-4 py-3">Instructor Grade</th>
                <th className="px-4 py-3">Plant</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 text-center">Assigned Batches</th>
                <th className="px-4 py-3 text-center">Active Trainees</th>
                <th className="px-4 py-3">Current Workload</th>
                <th className="px-4 py-3">Availability</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredInstructors.map((inst) => {
                const active = instructorAssignments.filter(
                  (a) =>
                    a.instructorId === inst.instructorId && a.status === 'Active'
                );
                const traineesCount = active.reduce(
                  (s, a) => s + a.batchSize,
                  0
                );
                const pct = Math.min(
                  100,
                  Math.round((active.length / inst.maxCapacityBatches) * 100)
                );
                const isFull = active.length >= inst.maxCapacityBatches;

                return (
                  <tr
                    key={inst.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-navy-900">
                      {inst.instructorId}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-navy-900">
                      {inst.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={cn(
                          'rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                          inst.grade === 'Grade 1'
                            ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                            : 'border-blue-200 bg-blue-50 text-blue-700'
                        )}
                      >
                        {inst.grade}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {plantMap.get(inst.plantId) ?? '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {deptMap.get(inst.departmentId) ?? '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center font-bold text-navy-900">
                      {active.length} / {inst.maxCapacityBatches}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center font-semibold text-slate-700">
                      {traineesCount}
                    </td>
                    <td className="px-4 py-3">
                      <div className="w-28">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={cn(
                              'h-full rounded-full',
                              isFull ? 'bg-brand-600' : 'bg-navy-800'
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[10px] font-semibold text-slate-500">
                          {pct}% capacity
                        </p>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={cn(
                          'rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                          isFull
                            ? 'border-amber-200 bg-amber-50 text-amber-700'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        )}
                      >
                        {isFull ? 'Fully Assigned' : 'Available'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setProfileInstructor(inst)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 hover:text-navy-900"
                        >
                          <Eye className="h-3 w-3" />
                          <span>Profile</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPrefillInstructorId(inst.instructorId);
                            setAssignModalOpen(true);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-navy-900 hover:bg-slate-50"
                        >
                          <Plus className="h-3 w-3 text-brand-600" />
                          <span>Assign</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery(inst.name);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Layers className="h-3 w-3" />
                          <span>Batches</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 2 — Active Instructor Assignments */}
      <section className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-navy-900" />
            <h2 className="text-sm font-bold text-navy-900">
              Section 2 — Active Instructor Assignments
            </h2>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
            {filteredAssignments.length} assignment(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Assignment ID</th>
                <th className="px-4 py-3">Instructor</th>
                <th className="px-4 py-3">Grade</th>
                <th className="px-4 py-3">Batch Code</th>
                <th className="px-4 py-3 text-center">Batch Size</th>
                <th className="px-4 py-3">Training Stage</th>
                <th className="px-4 py-3">Training Period</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredAssignments.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No instructor assignments match the active filters.
                  </td>
                </tr>
              ) : (
                filteredAssignments.map((asg) => {
                  const inst = instructorMap.get(asg.instructorId);
                  return (
                    <tr
                      key={asg.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-navy-900">
                        {asg.assignmentId}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-navy-900">
                        {inst?.name ?? asg.instructorId}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-navy-900">
                          {inst?.grade ?? '—'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-navy-900">
                        {asg.batchCode}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center font-semibold text-slate-700">
                        {asg.batchSize}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-navy-900">
                        {asg.trainingStage}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {asg.startDate} → {asg.endDate}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {deptMap.get(asg.departmentId) ?? '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={cn(
                            'rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                            asg.status === 'Active'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-slate-100 text-slate-500'
                          )}
                        >
                          {asg.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailsAssignment(asg)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Details</span>
                          </button>
                          {asg.status === 'Active' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setReassignTarget(asg);
                                  setReassignInstId(asg.instructorId);
                                }}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-navy-900 hover:bg-slate-50"
                              >
                                <RefreshCw className="h-3 w-3" />
                                <span>Reassign</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  endInstructorAssignment(asg.id);
                                  toast.info(
                                    `Ended assignment ${asg.assignmentId} for ${asg.batchCode}.`
                                  );
                                }}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-red-100"
                              >
                                <XCircle className="h-3 w-3" />
                                <span>End</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Assign Instructor Drawer */}
      <AssignInstructorModal
        open={assignModalOpen}
        onOpenChange={setAssignModalOpen}
        instructors={instructors}
        assignments={instructorAssignments}
        batches={batches}
        prefillInstructorId={prefillInstructorId}
        onConfirm={(payload) => {
          assignInstructor(payload);
          const instName =
            instructorMap.get(payload.instructorId)?.name ??
            payload.instructorId;
          toast.success(
            `Assigned ${instName} to ${payload.batchCode} (${payload.trainingStage}).`
          );
        }}
      />

      {/* Instructor Profile Drawer */}
      <InstructorProfileDrawer
        instructor={profileInstructor}
        assignments={instructorAssignments}
        plantName={
          profileInstructor ? (plantMap.get(profileInstructor.plantId) ?? '') : ''
        }
        departmentName={
          profileInstructor
            ? (deptMap.get(profileInstructor.departmentId) ?? '')
            : ''
        }
        open={Boolean(profileInstructor)}
        onOpenChange={(open) => {
          if (!open) setProfileInstructor(null);
        }}
        onAssignTraining={(instId) => {
          setPrefillInstructorId(instId);
          setAssignModalOpen(true);
        }}
      />

      {/* Workload Summary Modal */}
      <Dialog.Root open={workloadOpen} onOpenChange={setWorkloadOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[94vw] max-w-xl -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <Dialog.Title className="text-base font-bold text-navy-900">
                Instructor Workload Summary
              </Dialog.Title>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              {instructors.map((inst) => {
                const active = instructorAssignments.filter(
                  (a) =>
                    a.instructorId === inst.instructorId && a.status === 'Active'
                );
                const pct = Math.min(
                  100,
                  Math.round((active.length / inst.maxCapacityBatches) * 100)
                );
                return (
                  <div
                    key={inst.id}
                    className="rounded-xl border border-slate-200 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-navy-900">
                        {inst.name}{' '}
                        <span className="font-normal text-slate-400">
                          ({inst.grade})
                        </span>
                      </span>
                      <span className="font-mono font-semibold text-navy-900">
                        {active.length} / {inst.maxCapacityBatches} batches
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          pct >= 100 ? 'bg-brand-600' : 'bg-navy-900'
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Reassign Instructor Modal */}
      <Dialog.Root
        open={Boolean(reassignTarget)}
        onOpenChange={(open) => {
          if (!open) setReassignTarget(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[94vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            {reassignTarget && (
              <>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Reassign Instructor — {reassignTarget.batchCode}
                </Dialog.Title>
                <p className="mt-1 text-xs text-slate-500">
                  Stage: {reassignTarget.trainingStage}
                </p>
                <div className="mt-4">
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Select New Instructor
                  </label>
                  <select
                    value={reassignInstId}
                    onChange={(e) => setReassignInstId(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-navy-900"
                  >
                    {instructors.map((i) => (
                      <option key={i.instructorId} value={i.instructorId}>
                        {i.name} ({i.grade})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mt-5 flex justify-end gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setReassignTarget(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      reassignInstructor(reassignTarget.id, reassignInstId);
                      toast.success(
                        `Reassigned ${reassignTarget.batchCode} to ${
                          instructorMap.get(reassignInstId)?.name ??
                          reassignInstId
                        }.`
                      );
                      setReassignTarget(null);
                    }}
                  >
                    Confirm Reassignment
                  </Button>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Assignment Details Modal */}
      <Dialog.Root
        open={Boolean(detailsAssignment)}
        onOpenChange={(open) => {
          if (!open) setDetailsAssignment(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[94vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl text-xs">
            {detailsAssignment && (
              <>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <Dialog.Title className="text-base font-bold text-navy-900">
                    {detailsAssignment.assignmentId}
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>
                <div className="mt-4 space-y-2.5">
                  <p>
                    <strong className="text-navy-900">Instructor:</strong>{' '}
                    {instructorMap.get(detailsAssignment.instructorId)?.name}
                  </p>
                  <p>
                    <strong className="text-navy-900">Batch:</strong>{' '}
                    {detailsAssignment.batchCode} ({detailsAssignment.batchSize}{' '}
                    trainees)
                  </p>
                  <p>
                    <strong className="text-navy-900">Stage:</strong>{' '}
                    {detailsAssignment.trainingStage}
                  </p>
                  <p>
                    <strong className="text-navy-900">Module:</strong>{' '}
                    {detailsAssignment.courseModule}
                  </p>
                  <p>
                    <strong className="text-navy-900">Schedule:</strong>{' '}
                    {detailsAssignment.startDate} to {detailsAssignment.endDate}{' '}
                    (Shift {detailsAssignment.shift})
                  </p>
                  <p>
                    <strong className="text-navy-900">Remarks:</strong>{' '}
                    {detailsAssignment.remarks}
                  </p>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
