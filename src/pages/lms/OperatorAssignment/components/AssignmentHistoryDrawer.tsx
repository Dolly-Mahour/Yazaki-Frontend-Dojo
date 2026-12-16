import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, Clock, History, X } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import type {
  OperatorAssignmentHistoryItem,
  OperatorRecord,
} from '../../shared/types';

interface AssignmentHistoryDrawerProps {
  operator: OperatorRecord | null;
  history: OperatorAssignmentHistoryItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AssignmentHistoryDrawer({
  operator,
  history,
  open,
  onOpenChange,
}: AssignmentHistoryDrawerProps) {
  if (!operator) return null;

  const items = history.filter((h) => h.employeeId === operator.employeeId);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/35 backdrop-blur-[1px]" />
        <Dialog.Content className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-navy-900">
                <History className="h-5 w-5" />
              </div>
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Assignment History — {operator.fullName}
                </Dialog.Title>
                <Dialog.Description className="font-mono text-xs text-slate-500">
                  {operator.employeeId} · Trainee ID: {operator.traineeId}
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close history drawer"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            {items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center text-xs text-slate-500">
                No previous line/workstation assignments recorded yet for this
                operator.
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-navy-900">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {item.assignmentDate}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-navy-900">
                      Shift {item.shift}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-600">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium">
                        {item.previousAssignment}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {item.currentAssignment}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 rounded-lg bg-slate-50/80 p-3 text-[11px]">
                      <div>
                        <span className="font-semibold text-slate-400">
                          Previous Dept / Line / Process:
                        </span>
                        <p className="font-medium text-slate-700">
                          {item.previousDeptLineProcess}
                        </p>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-400">
                          New Dept / Line / Process:
                        </span>
                        <p className="font-semibold text-navy-900">
                          {item.newDeptLineProcess}
                        </p>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500">
                      <strong className="text-slate-700">Assigned By:</strong>{' '}
                      {item.assignedBy}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      <strong className="text-slate-700">Reason:</strong>{' '}
                      {item.reason}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex justify-end border-t border-slate-200 px-6 py-4">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
