import * as Dialog from '@radix-ui/react-dialog';
import { Link2, UserCog, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Button } from '../../../../components/ui/Button';
import { INITIAL_HIERARCHY_DATA } from '../../RegionalHierarchy/mockData';
import {
  EMPLOYEE_STATUSES,
  LICENSE_STATUSES,
  SHIFTS,
  SKILL_LEVELS,
} from '../mockData';
import type {
  EmployeeRecord,
  EmployeeStatus,
  OperatorLicenseStatus,
  ShiftCode,
  SkillLevel,
} from '../types';

interface EmployeeEditModalProps {
  employee: EmployeeRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (updated: EmployeeRecord) => void;
}

export function EmployeeEditModal({
  employee,
  open,
  onOpenChange,
  onSave,
}: EmployeeEditModalProps) {
  const {
    regionalUnits,
    plants,
    departments,
    subDepartments,
    lines,
    processes,
  } = INITIAL_HIERARCHY_DATA;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [supervisorName, setSupervisorName] = useState('');
  const [regionalUnitId, setRegionalUnitId] = useState('');
  const [plantId, setPlantId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [subDepartmentId, setSubDepartmentId] = useState('');
  const [lineId, setLineId] = useState('');
  const [processId, setProcessId] = useState('');
  const [shift, setShift] = useState<ShiftCode>('Shift A');
  const [skillLevel, setSkillLevel] = useState<SkillLevel>('L0');
  const [operatorLicenseStatus, setOperatorLicenseStatus] =
    useState<OperatorLicenseStatus>('Not Issued');
  const [operatorLicenseNumber, setOperatorLicenseNumber] = useState('');
  const [status, setStatus] = useState<EmployeeStatus>('Active');

  useEffect(() => {
    if (!employee || !open) return;
    setFullName(employee.fullName);
    setEmail(employee.email);
    setMobileNumber(employee.mobileNumber);
    setSupervisorName(employee.supervisorName);
    setRegionalUnitId(employee.regionalUnitId);
    setPlantId(employee.plantId);
    setDepartmentId(employee.departmentId);
    setSubDepartmentId(employee.subDepartmentId);
    setLineId(employee.lineId);
    setProcessId(employee.processId);
    setShift(employee.shift);
    setSkillLevel(employee.skillLevel);
    setOperatorLicenseStatus(employee.operatorLicenseStatus);
    setOperatorLicenseNumber(employee.operatorLicenseNumber ?? '');
    setStatus(employee.status);
  }, [employee, open]);

  const plantOptions = useMemo(
    () => plants.filter((p) => p.regionalUnitId === regionalUnitId),
    [plants, regionalUnitId]
  );

  const deptOptions = useMemo(
    () => departments.filter((d) => d.plantId === plantId),
    [departments, plantId]
  );

  const subDeptOptions = useMemo(
    () => subDepartments.filter((s) => s.departmentId === departmentId),
    [subDepartments, departmentId]
  );

  const lineOptions = useMemo(
    () => lines.filter((l) => l.subDepartmentId === subDepartmentId),
    [lines, subDepartmentId]
  );

  const processOptions = useMemo(
    () => processes.filter((pr) => pr.lineId === lineId),
    [processes, lineId]
  );

  const handleRegionChange = (nextRegionId: string) => {
    setRegionalUnitId(nextRegionId);
    const nextPlant = plants.find((p) => p.regionalUnitId === nextRegionId);
    const nextPlantId = nextPlant?.id ?? '';
    setPlantId(nextPlantId);
    const nextDept = departments.find((d) => d.plantId === nextPlantId);
    const nextDeptId = nextDept?.id ?? '';
    setDepartmentId(nextDeptId);
    const nextSub = subDepartments.find((s) => s.departmentId === nextDeptId);
    const nextSubId = nextSub?.id ?? '';
    setSubDepartmentId(nextSubId);
    const nextLine = lines.find((l) => l.subDepartmentId === nextSubId);
    const nextLineId = nextLine?.id ?? '';
    setLineId(nextLineId);
    const nextProc = processes.find((pr) => pr.lineId === nextLineId);
    setProcessId(nextProc?.id ?? '');
  };

  const handlePlantChange = (nextPlantId: string) => {
    setPlantId(nextPlantId);
    const nextDept = departments.find((d) => d.plantId === nextPlantId);
    const nextDeptId = nextDept?.id ?? '';
    setDepartmentId(nextDeptId);
    const nextSub = subDepartments.find((s) => s.departmentId === nextDeptId);
    const nextSubId = nextSub?.id ?? '';
    setSubDepartmentId(nextSubId);
    const nextLine = lines.find((l) => l.subDepartmentId === nextSubId);
    const nextLineId = nextLine?.id ?? '';
    setLineId(nextLineId);
    const nextProc = processes.find((pr) => pr.lineId === nextLineId);
    setProcessId(nextProc?.id ?? '');
  };

  const handleDepartmentChange = (nextDeptId: string) => {
    setDepartmentId(nextDeptId);
    const nextSub = subDepartments.find((s) => s.departmentId === nextDeptId);
    const nextSubId = nextSub?.id ?? '';
    setSubDepartmentId(nextSubId);
    const nextLine = lines.find((l) => l.subDepartmentId === nextSubId);
    const nextLineId = nextLine?.id ?? '';
    setLineId(nextLineId);
    const nextProc = processes.find((pr) => pr.lineId === nextLineId);
    setProcessId(nextProc?.id ?? '');
  };

  const handleSubDepartmentChange = (nextSubId: string) => {
    setSubDepartmentId(nextSubId);
    const nextLine = lines.find((l) => l.subDepartmentId === nextSubId);
    const nextLineId = nextLine?.id ?? '';
    setLineId(nextLineId);
    const nextProc = processes.find((pr) => pr.lineId === nextLineId);
    setProcessId(nextProc?.id ?? '');
  };

  const handleLineChange = (nextLineId: string) => {
    setLineId(nextLineId);
    const nextProc = processes.find((pr) => pr.lineId === nextLineId);
    setProcessId(nextProc?.id ?? '');
  };

  if (!employee) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;

    onSave({
      ...employee,
      fullName: fullName.trim(),
      email: email.trim(),
      mobileNumber: mobileNumber.trim(),
      supervisorName: supervisorName.trim(),
      regionalUnitId,
      plantId,
      departmentId,
      subDepartmentId,
      lineId,
      processId,
      shift,
      skillLevel,
      operatorLicenseStatus,
      operatorLicenseNumber:
        operatorLicenseStatus === 'Certified'
          ? operatorLicenseNumber.trim() || `OP-LIC-${Date.now().toString().slice(-4)}`
          : undefined,
      status,
      lastUpdated: new Date().toISOString().slice(0, 10),
    });
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[95vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-navy-900">
                <UserCog className="h-5 w-5" />
              </div>
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Update Employee Record
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  Update employee profile, work assignment, skill level, and
                  status. Linked IDs remain permanently preserved.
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

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            {/* Preserved Linked IDs */}
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:grid-cols-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Employee ID (Locked)
                </span>
                <p className="mt-0.5 font-mono text-xs font-bold text-navy-900">
                  {employee.employeeId}
                </p>
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <Link2 className="h-3 w-3 text-brand-600" />
                  Original Trainee ID (Linked)
                </span>
                <p className="mt-0.5 font-mono text-xs font-bold text-navy-900">
                  {employee.traineeId}
                </p>
              </div>
            </div>

            {/* Profile Info */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Employee Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Mobile Number
                </label>
                <input
                  type="text"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Reporting Supervisor
                </label>
                <input
                  type="text"
                  value={supervisorName}
                  onChange={(e) => setSupervisorName(e.target.value)}
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Work Assignment */}
            <div>
              <h4 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Work Assignment
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Regional Unit
                  </label>
                  <select
                    value={regionalUnitId}
                    onChange={(e) => handleRegionChange(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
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
                    Plant
                  </label>
                  <select
                    value={plantId}
                    onChange={(e) => handlePlantChange(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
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
                    Department
                  </label>
                  <select
                    value={departmentId}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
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
                    Sub-department
                  </label>
                  <select
                    value={subDepartmentId}
                    onChange={(e) => handleSubDepartmentChange(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {subDeptOptions.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Line
                  </label>
                  <select
                    value={lineId}
                    onChange={(e) => handleLineChange(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {lineOptions.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Process
                  </label>
                  <select
                    value={processId}
                    onChange={(e) => setProcessId(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {processOptions.map((pr) => (
                      <option key={pr.id} value={pr.id}>
                        {pr.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Shift, Skill, License & Status */}
            <div>
              <h4 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Shift, Skill &amp; Status
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Shift
                  </label>
                  <select
                    value={shift}
                    onChange={(e) => setShift(e.target.value as ShiftCode)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {SHIFTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Skill Level
                  </label>
                  <select
                    value={skillLevel}
                    onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {SKILL_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Employee Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as EmployeeStatus)
                    }
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {EMPLOYEE_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Operator License
                  </label>
                  <select
                    value={operatorLicenseStatus}
                    onChange={(e) =>
                      setOperatorLicenseStatus(
                        e.target.value as OperatorLicenseStatus
                      )
                    }
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {LICENSE_STATUSES.map((lic) => (
                      <option key={lic} value={lic}>
                        {lic}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {operatorLicenseStatus === 'Certified' && (
                <div className="mt-3">
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Operator License Number
                  </label>
                  <input
                    type="text"
                    value={operatorLicenseNumber}
                    onChange={(e) => setOperatorLicenseNumber(e.target.value)}
                    placeholder="e.g. OP-LIC-GJ-1205"
                    className="h-9.5 w-full max-w-xs rounded-xl border border-slate-200 bg-slate-50/60 px-3 font-mono text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>
              )}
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
                Save Changes
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
