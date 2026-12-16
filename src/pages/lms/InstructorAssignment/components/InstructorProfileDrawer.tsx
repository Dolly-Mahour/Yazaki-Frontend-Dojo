import * as Dialog from '@radix-ui/react-dialog';
import {
  CheckCircle2,
  GraduationCap,
  Layers,
  Mail,
  Phone,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../../components/ui/Button';
import { INITIAL_TRAINEES } from '../../Attendance/mockData';
import type {
  InstructorAssignmentRecord,
  InstructorRecord,
} from '../../shared/types';

interface InstructorProfileDrawerProps {
  instructor: InstructorRecord | null;
  assignments: InstructorAssignmentRecord[];
  plantName: string;
  departmentName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAssignTraining: (instructorId: string) => void;
}

export function InstructorProfileDrawer({
  instructor,
  assignments,
  plantName,
  departmentName,
  open,
  onOpenChange,
  onAssignTraining,
}: InstructorProfileDrawerProps) {
  const [showTrainees, setShowTrainees] = useState(false);

  if (!instructor) return null;

  const activeAssignments = assignments.filter(
    (a) => a.instructorId === instructor.instructorId && a.status === 'Active'
  );
  const assignedBatchCodes = new Set(activeAssignments.map((a) => a.batchCode));
  const activeTraineesTotal = activeAssignments.reduce(
    (sum, a) => sum + a.batchSize,
    0
  );
  const sampleAssignedTrainees = INITIAL_TRAINEES.filter((t) =>
    assignedBatchCodes.has(t.batch)
  );

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) setShowTrainees(false);
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/35 backdrop-blur-[1px]" />
        <Dialog.Content className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-white">
                {instructor.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <Dialog.Title className="text-base font-bold text-navy-900">
                    {instructor.name}
                  </Dialog.Title>
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                    {instructor.grade}
                  </span>
                </div>
                <Dialog.Description className="mt-0.5 font-mono text-xs text-slate-500">
                  {instructor.instructorId} · {plantName} · {departmentName}
                </Dialog.Description>
              </div>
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

          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-xs">
            {/* Contact & Workload */}
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <span className="truncate">{instructor.email}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                <span>{instructor.phone}</span>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">Current Workload</p>
                <p className="mt-0.5 font-bold text-navy-900">
                  {activeAssignments.length} / {instructor.maxCapacityBatches}{' '}
                  Batches ({activeTraineesTotal} trainees)
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">Specializations</p>
                <p className="mt-0.5 font-medium text-slate-700">
                  {instructor.specializations.join(', ')}
                </p>
              </div>
            </div>

            {/* Active Assigned Batches & Stages */}
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <Layers className="h-3.5 w-3.5" />
                  Assigned Batches &amp; Stages ({activeAssignments.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowTrainees((s) => !s)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>
                    {showTrainees
                      ? 'Hide Assigned Trainees'
                      : 'View Assigned Trainees'}
                  </span>
                </button>
              </div>

              {activeAssignments.length === 0 ? (
                <p className="mt-2.5 text-slate-500">
                  No active batch assignments. Instructor is available.
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {activeAssignments.map((a) => (
                    <div
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2"
                    >
                      <div>
                        <p className="font-mono font-bold text-navy-900">
                          {a.batchCode} ·{' '}
                          <span className="font-sans font-semibold text-slate-700">
                            {a.trainingStage}
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {a.startDate} to {a.endDate} · Shift {a.shift}
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-navy-900">
                        {a.batchSize} trainees
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Filtered Assigned Trainees Roster */}
              {showTrainees && (
                <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
                  <p className="text-[11px] font-bold text-navy-900">
                    Assigned Trainees Sample Roster ({sampleAssignedTrainees.length}{' '}
                    shown)
                  </p>
                  {sampleAssignedTrainees.length === 0 ? (
                    <p className="mt-1 text-[11px] text-slate-500">
                      No trainees currently registered in assigned batches.
                    </p>
                  ) : (
                    <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto">
                      {sampleAssignedTrainees.map((tr) => (
                        <div
                          key={tr.id}
                          className="flex items-center justify-between rounded bg-slate-50 px-2.5 py-1.5 text-[11px]"
                        >
                          <span className="font-semibold text-navy-900">
                            {tr.name}{' '}
                            <span className="font-mono text-slate-400">
                              ({tr.traineeId})
                            </span>
                          </span>
                          <span className="font-mono text-slate-600">
                            {tr.batch}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Evaluation Responsibilities */}
            <div className="rounded-xl border border-slate-200 p-4">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Evaluation Responsibilities
              </h4>
              <ul className="mt-2.5 space-y-1.5">
                {instructor.evaluationResponsibilities.map((resp) => (
                  <li
                    key={resp}
                    className="flex items-start gap-2 text-slate-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Training History */}
            <div className="rounded-xl border border-slate-200 p-4">
              <h4 className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <GraduationCap className="h-3.5 w-3.5" />
                Recent Training History
              </h4>
              {instructor.trainingHistory.length === 0 ? (
                <p className="mt-2 text-slate-500">
                  No completed batch history recorded yet.
                </p>
              ) : (
                <div className="mt-2.5 space-y-2">
                  {instructor.trainingHistory.map((h) => (
                    <div
                      key={h.batchCode}
                      className="flex items-center justify-between rounded-lg bg-slate-50/70 px-3 py-2"
                    >
                      <div>
                        <p className="font-semibold text-navy-900">
                          {h.batchCode} — {h.stage}
                        </p>
                        <p className="text-[11px] text-slate-500">{h.period}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-emerald-700">
                          {h.passRate} Pass
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {h.traineesTrained} trainees
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onOpenChange(false);
                onAssignTraining(instructor.instructorId);
              }}
            >
              Assign Training
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
