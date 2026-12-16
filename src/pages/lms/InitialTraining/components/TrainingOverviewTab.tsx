import { Eye, Play, TrendingUp, Users } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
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
  trainees,
  allTrainees,
  onStartBatchTraining,
  onJumpToBatchDayWise,
}: TrainingOverviewTabProps) {
  const [selectedBatchFilter, setSelectedBatchFilter] = useState<string | null>(
    null
  );
  const [profileTraineeId, setProfileTraineeId] = useState<string | null>(null);

  const visibleTrainees = selectedBatchFilter
    ? trainees.filter((t) => t.batchId === selectedBatchFilter)
    : trainees;

  const profileTrainee =
    allTrainees.find((t) => t.traineeId === profileTraineeId) ?? null;

  return (
    <div className="space-y-6">
      {/* Batch Table */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-full bg-brand-600" />
            <h2 className="text-sm font-bold text-navy-900">
              Active Initial 3-Day Training Batches
            </h2>
          </div>
          {selectedBatchFilter && (
            <button
              type="button"
              onClick={() => setSelectedBatchFilter(null)}
              className="cursor-pointer text-xs font-semibold text-blue-700 hover:underline"
            >
              Clear Batch Filter ({selectedBatchFilter})
            </button>
          )}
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
                  const batchMembers = allTrainees.filter(
                    (t) => t.batchId === batch.batchId
                  );
                  const d1Done = batchMembers.filter(
                    (t) =>
                      t.day1.medicalStatus === 'Fit' &&
                      t.day1.colourVisionResult === 'Pass' &&
                      t.day1.aptitudePassed
                  ).length;
                  const d2Done = batchMembers.filter(
                    (t) => t.day2.instructorVerified
                  ).length;
                  const d3Done = batchMembers.filter(
                    (t) => t.day3.submittedForApproval || t.promotedToL0
                  ).length;

                  return (
                    <tr key={batch.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3.5 font-bold text-navy-900">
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
                        {batchMembers.length}
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-slate-700">
                        {d1Done} / {batchMembers.length}
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-slate-700">
                        {d2Done} / {batchMembers.length}
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-slate-700">
                        {d3Done} / {batchMembers.length}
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
                            onClick={() => {
                              setSelectedBatchFilter(batch.batchId);
                              toast.info(`Viewing batch ${batch.batchId}`);
                            }}
                          >
                            View Batch
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<Users className="h-3.5 w-3.5" />}
                            onClick={() => setSelectedBatchFilter(batch.batchId)}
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
                              onClick={() => onJumpToBatchDayWise(batch.batchId)}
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

      {/* Trainee Progress Table */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-full bg-navy-900" />
            <h2 className="text-sm font-bold text-navy-900">
              Trainee Progress (Day 1 – Day 3)
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Click any trainee to view full Day 1–3 training profile
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Trainee ID</th>
                <th className="px-4 py-3">Trainee Name</th>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Current Training Day</th>
                <th className="px-4 py-3">Medical Status</th>
                <th className="px-4 py-3">Attendance Status</th>
                <th className="px-4 py-3">Test Status</th>
                <th className="px-4 py-3">Overall Training Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleTrainees.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center text-xs text-slate-500"
                  >
                    No trainees found for the selected criteria.
                  </td>
                </tr>
              ) : (
                visibleTrainees.map((t) => {
                  const testStatus =
                    t.overallStatus === 'Terminated'
                      ? 'Terminated'
                      : t.currentDay === 1
                        ? t.day1.aptitudeCompleted
                          ? t.day1.aptitudePassed
                            ? 'Passed'
                            : 'Failed'
                          : 'Pending'
                        : t.currentDay === 2
                          ? t.day2.testConducted
                            ? t.day2.testPassed
                              ? 'Passed'
                              : 'Failed'
                            : 'Pending'
                          : t.day3.testConducted
                            ? t.day3.testPassed
                              ? 'Passed'
                              : 'Failed'
                            : 'Pending';

                  return (
                    <tr
                      key={t.id}
                      onClick={() => setProfileTraineeId(t.traineeId)}
                      className="cursor-pointer transition-colors hover:bg-slate-50/90"
                    >
                      <td className="px-4 py-3.5 font-bold text-navy-900">
                        {t.traineeId}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-navy-900">{t.name}</p>
                        {t.extraDaysRequired > 0 && (
                          <p className="text-[10px] font-semibold text-orange-600">
                            +{t.extraDaysRequired} extra day (absence)
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-700">
                        {t.batchId}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-navy-900">
                        Day {t.currentDay}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={t.day1.medicalStatus} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={t.attendanceStatus} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={testStatus} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          status={
                            t.promotedToL0 ? 'Promoted to L0' : t.overallStatus
                          }
                        />
                      </td>
                      <td
                        className="px-4 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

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
