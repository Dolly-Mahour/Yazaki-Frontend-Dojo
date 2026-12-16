import {
  Activity,
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  GraduationCap,
  Layers,
  RefreshCw,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../utils/cn';
import { INITIAL_HIERARCHY_DATA } from '../RegionalHierarchy/mockData';

type DateRangeOption = 'today' | '7d' | '30d' | 'quarter';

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

interface ActivityFeedItem {
  id: string;
  type:
    | 'batch-upload'
    | 'trainees-added'
    | 'barcodes-generated'
    | 'attendance-synced'
    | 'training-completed'
    | 'assessment-pending';
  title: string;
  detail: string;
  timestamp: string;
  statusColor: string;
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

const RECENT_ACTIVITIES: ActivityFeedItem[] = [
  {
    id: 'act-1',
    type: 'batch-upload',
    title: 'New batch uploaded — DOJO-GJ-2612',
    detail: '64 trainees uploaded via Excel template for Gujarat Plant.',
    timestamp: '18 mins ago',
    statusColor: 'bg-navy-900',
  },
  {
    id: 'act-2',
    type: 'barcodes-generated',
    title: '64 unique barcodes generated',
    detail: 'Batch DOJO-GJ-2612 barcodes linked to Trainee ID & DOJ.',
    timestamp: '15 mins ago',
    statusColor: 'bg-blue-600',
  },
  {
    id: 'act-3',
    type: 'attendance-synced',
    title: 'Attendance synced from ACsent / CLMS',
    detail: '235 trainee & 238 employee check-ins synchronized for Shift A.',
    timestamp: '42 mins ago',
    statusColor: 'bg-emerald-600',
  },
  {
    id: 'act-4',
    type: 'trainees-added',
    title: '3 individual trainees added',
    detail: 'Manually registered into DOJO-PN-2609 (Pune Wire Harness Plant).',
    timestamp: '2 hours ago',
    statusColor: 'bg-indigo-600',
  },
  {
    id: 'act-5',
    type: 'assessment-pending',
    title: '8-day assessment pending review',
    detail: '19 trainees in DOJO-GJ-2611 awaiting instructor evaluation.',
    timestamp: '3 hours ago',
    statusColor: 'bg-amber-500',
  },
  {
    id: 'act-6',
    type: 'training-completed',
    title: 'Training batch completed — DOJO-TN-2605',
    detail: '35 of 36 EV trainees certified for floor OJT handover.',
    timestamp: 'Yesterday, 05:20 PM',
    statusColor: 'bg-emerald-600',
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

export function OverviewPage() {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState<DateRangeOption>('today');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);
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

  const departmentOptions = useMemo(
    () =>
      plantFilter === 'ALL'
        ? departments
        : departments.filter((d) => d.plantId === plantFilter),
    [departments, plantFilter]
  );

  const filteredBatches = useMemo(() => {
    return RECENT_BATCHES.filter((b) => {
      if (plantFilter !== 'ALL' && b.plantId !== plantFilter) return false;
      if (departmentFilter !== 'ALL' && b.departmentId !== departmentFilter)
        return false;
      return true;
    });
  }, [plantFilter, departmentFilter]);

  // Dynamic summary metrics derived from filtered batches + date range multiplier
  const metrics = useMemo(() => {
    const rangeFactor =
      dateRange === 'today'
        ? 1
        : dateRange === '7d'
          ? 1.04
          : dateRange === '30d'
            ? 1.12
            : 1.25;

    const totalTrainees = filteredBatches.reduce(
      (sum, b) => sum + b.totalTrainees,
      0
    );
    const presentTrainees = filteredBatches.reduce(
      (sum, b) => sum + b.present,
      0
    );
    const absentTrainees = filteredBatches.reduce((sum, b) => sum + b.absent, 0);
    const activeBatches = filteredBatches.filter(
      (b) => b.status !== 'Completed'
    ).length;

    const attendancePct =
      totalTrainees > 0
        ? Number(((presentTrainees / totalTrainees) * 100).toFixed(1))
        : 0;

    const totalEmployees = Math.round(
      Math.max(40, totalTrainees * 1.45) * rangeFactor
    );
    const certifiedEmployees = Math.round(totalEmployees * 0.74);
    const totalInstructors = Math.max(2, filteredBatches.length * 2 + 2);
    const pendingAssessments = filteredBatches
      .filter((b) => b.trainingStage === '8-Day Assessment')
      .reduce((sum, b) => sum + Math.round(b.totalTrainees * 0.45), 0);

    const day1To3Count = filteredBatches
      .filter((b) => b.trainingStage.startsWith('Day'))
      .reduce((sum, b) => sum + b.totalTrainees, 0);
    const assessmentPhaseCount = filteredBatches
      .filter((b) => b.trainingStage === '8-Day Assessment')
      .reduce((sum, b) => sum + b.totalTrainees, 0);
    const ojtCount = filteredBatches
      .filter((b) => b.trainingStage === 'OJT Phase')
      .reduce((sum, b) => sum + b.totalTrainees, 0);
    const completedCount = filteredBatches
      .filter((b) => b.trainingStage === 'Completed')
      .reduce((sum, b) => sum + b.totalTrainees, 0);
    const reassessmentCount = Math.max(
      0,
      Math.round(totalTrainees * 0.04)
    );

    const underTraining = day1To3Count + assessmentPhaseCount + ojtCount;
    const employeeAttendancePct = totalTrainees > 0 ? 96.4 : 0;

    return {
      totalEmployees,
      totalTrainees,
      activeBatches,
      totalInstructors,
      presentTrainees,
      absentTrainees,
      attendancePct,
      employeeAttendancePct,
      pendingAssessments,
      certifiedEmployees,
      underTraining,
      progress: {
        day1To3Count,
        day1: Math.round(day1To3Count * 0.35),
        day2: Math.round(day1To3Count * 0.4),
        day3:
          day1To3Count -
          Math.round(day1To3Count * 0.35) -
          Math.round(day1To3Count * 0.4),
        assessmentPhaseCount,
        ojtCount,
        completedCount,
        reassessmentCount,
      },
    };
  }, [filteredBatches, dateRange]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success('LMS Overview data refreshed.');
    }, 450);
  };

  const kpiCards = [
    {
      label: 'Total Employees',
      value: metrics.totalEmployees,
      sub: '+4.2% vs last month',
      icon: Users,
      accent: 'border-t-navy-900',
      iconClass: 'bg-slate-100 text-navy-900',
    },
    {
      label: 'Total Dojo Trainees',
      value: metrics.totalTrainees,
      sub: `${filteredBatches.length} batches in scope`,
      icon: GraduationCap,
      accent: 'border-t-brand-600',
      iconClass: 'bg-red-50 text-brand-600',
    },
    {
      label: 'Active Training Batches',
      value: metrics.activeBatches,
      sub: '30–120 trainees / batch',
      icon: Layers,
      accent: 'border-t-blue-600',
      iconClass: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Total Instructors',
      value: metrics.totalInstructors,
      sub: 'DOJO certified trainers',
      icon: UserCheck,
      accent: 'border-t-slate-500',
      iconClass: 'bg-slate-100 text-slate-700',
    },
    {
      label: "Today's Attendance",
      value: `${metrics.attendancePct}%`,
      sub: `${metrics.presentTrainees} present · ${metrics.absentTrainees} absent`,
      icon: CalendarCheck,
      accent: 'border-t-emerald-500',
      iconClass: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Pending Assessments',
      value: metrics.pendingAssessments,
      sub: '8-day & Day 3 reviews',
      icon: ClipboardList,
      accent: 'border-t-amber-500',
      iconClass: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Certified Employees',
      value: metrics.certifiedEmployees,
      sub: '74% workforce L2/L3',
      icon: Award,
      accent: 'border-t-indigo-600',
      iconClass: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Trainees Under Training',
      value: metrics.underTraining,
      sub: 'Day 1–3, Assessment & OJT',
      icon: BookOpen,
      accent: 'border-t-teal-600',
      iconClass: 'bg-teal-50 text-teal-600',
    },
  ];

  const progressRows = [
    {
      label: 'Day 1, Day 2 & Day 3 Initial Training',
      count: metrics.progress.day1To3Count,
      barColor: 'bg-navy-900',
      note: `Day 1: ${metrics.progress.day1} · Day 2: ${metrics.progress.day2} · Day 3: ${metrics.progress.day3}`,
    },
    {
      label: '8-Day Assessment Phase',
      count: metrics.progress.assessmentPhaseCount,
      barColor: 'bg-amber-500',
      note: 'Theory & station practical evaluation window',
    },
    {
      label: 'Undergoing OJT (Shop-Floor Training)',
      count: metrics.progress.ojtCount,
      barColor: 'bg-indigo-600',
      note: '15-day supervised line OJT progress',
    },
    {
      label: 'Completed Training',
      count: metrics.progress.completedCount,
      barColor: 'bg-emerald-600',
      note: 'Ready for employee conversion & deployment',
    },
    {
      label: 'Failed / Needs Reassessment',
      count: metrics.progress.reassessmentCount,
      barColor: 'bg-brand-600',
      note: 'Scheduled for remedial coaching & re-test',
    },
  ];

  // Donut stroke math
  const donutRadius = 46;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutOffset =
    donutCircumference - (metrics.attendancePct / 100) * donutCircumference;

  return (
    <div className="space-y-6">
      {/* 1. Page Header + Inline Global Filters */}
      <PageHeader
        title="LMS Overview"
        description="Monitor training activities, trainee progress and attendance."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Date range filter"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeOption)}
              className="h-8.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 shadow-xs focus:border-navy-700 focus:outline-none"
            >
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="quarter">This Quarter</option>
            </select>

            <select
              aria-label="Unit or Plant filter"
              value={plantFilter}
              onChange={(e) => {
                setPlantFilter(e.target.value);
                setDepartmentFilter('ALL');
              }}
              className="h-8.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 shadow-xs focus:border-navy-700 focus:outline-none"
            >
              <option value="ALL">All Units / Plants</option>
              {plants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Department filter"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="h-8.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 shadow-xs focus:border-navy-700 focus:outline-none"
            >
              <option value="ALL">All Departments</option>
              {departmentOptions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <Button
              variant="secondary"
              size="sm"
              leftIcon={
                <RefreshCw
                  className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')}
                />
              }
              onClick={handleRefresh}
            >
              Refresh
            </Button>
          </div>
        }
      />

      {/* 2. Eight Balanced Compact KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={cn(
                'dojo-card flex items-start justify-between rounded-2xl border-t-[3px] px-4 py-3.5',
                card.accent
              )}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="mt-1 text-2xl font-extrabold text-navy-900">
                  {card.value}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-slate-500">
                  {card.sub}
                </p>
              </div>
              <div
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                  card.iconClass
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Training Progress & 4. Attendance Summary */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Training Progress Section */}
        <section className="dojo-card rounded-2xl p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <h2 className="text-sm font-bold text-navy-900">
                Training Progress Overview
              </h2>
              <p className="text-xs text-slate-500">
                Distribution of enrolled DOJO trainees across training stages
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-navy-900">
              {metrics.totalTrainees} Enrolled
            </span>
          </div>

          <div className="mt-4 space-y-4">
            {progressRows.map((row) => {
              const pct =
                metrics.totalTrainees > 0
                  ? Math.round((row.count / metrics.totalTrainees) * 100)
                  : 0;
              return (
                <div key={row.label}>
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold text-navy-900">
                        {row.label}
                      </span>
                      <span className="ml-2 hidden text-[11px] text-slate-400 sm:inline">
                        {row.note}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold text-navy-900">
                      {row.count}{' '}
                      <span className="font-normal text-slate-400">
                        ({pct}%)
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-300',
                        row.barColor
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Attendance Summary Section */}
        <section className="dojo-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-5">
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
              Open Register
            </button>
          </div>

          {/* Donut + Present/Absent Breakdown */}
          <div className="my-4 flex flex-wrap items-center justify-around gap-4">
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

          {/* Employee Attendance vs Dojo Trainee Attendance */}
          <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Employee vs DOJO Trainee Attendance
            </p>
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-navy-900">
                  Plant Employees (ACsent / CLMS)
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
                  DOJO Trainees (Barcode Scan)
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
        </section>
      </div>

      {/* 5. Recent Training Batches Table + 6. Recent Activities */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Recent Training Batches Table */}
        <section className="dojo-card overflow-hidden rounded-2xl xl:col-span-8">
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
              onClick={() => navigate('/lms/attendance')}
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
                {filteredBatches.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-6 py-10 text-center text-slate-500"
                    >
                      No training batches match the selected plant/department
                      filters.
                    </td>
                  </tr>
                ) : (
                  filteredBatches.map((batch) => (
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* 6. Recent Activities */}
        <section className="dojo-card rounded-2xl p-5 xl:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-navy-900" />
              <h2 className="text-sm font-bold text-navy-900">
                Recent Activities
              </h2>
            </div>
            <span className="text-[11px] font-medium text-slate-400">
              Live log
            </span>
          </div>

          <div className="mt-4 space-y-3.5">
            {RECENT_ACTIVITIES.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
              >
                <span
                  className={cn(
                    'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                    item.statusColor
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-navy-900">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                    {item.detail}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
                    <Clock className="h-3 w-3" />
                    {item.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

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
                      navigate('/lms/attendance');
                    }}
                  >
                    Open in Attendance &amp; Barcode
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
