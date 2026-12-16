import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  FileText,
  Info,
  Plus,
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
import type {
  EightDayStatus,
  EightDayTraineeRecord,
} from '../shared/types';
import { EnrolTraineesModal } from './components/EnrolTraineesModal';

const DAY_STATUS_CLASS: Record<EightDayStatus, string> = {
  'Not Started': 'border-slate-200 bg-white text-slate-500',
  'In Progress': 'border-blue-200 bg-blue-50 text-blue-700',
  'Attendance Completed': 'border-sky-200 bg-sky-50 text-sky-700',
  'Assessment Pending': 'border-amber-200 bg-amber-50 text-amber-700',
  Passed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Failed: 'border-red-200 bg-red-50 text-brand-700',
  Absent: 'border-orange-200 bg-orange-50 text-orange-700',
};

export function SafetyQualityTrainingPage() {
  const {
    instructors,
    eligibleCandidates,
    eightDayTopics,
    eightDayTrainees,
    enrolEligibleTrainees,
    updateEightDayTopicTitle,
    updateEightDayTraineeDay,
    updateEightDayApproval,
    convertEightDayTraineeToEmployee,
  } = useLmsDemo();

  const { plants, departments } = INITIAL_HIERARCHY_DATA;
  const instructorMap = useMemo(
    () => new Map(instructors.map((i) => [i.instructorId, i])),
    [instructors]
  );

  // Filters
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [batchFilter, setBatchFilter] = useState('ALL');
  const [instructorFilter, setInstructorFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Workspace selection
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [selectedTraineeId, setSelectedTraineeId] = useState<string>(
    eightDayTrainees[0]?.traineeId ?? ''
  );
  const [enrolOpen, setEnrolOpen] = useState(false);

  // Editable sample topic state
  const [editingTopicDay, setEditingTopicDay] = useState<number | null>(null);
  const [topicDraft, setTopicDraft] = useState('');

  // Score input & Final Review Drawer
  const [scoreInput, setScoreInput] = useState('88');
  const [reviewTrainee, setReviewTrainee] =
    useState<EightDayTraineeRecord | null>(null);

  const filteredTrainees = useMemo(() => {
    return eightDayTrainees.filter((t) => {
      if (plantFilter !== 'ALL' && t.plantId !== plantFilter) return false;
      if (deptFilter !== 'ALL' && t.departmentId !== deptFilter) return false;
      if (batchFilter !== 'ALL' && t.batchCode !== batchFilter) return false;
      if (
        instructorFilter !== 'ALL' &&
        t.assignedInstructorId !== instructorFilter
      )
        return false;
      if (statusFilter !== 'ALL' && t.overallStatus !== statusFilter)
        return false;
      return true;
    });
  }, [
    eightDayTrainees,
    plantFilter,
    deptFilter,
    batchFilter,
    instructorFilter,
    statusFilter,
  ]);

  const activeTrainee =
    filteredTrainees.find((t) => t.traineeId === selectedTraineeId) ??
    filteredTrainees[0] ??
    null;

  const activeTopic =
    eightDayTopics.find((t) => t.day === selectedDay) ?? eightDayTopics[0];

  const activeDayProgress =
    activeTrainee?.days.find((d) => d.day === selectedDay) ?? null;

  // 6 Overview metrics
  const metrics = useMemo(() => {
    const enrolledIds = new Set(eightDayTrainees.map((t) => t.traineeId));
    const eligibleCount = eligibleCandidates.filter(
      (c) =>
        !enrolledIds.has(c.traineeId) &&
        c.foundationResult === 'Passed' &&
        c.l0Approval === 'Approved'
    ).length;
    const activeBatches = new Set(eightDayTrainees.map((t) => t.batchCode)).size;
    const inProgress = eightDayTrainees.filter(
      (t) => t.overallStatus === 'In Progress'
    ).length;
    const assessmentsPending = eightDayTrainees.reduce(
      (sum, t) =>
        sum + t.days.filter((d) => d.status === 'Assessment Pending').length,
      0
    );
    const completed = eightDayTrainees.filter(
      (t) => t.overallStatus === 'Completed'
    ).length;
    const failed = eightDayTrainees.filter(
      (t) => t.overallStatus === 'Failed / Terminated'
    ).length;

    return {
      eligibleCount,
      activeBatches,
      inProgress,
      assessmentsPending,
      completed,
      failed,
    };
  }, [eightDayTrainees, eligibleCandidates]);

  const uniqueBatches = useMemo(
    () => Array.from(new Set(eightDayTrainees.map((t) => t.batchCode))),
    [eightDayTrainees]
  );

  const handleRecordDayAttendance = (status: 'Present' | 'Absent') => {
    if (!activeTrainee || !activeDayProgress) return;
    if (activeTrainee.overallStatus === 'Failed / Terminated') {
      toast.error('Trainee training has ended and cannot be updated.');
      return;
    }

    const currentAbsences = activeTrainee.days.filter(
      (d) => d.attendance === 'Absent' && d.day !== selectedDay
    ).length;

    if (status === 'Absent' && currentAbsences >= 1) {
      updateEightDayTraineeDay(activeTrainee.traineeId, selectedDay, (prev) => ({
        ...prev,
        attendance: 'Absent',
        status: 'Failed',
        result: 'Failed',
        remarks:
          'Exceeded maximum 1 allowed absence during 8-Day stage. Training terminated.',
      }));
      toast.error(
        `${activeTrainee.name} exceeded the 1-absence limit. Training terminated.`
      );
      return;
    }

    updateEightDayTraineeDay(activeTrainee.traineeId, selectedDay, (prev) => ({
      ...prev,
      attendance: status,
      status: status === 'Present' ? 'Attendance Completed' : 'Absent',
      result: status === 'Absent' ? 'Awaiting Policy Confirmation' : prev.result,
      remarks:
        status === 'Absent'
          ? 'Single allowed absence recorded (1/1). Make-up test policy awaiting client confirmation.'
          : 'Attendance recorded.',
    }));
    toast.success(
      `Day ${selectedDay} attendance marked ${status} for ${activeTrainee.name}.`
    );
  };

  const handleCompleteDayTraining = () => {
    if (!activeTrainee || !activeDayProgress) return;
    if (activeDayProgress.attendance !== 'Present') {
      toast.warning('Mark Present attendance before completing daily training.');
      return;
    }
    updateEightDayTraineeDay(activeTrainee.traineeId, selectedDay, (prev) => ({
      ...prev,
      trainingCompleted: true,
      status: 'Assessment Pending',
    }));
    toast.success(`Day ${selectedDay} training marked completed.`);
  };

  const handleSubmitDailyAssessment = () => {
    if (!activeTrainee || !activeDayProgress) return;
    if (activeDayProgress.assessmentAttempted) {
      toast.warning('One attempt per assessment is allowed (no retest).');
      return;
    }
    if (!activeDayProgress.trainingCompleted) {
      toast.warning('Complete daily training before submitting assessment.');
      return;
    }
    const parsed = Math.max(0, Math.min(100, Number(scoreInput) || 0));
    const passed = parsed >= 80;
    const now = `${new Date().toISOString().slice(0, 10)} ${new Date().toLocaleTimeString(
      'en-US',
      { hour: '2-digit', minute: '2-digit', hour12: true }
    )}`;

    updateEightDayTraineeDay(activeTrainee.traineeId, selectedDay, (prev) => ({
      ...prev,
      assessmentAttempted: true,
      score: parsed,
      result: passed ? 'Passed' : 'Failed',
      status: passed ? 'Passed' : 'Failed',
      submittedAt: now,
      remarks: passed
        ? `Passed Day ${selectedDay} assessment (${parsed}% >= 80%).`
        : `Failed Day ${selectedDay} assessment (${parsed}% < 80%). Single attempt rule — training ended.`,
    }));

    if (passed) {
      toast.success(`Day ${selectedDay} assessment passed (${parsed}%).`);
    } else {
      toast.error(
        `Day ${selectedDay} assessment failed (${parsed}%). No retest allowed — training ended.`
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="8-Day Safety & Quality Training"
        description="Manage the next mandatory training stage after successful Foundation Training and L0 eligibility."
        showBreadcrumbs
        breadcrumbs={[
          { label: 'LMS', path: '/lms/overview' },
          { label: '8-Day Safety & Quality Training' },
        ]}
        actions={
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setEnrolOpen(true)}
          >
            Enrol Eligible Trainees ({metrics.eligibleCount})
          </Button>
        }
      />

      {/* 6 Compact Overview Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-6">
        {[
          { label: 'Eligible Trainees', value: metrics.eligibleCount, tone: 'text-emerald-700' },
          { label: 'Active Batches', value: metrics.activeBatches, tone: 'text-navy-900' },
          { label: 'Training In Progress', value: metrics.inProgress, tone: 'text-blue-700' },
          { label: 'Assessments Pending', value: metrics.assessmentsPending, tone: 'text-amber-700' },
          { label: 'Completed', value: metrics.completed, tone: 'text-emerald-700' },
          { label: 'Failed / Terminated', value: metrics.failed, tone: 'text-brand-600' },
        ].map((card) => (
          <div
            key={card.label}
            className="dojo-card rounded-2xl border border-slate-200/80 px-4 py-3"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {card.label}
            </p>
            <p className={cn('mt-1 text-2xl font-extrabold', card.tone)}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="dojo-card rounded-2xl p-4">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <select
            aria-label="Filter by Plant"
            value={plantFilter}
            onChange={(e) => setPlantFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700"
          >
            <option value="ALL">All Plants</option>
            {plants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Department"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Batch"
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700"
          >
            <option value="ALL">All Batches</option>
            {uniqueBatches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Instructor"
            value={instructorFilter}
            onChange={(e) => setInstructorFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700"
          >
            <option value="ALL">All Instructors</option>
            {instructors.map((i) => (
              <option key={i.instructorId} value={i.instructorId}>
                {i.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="In Progress">In Progress</option>
            <option value="Pending Review">Pending Review</option>
            <option value="Completed">Completed</option>
            <option value="Failed / Terminated">Failed / Terminated</option>
          </select>

          <select
            aria-label="Active Day"
            value={selectedDay}
            onChange={(e) => setSelectedDay(Number(e.target.value))}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-semibold text-navy-900"
          >
            {eightDayTopics.map((t) => (
              <option key={t.day} value={t.day}>
                Jump to Day {t.day}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* HORIZONTAL 8-DAY TRACKER + DEDICATED DAILY WORKSPACE */}
      <section className="dojo-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-sm font-bold text-navy-900">
              Eight-Day Safety &amp; Quality Tracker
            </h2>
            <p className="text-xs text-slate-500">
              Select a trainee and click any day (Day 1–Day 8) to manage daily
              learning, attendance, and 80% single-attempt assessments.
            </p>
          </div>

          {filteredTrainees.length > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-500">Trainee:</span>
              <select
                value={activeTrainee?.traineeId ?? ''}
                onChange={(e) => setSelectedTraineeId(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-navy-900"
              >
                {filteredTrainees.map((t) => (
                  <option key={t.traineeId} value={t.traineeId}>
                    {t.traineeId} — {t.name} ({t.overallStatus})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* 8-Day Horizontal Clickable Stepper */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {eightDayTopics.map((topic) => {
            const dayState = activeTrainee?.days.find(
              (d) => d.day === topic.day
            );
            const isSelected = selectedDay === topic.day;
            const status = dayState?.status ?? 'Not Started';

            return (
              <button
                key={topic.day}
                type="button"
                onClick={() => setSelectedDay(topic.day)}
                className={cn(
                  'flex cursor-pointer flex-col items-start rounded-xl border p-3 text-left transition-all',
                  isSelected
                    ? 'border-2 border-navy-900 bg-slate-50 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-xs font-extrabold text-navy-900">
                    Day {topic.day}
                  </span>
                  {status === 'Passed' && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  )}
                </div>
                <span
                  className={cn(
                    'mt-1.5 inline-block rounded-full border px-2 py-0.5 text-[9.5px] font-semibold',
                    DAY_STATUS_CLASS[status]
                  )}
                >
                  {status}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dedicated Daily Training Workspace */}
        {activeTopic && activeTrainee && activeDayProgress && (
          <div className="mt-5 grid grid-cols-1 gap-5 rounded-2xl border border-slate-200 bg-slate-50/50 p-5 lg:grid-cols-12">
            {/* Left: Topic, Objectives, Material & Instructor */}
            <div className="space-y-3.5 lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                  <BookOpen className="h-3 w-3" />
                  Day {activeTopic.day} · Sample / Configurable Topic
                </span>

                {editingTopicDay === activeTopic.day ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (topicDraft.trim()) {
                        updateEightDayTopicTitle(
                          activeTopic.day,
                          topicDraft.trim()
                        );
                        toast.success(
                          `Updated Day ${activeTopic.day} sample topic title.`
                        );
                      }
                      setEditingTopicDay(null);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    <Check className="h-3 w-3" />
                    <span>Save Topic</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTopicDay(activeTopic.day);
                      setTopicDraft(activeTopic.title);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Edit3 className="h-3 w-3" />
                    <span>Edit Sample Topic</span>
                  </button>
                )}
              </div>

              {editingTopicDay === activeTopic.day ? (
                <input
                  type="text"
                  value={topicDraft}
                  onChange={(e) => setTopicDraft(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-navy-700 bg-white px-3 text-xs font-semibold text-navy-900"
                />
              ) : (
                <h3 className="text-sm font-bold text-navy-900">
                  {activeTopic.title}
                </h3>
              )}

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Learning Objectives
                </p>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                  {activeTopic.objectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-1.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-navy-700" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-3 text-xs">
                <div>
                  <p className="text-[10px] text-slate-400">Training Material</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 font-medium text-navy-900">
                    <FileText className="h-3.5 w-3.5 text-brand-600" />
                    <span className="truncate">{activeTopic.materialName}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">
                    Assigned Instructor
                  </p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {instructorMap.get(activeTrainee.assignedInstructorId)
                      ?.name ?? activeTrainee.assignedInstructorId}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Attendance, Completion & Daily Assessment */}
            <div className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-4 lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div>
                  <p className="text-xs font-bold text-navy-900">
                    {activeTopic.assessmentName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {activeTopic.questionCount} Questions · 80% Pass · 1 Attempt
                    (No Retest)
                  </p>
                </div>
                <span
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                    DAY_STATUS_CLASS[activeDayProgress.status]
                  )}
                >
                  {activeDayProgress.status}
                </span>
              </div>

              {/* Attendance & Training Completion Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={activeTrainee.overallStatus === 'Failed / Terminated'}
                  onClick={() => handleRecordDayAttendance('Present')}
                >
                  Mark Present
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={activeTrainee.overallStatus === 'Failed / Terminated'}
                  onClick={() => handleRecordDayAttendance('Absent')}
                >
                  Mark Absent (Max 1)
                </Button>
                <Button
                  variant="navy"
                  size="sm"
                  disabled={
                    activeDayProgress.attendance !== 'Present' ||
                    activeDayProgress.trainingCompleted
                  }
                  onClick={handleCompleteDayTraining}
                >
                  {activeDayProgress.trainingCompleted
                    ? 'Training Completed'
                    : 'Complete Training'}
                </Button>
              </div>

              {/* Daily Assessment Entry / Result */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-navy-900">
                    Daily Assessment Result:
                  </span>
                  <span className="font-mono font-bold text-navy-900">
                    {activeDayProgress.score !== null
                      ? `${activeDayProgress.score}% (${activeDayProgress.result})`
                      : activeDayProgress.result}
                  </span>
                </div>

                {!activeDayProgress.assessmentAttempted &&
                  activeDayProgress.attendance === 'Present' &&
                  activeTrainee.overallStatus !== 'Failed / Terminated' && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={scoreInput}
                        onChange={(e) => setScoreInput(e.target.value)}
                        className="h-8.5 w-24 rounded-lg border border-slate-200 bg-white px-2.5 font-mono text-xs font-bold text-navy-900"
                      />
                      <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<ClipboardCheck className="h-3.5 w-3.5" />}
                        onClick={handleSubmitDailyAssessment}
                      >
                        Record Assessment Score (%)
                      </Button>
                    </div>
                  )}

                {activeDayProgress.result === 'Awaiting Policy Confirmation' && (
                  <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>
                      <strong>Awaiting Policy Confirmation:</strong> Single
                      absence make-up / scoring rule is pending client
                      confirmation.
                    </span>
                  </div>
                )}

                {activeDayProgress.remarks && (
                  <p className="mt-2 text-[11px] text-slate-500">
                    Remarks: {activeDayProgress.remarks}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 8-DAY PROGRESS TABLE (11 Columns) */}
      <section className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-bold text-navy-900">
            Eight-Day Safety &amp; Quality Progress Roster
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
            <Info className="h-3.5 w-3.5 text-slate-400" />
            Max 1 absence · 80% pass · No retest · Operator licence is NOT
            issued on this page
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1160px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Trainee ID</th>
                <th className="px-4 py-3">Trainee Name</th>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Assigned Instructor</th>
                <th className="px-4 py-3">Day 1–Day 8 Progress</th>
                <th className="px-4 py-3 text-center">Attendance</th>
                <th className="px-4 py-3 text-center">Absences</th>
                <th className="px-4 py-3 text-center">Assessment Avg</th>
                <th className="px-4 py-3">Overall Result</th>
                <th className="px-4 py-3">L1 Eligibility</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredTrainees.map((tr) => {
                const presentDays = tr.days.filter(
                  (d) => d.attendance === 'Present'
                ).length;
                const absentDays = tr.days.filter(
                  (d) => d.attendance === 'Absent'
                ).length;
                const passedDays = tr.days.filter(
                  (d) => d.status === 'Passed'
                ).length;
                const scored = tr.days.filter((d) => d.score !== null);
                const avg =
                  scored.length > 0
                    ? Math.round(
                        scored.reduce((s, d) => s + (d.score ?? 0), 0) /
                          scored.length
                      )
                    : null;

                return (
                  <tr
                    key={tr.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-navy-900">
                      {tr.traineeId}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-navy-900">
                      {tr.name}
                      {tr.convertedEmployeeId && (
                        <p className="font-mono text-[10px] text-emerald-700">
                          EmpID: {tr.convertedEmployeeId}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-600">
                      {tr.batchCode}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {instructorMap.get(tr.assignedInstructorId)?.name ??
                        tr.assignedInstructorId}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center gap-1">
                        {tr.days.map((d) => (
                          <span
                            key={d.day}
                            title={`Day ${d.day}: ${d.status}`}
                            className={cn(
                              'h-2.5 w-2.5 rounded-full',
                              d.status === 'Passed'
                                ? 'bg-emerald-500'
                                : d.status === 'Failed'
                                  ? 'bg-brand-600'
                                  : d.status === 'Absent'
                                    ? 'bg-orange-400'
                                    : d.status === 'Assessment Pending'
                                      ? 'bg-amber-400'
                                      : 'bg-slate-200'
                            )}
                          />
                        ))}
                        <span className="ml-1.5 font-mono text-[11px] font-semibold text-slate-600">
                          {passedDays}/8
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center font-semibold text-navy-900">
                      {presentDays}/8
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center font-semibold text-slate-600">
                      {absentDays}/1
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center font-mono font-bold text-navy-900">
                      {avg !== null ? `${avg}%` : '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={cn(
                          'rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                          tr.overallStatus === 'Completed'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : tr.overallStatus === 'Failed / Terminated'
                              ? 'border-red-200 bg-red-50 text-brand-700'
                              : 'border-blue-200 bg-blue-50 text-blue-700'
                        )}
                      >
                        {tr.overallStatus}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-navy-900">
                        {tr.l1ApprovalStatus}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTraineeId(tr.traineeId);
                            toast.info(`Loaded ${tr.name} into 8-Day tracker.`);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <span>Inspect</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setReviewTrainee(tr)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-navy-900 hover:bg-slate-50"
                        >
                          <Award className="h-3 w-3 text-brand-600" />
                          <span>L1 Review</span>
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

      {/* Enrol Eligible Trainees Modal */}
      <EnrolTraineesModal
        open={enrolOpen}
        onOpenChange={setEnrolOpen}
        candidates={eligibleCandidates}
        enrolledTrainees={eightDayTrainees}
        instructors={instructors}
        onEnrol={(params) => {
          enrolEligibleTrainees(params);
          toast.success(
            `Enrolled ${params.traineeIds.length} eligible trainee(s) into 8-Day Safety & Quality Training.`
          );
        }}
      />

      {/* Final L1 Assessment & Approval Drawer */}
      <Dialog.Root
        open={Boolean(reviewTrainee)}
        onOpenChange={(open) => {
          if (!open) setReviewTrainee(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/35 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl focus:outline-none">
            {reviewTrainee && (() => {
              const live =
                eightDayTrainees.find(
                  (t) => t.traineeId === reviewTrainee.traineeId
                ) ?? reviewTrainee;
              const passedCount = live.days.filter(
                (d) => d.status === 'Passed'
              ).length;
              const presentCount = live.days.filter(
                (d) => d.attendance === 'Present'
              ).length;
              const absentCount = live.days.filter(
                (d) => d.attendance === 'Absent'
              ).length;
              const meetsCompletion =
                live.overallStatus !== 'Failed / Terminated' &&
                passedCount + absentCount === 8 &&
                absentCount <= 1;

              return (
                <>
                  <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
                    <div>
                      <Dialog.Title className="text-base font-bold text-navy-900">
                        Final L1 Assessment &amp; Approval
                      </Dialog.Title>
                      <Dialog.Description className="mt-0.5 text-xs text-slate-500">
                        {live.name} ·{' '}
                        <span className="font-mono font-semibold">
                          {live.traineeId}
                        </span>{' '}
                        · {live.batchCode}
                      </Dialog.Description>
                    </div>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </Dialog.Close>
                  </div>

                  <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 text-xs">
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <p className="text-[10px] font-bold uppercase text-slate-400">
                          Days Passed
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-navy-900">
                          {passedCount}/8
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <p className="text-[10px] font-bold uppercase text-slate-400">
                          Attendance
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-emerald-700">
                          {presentCount}/8
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <p className="text-[10px] font-bold uppercase text-slate-400">
                          Approval
                        </p>
                        <p className="mt-1 text-xs font-bold text-navy-900">
                          {live.l1ApprovalStatus}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Instructor Recommendation
                      </p>
                      <p className="mt-1.5 text-slate-600">
                        {live.instructorRecommendation ||
                          'Pending final review of 8-day completion criteria.'}
                      </p>
                    </div>

                    <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-[11px] text-amber-900">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>
                        Employee ID timing &amp; conversion process remain
                        subject to client confirmation. Operator licence and L3
                        certification are never issued from this page.
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={!meetsCompletion}
                        onClick={() => {
                          updateEightDayApproval(
                            live.traineeId,
                            'Pending Review'
                          );
                          toast.info('Submitted for instructor review.');
                        }}
                      >
                        Submit for Instructor Review
                      </Button>
                      <Button
                        variant="navy"
                        size="sm"
                        disabled={!meetsCompletion}
                        onClick={() => {
                          updateEightDayApproval(live.traineeId, 'Approved');
                          toast.success('8-Day completion approved.');
                        }}
                      >
                        Approve Completion
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          updateEightDayApproval(live.traineeId, 'Rejected');
                          toast.warning('Marked Rejected.');
                        }}
                      >
                        Reject
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!meetsCompletion}
                        onClick={() => {
                          updateEightDayApproval(
                            live.traineeId,
                            'Eligible for Conversion'
                          );
                          toast.success(
                            `${live.name} marked Eligible for Employee Conversion.`
                          );
                        }}
                      >
                        Mark Eligible for Employee Conversion
                      </Button>
                    </div>

                    {live.l1ApprovalStatus === 'Eligible for Conversion' && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                        <p className="font-bold text-emerald-800">
                          Ready for Demo Employee Conversion
                        </p>
                        <p className="mt-1 text-[11px] text-emerald-900">
                          Create a linked Employee record in Employee Management
                          while preserving original Trainee ID{' '}
                          <strong className="font-mono">{live.traineeId}</strong>.
                        </p>
                        <Button
                          variant="navy"
                          size="sm"
                          className="mt-3"
                          leftIcon={<UserCheck className="h-3.5 w-3.5" />}
                          onClick={() => {
                            const empId = convertEightDayTraineeToEmployee(
                              live.traineeId
                            );
                            if (empId) {
                              toast.success(
                                `Converted ${live.name} (${live.traineeId} → ${empId}). Visible in Employee Management & Operator Assignment.`
                              );
                            }
                          }}
                        >
                          Demonstrate Employee Conversion
                        </Button>
                      </div>
                    )}

                    {live.convertedEmployeeId && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                        Converted to Employee ID{' '}
                        <span className="font-mono">
                          {live.convertedEmployeeId}
                        </span>{' '}
                        (Trainee ID {live.traineeId} permanently linked).
                      </div>
                    )}
                  </div>
                </>
              );
            })()}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
