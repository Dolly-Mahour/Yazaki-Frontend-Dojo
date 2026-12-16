import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { InitialTrainee } from '../types';
import { StatusBadge } from './StatusBadge';

interface TraineeProfileModalProps {
  trainee: InitialTrainee | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TraineeProfileModal({
  trainee,
  open,
  onOpenChange,
}: TraineeProfileModalProps) {
  const [showRestrictedMedical, setShowRestrictedMedical] = useState(false);

  if (!trainee) return null;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) setShowRestrictedMedical(false);
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/50 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[88vh] w-[94vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <Dialog.Title className="text-base font-bold text-navy-900">
                Trainee Initial DOJO Profile
              </Dialog.Title>
              <Dialog.Description className="text-xs text-slate-500">
                {trainee.name} ({trainee.traineeId}) · {trainee.batchId}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close profile modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Content */}
          <div className="flex-1 space-y-5 overflow-y-auto p-6">
            {/* Summary Strip */}
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs sm:grid-cols-4">
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Current Stage
                </p>
                <p className="mt-1 font-bold text-navy-900">
                  Day {trainee.currentDay} of 3
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Overall Status
                </p>
                <div className="mt-1">
                  <StatusBadge status={trainee.overallStatus} />
                </div>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Absence Extra Days
                </p>
                <p className="mt-1 font-bold text-navy-900">
                  {trainee.extraDaysRequired > 0
                    ? `+${trainee.extraDaysRequired} Day(s)`
                    : 'None'}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Day 3 E-Code
                </p>
                <p className="mt-1 font-mono font-semibold text-navy-900">
                  {trainee.day3.day3ECode || 'Pending Config'}
                </p>
              </div>
            </div>

            {trainee.day1.medicalStatus === 'Unfit' && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <div>
                  <p className="font-bold">Training Terminated — Medically Unfit</p>
                  <p className="mt-0.5">
                    Per DOJO medical SOP, a medically unfit trainee cannot
                    proceed to Day 2 or Day 3 training.
                  </p>
                </div>
              </div>
            )}

            {/* Day 1–3 Progress Breakdown */}
            <div className="space-y-3">
              {/* Day 1 */}
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-navy-900">
                    Day 1 — Medical &amp; Aptitude Assessment
                  </h3>
                  <StatusBadge
                    status={
                      trainee.day1.medicalStatus === 'Unfit'
                        ? 'Terminated'
                        : trainee.day1.aptitudePassed &&
                            trainee.day1.medicalStatus === 'Fit' &&
                            trainee.day1.colourVisionResult === 'Pass'
                          ? 'Completed'
                          : 'In Progress'
                    }
                  />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
                  <div>
                    <p className="text-[11px] text-slate-500">Attendance</p>
                    <p className="font-semibold text-navy-900">
                      {trainee.day1.attendanceRecorded ? 'Recorded' : 'Pending'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Medical Fitness</p>
                    <div className="mt-0.5">
                      <StatusBadge status={trainee.day1.medicalStatus} />
                    </div>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">
                      Colour Vision (100%)
                    </p>
                    <div className="mt-0.5">
                      <StatusBadge status={trainee.day1.colourVisionResult} />
                    </div>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">
                      Aptitude (25 MCQ)
                    </p>
                    <p className="font-semibold text-navy-900">
                      {trainee.day1.aptitudePercentage !== null
                        ? `${trainee.day1.aptitudeScore}/25 (${trainee.day1.aptitudePercentage}%)`
                        : 'Not Taken'}
                    </p>
                  </div>
                </div>

                {/* Restricted Medical Remarks */}
                <div className="mt-3 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-2 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                      <Lock className="h-3.5 w-3.5 text-slate-500" />
                      Restricted Medical Remarks (Authorised Personnel Only)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowRestrictedMedical((prev) => !prev)}
                      className="cursor-pointer font-semibold text-blue-700 hover:underline"
                    >
                      {showRestrictedMedical ? 'Hide' : 'Authorised View'}
                    </button>
                  </div>
                  {showRestrictedMedical && (
                    <p className="mt-1.5 text-slate-600">
                      <strong>Doctor:</strong>{' '}
                      {trainee.day1.doctorName || 'Not recorded'} ·{' '}
                      <strong>Remarks:</strong>{' '}
                      {trainee.day1.medicalRemarks || 'No remarks entered.'}
                    </p>
                  )}
                </div>
              </div>

              {/* Day 2 */}
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-navy-900">
                    Day 2 — Training &amp; Assessment
                  </h3>
                  <StatusBadge
                    status={
                      trainee.day2.instructorVerified
                        ? 'Completed'
                        : trainee.day2.attendanceRecorded
                          ? 'In Progress'
                          : 'Not Started'
                    }
                  />
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  <div>
                    <p className="text-[11px] text-slate-500">Training</p>
                    <p className="font-semibold text-navy-900">
                      {trainee.day2.trainingCompleted ? 'Completed' : 'Pending'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Test Score</p>
                    <p className="font-semibold text-navy-900">
                      {trainee.day2.testPercentage !== null
                        ? `${trainee.day2.testPercentage}%`
                        : 'Pending'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Verification</p>
                    <p className="font-semibold text-navy-900">
                      {trainee.day2.instructorVerified ? 'Verified' : 'Pending'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Instructor</p>
                    <p className="truncate font-medium text-slate-700">
                      {trainee.day2.instructorName}
                    </p>
                  </div>
                </div>
              </div>

              {/* Day 3 */}
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-navy-900">
                    Day 3 — Training &amp; Assessment
                  </h3>
                  <StatusBadge
                    status={
                      trainee.promotedToL0
                        ? 'Promoted to L0'
                        : trainee.day3.submittedForApproval
                          ? 'Completed'
                          : trainee.day3.attendanceRecorded
                            ? 'In Progress'
                            : 'Not Started'
                    }
                  />
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  <div>
                    <p className="text-[11px] text-slate-500">Training</p>
                    <p className="font-semibold text-navy-900">
                      {trainee.day3.trainingCompleted ? 'Completed' : 'Pending'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Test Score</p>
                    <p className="font-semibold text-navy-900">
                      {trainee.day3.testPercentage !== null
                        ? `${trainee.day3.testPercentage}%`
                        : 'Pending'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Approval</p>
                    <p className="inline-flex items-center gap-1 font-semibold text-navy-900">
                      {trainee.promotedToL0 ? (
                        <>
                          <ShieldCheck className="h-3.5 w-3.5 text-purple-600" />
                          Moved to L0
                        </>
                      ) : trainee.day3.submittedForApproval ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          Submitted
                        </>
                      ) : (
                        'Pending'
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Day 3 E-Code</p>
                    <p className="font-mono font-semibold text-navy-900">
                      {trainee.day3.day3ECode || 'Pending'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
