import * as Dialog from '@radix-ui/react-dialog';
import { ClipboardCheck, Info, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Button } from '../../../../components/ui/Button';
import { INITIAL_HIERARCHY_DATA } from '../../RegionalHierarchy/mockData';
import { AUTHORIZED_INSTRUCTORS, SKILL_LEVEL_ORDER } from '../mockData';
import type {
  EvaluationType,
  ProcessSkillRecord,
  SkillLevel,
} from '../types';

export interface AssignEvaluationPayload {
  employeeId: string;
  employeeName: string;
  departmentId: string;
  lineId: string;
  processId: string;
  processName: string;
  currentLevel: SkillLevel;
  targetLevel: SkillLevel;
  evaluationType: EvaluationType;
  instructor: string;
  evaluationDate: string;
  remarks: string;
}

interface AssignEvaluationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  records: ProcessSkillRecord[];
  prefillRecord: ProcessSkillRecord | null;
  onSubmitEvaluation: (payload: AssignEvaluationPayload) => void;
}

export function AssignEvaluationModal({
  open,
  onOpenChange,
  records,
  prefillRecord,
  onSubmitEvaluation,
}: AssignEvaluationModalProps) {
  const { departments, lines, processes } = INITIAL_HIERARCHY_DATA;

  const uniqueEmployees = useMemo(() => {
    const map = new Map<string, { employeeId: string; employeeName: string }>();
    for (const r of records) {
      if (!map.has(r.employeeId)) {
        map.set(r.employeeId, {
          employeeId: r.employeeId,
          employeeName: r.employeeName,
        });
      }
    }
    return Array.from(map.values());
  }, [records]);

  const [employeeId, setEmployeeId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [lineId, setLineId] = useState('');
  const [processId, setProcessId] = useState('');
  const [targetLevel, setTargetLevel] = useState<SkillLevel>('L1');
  const [evaluationType, setEvaluationType] = useState<EvaluationType>('Both');
  const [instructor, setInstructor] = useState(AUTHORIZED_INSTRUCTORS[0]);
  const [evaluationDate, setEvaluationDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (!open) return;
    if (prefillRecord) {
      setEmployeeId(prefillRecord.employeeId);
      setDepartmentId(prefillRecord.departmentId);
      setLineId(prefillRecord.lineId);
      setProcessId(prefillRecord.processId);
      setTargetLevel(prefillRecord.targetLevel);
      setEvaluationType('Both');
      setInstructor(AUTHORIZED_INSTRUCTORS[0]);
      setEvaluationDate(new Date().toISOString().slice(0, 10));
      setRemarks('');
      return;
    }

    const first = records[0];
    if (first) {
      setEmployeeId(first.employeeId);
      setDepartmentId(first.departmentId);
      setLineId(first.lineId);
      setProcessId(first.processId);
      setTargetLevel(first.targetLevel);
    }
    setEvaluationType('Both');
    setInstructor(AUTHORIZED_INSTRUCTORS[0]);
    setEvaluationDate(new Date().toISOString().slice(0, 10));
    setRemarks('');
  }, [open, prefillRecord, records]);

  const lineOptions = useMemo(
    () => lines.filter((l) => l.departmentId === departmentId),
    [lines, departmentId]
  );

  const processOptions = useMemo(
    () => processes.filter((p) => p.lineId === lineId),
    [processes, lineId]
  );

  // Derive current skill level for selected employee + process
  const existingProcessRecord = useMemo(
    () =>
      records.find(
        (r) => r.employeeId === employeeId && r.processId === processId
      ) ?? null,
    [records, employeeId, processId]
  );

  const currentLevel: SkillLevel = existingProcessRecord?.currentLevel ?? 'L0';

  const handleEmployeeChange = (nextEmpId: string) => {
    setEmployeeId(nextEmpId);
    const match = records.find((r) => r.employeeId === nextEmpId);
    if (match) {
      setDepartmentId(match.departmentId);
      setLineId(match.lineId);
      setProcessId(match.processId);
      setTargetLevel(match.targetLevel);
    }
  };

  const handleDepartmentChange = (nextDeptId: string) => {
    setDepartmentId(nextDeptId);
    const firstLine = lines.find((l) => l.departmentId === nextDeptId);
    const nextLineId = firstLine?.id ?? '';
    setLineId(nextLineId);
    const firstProc = processes.find((p) => p.lineId === nextLineId);
    setProcessId(firstProc?.id ?? '');
  };

  const handleLineChange = (nextLineId: string) => {
    setLineId(nextLineId);
    const firstProc = processes.find((p) => p.lineId === nextLineId);
    setProcessId(firstProc?.id ?? '');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const emp = uniqueEmployees.find((u) => u.employeeId === employeeId);
    const proc = processes.find((p) => p.id === processId);
    if (!emp || !proc) return;

    onSubmitEvaluation({
      employeeId: emp.employeeId,
      employeeName: emp.employeeName,
      departmentId,
      lineId,
      processId: proc.id,
      processName: proc.name,
      currentLevel,
      targetLevel,
      evaluationType,
      instructor,
      evaluationDate,
      remarks:
        remarks.trim() ||
        `${evaluationType} evaluation scheduled for ${proc.name} (${currentLevel} → ${targetLevel}).`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[95vw] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-navy-900">
                <ClipboardCheck className="h-5 w-5" />
              </div>
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Assign Skill Evaluation
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  Schedule a theory or practical skill evaluation for a specific
                  process.
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Select Employee
                </label>
                <select
                  value={employeeId}
                  onChange={(e) => handleEmployeeChange(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                >
                  {uniqueEmployees.map((emp) => (
                    <option key={emp.employeeId} value={emp.employeeId}>
                      {emp.employeeId} – {emp.employeeName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Select Department
                </label>
                <select
                  value={departmentId}
                  onChange={(e) => handleDepartmentChange(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Select Line
                </label>
                <select
                  value={lineId}
                  onChange={(e) => handleLineChange(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                >
                  {lineOptions.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Select Process
                </label>
                <select
                  value={processId}
                  onChange={(e) => setProcessId(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                >
                  {processOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Current Skill Level
                </label>
                <input
                  type="text"
                  readOnly
                  value={currentLevel}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 font-mono text-xs font-bold text-slate-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Target Skill Level
                </label>
                <select
                  value={targetLevel}
                  onChange={(e) => setTargetLevel(e.target.value as SkillLevel)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                >
                  {SKILL_LEVEL_ORDER.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Evaluation Type
                </label>
                <select
                  value={evaluationType}
                  onChange={(e) =>
                    setEvaluationType(e.target.value as EvaluationType)
                  }
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                >
                  <option value="Theory">Theory</option>
                  <option value="Practical">Practical</option>
                  <option value="Both">Both (Theory &amp; Practical)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Evaluation Date
                </label>
                <input
                  type="date"
                  required
                  value={evaluationDate}
                  onChange={(e) => setEvaluationDate(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Assigned Instructor
                </label>
                <select
                  value={instructor}
                  onChange={(e) => setInstructor(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                >
                  {AUTHORIZED_INSTRUCTORS.map((inst) => (
                    <option key={inst} value={inst}>
                      {inst}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Remarks
                </label>
                <textarea
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Specify station criteria, OJT milestone, or evaluation instructions..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-[11px] text-slate-600">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>
                Assigning an evaluation records it in Skill History as{' '}
                <strong>Scheduled</strong>. Skill level upgrades require
                explicit assessment completion and authorized approval.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Assign Evaluation
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
