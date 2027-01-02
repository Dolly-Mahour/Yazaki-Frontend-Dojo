import * as Dialog from '@radix-ui/react-dialog';
import { AlertCircle, Link2, UserCog, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import { useWorkersService, type FullHierarchyData } from '../../../../services';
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
  hierarchy: FullHierarchyData | null;
  onSave: (updated: EmployeeRecord) => Promise<void> | void;
}

export function EmployeeEditModal({
  employee,
  open,
  onOpenChange,
  hierarchy,
  onSave,
}: EmployeeEditModalProps) {
  const workersService = useWorkersService();
  const regionalUnits = useMemo(
    () =>
      hierarchy && hierarchy.regionalUnits.length > 0
        ? hierarchy.regionalUnits.map((r) => ({
            id: String(r.id),
            name: r.name,
          }))
        : INITIAL_HIERARCHY_DATA.regionalUnits.map((r) => ({
            id: r.name,
            name: r.name,
          })),
    [hierarchy]
  );

  const plants = useMemo(
    () =>
      hierarchy && hierarchy.units.length > 0
        ? hierarchy.units.map((u) => ({
            id: String(u.id),
            regionalUnitId: String(u.regionalUnitId),
            name: u.name,
          }))
        : INITIAL_HIERARCHY_DATA.plants.map((p) => ({
            id: p.name,
            regionalUnitId:
              INITIAL_HIERARCHY_DATA.regionalUnits.find(
                (r) => r.id === p.regionalUnitId
              )?.name ?? '',
            name: p.name,
          })),
    [hierarchy]
  );

  const departments = useMemo(
    () =>
      hierarchy && hierarchy.departments.length > 0
        ? hierarchy.departments.map((d) => ({
            id: String(d.id),
            plantId: String(d.unitId),
            name: d.name,
          }))
        : INITIAL_HIERARCHY_DATA.departments.map((d) => ({
            id: d.name,
            plantId:
              INITIAL_HIERARCHY_DATA.plants.find((p) => p.id === d.plantId)
                ?.name ?? '',
            name: d.name,
          })),
    [hierarchy]
  );

  const subDepartments = useMemo(
    () =>
      hierarchy && hierarchy.subDepartments.length > 0
        ? hierarchy.subDepartments.map((s) => ({
            id: String(s.id),
            departmentId: String(s.departmentId),
            name: s.name,
          }))
        : INITIAL_HIERARCHY_DATA.subDepartments.map((s) => ({
            id: s.name,
            departmentId:
              INITIAL_HIERARCHY_DATA.departments.find(
                (d) => d.id === s.departmentId
              )?.name ?? '',
            name: s.name,
          })),
    [hierarchy]
  );

  const lines = useMemo(() => {
    if (hierarchy && hierarchy.lines.length > 0) {
      const ycMap = new Map(
        hierarchy.ycCategories.map((yc) => [
          String(yc.id),
          String(yc.subDepartmentId),
        ])
      );
      const custMap = new Map(
        hierarchy.customers.map((c) => [
          String(c.id),
          ycMap.get(String(c.ycCategoryId)) ?? '',
        ])
      );
      return hierarchy.lines.map((l) => ({
        id: String(l.id),
        subDepartmentId: custMap.get(String(l.customerId)) ?? '',
        name: l.name,
      }));
    }
    return INITIAL_HIERARCHY_DATA.lines.map((l) => ({
      id: l.name,
      subDepartmentId:
        INITIAL_HIERARCHY_DATA.subDepartments.find(
          (s) => s.id === l.subDepartmentId
        )?.name ?? '',
      name: l.name,
    }));
  }, [hierarchy]);

  const processes = useMemo(
    () =>
      hierarchy && hierarchy.processes.length > 0
        ? hierarchy.processes.map((p) => ({
            id: String(p.id),
            lineId: String(p.lineId),
            name: p.name,
          }))
        : INITIAL_HIERARCHY_DATA.processes.map((p) => ({
            id: p.name,
            lineId:
              INITIAL_HIERARCHY_DATA.lines.find((l) => l.id === p.lineId)
                ?.name ?? '',
            name: p.name,
          })),
    [hierarchy]
  );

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
  const [skillLevel, setSkillLevel] = useState<SkillLevel>('L1');
  const [operatorLicenseStatus, setOperatorLicenseStatus] =
    useState<OperatorLicenseStatus>('Not Issued');
  const [operatorLicenseNumber, setOperatorLicenseNumber] = useState('');
  const [status, setStatus] = useState<EmployeeStatus>('Active');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!employee || !open) return;
    setFullName(employee.fullName);
    setEmail(employee.email);
    setMobileNumber(employee.mobileNumber);
    setSupervisorName(employee.supervisorName);
    setRegionalUnitId(employee.regionalUnitId || employee.regionName || '');
    setPlantId(employee.plantId || employee.plantName || '');
    setDepartmentId(employee.departmentId || employee.departmentName || '');
    setSubDepartmentId(
      employee.subDepartmentId || employee.subDepartmentName || ''
    );
    setLineId(employee.lineId || employee.lineName || '');
    setProcessId(employee.processId || employee.processName || '');
    setShift(employee.shift);
    setSkillLevel(employee.skillLevel === 'L0' ? 'L1' : employee.skillLevel);
    setOperatorLicenseStatus(employee.operatorLicenseStatus);
    setOperatorLicenseNumber(employee.operatorLicenseNumber ?? '');
    setStatus(employee.status);
    setErrorMessage(null);
    setIsSaving(false);

    let cancelled = false;
    workersService
      .getById(employee.id)
      .then((fresh) => {
        if (cancelled) return;
        setFullName(fresh.fullName || employee.fullName);
        setEmail(fresh.email ?? employee.email);
        setMobileNumber(fresh.primaryContact ?? employee.mobileNumber);
        setRegionalUnitId(
          fresh.regionName ?? (fresh.regionId ? String(fresh.regionId) : '')
        );
        setPlantId(
          fresh.plantName ?? (fresh.plantId ? String(fresh.plantId) : '')
        );
        setDepartmentId(
          fresh.departmentName ??
            (fresh.departmentId ? String(fresh.departmentId) : '')
        );
        setSubDepartmentId(
          fresh.subDepartmentName ??
            (fresh.subDepartmentId ? String(fresh.subDepartmentId) : '')
        );
        setLineId(
          fresh.lineName ?? (fresh.lineId ? String(fresh.lineId) : '')
        );
        setProcessId(
          fresh.processName ?? (fresh.processId ? String(fresh.processId) : '')
        );
        setStatus(fresh.status === 'INACTIVE' ? 'Inactive' : 'Active');
      })
      .catch(() => {
        // Fallback to list record already hydrated above
      });

    return () => {
      cancelled = true;
    };
  }, [employee, open, workersService]);

  const regionOptions = useMemo(() => {
    if (
      regionalUnitId &&
      !regionalUnits.some((r) => r.id === regionalUnitId)
    ) {
      return [...regionalUnits, { id: regionalUnitId, name: regionalUnitId }];
    }
    return regionalUnits;
  }, [regionalUnits, regionalUnitId]);

  const plantOptions = useMemo(() => {
    const filtered = plants.filter((p) => p.regionalUnitId === regionalUnitId);
    if (plantId && !filtered.some((p) => p.id === plantId)) {
      return [...filtered, { id: plantId, regionalUnitId, name: plantId }];
    }
    return filtered;
  }, [plants, regionalUnitId, plantId]);

  const deptOptions = useMemo(() => {
    const filtered = departments.filter((d) => d.plantId === plantId);
    if (departmentId && !filtered.some((d) => d.id === departmentId)) {
      return [...filtered, { id: departmentId, plantId, name: departmentId }];
    }
    return filtered;
  }, [departments, plantId, departmentId]);

  const subDeptOptions = useMemo(() => {
    const filtered = subDepartments.filter(
      (s) => s.departmentId === departmentId
    );
    if (subDepartmentId && !filtered.some((s) => s.id === subDepartmentId)) {
      return [
        ...filtered,
        { id: subDepartmentId, departmentId, name: subDepartmentId },
      ];
    }
    return filtered;
  }, [subDepartments, departmentId, subDepartmentId]);

  const lineOptions = useMemo(() => {
    const filtered = lines.filter((l) => l.subDepartmentId === subDepartmentId);
    if (lineId && !filtered.some((l) => l.id === lineId)) {
      return [...filtered, { id: lineId, subDepartmentId, name: lineId }];
    }
    return filtered;
  }, [lines, subDepartmentId, lineId]);

  const processOptions = useMemo(() => {
    const filtered = processes.filter((pr) => pr.lineId === lineId);
    if (processId && !filtered.some((pr) => pr.id === processId)) {
      return [...filtered, { id: processId, lineId, name: processId }];
    }
    return filtered;
  }, [processes, lineId, processId]);

  const handleRegionChange = (nextRegionId: string) => {
    setRegionalUnitId(nextRegionId);
    setPlantId('');
    setDepartmentId('');
    setSubDepartmentId('');
    setLineId('');
    setProcessId('');
  };

  const handlePlantChange = (nextPlantId: string) => {
    setPlantId(nextPlantId);
    setDepartmentId('');
    setSubDepartmentId('');
    setLineId('');
    setProcessId('');
  };

  const handleDepartmentChange = (nextDeptId: string) => {
    setDepartmentId(nextDeptId);
    setSubDepartmentId('');
    setLineId('');
    setProcessId('');
  };

  const handleSubDepartmentChange = (nextSubId: string) => {
    setSubDepartmentId(nextSubId);
    setLineId('');
    setProcessId('');
  };

  const handleLineChange = (nextLineId: string) => {
    setLineId(nextLineId);
    setProcessId('');
  };

  if (!employee) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMessage('Employee Name is required.');
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);
    try {
      await onSave({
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
        regionName:
          regionOptions.find((r) => r.id === regionalUnitId)?.name ??
          regionalUnitId,
        plantName:
          plantOptions.find((p) => p.id === plantId)?.name ?? plantId,
        departmentName:
          deptOptions.find((d) => d.id === departmentId)?.name ?? departmentId,
        subDepartmentName:
          subDeptOptions.find((s) => s.id === subDepartmentId)?.name ??
          subDepartmentId,
        lineName: lineOptions.find((l) => l.id === lineId)?.name ?? lineId,
        processName:
          processOptions.find((p) => p.id === processId)?.name ?? processId,
        shift,
        skillLevel,
        operatorLicenseStatus,
        operatorLicenseNumber:
          operatorLicenseStatus === 'Certified'
            ? operatorLicenseNumber.trim() ||
              `OP-LIC-${Date.now().toString().slice(-4)}`
            : undefined,
        status,
        lastUpdated: new Date().toISOString().slice(0, 10),
      });
      onOpenChange(false);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to update employee record.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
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

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-5">
            {errorMessage && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Optional email address"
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
                    <option value="">Select Regional Unit</option>
                    {regionOptions.map((r) => (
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
                    disabled={!regionalUnitId}
                    onChange={(e) => handlePlantChange(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
                  >
                    <option value="">Select Plant</option>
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
                    disabled={!plantId}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
                  >
                    <option value="">Select Department</option>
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
                    disabled={!departmentId}
                    onChange={(e) => handleSubDepartmentChange(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
                  >
                    <option value="">Select Sub-department</option>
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
                    disabled={!subDepartmentId}
                    onChange={(e) => handleLineChange(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
                  >
                    <option value="">Select Line</option>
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
                    disabled={!lineId}
                    onChange={(e) => setProcessId(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
                  >
                    <option value="">Select Process</option>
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
                    {SKILL_LEVELS.filter((lvl) => lvl !== 'L0').map((lvl) => (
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
                disabled={isSaving}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
