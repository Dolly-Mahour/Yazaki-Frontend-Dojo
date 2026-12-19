import * as Dialog from '@radix-ui/react-dialog';
import { Eye, Play, TrendingUp, Users, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../../components/ui/Button';
import type { InitialTrainee, TrainingBatch } from '../types';
import { StatusBadge } from './StatusBadge';
import { TraineeProfileModal } from './TraineeProfileModal';

interface TrainingOverviewTabProps {
  batches: TrainingBatch[];
  trainees: InitialTrainee[];
  allTrainees: InitialTrainee[];
  onStartBatchTraining: (batchId: string) => void;
  onJumpToBatchDayWise: (batchId: string) => void;
}

export function TrainingOverviewTab({
  batches,
  allTrainees,
  onStartBatchTraining,
  onJumpToBatchDayWise,
}: TrainingOverviewTabProps) {
  const [viewingBatch, setViewingBatch] = useState<TrainingBatch | null>(null);
  const [viewingTraineesBatch, setViewingTraineesBatch] =
    useState<TrainingBatch | null>(null);
  const [profileTraineeId, setProfileTraineeId] = useState<string | null>(null);

  const profileTrainee =
    allTrainees.find((t) => t.traineeId === profileTraineeId) ?? null;

  const getBatchStats = (batchId: string) => {
    const members = allTrainees.filter((t) => t.batchId === batchId);
    const d1Done = members.filter(
      (t) =>
        t.day1.medicalStatus === 'Fit' &&
        t.day1.colourVisionResult === 'Pass' &&
        t.day1.aptitudePassed
    ).length;
    const d2Done = members.filter((t) => t.day2.instructorVerified).length;
    const d3Done = members.filter(
      (t) => t.day3.submittedForApproval || t.promotedToL0
    ).length;
    return { members, d1Done, d2Done, d3Done };
  };

  const modalBatchTrainees = viewingTraineesBatch
    ? allTrainees.filter((t) => t.batchId === viewingTraineesBatch.batchId)
    : [];

  return (
    <div className="space-y-6">
      {/* Active Initial 3-Day Training Batches Table */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-full bg-brand-600" />
            <h2 className="text-sm font-bold text-navy-900">
              Active Initial 3-Day Training Batches
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {batches.length} batch{batches.length === 1 ? '' : 'es'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Batch ID</th>
                <th className="px-4 py-3">Batch Name</th>
                <th className="px-4 py-3">Plant</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-3 py-3 text-center">Total Trainees</th>
                <th className="px-3 py-3 text-center">Day 1 Done</th>
                <th className="px-3 py-3 text-center">Day 2 Done</th>
                <th className="px-3 py-3 text-center">Day 3 Done</th>
                <th className="px-4 py-3">Training Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {batches.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-8 text-center text-xs text-slate-500"
                  >
                    No batches match the active filters.
                  </td>
                </tr>
              ) : (
                batches.map((batch) => {
                  const { members, d1Done, d2Done, d3Done } = getBatchStats(
                    batch.batchId
                  );

                  return (
                    <tr key={batch.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3.5 font-mono font-bold text-navy-900">
                        {batch.batchId}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-navy-900">
                          {batch.batchName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Instructor: {batch.instructor}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {batch.plant}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {batch.department}
                      </td>
                      <td className="px-3 py-3.5 text-center font-bold text-navy-900">
                        {members.length}
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-slate-700">
                        {d1Done} / {members.length}
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-slate-700">
                        {d2Done} / {members.length}
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-slate-700">
                        {d3Done} / {members.length}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={batch.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<Eye className="h-3.5 w-3.5" />}
                            onClick={() => setViewingBatch(batch)}
                          >
                            View Batch
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<Users className="h-3.5 w-3.5" />}
                            onClick={() => setViewingTraineesBatch(batch)}
                          >
                            View Trainees
                          </Button>
                          {batch.status === 'Not Started' ? (
                            <Button
                              variant="navy"
                              size="sm"
                              leftIcon={<Play className="h-3 w-3" />}
                              onClick={() => {
                                onStartBatchTraining(batch.batchId);
                                onJumpToBatchDayWise(batch.batchId);
                              }}
                            >
                              Start Training
                            </Button>
                          ) : (
                            <Button
                              variant="navy"
                              size="sm"
                              leftIcon={<TrendingUp className="h-3.5 w-3.5" />}
                              onClick={() =>
                                onJumpToBatchDayWise(batch.batchId)
                              }
                            >
                              View Progress
                            </Button>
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
      </div>

      {/* View Batch Details Modal */}
      <Dialog.Root
        open={Boolean(viewingBatch)}
        onOpenChange={(open) => {
          if (!open) setViewingBatch(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            {viewingBatch && (() => {
              const stats = getBatchStats(viewingBatch.batchId);
              return (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Dialog.Title className="text-base font-bold text-navy-900">
                        {viewingBatch.batchName}
                      </Dialog.Title>
                      <Dialog.Description className="mt-0.5 font-mono text-xs text-slate-500">
                        {viewingBatch.batchId} · Start Date:{' '}
                        {viewingBatch.startDate}
                      </Dialog.Description>
                    </div>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </Dialog.Close>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
                    <div>
                      <p className="text-slate-500">Plant</p>
                      <p className="mt-0.5 font-semibold text-navy-900">
                        {viewingBatch.plant}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Department</p>
                      <p className="mt-0.5 font-semibold text-navy-900">
                        {viewingBatch.department}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Assigned Instructor</p>
                      <p className="mt-0.5 font-semibold text-navy-900">
                        {viewingBatch.instructor}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Status</p>
                      <div className="mt-0.5">
                        <StatusBadge status={viewingBatch.status} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-xl bg-slate-800 px-3 py-2.5 text-white">
                      <p className="text-lg font-extrabold">
                        {stats.d1Done} / {stats.members.length}
                      </p>
                      <p className="text-[10.5px] text-slate-300">Day 1 Done</p>
                    </div>
                    <div className="rounded-xl bg-[#17284d] px-3 py-2.5 text-white">
                      <p className="text-lg font-extrabold">
                        {stats.d2Done} / {stats.members.length}
                      </p>
                      <p className="text-[10.5px] text-slate-200">Day 2 Done</p>
                    </div>
                    <div className="rounded-xl bg-navy-900 px-3 py-2.5 text-white">
                      <p className="text-lg font-extrabold">
                        {stats.d3Done} / {stats.members.length}
                      </p>
                      <p className="text-[10.5px] text-slate-300">Day 3 Done</p>
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        const target = viewingBatch;
                        setViewingBatch(null);
                        setViewingTraineesBatch(target);
                      }}
                    >
                      View Trainees ({stats.members.length})
                    </Button>
                    <Button
                      variant="navy"
                      size="sm"
                      onClick={() => {
                        const bId = viewingBatch.batchId;
                        setViewingBatch(null);
                        onJumpToBatchDayWise(bId);
                      }}
                    >
                      Open Day-wise Training
                    </Button>
                  </div>
                </>
              );
            })()}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* View Batch Trainees Modal */}
      <Dialog.Root
        open={Boolean(viewingTraineesBatch)}
        onOpenChange={(open) => {
          if (!open) setViewingTraineesBatch(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[85vh] w-full max-w-4xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Trainees in {viewingTraineesBatch?.batchId} —{' '}
                  {viewingTraineesBatch?.batchName}
                </Dialog.Title>
                <Dialog.Description className="mt-0.5 text-xs text-slate-500">
                  {modalBatchTrainees.length} enrolled trainee(s) · Click
                  Profile to view full Day 1–3 record.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    <th className="px-3.5 py-2.5">Trainee ID</th>
                    <th className="px-3.5 py-2.5">Name</th>
                    <th className="px-3.5 py-2.5">Day</th>
                    <th className="px-3.5 py-2.5">Attendance</th>
                    <th className="px-3.5 py-2.5">Medical</th>
                    <th className="px-3.5 py-2.5">Colour Vision</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {modalBatchTrainees.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        No trainees enrolled in this batch.
                      </td>
                    </tr>
                  ) : (
                    modalBatchTrainees.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/80">
                        <td className="px-3.5 py-3 font-mono font-bold text-navy-900">
                          {t.traineeId}
                        </td>
                        <td className="px-3.5 py-3 font-semibold text-navy-900">
                          {t.name}
                        </td>
                        <td className="px-3.5 py-3 font-medium text-slate-700">
                          Day {t.currentDay}
                        </td>
                        <td className="px-3.5 py-3">
                          <StatusBadge status={t.attendanceStatus} />
                        </td>
                        <td className="px-3.5 py-3">
                          <StatusBadge status={t.day1.medicalStatus} />
                        </td>
                        <td className="px-3.5 py-3">
                          <StatusBadge status={t.day1.colourVisionResult} />
                        </td>
                        <td className="px-3.5 py-3">
                          <StatusBadge
                            status={
                              t.promotedToL0
                                ? 'Promoted to L0'
                                : t.overallStatus
                            }
                          />
                        </td>
                        <td className="px-3.5 py-3 text-right">
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<Eye className="h-3.5 w-3.5" />}
                            onClick={() => setProfileTraineeId(t.traineeId)}
                          >
                            Profile
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex justify-end">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setViewingTraineesBatch(null)}
              >
                Close
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Detailed Trainee Profile Modal */}
      <TraineeProfileModal
        trainee={profileTrainee}
        open={Boolean(profileTrainee)}
        onOpenChange={(open) => {
          if (!open) setProfileTraineeId(null);
        }}
      />
    </div>
  );
}
