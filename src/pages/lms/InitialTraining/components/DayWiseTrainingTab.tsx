import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Lock,
  Play,
  ScanLine,
  Send,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import type {
  ColourVisionResult,
  InitialTrainee,
  MedicalFitnessStatus,
  TestConfigItem,
  TrainingDayNumber,
} from '../types';
import { StatusBadge } from './StatusBadge';

interface DayWiseTrainingTabProps {
  trainees: InitialTrainee[];
  testConfigs: TestConfigItem[];
  selectedBatchId: string;
  onSelectBatchId: (batchId: string) => void;
  batchIds: string[];
  onUpdateTrainee: (
    traineeId: string,
    updater: (t: InitialTrainee) => InitialTrainee
  ) => void;
  onLaunchLiveTest: (day: TrainingDayNumber, batchId: string) => void;
  onJumpToResults: () => void;
}

export function DayWiseTrainingTab({
  trainees,
  testConfigs,
  selectedBatchId,
  onSelectBatchId,
  batchIds,
  onUpdateTrainee,
  onLaunchLiveTest,
  onJumpToResults,
}: DayWiseTrainingTabProps) {
  const [activeDay, setActiveDay] = useState<TrainingDayNumber>(1);
  const [barcodeScanInput, setBarcodeScanInput] = useState('');
  const [selectedTraineeId, setSelectedTraineeId] = useState<string>('');
  const [medicalAccessUnlocked, setMedicalAccessUnlocked] = useState(false);

  const batchTrainees = useMemo(
    () => trainees.filter((t) => t.batchId === selectedBatchId),
    [trainees, selectedBatchId]
  );

  const activeTrainee = useMemo(() => {
    const found = batchTrainees.find((t) => t.traineeId === selectedTraineeId);
    return found ?? batchTrainees[0] ?? null;
  }, [batchTrainees, selectedTraineeId]);

  const handleDay1BarcodeScan = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = barcodeScanInput.trim().toUpperCase();
    if (!code) return;

    const matched = trainees.find(
      (t) =>
        t.barcode.toUpperCase() === code || t.traineeId.toUpperCase() === code
    );
    if (!matched) {
      toast.error(`No trainee found for barcode "${code}"`);
      return;
    }

    onSelectBatchId(matched.batchId);
    setSelectedTraineeId(matched.traineeId);
    const nowStr = new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    onUpdateTrainee(matched.traineeId, (t) => ({
      ...t,
      attendanceStatus: 'Present',
      overallStatus:
        t.overallStatus === 'Not Started' ? 'In Progress' : t.overallStatus,
      day1: {
        ...t.day1,
        attendanceRecorded: true,
        attendanceDateTime: nowStr,
      },
    }));

    setBarcodeScanInput('');
    toast.success(`Day 1 attendance recorded for ${matched.name} (${matched.traineeId})`);
  };

  const day2Config = testConfigs.find((c) => c.trainingDay === 2);
  const day3Config = testConfigs.find((c) => c.trainingDay === 3);

  // Day 1 completion checklist evaluation
  const day1Checks = activeTrainee
    ? [
        {
          label: 'Attendance recorded',
          done: activeTrainee.day1.attendanceRecorded,
        },
        {
          label: 'Medical examination completed',
          done: activeTrainee.day1.medicalStatus !== 'Pending',
        },
        {
          label: 'Medical fitness confirmed (Fit)',
          done: activeTrainee.day1.medicalStatus === 'Fit',
        },
        {
          label: 'Colour vision test completed (100% Pass)',
          done: activeTrainee.day1.colourVisionResult === 'Pass',
        },
        {
          label: 'Aptitude test completed (25 MCQs)',
          done: activeTrainee.day1.aptitudeCompleted,
        },
        {
          label: 'Day-1 assessment passed (>= 80%)',
          done: activeTrainee.day1.aptitudePassed,
        },
      ]
    : [];

  const isDay1EligibleForDay2 =
    Boolean(activeTrainee) && day1Checks.every((c) => c.done);

  return (
    <div className="space-y-5">
      {/* Day Selector Sub-Tabs + Batch Context */}
      <div className="dojo-card flex flex-col gap-3 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(
            [
              {
                day: 1 as TrainingDayNumber,
                title: 'Day 1',
                subtitle: 'Medical & Aptitude Assessment',
              },
              {
                day: 2 as TrainingDayNumber,
                title: 'Day 2',
                subtitle: 'Training & Assessment',
              },
              {
                day: 3 as TrainingDayNumber,
                title: 'Day 3',
                subtitle: 'Training & Assessment',
              },
            ] as const
          ).map((item) => {
            const isActive = activeDay === item.day;
            return (
              <button
                key={item.day}
                type="button"
                onClick={() => setActiveDay(item.day)}
                className={cn(
                  'cursor-pointer rounded-xl border px-4 py-2.5 text-left transition-all',
                  isActive
                    ? 'border-navy-900 bg-gradient-to-r from-[#344052] via-[#151d28] to-[#020408] text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50/80 text-slate-700 hover:bg-slate-100'
                )}
              >
                <p className="text-xs font-bold">{item.title}</p>
                <p
                  className={cn(
                    'text-[11px]',
                    isActive ? 'text-slate-200' : 'text-slate-500'
                  )}
                >
                  {item.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-500">
              Batch:
            </label>
            <select
              value={selectedBatchId}
              onChange={(e) => {
                onSelectBatchId(e.target.value);
                setSelectedTraineeId('');
              }}
              className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              {batchIds.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-500">
              Trainee:
            </label>
            <select
              value={activeTrainee?.traineeId ?? ''}
              onChange={(e) => setSelectedTraineeId(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              {batchTrainees.map((t) => (
                <option key={t.id} value={t.traineeId}>
                  {t.traineeId} — {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {!activeTrainee ? (
        <div className="dojo-card rounded-2xl p-8 text-center text-xs text-slate-500">
          No trainees assigned to batch {selectedBatchId}.
        </div>
      ) : activeDay === 1 ? (
        /* ==================== DAY 1: MEDICAL & APTITUDE ASSESSMENT ==================== */
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="space-y-5 xl:col-span-8">
            {/* A. Barcode Attendance */}
            <div className="dojo-card rounded-2xl p-5">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <ScanLine className="h-4.5 w-4.5 text-navy-900" />
                  <h3 className="text-sm font-bold text-navy-900">
                    A. Day 1 Barcode Attendance
                  </h3>
                </div>
                <StatusBadge
                  status={
                    activeTrainee.day1.attendanceRecorded ? 'Present' : 'Pending'
                  }
                />
              </div>

              <form
                onSubmit={handleDay1BarcodeScan}
                className="flex flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="text"
                  value={barcodeScanInput}
                  onChange={(e) => setBarcodeScanInput(e.target.value)}
                  placeholder={`Scan trainee barcode (e.g. ${activeTrainee.barcode})...`}
                  className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 font-mono text-xs text-navy-900 focus:border-navy-800 focus:bg-white focus:outline-none"
                />
                <Button
                  type="submit"
                  variant="navy"
                  size="md"
                  leftIcon={<ScanLine className="h-4 w-4" />}
                >
                  Scan &amp; Record
                </Button>
              </form>

              <div className="mt-3.5 grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Trainee
                  </p>
                  <p className="font-bold text-navy-900">{activeTrainee.name}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Trainee ID
                  </p>
                  <p className="font-semibold text-navy-900">
                    {activeTrainee.traineeId}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Department
                  </p>
                  <p className="text-slate-700">{activeTrainee.department}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Check-in Date &amp; Time
                  </p>
                  <p className="font-mono text-slate-700">
                    {activeTrainee.day1.attendanceDateTime ?? 'Not scanned yet'}
                  </p>
                </div>
              </div>
            </div>

            {/* B. Medical Examination */}
            <div className="dojo-card rounded-2xl p-5">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Stethoscope className="h-4.5 w-4.5 text-navy-900" />
                  <h3 className="text-sm font-bold text-navy-900">
                    B. Medical Examination
                  </h3>
                </div>
                <StatusBadge status={activeTrainee.day1.medicalStatus} />
              </div>

              {activeTrainee.day1.medicalStatus === 'Unfit' && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <p>
                    <strong>Progression Blocked:</strong> A medically unfit
                    trainee must not proceed further. Overall status is set to{' '}
                    <strong>Terminated</strong>.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-500">
                    Medical Fitness Status
                  </label>
                  <select
                    value={activeTrainee.day1.medicalStatus}
                    onChange={(e) => {
                      const nextStatus = e.target.value as MedicalFitnessStatus;
                      onUpdateTrainee(activeTrainee.traineeId, (t) => ({
                        ...t,
                        overallStatus:
                          nextStatus === 'Unfit'
                            ? 'Terminated'
                            : t.overallStatus === 'Terminated'
                              ? 'In Progress'
                              : t.overallStatus,
                        day1: { ...t.day1, medicalStatus: nextStatus },
                      }));
                      if (nextStatus === 'Unfit') {
                        toast.error(
                          `${activeTrainee.name} marked Medically Unfit — training terminated.`
                        );
                      } else {
                        toast.success(
                          `Medical status updated to ${nextStatus}`
                        );
                      }
                    }}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Fit">Fit</option>
                    <option value="Unfit">Unfit</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-500">
                    Examination Date
                  </label>
                  <input
                    type="date"
                    value={activeTrainee.day1.medicalExamDate}
                    onChange={(e) =>
                      onUpdateTrainee(activeTrainee.traineeId, (t) => ({
                        ...t,
                        day1: { ...t.day1, medicalExamDate: e.target.value },
                      }))
                    }
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-500">
                    Examining Doctor Details
                  </label>
                  <input
                    type="text"
                    value={activeTrainee.day1.doctorName}
                    onChange={(e) =>
                      onUpdateTrainee(activeTrainee.traineeId, (t) => ({
                        ...t,
                        day1: { ...t.day1, doctorName: e.target.value },
                      }))
                    }
                    placeholder="Dr. Name (Plant OHC)"
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Restricted Medical Remarks */}
              <div className="mt-3.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                    <Lock className="h-3.5 w-3.5 text-slate-500" />
                    Medical Remarks (Restricted Access — Authorised Medical
                    Personnel)
                  </span>
                  <button
                    type="button"
                    onClick={() => setMedicalAccessUnlocked((prev) => !prev)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline"
                  >
                    {medicalAccessUnlocked ? (
                      <>
                        <EyeOff className="h-3 w-3" /> Lock Remarks
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3" /> Unlock Authorised View
                      </>
                    )}
                  </button>
                </div>
                {medicalAccessUnlocked ? (
                  <textarea
                    rows={2}
                    value={activeTrainee.day1.medicalRemarks}
                    onChange={(e) =>
                      onUpdateTrainee(activeTrainee.traineeId, (t) => ({
                        ...t,
                        day1: { ...t.day1, medicalRemarks: e.target.value },
                      }))
                    }
                    placeholder="Enter confidential medical remarks..."
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:border-navy-700 focus:outline-none"
                  />
                ) : (
                  <p className="text-[11px] italic text-slate-500">
                    Medical remarks are hidden by default. Only authorised
                    medical personnel may unlock and edit clinical remarks.
                  </p>
                )}
              </div>
            </div>

            {/* C. Colour Vision Test */}
            <div className="dojo-card rounded-2xl p-5">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4.5 w-4.5 text-navy-900" />
                  <h3 className="text-sm font-bold text-navy-900">
                    C. Colour Vision Test (Pass Requirement: 100%)
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                  <EyeOff className="h-3 w-3" /> Excluded from Shared Projector
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-500">
                    Colour Vision Result
                  </label>
                  <select
                    value={activeTrainee.day1.colourVisionResult}
                    onChange={(e) => {
                      const next = e.target.value as ColourVisionResult;
                      onUpdateTrainee(activeTrainee.traineeId, (t) => ({
                        ...t,
                        day1: {
                          ...t.day1,
                          colourVisionResult: next,
                          colourVisionScore:
                            next === 'Pass'
                              ? 100
                              : next === 'Fail'
                                ? 70
                                : null,
                        },
                      }));
                      toast.info(`Colour vision test recorded as ${next}`);
                    }}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Pass">Pass (100%)</option>
                    <option value="Fail">Fail (&lt; 100%)</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <p className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-[11px] text-slate-600">
                    Detailed colour vision clinical plates are restricted to
                    authorised medical personnel and never projected publicly.
                  </p>
                </div>
              </div>
            </div>

            {/* D. Aptitude & Day-1 Test */}
            <div className="dojo-card rounded-2xl p-5">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-navy-900">
                    D. Aptitude &amp; Day-1 Test (Wireless Trainee Remotes)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Format: 25 MCQ Questions · Passing Requirement: 80% · 1
                    Attempt Per Exam
                  </p>
                </div>
                <StatusBadge
                  status={
                    activeTrainee.day1.aptitudeCompleted
                      ? activeTrainee.day1.aptitudePassed
                        ? 'Passed'
                        : 'Failed'
                      : 'Pending'
                  }
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs">
                <div>
                  <p className="text-[11px] text-slate-500">
                    Captured Score (Instructor View)
                  </p>
                  <p className="mt-0.5 text-base font-bold text-navy-900">
                    {activeTrainee.day1.aptitudeScore !== null
                      ? `${activeTrainee.day1.aptitudeScore} / 25 (${activeTrainee.day1.aptitudePercentage}%)`
                      : 'Not Yet Conducted'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="navy"
                    size="sm"
                    disabled={activeTrainee.day1.medicalStatus === 'Unfit'}
                    leftIcon={<Play className="h-3.5 w-3.5" />}
                    onClick={() => onLaunchLiveTest(1, activeTrainee.batchId)}
                  >
                    Open Live Test Console
                  </Button>
                  {!activeTrainee.day1.aptitudeCompleted &&
                    activeTrainee.day1.medicalStatus === 'Fit' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          onUpdateTrainee(activeTrainee.traineeId, (t) => ({
                            ...t,
                            day1: {
                              ...t.day1,
                              aptitudeCompleted: true,
                              aptitudeScore: 22,
                              aptitudePercentage: 88,
                              aptitudePassed: true,
                            },
                          }));
                          toast.success(
                            `Recorded Day-1 Aptitude score (22/25 — 88%) for ${activeTrainee.name}`
                          );
                        }}
                      >
                        Record Demo Result (88%)
                      </Button>
                    )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Day 1 Completion Checklist */}
          <div className="xl:col-span-4">
            <div className="dojo-card sticky top-20 rounded-2xl p-5">
              <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                <ClipboardCheck className="h-4.5 w-4.5 text-brand-600" />
                <h3 className="text-sm font-bold text-navy-900">
                  Day 1 Completion Checklist
                </h3>
              </div>

              <ul className="space-y-2.5 text-xs">
                {day1Checks.map((item) => (
                  <li
                    key={item.label}
                    className={cn(
                      'flex items-center gap-2.5 rounded-xl border px-3 py-2.5',
                      item.done
                        ? 'border-emerald-200/80 bg-emerald-50/60 text-emerald-900'
                        : 'border-slate-200/80 bg-slate-50/70 text-slate-600'
                    )}
                  >
                    <CheckCircle2
                      className={cn(
                        'h-4 w-4 shrink-0',
                        item.done ? 'text-emerald-600' : 'text-slate-300'
                      )}
                    />
                    <span className="font-medium">{item.label}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <Button
                  variant="navy"
                  fullWidth
                  disabled={!isDay1EligibleForDay2}
                  onClick={() => {
                    onUpdateTrainee(activeTrainee.traineeId, (t) => ({
                      ...t,
                      currentDay: t.currentDay < 2 ? 2 : t.currentDay,
                      day2: {
                        ...t.day2,
                        attendanceRecorded: true,
                        trainingDate:
                          t.day2.trainingDate ||
                          new Date().toISOString().slice(0, 10),
                      },
                    }));
                    toast.success(
                      `${activeTrainee.name} cleared Day 1 and moved to Day 2.`
                    );
                    setActiveDay(2);
                  }}
                >
                  {isDay1EligibleForDay2
                    ? 'Proceed Eligible Trainee to Day 2'
                    : 'Complete All Day 1 Checks to Proceed'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : activeDay === 2 ? (
        /* ==================== DAY 2: TRAINING & ASSESSMENT ==================== */
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="space-y-5 xl:col-span-8">
            <div className="dojo-card rounded-2xl p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-navy-900">
                    Day 2 — Training Session &amp; Trainee Status
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Training topics are configurable through the question bank
                    and training content module.
                  </p>
                </div>
                <StatusBadge
                  status={
                    activeTrainee.day2.instructorVerified
                      ? 'Completed'
                      : activeTrainee.day2.trainingCompleted
                        ? 'In Progress'
                        : 'Pending'
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Assigned Batch
                  </p>
                  <p className="mt-0.5 font-bold text-navy-900">
                    {activeTrainee.batchId}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Trainee
                  </p>
                  <p className="mt-0.5 font-bold text-navy-900">
                    {activeTrainee.name} ({activeTrainee.traineeId})
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Attendance Status
                  </p>
                  <div className="mt-0.5">
                    <StatusBadge
                      status={
                        activeTrainee.day2.attendanceRecorded
                          ? 'Present'
                          : 'Pending'
                      }
                    />
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Training Date
                  </p>
                  <p className="mt-0.5 font-medium text-slate-700">
                    {activeTrainee.day2.trainingDate || '2026-12-15'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Instructor Name
                  </p>
                  <p className="mt-0.5 font-medium text-slate-700">
                    {activeTrainee.day2.instructorName}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Training Completion
                  </p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {activeTrainee.day2.trainingCompleted
                      ? 'Completed'
                      : 'In Progress'}
                  </p>
                </div>
              </div>

              {/* Day 2 Test Management Summary */}
              <div className="mt-4 rounded-xl border border-slate-200 p-4">
                <p className="mb-3 text-xs font-bold text-navy-900">
                  Day 2 Assessment Summary
                </p>
                <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                  <div>
                    <p className="text-[11px] text-slate-500">Test Name</p>
                    <p className="font-semibold text-navy-900">
                      {day2Config?.testName ?? 'Day 2 Configured Assessment'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Total Questions</p>
                    <p className="font-semibold text-navy-900">
                      {day2Config?.totalQuestions ?? 'Configurable'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">
                      Passing Percentage
                    </p>
                    <p className="font-semibold text-navy-900">80%</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Test Status</p>
                    <StatusBadge
                      status={
                        activeTrainee.day2.testConducted ? 'Completed' : 'Pending'
                      }
                    />
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Result</p>
                    <p className="font-bold text-navy-900">
                      {activeTrainee.day2.testPercentage !== null
                        ? `${activeTrainee.day2.testPercentage}% (${activeTrainee.day2.testPassed ? 'Passed' : 'Failed'})`
                        : 'Pending'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Attempt Status</p>
                    <p className="font-mono font-semibold text-slate-700">
                      {activeTrainee.day2.attemptUsed} / 1
                    </p>
                  </div>
                </div>

                {/* Exact Required Day 2 Buttons */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={activeTrainee.day1.medicalStatus === 'Unfit'}
                    onClick={() => {
                      onUpdateTrainee(activeTrainee.traineeId, (t) => ({
                        ...t,
                        day2: {
                          ...t.day2,
                          attendanceRecorded: true,
                          trainingCompleted: true,
                          testAssigned: true,
                        },
                      }));
                      toast.success(
                        `Day 2 training marked completed for ${activeTrainee.name}`
                      );
                    }}
                  >
                    Mark Training Completed
                  </Button>
                  <Button
                    variant="navy"
                    size="sm"
                    leftIcon={<Play className="h-3.5 w-3.5" />}
                    disabled={activeTrainee.day1.medicalStatus === 'Unfit'}
                    onClick={() => onLaunchLiveTest(2, activeTrainee.batchId)}
                  >
                    Start Day 2 Test
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={onJumpToResults}
                  >
                    View Test Result
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Send className="h-3.5 w-3.5" />}
                    disabled={!activeTrainee.day2.trainingCompleted}
                    onClick={() => {
                      onUpdateTrainee(activeTrainee.traineeId, (t) => ({
                        ...t,
                        currentDay: t.currentDay < 3 ? 3 : t.currentDay,
                        day2: { ...t.day2, instructorVerified: true },
                      }));
                      toast.success(
                        `Day 2 submitted for instructor verification for ${activeTrainee.name}`
                      );
                    }}
                  >
                    Submit for Verification
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Day 2 Checklist */}
          <div className="xl:col-span-4">
            <div className="dojo-card rounded-2xl p-5">
              <h3 className="mb-4 border-b border-slate-100 pb-3 text-sm font-bold text-navy-900">
                Day 2 Checklist
              </h3>
              <ul className="space-y-2.5 text-xs">
                {[
                  {
                    label: 'Attendance recorded',
                    done: activeTrainee.day2.attendanceRecorded,
                  },
                  {
                    label: 'Day 2 training completed',
                    done: activeTrainee.day2.trainingCompleted,
                  },
                  {
                    label: 'Day 2 test assigned',
                    done: activeTrainee.day2.testAssigned,
                  },
                  {
                    label: 'Test conducted',
                    done: activeTrainee.day2.testConducted,
                  },
                  {
                    label: 'Test result recorded',
                    done: activeTrainee.day2.testPercentage !== null,
                  },
                  {
                    label: 'Instructor verification',
                    done: activeTrainee.day2.instructorVerified,
                  },
                ].map((item) => (
                  <li
                    key={item.label}
                    className={cn(
                      'flex items-center gap-2.5 rounded-xl border px-3 py-2.5',
                      item.done
                        ? 'border-emerald-200/80 bg-emerald-50/60 text-emerald-900'
                        : 'border-slate-200/80 bg-slate-50/70 text-slate-600'
                    )}
                  >
                    <CheckCircle2
                      className={cn(
                        'h-4 w-4 shrink-0',
                        item.done ? 'text-emerald-600' : 'text-slate-300'
                      )}
                    />
                    <span className="font-medium">{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== DAY 3: TRAINING & ASSESSMENT ==================== */
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="space-y-5 xl:col-span-8">
            <div className="dojo-card rounded-2xl p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-navy-900">
                    Day 3 — Final Initial Training &amp; Assessment
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Verify completion, conduct Day 3 assessment, and submit for
                    approval to move eligible trainees to L0.
                  </p>
                </div>
                <StatusBadge
                  status={
                    activeTrainee.promotedToL0
                      ? 'Promoted to L0'
                      : activeTrainee.day3.submittedForApproval
                        ? 'Completed'
                        : 'In Progress'
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Trainee
                  </p>
                  <p className="mt-0.5 font-bold text-navy-900">
                    {activeTrainee.name} ({activeTrainee.traineeId})
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Training Completion
                  </p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {activeTrainee.day3.trainingCompleted
                      ? 'Completed'
                      : 'Pending'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Day 3 Test Score
                  </p>
                  <p className="mt-0.5 font-bold text-navy-900">
                    {activeTrainee.day3.testPercentage !== null
                      ? `${activeTrainee.day3.testPercentage}%`
                      : 'Pending'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Pass / Fail Status
                  </p>
                  <div className="mt-0.5">
                    <StatusBadge
                      status={
                        activeTrainee.day3.testConducted
                          ? activeTrainee.day3.testPassed
                            ? 'Passed'
                            : 'Failed'
                          : 'Pending'
                      }
                    />
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Test Config
                  </p>
                  <p className="mt-0.5 font-medium text-slate-700">
                    {day3Config?.totalQuestions ?? 'Configurable'} Qs · 80% Pass
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Overall Day 3 Status
                  </p>
                  <div className="mt-0.5">
                    <StatusBadge
                      status={
                        activeTrainee.day3.submittedForApproval
                          ? 'Completed'
                          : 'In Progress'
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Separate Configurable Day 3 E-Code Field */}
              <div className="mt-4 rounded-xl border border-amber-200/80 bg-amber-50/50 p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <label
                      htmlFor="day3-ecode"
                      className="text-xs font-bold text-navy-900"
                    >
                      Day 3 E-Code (Separate Configurable Field)
                    </label>
                    <p className="text-[11px] text-slate-600">
                      Kept separate from TraineeID / EmpID — pending final plant
                      workflow configuration.
                    </p>
                  </div>
                  <input
                    id="day3-ecode"
                    type="text"
                    value={activeTrainee.day3.day3ECode}
                    onChange={(e) =>
                      onUpdateTrainee(activeTrainee.traineeId, (t) => ({
                        ...t,
                        day3: { ...t.day3, day3ECode: e.target.value },
                      }))
                    }
                    placeholder="e.g. EC-2026-092 (Optional)"
                    className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-xs text-navy-900 focus:border-navy-800 focus:outline-none sm:w-56"
                  />
                </div>
              </div>

              {/* Exact Required Day 3 Buttons */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={activeTrainee.day1.medicalStatus === 'Unfit'}
                  onClick={() => {
                    onUpdateTrainee(activeTrainee.traineeId, (t) => ({
                      ...t,
                      day3: {
                        ...t.day3,
                        attendanceRecorded: true,
                        trainingCompleted: true,
                        testAssigned: true,
                      },
                    }));
                    toast.success(
                      `Day 3 training marked completed for ${activeTrainee.name}`
                    );
                  }}
                >
                  Mark Training Completed
                </Button>
                <Button
                  variant="navy"
                  size="sm"
                  leftIcon={<Play className="h-3.5 w-3.5" />}
                  disabled={activeTrainee.day1.medicalStatus === 'Unfit'}
                  onClick={() => onLaunchLiveTest(3, activeTrainee.batchId)}
                >
                  Start Day 3 Test
                </Button>
                <Button variant="secondary" size="sm" onClick={onJumpToResults}>
                  View Result
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Send className="h-3.5 w-3.5" />}
                  disabled={!activeTrainee.day3.trainingCompleted}
                  onClick={() => {
                    onUpdateTrainee(activeTrainee.traineeId, (t) => ({
                      ...t,
                      overallStatus: 'Completed',
                      day3: {
                        ...t.day3,
                        instructorVerified: true,
                        submittedForApproval: true,
                      },
                    }));
                    toast.success(
                      `Day 3 submitted for approval for ${activeTrainee.name}`
                    );
                  }}
                >
                  Submit for Approval
                </Button>
              </div>
            </div>
          </div>

          {/* Right Column: Day 3 Checklist */}
          <div className="xl:col-span-4">
            <div className="dojo-card rounded-2xl p-5">
              <h3 className="mb-4 border-b border-slate-100 pb-3 text-sm font-bold text-navy-900">
                Day 3 Checklist
              </h3>
              <ul className="space-y-2.5 text-xs">
                {[
                  {
                    label: 'Attendance recorded',
                    done: activeTrainee.day3.attendanceRecorded,
                  },
                  {
                    label: 'Day 3 training completed',
                    done: activeTrainee.day3.trainingCompleted,
                  },
                  {
                    label: 'Day 3 test assigned',
                    done: activeTrainee.day3.testAssigned,
                  },
                  {
                    label: 'Test conducted',
                    done: activeTrainee.day3.testConducted,
                  },
                  {
                    label: 'Test result recorded',
                    done: activeTrainee.day3.testPercentage !== null,
                  },
                  {
                    label: 'Instructor verification',
                    done: activeTrainee.day3.instructorVerified,
                  },
                ].map((item) => (
                  <li
                    key={item.label}
                    className={cn(
                      'flex items-center gap-2.5 rounded-xl border px-3 py-2.5',
                      item.done
                        ? 'border-emerald-200/80 bg-emerald-50/60 text-emerald-900'
                        : 'border-slate-200/80 bg-slate-50/70 text-slate-600'
                    )}
                  >
                    <CheckCircle2
                      className={cn(
                        'h-4 w-4 shrink-0',
                        item.done ? 'text-emerald-600' : 'text-slate-300'
                      )}
                    />
                    <span className="font-medium">{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
