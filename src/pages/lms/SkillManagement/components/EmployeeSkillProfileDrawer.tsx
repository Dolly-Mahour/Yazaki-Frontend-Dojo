import * as Dialog from '@radix-ui/react-dialog';
import {
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Layers,
  Mail,
  Phone,
  Plus,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import {
  EMPLOYEE_PROFILE_META,
  getInitials,
  SKILL_LEVEL_CONFIGS,
  SKILL_LEVEL_ORDER,
} from '../mockData';
import type {
  ApprovalStatus,
  ProcessSkillRecord,
  SkillEvaluationHistoryItem,
  SkillStatus,
} from '../types';

export interface SkillHierarchyLookups {
  regionMap: Map<string, string>;
  plantMap: Map<string, string>;
  deptMap: Map<string, string>;
  subDeptMap: Map<string, string>;
  customerMap: Map<string, string>;
  lineMap: Map<string, string>;
  processMap: Map<string, string>;
}

interface EmployeeSkillProfileDrawerProps {
  selectedRecord: ProcessSkillRecord | null;
  allRecords: ProcessSkillRecord[];
  history: SkillEvaluationHistoryItem[];
  lookups: SkillHierarchyLookups;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAssignEvaluation: (record: ProcessSkillRecord) => void;
  onApproveUpgrade: (record: ProcessSkillRecord) => void;
}

const STATUS_BADGE: Record<SkillStatus, string> = {
  Certified: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'In Training': 'border-blue-200 bg-blue-50 text-blue-700',
  'Upgrade Required': 'border-amber-200 bg-amber-50 text-amber-700',
  'Pending Approval': 'border-indigo-200 bg-indigo-50 text-indigo-700',
};

const APPROVAL_BADGE: Record<ApprovalStatus, string> = {
  Approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Pending Approval': 'border-amber-200 bg-amber-50 text-amber-700',
  Scheduled: 'border-blue-200 bg-blue-50 text-blue-700',
  Rejected: 'border-red-200 bg-red-50 text-red-700',
};

export function EmployeeSkillProfileDrawer({
  selectedRecord,
  allRecords,
  history,
  lookups,
  open,
  onOpenChange,
  onAssignEvaluation,
  onApproveUpgrade,
}: EmployeeSkillProfileDrawerProps) {
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedRecord && open) {
      setActiveRecordId(selectedRecord.id);
    }
  }, [selectedRecord, open]);

  if (!selectedRecord) return null;

  const employeeProcesses = allRecords.filter(
    (r) => r.employeeId === selectedRecord.employeeId
  );

  const activeRecord =
    employeeProcesses.find((r) => r.id === activeRecordId) ?? selectedRecord;

  const meta = EMPLOYEE_PROFILE_META[activeRecord.employeeId];
  const employeeHistory = history.filter(
    (h) => h.employeeId === activeRecord.employeeId
  );
  const processHistory = employeeHistory.filter(
    (h) => h.processId === activeRecord.processId
  );

  const currentIdx = SKILL_LEVEL_ORDER.indexOf(activeRecord.currentLevel);
  const ojtPct = Math.min(
    100,
    Math.round(
      (activeRecord.ojtDaysCompleted / activeRecord.ojtDaysRequired) * 100
    )
  );
  const appraisalPct = Math.min(
    100,
    Math.round(
      (activeRecord.appraisalDaysCompleted /
        activeRecord.appraisalDaysRequired) *
        100
    )
  );

  const canApproveUpgrade =
    activeRecord.approvalStatus === 'Pending Approval' &&
    activeRecord.currentLevel !== activeRecord.targetLevel;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/35 backdrop-blur-[1px]" />
        <Dialog.Content className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl focus:outline-none">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
            <div className="flex items-center gap-3.5">
              <div
                className={cn(
                  'flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-xs',
                  activeRecord.avatarColor
                )}
              >
                {getInitials(activeRecord.employeeName)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Dialog.Title className="text-base font-bold text-navy-900">
                    {activeRecord.employeeName}
                  </Dialog.Title>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-navy-900">
                    {activeRecord.employeeId}
                  </span>
                  <span
                    className={cn(
                      'rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                      STATUS_BADGE[activeRecord.skillStatus]
                    )}
                  >
                    {activeRecord.skillStatus}
                  </span>
                </div>
                <Dialog.Description className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{activeRecord.employmentCategory}</span>
                  <span className="text-slate-300">•</span>
                  <span>{activeRecord.skillCategory}</span>
                  <span className="text-slate-300">•</span>
                  <span>Shift {activeRecord.shift}</span>
                </Dialog.Description>
              </div>
            </div>

            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close skill profile"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Process Switcher (Multi-process Skill Support) */}
          <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <Layers className="h-3.5 w-3.5" />
                Processes ({employeeProcesses.length}):
              </span>
              {employeeProcesses.map((procRec) => {
                const isActive = procRec.id === activeRecord.id;
                const procName =
                  lookups.processMap.get(procRec.processId) ??
                  procRec.processId;
                return (
                  <button
                    key={procRec.id}
                    type="button"
                    onClick={() => setActiveRecordId(procRec.id)}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all',
                      isActive
                        ? 'border-navy-900 bg-navy-900 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    )}
                  >
                    <span>{procName}</span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.2 text-[10px] font-bold',
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-navy-900'
                      )}
                    >
                      {procRec.currentLevel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {/* Employee Basic Info */}
            {meta && (
              <div className="rounded-xl border border-slate-200/90 p-4">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Employee Information
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span className="truncate">{meta.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <span>{meta.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      Joined:{' '}
                      <strong className="text-navy-900">
                        {meta.joiningDate}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      Supervisor:{' '}
                      <strong className="text-navy-900">
                        {meta.supervisor}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Assigned Department, Line & Process */}
            <div className="rounded-xl border border-slate-200/90 p-4">
              <div className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-navy-900" />
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Process Assignment &amp; Competency Target
                </h3>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-[11px] text-slate-400">Plant</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {lookups.plantMap.get(activeRecord.plantId) ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Department</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {lookups.deptMap.get(activeRecord.departmentId) ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Customer</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {lookups.customerMap.get(activeRecord.customerId) ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Line</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {lookups.lineMap.get(activeRecord.lineId) ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Process</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {lookups.processMap.get(activeRecord.processId) ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">
                    Current / Target Level
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span
                      className={cn(
                        'rounded-full border px-2 py-0.5 text-[11px] font-bold',
                        SKILL_LEVEL_CONFIGS[activeRecord.currentLevel]
                          .badgeClass
                      )}
                    >
                      {activeRecord.currentLevel}
                    </span>
                    <span className="text-slate-400">→</span>
                    <span
                      className={cn(
                        'rounded-full border px-2 py-0.5 text-[11px] font-bold',
                        SKILL_LEVEL_CONFIGS[activeRecord.targetLevel].badgeClass
                      )}
                    >
                      {activeRecord.targetLevel}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Skill Progression Timeline (L0 -> L1 -> L2 -> L3) */}
            <div className="rounded-xl border border-slate-200/90 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-navy-900" />
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Skill Level Progression Timeline
                  </h3>
                </div>
                <span
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                    APPROVAL_BADGE[activeRecord.approvalStatus]
                  )}
                >
                  {activeRecord.approvalStatus}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2">
                {SKILL_LEVEL_ORDER.map((lvl, idx) => {
                  const cfg = SKILL_LEVEL_CONFIGS[lvl];
                  const achieved = idx <= currentIdx;
                  const isCurrent = idx === currentIdx;
                  return (
                    <div
                      key={lvl}
                      className={cn(
                        'rounded-xl border p-2.5 text-center transition-all',
                        isCurrent
                          ? 'border-navy-900 bg-slate-50 ring-1 ring-navy-900/15'
                          : achieved
                            ? 'border-emerald-200 bg-emerald-50/50'
                            : 'border-slate-200 bg-white opacity-70'
                      )}
                    >
                      <div className="flex items-center justify-center gap-1">
                        {achieved && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        )}
                        <span className="text-xs font-extrabold text-navy-900">
                          {lvl}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] leading-tight text-slate-500">
                        {cfg.title}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* OJT & 6-Day Appraisal Bars */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-navy-900">
                      15-Day OJT (L1 → L2)
                    </span>
                    <span className="font-mono font-semibold text-slate-600">
                      {activeRecord.ojtDaysCompleted}/
                      {activeRecord.ojtDaysRequired} days
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${ojtPct}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-navy-900">
                      6-Day Appraisal (L2 → L3)
                    </span>
                    <span className="font-mono font-semibold text-slate-600">
                      {activeRecord.appraisalDaysCompleted}/
                      {activeRecord.appraisalDaysRequired} days
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{ width: `${appraisalPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {canApproveUpgrade && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-indigo-200 bg-indigo-50/60 px-3.5 py-2.5 text-xs">
                  <span className="text-indigo-900">
                    Pending authorized approval to upgrade from{' '}
                    <strong>{activeRecord.currentLevel}</strong> to{' '}
                    <strong>{activeRecord.targetLevel}</strong>.
                  </span>
                  <Button
                    variant="navy"
                    size="sm"
                    leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                    onClick={() => onApproveUpgrade(activeRecord)}
                  >
                    Approve Level Upgrade
                  </Button>
                </div>
              )}
            </div>

            {/* Certification & Operator Licence */}
            <div className="rounded-xl border border-slate-200/90 p-4">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-navy-900" />
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Certification &amp; Operator Licence
                </h3>
              </div>

              {activeRecord.operatorLicenseNumber ? (
                <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                  <div>
                    <p className="text-[11px] text-slate-400">Certificate No.</p>
                    <p className="mt-0.5 font-mono font-semibold text-navy-900">
                      {activeRecord.certificationNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Certified Date</p>
                    <p className="mt-0.5 font-semibold text-navy-900">
                      {activeRecord.certificationDate}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">
                      Operator Licence
                    </p>
                    <p className="mt-0.5 font-mono font-semibold text-emerald-700">
                      {activeRecord.operatorLicenseNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Valid Till</p>
                    <p className="mt-0.5 font-semibold text-navy-900">
                      {activeRecord.operatorLicenseValidTill}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-2.5 text-xs text-slate-500">
                  No operator licence issued for this process yet. Operator
                  licences are granted upon L3 appraisal completion and
                  instructor approval.
                </p>
              )}
            </div>

            {/* Previous Skill Evaluations */}
            <div className="rounded-xl border border-slate-200/90 p-4">
              <div className="flex items-center gap-1.5">
                <ClipboardCheck className="h-3.5 w-3.5 text-navy-900" />
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Skill Evaluations ({processHistory.length} for this process)
                </h3>
              </div>
              {processHistory.length === 0 ? (
                <p className="mt-2.5 text-xs text-slate-500">
                  No evaluations recorded for this process yet.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {processHistory.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-semibold text-navy-900">
                          <span>
                            {item.previousLevel} → {item.newLevel}
                          </span>
                          <span className="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600">
                            {item.evaluationType}
                          </span>
                        </div>
                        <span
                          className={cn(
                            'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                            APPROVAL_BADGE[item.approvalStatus]
                          )}
                        >
                          {item.approvalStatus}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {item.evaluationDate} • Evaluated by {item.evaluatedBy}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-600">
                        {item.remarks}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Training History */}
            {meta && meta.trainingHistory.length > 0 && (
              <div className="rounded-xl border border-slate-200/90 p-4">
                <div className="flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5 text-navy-900" />
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Training History
                  </h3>
                </div>
                <div className="mt-3 space-y-2">
                  {meta.trainingHistory.map((tr) => (
                    <div
                      key={tr.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-navy-900">
                          {tr.moduleName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {tr.completedDate} • Instructor: {tr.instructor}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-navy-900">
                          {tr.score}%
                        </span>
                        <span
                          className={cn(
                            'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                            tr.status === 'Completed'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-blue-200 bg-blue-50 text-blue-700'
                          )}
                        >
                          {tr.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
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
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => {
                onOpenChange(false);
                onAssignEvaluation(activeRecord);
              }}
            >
              Assign Skill Evaluation
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
