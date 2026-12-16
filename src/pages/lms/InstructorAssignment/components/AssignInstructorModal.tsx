import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertTriangle,
  Eye,
  GraduationCap,
  Info,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import { INITIAL_HIERARCHY_DATA } from '../../RegionalHierarchy/mockData';
import type {
  InstructorAssignmentRecord,
  InstructorRecord,
  SharedBatchInfo,
  SharedTrainingStage,
} from '../../shared/types';

interface AssignInstructorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  instructors: InstructorRecord[];
  assignments: InstructorAssignmentRecord[];
  batches: SharedBatchInfo[];
  prefillInstructorId?: string | null;
  onConfirm: (
    payload: Omit<InstructorAssignmentRecord, 'id' | 'assignmentId' | 'status'>
  ) => void;
}

const TRAINING_STAGES: SharedTrainingStage[] = [
  '3-Day Foundation Training',
  '8-Day Safety & Quality Training',
  '15-Day OJT Supervision',
  '6-Day Appraisal',
];

export function AssignInstructorModal({
  open,
  onOpenChange,
  instructors,
  assignments,
  batches,
  prefillInstructorId,
  onConfirm,
}: AssignInstructorModalProps) {
  const { regionalUnits, plants, departments } = INITIAL_HIERARCHY_DATA;

  const [instructorId, setInstructorId] = useState(
    instructors[0]?.instructorId ?? ''
  );
  const [regionalUnitId, setRegionalUnitId] = useState('reg-north');
  const [plantId, setPlantId] = useState('plt-gujarat');
  const [departmentId, setDepartmentId] = useState('dept-gj-prod');
  const [trainingStage, setTrainingStage] = useState<SharedTrainingStage>(
    '3-Day Foundation Training'
  );
  const [batchCode, setBatchCode] = useState(batches[0]?.batchCode ?? '');
  const [courseModule, setCourseModule] = useState(
    'Mandatory Day 1–3 Foundation Induction'
  );
  const [startDate, setStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [endDate, setEndDate] = useState('2026-12-20');
  const [shift, setShift] = useState<'A' | 'B' | 'C'>('A');
  const [remarks, setRemarks] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    if (!open) return;
    const targetInst =
      instructors.find((i) => i.instructorId === prefillInstructorId) ??
      instructors[0];
    if (targetInst) {
      setInstructorId(targetInst.instructorId);
      setRegionalUnitId(targetInst.regionalUnitId);
      setPlantId(targetInst.plantId);
      setDepartmentId(targetInst.departmentId);
    }
    setPreviewMode(false);
    setRemarks('');
  }, [open, prefillInstructorId, instructors]);

  const selectedInstructor = useMemo(
    () => instructors.find((i) => i.instructorId === instructorId) ?? null,
    [instructors, instructorId]
  );

  const selectedBatch = useMemo(
    () => batches.find((b) => b.batchCode === batchCode) ?? batches[0],
    [batches, batchCode]
  );

  const activeForInstructor = useMemo(
    () =>
      assignments.filter(
        (a) => a.instructorId === instructorId && a.status === 'Active'
      ),
    [assignments, instructorId]
  );

  const activeTraineesCount = activeForInstructor.reduce(
    (sum, a) => sum + a.batchSize,
    0
  );
  const availableCapacity = Math.max(
    0,
    (selectedInstructor?.maxCapacityBatches ?? 2) - activeForInstructor.length
  );

  // Grade & capacity eligibility checks (without inventing undocumented Grade 1/2 rules)
  const isCapacityFull = availableCapacity <= 0;
  const isGrade2RestrictedStage =
    selectedInstructor?.grade === 'Grade 2' &&
    (trainingStage === '6-Day Appraisal' ||
      trainingStage === '8-Day Safety & Quality Training');

  const plantOptions = useMemo(
    () => plants.filter((p) => p.regionalUnitId === regionalUnitId),
    [plants, regionalUnitId]
  );
  const deptOptions = useMemo(
    () => departments.filter((d) => d.plantId === plantId),
    [departments, plantId]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedInstructor || !selectedBatch || isCapacityFull) return;

    onConfirm({
      instructorId: selectedInstructor.instructorId,
      batchCode: selectedBatch.batchCode,
      batchSize: selectedBatch.size,
      regionalUnitId,
      plantId,
      departmentId,
      trainingStage,
      courseModule: courseModule.trim() || trainingStage,
      startDate,
      endDate,
      shift,
      remarks: remarks.trim() || 'Assigned via DOJO Instructor Assignment.',
    });
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-navy-900">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Assign Instructor to Batch / Stage
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  Link a qualified DOJO instructor to a training batch and stage.
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* 1-3: Instructor Selection */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    1. Select Instructor
                  </label>
                  <select
                    value={instructorId}
                    onChange={(e) => {
                      const next = instructors.find(
                        (i) => i.instructorId === e.target.value
                      );
                      setInstructorId(e.target.value);
                      if (next) {
                        setRegionalUnitId(next.regionalUnitId);
                        setPlantId(next.plantId);
                        setDepartmentId(next.departmentId);
                      }
                    }}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {instructors.map((inst) => (
                      <option key={inst.instructorId} value={inst.instructorId}>
                        {inst.instructorId} — {inst.name} ({inst.grade})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                    2. Instructor ID
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={selectedInstructor?.instructorId ?? ''}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 font-mono text-xs font-bold text-slate-700"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                    3. Instructor Grade
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={selectedInstructor?.grade ?? ''}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 text-xs font-bold text-navy-900"
                  />
                </div>
              </div>

              {/* Instructor Availability & Grade Eligibility Panel */}
              {selectedInstructor && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Instructor Availability &amp; Grade Check
                    </span>
                    <span
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                        isCapacityFull
                          ? 'border-red-200 bg-red-50 text-brand-700'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      )}
                    >
                      {isCapacityFull
                        ? 'Fully Assigned (0 slots)'
                        : `${availableCapacity} Batch Slot(s) Available`}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
                    <div>
                      <p className="text-[10px] text-slate-400">
                        Active Assignments
                      </p>
                      <p className="font-bold text-navy-900">
                        {activeForInstructor.length}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">
                        Active Trainees
                      </p>
                      <p className="font-bold text-navy-900">
                        {activeTraineesCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">
                        Available Capacity
                      </p>
                      <p className="font-bold text-navy-900">
                        {availableCapacity} /{' '}
                        {selectedInstructor.maxCapacityBatches}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Grade</p>
                      <p className="font-bold text-navy-900">
                        {selectedInstructor.grade}
                      </p>
                    </div>
                  </div>

                  {isCapacityFull && (
                    <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2 text-[11px] text-brand-700">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>
                        {selectedInstructor.name} is currently at full batch
                        capacity ({activeForInstructor.length}/
                        {selectedInstructor.maxCapacityBatches}). End or reassign
                        an existing batch before assigning another.
                      </span>
                    </div>
                  )}

                  {isGrade2RestrictedStage && (
                    <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>
                        <strong>Grade 2 Eligibility Notice:</strong> Detailed
                        Grade 1 vs Grade 2 privileges for{' '}
                        <strong>{trainingStage}</strong> require client
                        confirmation. Verify authorisation before confirming.
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* 4-13: Scope, Stage, Batch & Period */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    4. Regional Unit
                  </label>
                  <select
                    value={regionalUnitId}
                    onChange={(e) => {
                      setRegionalUnitId(e.target.value);
                      const p = plants.find(
                        (x) => x.regionalUnitId === e.target.value
                      );
                      setPlantId(p?.id ?? '');
                    }}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {regionalUnits.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    5. Plant
                  </label>
                  <select
                    value={plantId}
                    onChange={(e) => {
                      setPlantId(e.target.value);
                      const d = departments.find(
                        (x) => x.plantId === e.target.value
                      );
                      setDepartmentId(d?.id ?? '');
                    }}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {plantOptions.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    6. Department
                  </label>
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {deptOptions.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    7. Training Stage
                  </label>
                  <select
                    value={trainingStage}
                    onChange={(e) => {
                      const nextStage = e.target.value as SharedTrainingStage;
                      setTrainingStage(nextStage);
                      setCourseModule(nextStage);
                    }}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {TRAINING_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    8. Select Batch
                  </label>
                  <select
                    value={batchCode}
                    onChange={(e) => setBatchCode(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {batches.map((b) => (
                      <option key={b.batchCode} value={b.batchCode}>
                        {b.batchCode} ({b.size} trainees)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    9. Course / Training Module
                  </label>
                  <input
                    type="text"
                    required
                    value={courseModule}
                    onChange={(e) => setCourseModule(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    10. Assignment Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    11. Assignment End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    12. Session / Shift
                  </label>
                  <select
                    value={shift}
                    onChange={(e) =>
                      setShift(e.target.value as 'A' | 'B' | 'C')
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    <option value="A">Shift A</option>
                    <option value="B">Shift B</option>
                    <option value="C">Shift C</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    13. Remarks
                  </label>
                  <textarea
                    rows={2}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Notes regarding assessment coverage or shift handover..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {previewMode && selectedInstructor && selectedBatch && (
                <div className="rounded-xl border border-navy-700/20 bg-slate-50 p-4 text-xs">
                  <p className="font-bold text-navy-900">Assignment Preview</p>
                  <p className="mt-1 text-slate-600">
                    Assigning <strong>{selectedInstructor.name}</strong> (
                    {selectedInstructor.grade}) to{' '}
                    <strong>{selectedBatch.batchCode}</strong> ({selectedBatch.size}{' '}
                    trainees) for <strong>{trainingStage}</strong> ({startDate}{' '}
                    to {endDate}, Shift {shift}).
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                variant="navy"
                size="sm"
                leftIcon={<Eye className="h-3.5 w-3.5" />}
                onClick={() => setPreviewMode((p) => !p)}
              >
                {previewMode ? 'Hide Preview' : 'Preview Assignment'}
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isCapacityFull}
              >
                Confirm Assignment
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
