import * as Dialog from '@radix-ui/react-dialog';
import { CheckSquare, ShieldAlert, Square, UserPlus, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import type {
  EightDayTraineeRecord,
  EligibleEightDayCandidate,
  InstructorRecord,
} from '../../shared/types';

interface DepartmentOption {
  id: string;
  name: string;
}

interface EnrolTraineesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  candidates: EligibleEightDayCandidate[];
  enrolledTrainees: EightDayTraineeRecord[];
  instructors: InstructorRecord[];
  departments: DepartmentOption[];
  onEnrol: (params: {
    traineeIds: string[];
    instructorId: string;
    startDate: string;
    scheduleLabel: string;
    departmentByTraineeId: Record<string, string>;
  }) => void;
}

export function EnrolTraineesModal({
  open,
  onOpenChange,
  candidates,
  enrolledTrainees,
  instructors,
  departments,
  onEnrol,
}: EnrolTraineesModalProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [departmentByTraineeId, setDepartmentByTraineeId] = useState<
    Record<string, string>
  >({});
  const [instructorId, setInstructorId] = useState(
    instructors[1]?.instructorId ?? instructors[0]?.instructorId ?? ''
  );
  const [startDate, setStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [scheduleLabel, setScheduleLabel] = useState(
    '8-Day Safety & Quality (Shift A)'
  );

  const alreadyEnrolledSet = new Set(enrolledTrainees.map((t) => t.traineeId));

  const toggleId = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (selectedIds.size === 0) return;
    const assignedDepartments: Record<string, string> = {};
    for (const id of selectedIds) {
      const candidate = candidates.find((c) => c.traineeId === id);
      assignedDepartments[id] =
        departmentByTraineeId[id] ||
        candidate?.departmentId ||
        departments[0]?.id ||
        '';
    }
    onEnrol({
      traineeIds: Array.from(selectedIds),
      instructorId,
      startDate,
      scheduleLabel: scheduleLabel.trim() || '8-Day Safety & Quality',
      departmentByTraineeId: assignedDepartments,
    });
    setSelectedIds(new Set());
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[95vw] max-w-4xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-navy-900">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Enrol Eligible Trainees into 8-Day Stage
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  Only trainees who passed 3-Days Training with L0
                  approval are eligible. Terminated trainees are blocked.
                </Dialog.Description>
              </div>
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

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Assigned Instructor
                </label>
                <select
                  value={instructorId}
                  onChange={(e) => setInstructorId(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-navy-900"
                >
                  {instructors.map((i) => (
                    <option key={i.instructorId} value={i.instructorId}>
                      {i.name} ({i.grade})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Training Start Date
                </label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-navy-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Training Schedule
                </label>
                <input
                  type="text"
                  value={scheduleLabel}
                  onChange={(e) => setScheduleLabel(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-navy-900"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="w-10 px-3 py-2.5">Select</th>
                    <th className="px-3 py-2.5">Trainee ID</th>
                    <th className="px-3 py-2.5">Name</th>
                    <th className="px-3 py-2.5">Batch</th>
                    <th className="px-3 py-2.5">Foundation Result</th>
                    <th className="px-3 py-2.5">Assign Department</th>
                    <th className="px-3 py-2.5">L0 Approval</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {candidates.map((c) => {
                    const isAlready = alreadyEnrolledSet.has(c.traineeId);
                    const isEligible =
                      !isAlready &&
                      c.foundationResult === 'Passed' &&
                      c.l0Approval === 'Approved';
                    const checked = selectedIds.has(c.traineeId);

                    return (
                      <tr
                        key={c.traineeId}
                        className={cn(!isEligible && 'bg-slate-50/70 opacity-65')}
                      >
                        <td className="px-3 py-2.5">
                          <button
                            type="button"
                            disabled={!isEligible}
                            onClick={() => toggleId(c.traineeId)}
                            className="flex cursor-pointer items-center text-slate-500 disabled:cursor-not-allowed"
                          >
                            {checked ? (
                              <CheckSquare className="h-4 w-4 text-navy-900" />
                            ) : (
                              <Square className="h-4 w-4" />
                            )}
                          </button>
                        </td>
                        <td className="px-3 py-2.5 font-mono font-bold text-navy-900">
                          {c.traineeId}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-navy-900">
                          {c.name}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-slate-600">
                          {c.batchCode}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={cn(
                              'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                              c.foundationResult === 'Passed'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-red-200 bg-red-50 text-brand-700'
                            )}
                          >
                            {c.foundationResult}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <select
                            aria-label={`Assign department for ${c.name}`}
                            disabled={!isEligible}
                            value={
                              departmentByTraineeId[c.traineeId] ??
                              c.departmentId ??
                              departments[0]?.id ??
                              ''
                            }
                            onChange={(e) =>
                              setDepartmentByTraineeId((prev) => ({
                                ...prev,
                                [c.traineeId]: e.target.value,
                              }))
                            }
                            className="h-8 w-44 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-navy-900 focus:border-navy-700 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                          >
                            {departments.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2.5">
                          {isAlready ? (
                            <span className="text-[11px] font-semibold text-blue-700">
                              Already Enrolled
                            </span>
                          ) : isEligible ? (
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              Approved (Eligible)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-brand-700">
                              <ShieldAlert className="h-3 w-3" />
                              Ineligible
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={selectedIds.size === 0}
              >
                Confirm Enrolment ({selectedIds.size})
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
