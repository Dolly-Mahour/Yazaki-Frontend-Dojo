import * as Dialog from '@radix-ui/react-dialog';
import {
  CheckCircle2,
  CheckSquare,
  Clock,
  Eye,
  Smartphone,
  Star,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../utils/cn';
import { INITIAL_HIERARCHY_DATA } from '../RegionalHierarchy/mockData';

interface RecentBatchItem {
  id: string;
  batchCode: string;
  batchName: string;
  plantId: string;
  departmentId: string;
  joiningDate: string;
  totalTrainees: number;
  present: number;
  absent: number;
  trainingStage:
  | 'Day 1 Training'
  | 'Day 2 Training'
  | 'Day 3 Training'
  | '8-Day Assessment'
  | 'OJT Phase'
  | 'Completed';
  status: 'Active' | 'Assessment Due' | 'Completed';
  instructor: string;
  sampleTrainees: Array<{
    traineeId: string;
    name: string;
    trade: string;
    attendance: 'Present' | 'Absent';
    stage: string;
  }>;
}

const RECENT_BATCHES: RecentBatchItem[] = [
  {
    id: 'bat-1',
    batchCode: 'DOJO-GJ-2612',
    batchName: 'Gujarat Assembly Induction Batch 12',
    plantId: 'plt-gujarat',
    departmentId: 'dept-gj-prod',
    joiningDate: '2026-12-14',
    totalTrainees: 64,
    present: 61,
    absent: 3,
    trainingStage: 'Day 2 Training',
    status: 'Active',
    instructor: 'Rajesh Sharma',
    sampleTrainees: [
      { traineeId: 'TRN-2612-001', name: 'Nikhil Gaikwad', trade: 'Wire Harness', attendance: 'Present', stage: 'Day 2' },
      { traineeId: 'TRN-2612-002', name: 'Priya Solanki', trade: 'Wire Harness', attendance: 'Present', stage: 'Day 2' },
      { traineeId: 'TRN-2612-003', name: 'Harish Chauhan', trade: 'Crimping', attendance: 'Absent', stage: 'Day 2' },
      { traineeId: 'TRN-2612-004', name: 'Komal Patel', trade: 'Wire Harness', attendance: 'Present', stage: 'Day 2' },
    ],
  },
  {
    id: 'bat-2',
    batchCode: 'DOJO-GJ-2611',
    batchName: 'Gujarat Quality & Inspection Batch 11',
    plantId: 'plt-gujarat',
    departmentId: 'dept-gj-qa',
    joiningDate: '2026-12-08',
    totalTrainees: 42,
    present: 39,
    absent: 3,
    trainingStage: '8-Day Assessment',
    status: 'Assessment Due',
    instructor: 'Ananya Deshmukh',
    sampleTrainees: [
      { traineeId: 'TRN-2611-001', name: 'Saurabh Yadav', trade: 'Visual QC', attendance: 'Present', stage: '8-Day Assessment' },
      { traineeId: 'TRN-2611-002', name: 'Ritu Verma', trade: 'Continuity Test', attendance: 'Present', stage: '8-Day Assessment' },
      { traineeId: 'TRN-2611-003', name: 'Ankit Parmar', trade: 'Visual QC', attendance: 'Present', stage: '8-Day Assessment' },
    ],
  },
  {
    id: 'bat-3',
    batchCode: 'DOJO-PN-2609',
    batchName: 'Pune Main Body Harness Batch 09',
    plantId: 'plt-pune',
    departmentId: 'dept-pn-harness',
    joiningDate: '2026-12-01',
    totalTrainees: 58,
    present: 55,
    absent: 3,
    trainingStage: 'OJT Phase',
    status: 'Active',
    instructor: 'Sunita Joshi',
    sampleTrainees: [
      { traineeId: 'TRN-2609-001', name: 'Pratiksha Pawar', trade: 'Jig Routing', attendance: 'Present', stage: 'OJT Day 9' },
      { traineeId: 'TRN-2609-002', name: 'Omkar Shinde', trade: 'Taping & Clip', attendance: 'Present', stage: 'OJT Day 9' },
      { traineeId: 'TRN-2609-003', name: 'Akash More', trade: 'Jig Routing', attendance: 'Absent', stage: 'OJT Day 9' },
    ],
  },
  {
    id: 'bat-4',
    batchCode: 'DOJO-RJ-2607',
    batchName: 'Bhiwadi Crimping Operators Batch 07',
    plantId: 'plt-bhiwadi',
    departmentId: 'dept-rj-molding',
    joiningDate: '2026-11-24',
    totalTrainees: 48,
    present: 45,
    absent: 3,
    trainingStage: 'OJT Phase',
    status: 'Active',
    instructor: 'Vikramjit Singh',
    sampleTrainees: [
      { traineeId: 'TRN-2607-001', name: 'Deepak Meena', trade: 'Auto Crimping', attendance: 'Present', stage: 'OJT Day 13' },
      { traineeId: 'TRN-2607-002', name: 'Ravi Gurjar', trade: 'Pull-Force QC', attendance: 'Present', stage: 'OJT Day 13' },
    ],
  },
  {
    id: 'bat-5',
    batchCode: 'DOJO-TN-2605',
    batchName: 'Chennai EV High-Voltage Batch 05',
    plantId: 'plt-chennai',
    departmentId: 'dept-tn-ev',
    joiningDate: '2026-11-12',
    totalTrainees: 36,
    present: 35,
    absent: 1,
    trainingStage: 'Completed',
    status: 'Completed',
    instructor: 'Meenakshi Sundaram',
    sampleTrainees: [
      { traineeId: 'TRN-2605-001', name: 'Karthik Rajan', trade: 'HV Assembly', attendance: 'Present', stage: 'Completed' },
      { traineeId: 'TRN-2605-002', name: 'Divya Murugan', trade: 'Insulation Test', attendance: 'Present', stage: 'Completed' },
    ],
  },
];

const STAGE_BADGE: Record<RecentBatchItem['trainingStage'], string> = {
  'Day 1 Training': 'border-slate-200 bg-slate-100 text-slate-700',
  'Day 2 Training': 'border-blue-200 bg-blue-50 text-blue-700',
  'Day 3 Training': 'border-blue-200 bg-blue-50 text-blue-700',
  '8-Day Assessment': 'border-amber-200 bg-amber-50 text-amber-700',
  'OJT Phase': 'border-indigo-200 bg-indigo-50 text-indigo-700',
  Completed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

const BATCH_STATUS_BADGE: Record<RecentBatchItem['status'], string> = {
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Assessment Due': 'border-amber-200 bg-amber-50 text-amber-700',
  Completed: 'border-slate-200 bg-slate-100 text-slate-600',
};

const OVERVIEW_KPI_CARDS = [
  {
    label: 'TOTAL USERS',
    value: 6,
    sub: '6 registered in User Management',
    subColor: 'text-slate-600',
    accent: 'border-t-brand-600',
    icon: Users,
    iconClass: 'bg-red-50 text-brand-600',
  },
  {
    label: 'TOTAL EMPLOYEES',
    value: 16,
    sub: '16 active workforce',
    subColor: 'text-emerald-600',
    accent: 'border-t-emerald-500',
    icon: UserCheck,
    iconClass: 'bg-emerald-50 text-emerald-600',
  },
  {
    label: 'TOTAL DOJO TRAINEES',
    value: 7,
    sub: '4 certified · 3 in training',
    subColor: 'text-brand-600',
    accent: 'border-t-brand-500',
    icon: Star,
    iconClass: 'bg-red-50 text-brand-500',
  },
  {
    label: 'ACTIVE COURSES',
    value: 5,
    sub: 'Created & stored in database',
    subColor: 'text-purple-600',
    accent: 'border-t-purple-500',
    icon: Smartphone,
    iconClass: 'bg-purple-50 text-purple-600',
  },
  {
    label: 'TRAINEES IN TRAINING',
    value: 3,
    sub: '3 not certified / under training',
    subColor: 'text-slate-600',
    accent: 'border-t-brand-600',
    icon: Clock,
    iconClass: 'bg-red-50 text-brand-600',
  },
  {
    label: 'QUESTION PAPERS',
    value: 3,
    sub: '4 certified · 5 total courses',
    subColor: 'text-emerald-600',
    accent: 'border-t-emerald-500',
    icon: CheckSquare,
    iconClass: 'bg-emerald-50 text-emerald-600',
  },
];

export function OverviewPage() {
  const navigate = useNavigate();
  const [selectedBatch, setSelectedBatch] = useState<{
    batch: RecentBatchItem;
    mode: 'batch' | 'trainees';
  } | null>(null);

  const { plants, departments } = INITIAL_HIERARCHY_DATA;

  const plantMap = useMemo(
    () => new Map(plants.map((p) => [p.id, p.name])),
    [plants]
  );
  const deptMap = useMemo(
    () => new Map(departments.map((d) => [d.id, d.name])),
    [departments]
  );

  const metrics = useMemo(() => {
    const totalTrainees = RECENT_BATCHES.reduce(
      (sum, b) => sum + b.totalTrainees,
      0
    );
    const presentTrainees = RECENT_BATCHES.reduce(
      (sum, b) => sum + b.present,
      0
    );
    const absentTrainees = RECENT_BATCHES.reduce((sum, b) => sum + b.absent, 0);
    const attendancePct =
      totalTrainees > 0
        ? Number(((presentTrainees / totalTrainees) * 100).toFixed(1))
        : 0;

    return {
      totalTrainees,
      presentTrainees,
      absentTrainees,
      attendancePct,
      employeeAttendancePct: 96.4,
    };
  }, []);

  const donutRadius = 46;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutOffset =
    donutCircumference - (metrics.attendancePct / 100) * donutCircumference;

  return (
    <div className="space-y-6">
      {/* Page Header (No Filters, No Refresh Button) */}
      <PageHeader
        title="LMS Overview"
        description="Monitor training activities, trainee progress and attendance."
      />

      {/* 6 KPI Cards (Matched to Reference Screenshot) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {OVERVIEW_KPI_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={cn(
                'dojo-card flex items-start justify-between rounded-2xl border-t-[3px] px-5 py-4.5',
                card.accent
              )}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="mt-1.5 text-3xl font-extrabold text-navy-900">
                  {card.value}
                </p>
                <p
                  className={cn(
                    'mt-2 truncate text-xs font-medium',
                    card.subColor
                  )}
                >
                  {card.sub}
                </p>
              </div>
              <div
                className={cn(
                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-full',
                  card.iconClass
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Attendance Summary (Full Width — Training Progress Overview Removed) */}
      <section className="dojo-card rounded-2xl p-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <h2 className="text-sm font-bold text-navy-900">
              Attendance Summary
            </h2>
            <p className="text-xs text-slate-500">
              Live DOJO trainee &amp; plant employee presence
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/lms/attendance')}
            className="cursor-pointer text-xs font-semibold text-brand-600 hover:underline"
          >
            Open Trainees Attendance
          </button>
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

      {/* Recent Training Batches Table (Full Width — Recent Activities Removed) */}
      <section className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-bold text-navy-900">
              Recent Training Batches
            </h2>
            <p className="text-xs text-slate-500">
              Latest uploaded and active DOJO training batches
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/lms/barcode')}
          >
            Manage All Batches
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Batch Code</th>
                <th className="px-4 py-3">Batch Name</th>
                <th className="px-4 py-3">Joining Date</th>
                <th className="px-4 py-3 text-center">Total</th>
                <th className="px-4 py-3 text-center">Present</th>
                <th className="px-4 py-3 text-center">Absent</th>
                <th className="px-4 py-3">Training Stage</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {RECENT_BATCHES.map((batch) => (
                <tr
                  key={batch.id}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-navy-900">
                    {batch.batchCode}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy-900">
                      {batch.batchName}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {plantMap.get(batch.plantId)} ·{' '}
                      {deptMap.get(batch.departmentId)}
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
              ))}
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
                      {plantMap.get(selectedBatch.batch.plantId)} ·{' '}
                      {deptMap.get(selectedBatch.batch.departmentId)} · Joined{' '}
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
                          Present Today
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-navy-900">
                          {selectedBatch.batch.present}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                        <p className="text-[10px] font-bold uppercase text-slate-400">
                          Absent Today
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
                          Assigned Instructor
                        </p>
                        <p className="mt-0.5 font-semibold text-navy-900">
                          {selectedBatch.batch.instructor}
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
                          <th className="px-3.5 py-2.5">Trade</th>
                          <th className="px-3.5 py-2.5">Stage</th>
                          <th className="px-3.5 py-2.5">Attendance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedBatch.batch.sampleTrainees.map((tr) => (
                          <tr key={tr.traineeId}>
                            <td className="px-3.5 py-2.5 font-mono font-semibold text-navy-900">
                              {tr.traineeId}
                            </td>
                            <td className="px-3.5 py-2.5 font-semibold text-navy-900">
                              {tr.name}
                            </td>
                            <td className="px-3.5 py-2.5 text-slate-600">
                              {tr.trade}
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
                        ))}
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
                      navigate('/lms/barcode');
                    }}
                  >
                    Open in Barcode Management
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
