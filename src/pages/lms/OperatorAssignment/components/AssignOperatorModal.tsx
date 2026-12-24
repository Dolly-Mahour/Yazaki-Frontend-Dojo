import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import { INITIAL_HIERARCHY_DATA } from '../../RegionalHierarchy/mockData';
import type { OperatorRecord } from '../../shared/types';

interface AssignOperatorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  operators: OperatorRecord[];
  prefillOperator: OperatorRecord | null;
  onConfirmAssignment: (payload: {
    employeeId: string;
    regionalUnitId: string;
    plantId: string;
    departmentId: string;
    subDepartmentId: string;
    customerId: string;
    lineId: string;
    processId: string;
    workstation: string;
    shift: 'A' | 'General' | 'B' | 'C';
    startDate: string;
    supervisor: string;
    reason: string;
    previousDeptLineProcess: string;
    newDeptLineProcess: string;
  }) => void;
}

export function AssignOperatorModal({
  open,
  onOpenChange,
  operators,
  prefillOperator,
  onConfirmAssignment,
}: AssignOperatorModalProps) {
  const {
    regionalUnits,
    plants,
    departments,
    subDepartments,
    customers,
    lines,
    processes,
  } = INITIAL_HIERARCHY_DATA;

  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [regionalUnitId, setRegionalUnitId] = useState('reg-north');
  const [plantId, setPlantId] = useState('plt-gujarat');
  const [departmentId, setDepartmentId] = useState('dept-gj-prod');
  const [subDepartmentId, setSubDepartmentId] = useState('sub-gj-asm');
  const [customerId, setCustomerId] = useState('cust-maruti');
  const [lineId, setLineId] = useState('line-gj-1');
  const [processId, setProcessId] = useState('proc-1');
  const [workstation, setWorkstation] = useState('WS-GJ-A1-07');
  const [shift, setShift] = useState<'A' | 'General' | 'B' | 'C'>('A');
  const [startDate, setStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [supervisor, setSupervisor] = useState('Mahesh Solanki');
  const [remarks, setRemarks] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  const selectedOperator = useMemo(
    () => operators.find((o) => o.employeeId === selectedEmpId) ?? null,
    [operators, selectedEmpId]
  );

  const applyOperatorDefaults = (op: OperatorRecord) => {
    setSelectedEmpId(op.employeeId);
    setRegionalUnitId(op.regionalUnitId);
    setPlantId(op.plantId);
    setDepartmentId(op.departmentId);
    setSubDepartmentId(op.subDepartmentId);
    setCustomerId(op.customerId);
    setLineId(op.lineId);
    setProcessId(op.processId);
    setWorkstation(
      op.workstation.startsWith('WS-') ? op.workstation : 'WS-LINE-01'
    );
    setShift(op.shift);
    setSupervisor(op.supervisor);
    setRemarks('');
    setPreviewMode(false);
  };

  useEffect(() => {
    if (!open) return;
    if (prefillOperator) {
      applyOperatorDefaults(prefillOperator);
    } else if (operators[0]) {
      applyOperatorDefaults(operators[0]);
    }
  }, [open, prefillOperator, operators]);

  const plantOpts = useMemo(
    () => plants.filter((p) => p.regionalUnitId === regionalUnitId),
    [plants, regionalUnitId]
  );
  const deptOpts = useMemo(
    () => departments.filter((d) => d.plantId === plantId),
    [departments, plantId]
  );
  const subDeptOpts = useMemo(
    () => subDepartments.filter((s) => s.departmentId === departmentId),
    [subDepartments, departmentId]
  );
  const lineOpts = useMemo(
    () => lines.filter((l) => l.subDepartmentId === subDepartmentId),
    [lines, subDepartmentId]
  );
  const processOpts = useMemo(
    () => processes.filter((p) => p.lineId === lineId),
    [processes, lineId]
  );

  const processMap = useMemo(
    () => new Map(processes.map((p) => [p.id, p.name])),
    [processes]
  );
  const deptMap = useMemo(
    () => new Map(departments.map((d) => [d.id, d.name])),
    [departments]
  );
  const lineMap = useMemo(
    () => new Map(lines.map((l) => [l.id, l.name])),
    [lines]
  );

  // Process-specific eligibility check
  const eligibility = useMemo(() => {
    if (!selectedOperator) {
      return {
        canAssign: false,
        reason: 'Select an employee to evaluate eligibility.',
        matchedQual: null,
      };
    }

    if (
      selectedOperator.employmentStatus === 'Inactive' ||
      selectedOperator.employmentStatus === 'On Hold'
    ) {
      return {
        canAssign: false,
        reason: `Deployment blocked: Employee status is "${selectedOperator.employmentStatus}". Inactive or on-hold employees cannot be deployed.`,
        matchedQual: null,
      };
    }

    if (selectedOperator.employmentStatus === 'Under OJT') {
      return {
        canAssign: false,
        reason:
          'Deployment blocked: Employee is still Under OJT and has not completed required appraisal & operator licence certification.',
        matchedQual: null,
      };
    }

    const matchedQual = selectedOperator.qualifications.find(
      (q) => q.processId === processId
    );

    if (!matchedQual || matchedQual.licenceStatus !== 'Certified') {
      const targetName = processMap.get(processId) ?? 'selected process';
      const licensedList = selectedOperator.qualifications
        .filter((q) => q.licenceStatus === 'Certified')
        .map((q) => processMap.get(q.processId) ?? q.processId);

      return {
        canAssign: false,
        reason: `Qualification mismatch: ${selectedOperator.fullName} does not hold a Certified Operator Licence for "${targetName}".${
          licensedList.length > 0
            ? ` Licensed only for: ${licensedList.join(', ')}.`
            : ' No certified process licence on record.'
        }`,
        matchedQual: matchedQual ?? null,
      };
    }

    return {
      canAssign: true,
      reason: `Eligible: Valid Certified Operator Licence (${matchedQual.licenceNumber ?? 'Certified'}) verified for ${processMap.get(processId) ?? 'target process'}.`,
      matchedQual,
    };
  }, [selectedOperator, processId, processMap]);

  const handleRegionChange = (nextReg: string) => {
    setRegionalUnitId(nextReg);
    const p = plants.find((x) => x.regionalUnitId === nextReg);
    const pid = p?.id ?? '';
    setPlantId(pid);
    const d = departments.find((x) => x.plantId === pid);
    const did = d?.id ?? '';
    setDepartmentId(did);
    const s = subDepartments.find((x) => x.departmentId === did);
    const sid = s?.id ?? '';
    setSubDepartmentId(sid);
    const l = lines.find((x) => x.subDepartmentId === sid);
    const lid = l?.id ?? '';
    setLineId(lid);
    const pr = processes.find((x) => x.lineId === lid);
    setProcessId(pr?.id ?? '');
  };

  const handlePlantChange = (nextPlant: string) => {
    setPlantId(nextPlant);
    const d = departments.find((x) => x.plantId === nextPlant);
    const did = d?.id ?? '';
    setDepartmentId(did);
    const s = subDepartments.find((x) => x.departmentId === did);
    const sid = s?.id ?? '';
    setSubDepartmentId(sid);
    const l = lines.find((x) => x.subDepartmentId === sid);
    const lid = l?.id ?? '';
    setLineId(lid);
    const pr = processes.find((x) => x.lineId === lid);
    setProcessId(pr?.id ?? '');
  };

  const handleDeptChange = (nextDept: string) => {
    setDepartmentId(nextDept);
    const s = subDepartments.find((x) => x.departmentId === nextDept);
    const sid = s?.id ?? '';
    setSubDepartmentId(sid);
    const l = lines.find((x) => x.subDepartmentId === sid);
    const lid = l?.id ?? '';
    setLineId(lid);
    const pr = processes.find((x) => x.lineId === lid);
    setProcessId(pr?.id ?? '');
  };

  const handleSubDeptChange = (nextSub: string) => {
    setSubDepartmentId(nextSub);
    const l = lines.find((x) => x.subDepartmentId === nextSub);
    const lid = l?.id ?? '';
    setLineId(lid);
    const pr = processes.find((x) => x.lineId === lid);
    setProcessId(pr?.id ?? '');
  };

  const handleLineChange = (nextLine: string) => {
    setLineId(nextLine);
    const pr = processes.find((x) => x.lineId === nextLine);
    setProcessId(pr?.id ?? '');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedOperator || !eligibility.canAssign) return;

    const prevStr = `${deptMap.get(selectedOperator.departmentId) ?? '—'} / ${
      lineMap.get(selectedOperator.lineId) ?? '—'
    } / ${processMap.get(selectedOperator.processId) ?? '—'}`;
    const nextStr = `${deptMap.get(departmentId) ?? '—'} / ${
      lineMap.get(lineId) ?? '—'
    } / ${processMap.get(processId) ?? '—'}`;

    onConfirmAssignment({
      employeeId: selectedOperator.employeeId,
      regionalUnitId,
      plantId,
      departmentId,
      subDepartmentId,
      customerId,
      lineId,
      processId,
      workstation: workstation.trim() || 'WS-01',
      shift,
      startDate,
      supervisor: supervisor.trim() || 'Line Supervisor',
      reason: remarks.trim() || 'Qualified operator process deployment.',
      previousDeptLineProcess: prevStr,
      newDeptLineProcess: nextStr,
    });
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl focus:outline-none">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-navy-900">
                <UserCheck className="h-5 w-5" />
              </div>
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Assign / Reassign Operator
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  Process-specific qualification and operator licence are
                  verified before deployment.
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

          {/* Scrollable Form */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* 1-3: Employee Selection */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    1. Select Employee
                  </label>
                  <select
                    value={selectedEmpId}
                    onChange={(e) => {
                      const found = operators.find(
                        (o) => o.employeeId === e.target.value
                      );
                      if (found) applyOperatorDefaults(found);
                    }}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {operators.map((op) => (
                      <option key={op.employeeId} value={op.employeeId}>
                        {op.employeeId} — {op.fullName} ({op.employmentStatus} ·{' '}
                        {op.overallSkillLevel})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                    2. Employee ID
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={selectedOperator?.employeeId ?? ''}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 font-mono text-xs font-bold text-slate-700"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                    3. Employee Name
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={selectedOperator?.fullName ?? ''}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-700"
                  />
                </div>
              </div>

              {/* Compact Eligibility Panel */}
              {selectedOperator && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Employee Qualification &amp; Licence Eligibility
                    </span>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                        eligibility.canAssign
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-red-200 bg-red-50 text-brand-700'
                      )}
                    >
                      {eligibility.canAssign ? (
                        <ShieldCheck className="h-3 w-3" />
                      ) : (
                        <ShieldAlert className="h-3 w-3" />
                      )}
                      {eligibility.canAssign
                        ? 'Eligible for Target Process'
                        : 'Blocked — Not Qualified'}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-3">
                    <div>
                      <p className="text-[10px] text-slate-400">
                        Current Skill Level
                      </p>
                      <p className="font-bold text-navy-900">
                        {selectedOperator.overallSkillLevel}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">
                        Employment Status
                      </p>
                      <p className="font-bold text-navy-900">
                        {selectedOperator.employmentStatus}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">OJT Status</p>
                      <p className="font-semibold text-navy-900">
                        {selectedOperator.ojtStatus}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">
                        Appraisal Status
                      </p>
                      <p className="font-semibold text-navy-900">
                        {selectedOperator.appraisalStatus}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">
                        Licensed Process(es)
                      </p>
                      <p className="font-semibold text-navy-900">
                        {selectedOperator.qualifications.filter(
                          (q) => q.licenceStatus === 'Certified'
                        ).length > 0
                          ? selectedOperator.qualifications
                              .filter((q) => q.licenceStatus === 'Certified')
                              .map(
                                (q) => processMap.get(q.processId) ?? q.processId
                              )
                              .join(', ')
                          : 'None Certified'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">
                        Licence Validity
                      </p>
                      <p className="font-semibold text-navy-900">
                        {eligibility.matchedQual?.validTill ??
                          'Pending confirmation'}
                      </p>
                    </div>
                  </div>

                  <div
                    className={cn(
                      'mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-[11px]',
                      eligibility.canAssign
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                        : 'border-red-200 bg-red-50/70 text-brand-700'
                    )}
                  >
                    {eligibility.canAssign ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{eligibility.reason}</span>
                  </div>
                </div>
              )}

              {/* 4-10: Target Plant / Line / Process */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    4. Regional Unit
                  </label>
                  <select
                    value={regionalUnitId}
                    onChange={(e) => handleRegionChange(e.target.value)}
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
                    onChange={(e) => handlePlantChange(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {plantOpts.map((p) => (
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
                    onChange={(e) => handleDeptChange(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {deptOpts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    7. Sub-department
                  </label>
                  <select
                    value={subDepartmentId}
                    onChange={(e) => handleSubDeptChange(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {subDeptOpts.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    8. Customer
                  </label>
                  <select
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    9. Line
                  </label>
                  <select
                    value={lineId}
                    onChange={(e) => handleLineChange(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {lineOpts.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    10. Target Process (Validated Against Operator Licence)
                  </label>
                  <select
                    value={processId}
                    onChange={(e) => setProcessId(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {processOpts.map((pr) => (
                      <option key={pr.id} value={pr.id}>
                        {pr.name} ({pr.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    11. Workstation / Machine
                  </label>
                  <input
                    type="text"
                    required
                    value={workstation}
                    onChange={(e) => setWorkstation(e.target.value)}
                    placeholder="e.g. WS-GJ-A1-07"
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 font-mono text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    12. Shift (A / General / B / C)
                  </label>
                  <select
                    value={shift}
                    onChange={(e) =>
                      setShift(e.target.value as 'A' | 'General' | 'B' | 'C')
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    <option value="A">A</option>
                    <option value="General">General</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    13. Assignment Start Date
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
                    14. Assigned Supervisor
                  </label>
                  <input
                    type="text"
                    required
                    value={supervisor}
                    onChange={(e) => setSupervisor(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    15. Remarks / Reassignment Reason
                  </label>
                  <textarea
                    rows={2}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Reason for line deployment or shift change..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Preview Box */}
              {previewMode && selectedOperator && (
                <div className="rounded-xl border border-navy-700/20 bg-slate-50 p-4 text-xs">
                  <p className="font-bold text-navy-900">Assignment Preview</p>
                  <p className="mt-1 text-slate-600">
                    Deploying <strong>{selectedOperator.fullName}</strong> (
                    {selectedOperator.employeeId}) to{' '}
                    <strong>{processMap.get(processId)}</strong> on{' '}
                    <strong>{lineMap.get(lineId)}</strong> · Workstation{' '}
                    <strong className="font-mono">{workstation}</strong> · Shift{' '}
                    <strong>{shift}</strong> starting{' '}
                    <strong>{startDate}</strong>.
                  </p>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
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
                disabled={!eligibility.canAssign}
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
