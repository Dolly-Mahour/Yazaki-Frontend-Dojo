import * as Dialog from '@radix-ui/react-dialog';
import { CheckCircle2, Eye, Users, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import {
  DashboardKpiTile,
  type KpiTone,
} from '../../../components/ui/DashboardKpiTile';
import {
  useAttendanceService,
  useTrainingService,
  useUsersService,
  useWorkersService,
  type AttendanceRecord as ApiAttendanceRecord,
  type TrainingBatchRecord,
  type TrainingEnrollmentRecord,
  type WorkerRecord,
} from '../../../services';
import { cn } from '../../../utils/cn';
import { useCoursesAndPapersStorage } from '../CoursesAndPapers/storage';

interface LiveBatchItem {
  id: string;
  batchCode: string;
  batchName: string;
  plantName: string;
  departmentName: string;
  joiningDate: string;
  totalTrainees: number;
  present: number;
  absent: number;
  trainingStage:
    | 'Day 1 Training'
    | 'Day 2 Training'
    | 'Day 3 Training'
    | 'Day 4 Training'
    | 'Day 5 Training'
    | 'OJT Phase'
    | 'Completed';
  status: 'Active' | 'Assessment Due' | 'Completed';
  trainees: Array<{
    traineeId: string;
    name: string;
    department: string;
    attendance: 'Present' | 'Absent' | 'Pending';
    stage: string;
  }>;
}

const STAGE_BADGE: Record<LiveBatchItem['trainingStage'], string> = {
  'Day 1 Training': 'border-slate-200 bg-slate-100 text-slate-700',
  'Day 2 Training': 'border-blue-200 bg-blue-50 text-blue-700',
  'Day 3 Training': 'border-blue-200 bg-blue-50 text-blue-700',
  'Day 4 Training': 'border-blue-200 bg-blue-50 text-blue-700',
  'Day 5 Training': 'border-amber-200 bg-amber-50 text-amber-700',
  'OJT Phase': 'border-indigo-200 bg-indigo-50 text-indigo-700',
  Completed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

const BATCH_STATUS_BADGE: Record<LiveBatchItem['status'], string> = {
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Assessment Due': 'border-amber-200 bg-amber-50 text-amber-700',
  Completed: 'border-slate-200 bg-slate-100 text-slate-600',
};

function computeTrainingStage(
  batch: TrainingBatchRecord
): LiveBatchItem['trainingStage'] {
  if (!batch.isActive) return 'Completed';
  const startMs = new Date(`${batch.startDate.slice(0, 10)}T00:00:00`).getTime();
  const todayMs = new Date(
    `${new Date().toISOString().slice(0, 10)}T00:00:00`
  ).getTime();
  if (Number.isNaN(startMs)) return 'Day 1 Training';
  const dayNum = Math.floor((todayMs - startMs) / (1000 * 60 * 60 * 24)) + 1;
  if (dayNum <= 1) return 'Day 1 Training';
  if (dayNum === 2) return 'Day 2 Training';
  if (dayNum === 3) return 'Day 3 Training';
  if (dayNum === 4) return 'Day 4 Training';
  if (dayNum === 5) return 'Day 5 Training';
  return 'OJT Phase';
}

export function OverviewPage() {
  const navigate = useNavigate();
  const trainingService = useTrainingService();
  const workersService = useWorkersService();
  const attendanceService = useAttendanceService();
  const usersService = useUsersService();
  const { courses } = useCoursesAndPapersStorage();

  const [isLoading, setIsLoading] = useState(true);
  const [liveBatches, setLiveBatches] = useState<TrainingBatchRecord[]>([]);
  const [liveEnrollments, setLiveEnrollments] = useState<
    TrainingEnrollmentRecord[]
  >([]);
  const [liveWorkers, setLiveWorkers] = useState<WorkerRecord[]>([]);
  const [liveAttendance, setLiveAttendance] = useState<ApiAttendanceRecord[]>(
    []
  );
  const [totalUsersCount, setTotalUsersCount] = useState(0);

  const [selectedBatch, setSelectedBatch] = useState<{
    batch: LiveBatchItem;
    mode: 'batch' | 'trainees';
  } | null>(null);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    Promise.allSettled([
      trainingService.getBatches(),
      trainingService.getEnrollments(),
      workersService.getAllWorkers({ pageSize: 1000 }),
      attendanceService.getAll(),
      usersService.getAll(),
    ]).then(([batchesRes, enrollRes, workersRes, attRes, usersRes]) => {
      if (!active) return;
      if (batchesRes.status === 'fulfilled') setLiveBatches(batchesRes.value);
      if (enrollRes.status === 'fulfilled') setLiveEnrollments(enrollRes.value);
      if (workersRes.status === 'fulfilled')
        setLiveWorkers(workersRes.value.items);
      if (attRes.status === 'fulfilled') setLiveAttendance(attRes.value);
      if (usersRes.status === 'fulfilled')
        setTotalUsersCount(usersRes.value.length);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [trainingService, workersService, attendanceService, usersService]);

  const workerById = useMemo(
    () => new Map(liveWorkers.map((w) => [w.id, w])),
    [liveWorkers]
  );

  // Build current live training batches from backend data
  const currentBatches: LiveBatchItem[] = useMemo(() => {
    const enrollmentsByBatch = new Map<string, TrainingEnrollmentRecord[]>();
    for (const e of liveEnrollments) {
      const list = enrollmentsByBatch.get(e.batchId) ?? [];
      list.push(e);
      enrollmentsByBatch.set(e.batchId, list);
    }

    const latestAttByEnrollment = new Map<string, ApiAttendanceRecord>();
    for (const a of liveAttendance) {
      if (!a.enrollmentId) continue;
      const existing = latestAttByEnrollment.get(a.enrollmentId);
      if (!existing || a.date > existing.date) {
        latestAttByEnrollment.set(a.enrollmentId, a);
      }
    }

    return [...liveBatches]
      .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
      .map((batch) => {
        const batchEnrollments = enrollmentsByBatch.get(batch.id) ?? [];
        const firstWorker = batchEnrollments
          .map((e) => workerById.get(e.workerId))
          .find((w) => w && (w.plantName || w.departmentName));

        const stage = computeTrainingStage(batch);

        const trainees = batchEnrollments.map((e) => {
          const worker = workerById.get(e.workerId);
          const latestAtt = latestAttByEnrollment.get(e.id);
          const attendance: 'Present' | 'Absent' | 'Pending' =
            latestAtt?.status === 'PRESENT' || latestAtt?.status === 'HALF_DAY'
              ? 'Present'
              : latestAtt?.status === 'ABSENT'
                ? 'Absent'
                : e.presentDays > 0
                  ? 'Present'
                  : e.absentDays > 0
                    ? 'Absent'
                    : 'Pending';

          return {
            traineeId: e.workerCode,
            name: e.workerFullName,
            department: worker?.departmentName ?? '—',
            attendance,
            stage:
              e.trainingStatus === 'COMPLETED'
                ? 'Completed'
                : e.trainingStatus === 'FAILED'
                  ? 'Failed'
                  : stage,
          };
        });

        const totalTrainees = Math.max(batch.traineeCount, trainees.length);
        const present = trainees.filter((t) => t.attendance === 'Present').length;
        const absent = trainees.filter((t) => t.attendance === 'Absent').length;

        const status: LiveBatchItem['status'] = !batch.isActive
          ? 'Completed'
          : stage === 'Day 5 Training'
            ? 'Assessment Due'
            : 'Active';

        return {
          id: batch.id,
          batchCode: batch.batchNumber,
          batchName: batch.batchName?.trim() || batch.batchNumber,
          plantName: firstWorker?.plantName ?? '—',
          departmentName: firstWorker?.departmentName ?? '—',
          joiningDate: batch.startDate.slice(0, 10),
          totalTrainees,
          present,
          absent,
          trainingStage: stage,
          status,
          trainees,
        };
      });
  }, [liveBatches, liveEnrollments, liveAttendance, workerById]);

  const kpiCards = useMemo<
    Array<{
      label: string;
      value: number;
      sub: string;
      tone: KpiTone;
      path: string;
    }>
  >(() => {
    const employees = liveWorkers.filter((w) => w.status === 'EMPLOYEE');
    const trainees = liveWorkers.filter((w) => w.status === 'TRAINEE');
    const activeBatchesCount = liveBatches.filter((b) => b.isActive).length;
    const totalPapers = courses.reduce(
      (sum, c) => sum + c.papers.length,
      0
    );

    return [
      {
        label: 'Total Users',
        value: totalUsersCount,
        sub: `${totalUsersCount} registered in User Management`,
        tone: 'slate',
        path: '/lc/users',
      },
      {
        label: 'Total Employees',
        value: employees.length,
        sub: `${employees.length} active workforce`,
        tone: 'indigo',
        path: '/lc/employees',
      },
      {
        label: 'Total DOJO Trainees',
        value: trainees.length,
        sub: `${activeBatchesCount} active batch${activeBatchesCount === 1 ? '' : 'es'}`,
        tone: 'blue',
        path: '/manpower/attendance',
      },
      {
        label: 'Active Courses',
        value: courses.length,
        sub: 'Available in Courses & Papers',
        tone: 'navy',
        path: '/lc/courses-papers',
      },
      {
        label: 'Trainees In Training',
        value: liveEnrollments.filter(
          (e) =>
            e.trainingStatus === 'IN_PROGRESS' ||
            e.trainingStatus === 'NOT_STARTED'
        ).length,
        sub: 'Currently enrolled in batches',
        tone: 'crimson',
        path: '/lc/foundation-training',
      },
      {
        label: 'Question Papers',
        value: totalPapers,
        sub: `Across ${courses.length} courses`,
        tone: 'emerald',
        path: '/lc/courses-papers',
      },
    ];
  }, [liveWorkers, liveBatches, liveEnrollments, totalUsersCount, courses]);

  const metrics = useMemo(() => {
    const dojoAtt = liveAttendance.filter((a) => a.type === 'DOJO_TRAINING');
    const empAtt = liveAttendance.filter((a) => a.type === 'REGULAR_EMPLOYEE');

    const presentTrainees =
      dojoAtt.length > 0
        ? dojoAtt.filter(
            (a) => a.status === 'PRESENT' || a.status === 'HALF_DAY'
          ).length
        : currentBatches.reduce((sum, b) => sum + b.present, 0);
    const absentTrainees =
      dojoAtt.length > 0
        ? dojoAtt.filter((a) => a.status === 'ABSENT').length
        : currentBatches.reduce((sum, b) => sum + b.absent, 0);
    const totalDojoAtt = presentTrainees + absentTrainees;
    const attendancePct =
      totalDojoAtt > 0
        ? Number(((presentTrainees / totalDojoAtt) * 100).toFixed(1))
        : 0;

    const empPresent = empAtt.filter(
      (a) => a.status === 'PRESENT' || a.status === 'HALF_DAY'
    ).length;
    const empTotal = empAtt.filter(
      (a) =>
        a.status === 'PRESENT' ||
        a.status === 'HALF_DAY' ||
        a.status === 'ABSENT'
    ).length;
    const employeeAttendancePct =
      empTotal > 0 ? Number(((empPresent / empTotal) * 100).toFixed(1)) : 0;

    return {
      presentTrainees,
      absentTrainees,
      attendancePct,
      employeeAttendancePct,
    };
  }, [liveAttendance, currentBatches]);

  const donutRadius = 46;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutOffset =
    donutCircumference - (metrics.attendancePct / 100) * donutCircumference;

  return (
    <div className="space-y-6">
      <PageHeader
        title="LC Overview"
        description="Monitor training activities, trainee progress and attendance."
      />

      {/* 6 Compact Clickable KPI Tiles */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {kpiCards.map((card) => (
          <DashboardKpiTile
            key={card.label}
            label={card.label}
            value={card.value}
            subtitle={card.sub}
            tone={card.tone}
            onClick={() => navigate(card.path)}
          />
        ))}
      </div>

      {/* Attendance Summary */}
      <section className="dojo-card rounded-2xl p-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <h2 className="text-sm font-bold text-navy-900">
              Attendance Summary
            </h2>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="flex flex-wrap items-center justify-around gap-4 lg:col-span-5">
            <div className="relative flex h-32 w-32 items-center justify-center">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r={donutRadius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="12"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={donutRadius}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={donutCircumference}
                  strokeDashoffset={donutOffset}
                />
              </svg>
              <div className="absolute text-center">
                <p className="text-xl font-extrabold text-navy-900">
                  {metrics.attendancePct}%
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Present
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Present Trainees
                </p>
                <p className="mt-0.5 text-xl font-extrabold text-navy-900">
                  {metrics.presentTrainees}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Absent Trainees
                </p>
                <p className="mt-0.5 text-xl font-extrabold text-navy-900">
                  {metrics.absentTrainees}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Employee and DOJO Trainee Attendance
            </p>
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-navy-900">
                  Plant Employees
                </span>
                <span className="font-mono font-bold text-navy-900">
                  {metrics.employeeAttendancePct}%
                </span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-navy-900"
                  style={{ width: `${metrics.employeeAttendancePct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-navy-900">
                  DOJO Trainees
                </span>
                <span className="font-mono font-bold text-emerald-700">
                  {metrics.attendancePct}%
                </span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-600"
                  style={{ width: `${metrics.attendancePct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Current Training Batches Table (Live Backend Data) */}
      <section className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-bold text-navy-900">
              Recent Training Batches
            </h2>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/lc/barcode')}
          >
            Manage All Batches
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="whitespace-nowrap px-4 py-3">Batch Code</th>
                <th className="min-w-[260px] whitespace-nowrap px-4 py-3">
                  Batch Name
                </th>
                <th className="whitespace-nowrap px-4 py-3">Joining Date</th>
                <th className="whitespace-nowrap px-4 py-3 text-center">
                  Total
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-center">
                  Present
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-center">
                  Absent
                </th>
                <th className="whitespace-nowrap px-4 py-3">Training Stage</th>
                <th className="whitespace-nowrap px-4 py-3">Status</th>
                <th className="whitespace-nowrap px-4 py-3 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    Loading current training batches...
                  </td>
                </tr>
              ) : currentBatches.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No training batches found. Go to{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/lc/barcode')}
                      className="cursor-pointer font-semibold text-navy-900 underline hover:text-brand-600"
                    >
                      Batch and Barcode
                    </button>{' '}
                    to create or upload a batch.
                  </td>
                </tr>
              ) : (
                currentBatches.map((batch) => (
                  <tr
                    key={batch.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-navy-900">
                      {batch.batchCode}
                    </td>
                    <td className="min-w-[260px] px-4 py-3">
                      <p className="font-semibold text-navy-900">
                        {batch.batchName}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {batch.plantName} · {batch.departmentName}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {batch.joiningDate}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center font-bold text-navy-900">
                      {batch.totalTrainees}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center font-semibold text-emerald-700">
                      {batch.present}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center font-semibold text-slate-500">
                      {batch.absent}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                          STAGE_BADGE[batch.trainingStage]
                        )}
                      >
                        {batch.trainingStage}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                          BATCH_STATUS_BADGE[batch.status]
                        )}
                      >
                        {batch.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedBatch({ batch, mode: 'batch' })
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 hover:text-navy-900"
                        >
                          <Eye className="h-3 w-3" />
                          <span>View Batch</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedBatch({ batch, mode: 'trainees' })
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 hover:text-navy-900"
                        >
                          <Users className="h-3 w-3" />
                          <span>Trainees</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Batch / Trainees Quick View Modal */}
      <Dialog.Root
        open={Boolean(selectedBatch)}
        onOpenChange={(open) => {
          if (!open) setSelectedBatch(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/35 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[85vh] w-[94vw] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
            {selectedBatch && (
              <>
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-navy-900">
                        {selectedBatch.batch.batchCode}
                      </span>
                      <span
                        className={cn(
                          'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                          BATCH_STATUS_BADGE[selectedBatch.batch.status]
                        )}
                      >
                        {selectedBatch.batch.status}
                      </span>
                    </div>
                    <Dialog.Title className="mt-1.5 text-base font-bold text-navy-900">
                      {selectedBatch.mode === 'batch'
                        ? selectedBatch.batch.batchName
                        : `Trainees in ${selectedBatch.batch.batchCode}`}
                    </Dialog.Title>
                    <Dialog.Description className="text-xs text-slate-500">
                      {selectedBatch.batch.plantName} ·{' '}
                      {selectedBatch.batch.departmentName} · Joined{' '}
                      {selectedBatch.batch.joiningDate}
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

                {selectedBatch.mode === 'batch' ? (
                  <div className="mt-4 space-y-4">
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                        <p className="text-[10px] font-bold uppercase text-slate-400">
                          Total Trainees
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-navy-900">
                          {selectedBatch.batch.totalTrainees}
                        </p>
                      </div>
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                        <p className="text-[10px] font-bold uppercase text-emerald-700">
                          Present
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-navy-900">
                          {selectedBatch.batch.present}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                        <p className="text-[10px] font-bold uppercase text-slate-400">
                          Absent
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-navy-900">
                          {selectedBatch.batch.absent}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 p-4 text-xs">
                      <div>
                        <p className="text-[11px] text-slate-400">
                          Current Stage
                        </p>
                        <p className="mt-0.5 font-semibold text-navy-900">
                          {selectedBatch.batch.trainingStage}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400">
                          Plant / Department
                        </p>
                        <p className="mt-0.5 font-semibold text-navy-900">
                          {selectedBatch.batch.plantName} ·{' '}
                          {selectedBatch.batch.departmentName}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="px-3.5 py-2.5">Trainee ID</th>
                          <th className="px-3.5 py-2.5">Name</th>
                          <th className="px-3.5 py-2.5">Department</th>
                          <th className="px-3.5 py-2.5">Stage</th>
                          <th className="px-3.5 py-2.5">Attendance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedBatch.batch.trainees.length === 0 ? (
                          <tr>
                            <td
                              colSpan={5}
                              className="px-4 py-8 text-center text-slate-500"
                            >
                              No trainees enrolled in this batch yet.
                            </td>
                          </tr>
                        ) : (
                          selectedBatch.batch.trainees.map((tr) => (
                            <tr key={tr.traineeId}>
                              <td className="px-3.5 py-2.5 font-mono font-semibold text-navy-900">
                                {tr.traineeId}
                              </td>
                              <td className="px-3.5 py-2.5 font-semibold text-navy-900">
                                {tr.name}
                              </td>
                              <td className="px-3.5 py-2.5 text-slate-600">
                                {tr.department}
                              </td>
                              <td className="px-3.5 py-2.5 text-slate-600">
                                {tr.stage}
                              </td>
                              <td className="px-3.5 py-2.5">
                                <span
                                  className={cn(
                                    'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                                    tr.attendance === 'Present'
                                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                      : 'border-slate-200 bg-slate-100 text-slate-600'
                                  )}
                                >
                                  {tr.attendance === 'Present' && (
                                    <CheckCircle2 className="h-3 w-3" />
                                  )}
                                  {tr.attendance}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="mt-5 flex items-center justify-end gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setSelectedBatch(null)}
                  >
                    Close
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setSelectedBatch(null);
                      navigate('/lc/barcode');
                    }}
                  >
                    Open in Batch and Barcode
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
