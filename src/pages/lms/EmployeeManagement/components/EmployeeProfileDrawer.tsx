import * as Dialog from '@radix-ui/react-dialog';
import {
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  GraduationCap,
  Landmark,
  Link2,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../../../../components/ui/Button';
import { useWorkersService, type WorkerRecord } from '../../../../services';
import { cn } from '../../../../utils/cn';
import { getEmployeeInitials } from '../mockData';
import type {
  EmployeeRecord,
  EmployeeStatus,
  OperatorLicenseStatus,
  SkillLevel,
} from '../types';

export interface HierarchyLookupMaps {
  regionMap: Map<string, string>;
  plantMap: Map<string, string>;
  deptMap: Map<string, string>;
  subDeptMap: Map<string, string>;
  lineMap: Map<string, string>;
  processMap: Map<string, string>;
}

interface EmployeeProfileDrawerProps {
  employee: EmployeeRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lookups: HierarchyLookupMaps;
  onEdit: (employee: EmployeeRecord) => void;
  onDelete?: (employee: EmployeeRecord) => void;
}

const STATUS_BADGE: Record<EmployeeStatus, string> = {
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Under OJT': 'border-blue-200 bg-blue-50 text-blue-700',
  'On Hold': 'border-amber-200 bg-amber-50 text-amber-700',
  Inactive: 'border-slate-200 bg-slate-100 text-slate-600',
};

const SKILL_BADGE: Record<SkillLevel, string> = {
  L0: 'border-slate-200 bg-slate-100 text-slate-700',
  L1: 'border-blue-200 bg-blue-50 text-blue-700',
  L2: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  L3: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

const LICENSE_BADGE: Record<OperatorLicenseStatus, string> = {
  Certified: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Pending Evaluation': 'border-amber-200 bg-amber-50 text-amber-700',
  'Not Issued': 'border-slate-200 bg-slate-100 text-slate-600',
};

export function EmployeeProfileDrawer({
  employee,
  open,
  onOpenChange,
  lookups,
  onEdit,
  onDelete,
}: EmployeeProfileDrawerProps) {
  const workersService = useWorkersService();
  const [detail, setDetail] = useState<WorkerRecord | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  useEffect(() => {
    if (!open || !employee?.id) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    setIsLoadingDetail(true);
    workersService
      .getById(employee.id)
      .then((res) => {
        if (!cancelled) setDetail(res);
      })
      .catch(() => {
        if (!cancelled) setDetail(null);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingDetail(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, employee?.id, workersService]);

  if (!employee) return null;

  const displayFullName = detail?.fullName || employee.fullName;
  const displayEmployeeId = detail?.employeeCode ?? detail?.workerCode ?? employee.employeeId;
  const displayTraineeId = detail?.workerCode ?? employee.traineeId;
  const displayEmail = detail?.email ?? employee.email;
  const displayMobile = detail?.primaryContact ?? employee.mobileNumber;
  const displayJoiningDate = (detail?.dateOfJoining ?? employee.joiningDate)?.slice(0, 10) || '—';
  const displayRegion =
    detail?.regionName ??
    lookups.regionMap.get(employee.regionalUnitId) ??
    employee.regionName ??
    '—';
  const displayPlant =
    detail?.plantName ??
    lookups.plantMap.get(employee.plantId) ??
    employee.plantName ??
    '—';
  const displayDept =
    detail?.departmentName ??
    lookups.deptMap.get(employee.departmentId) ??
    employee.departmentName ??
    '—';
  const displaySubDept =
    detail?.subDepartmentName ??
    lookups.subDeptMap.get(employee.subDepartmentId) ??
    employee.subDepartmentName ??
    '—';
  const displayLine =
    detail?.lineName ??
    lookups.lineMap.get(employee.lineId) ??
    employee.lineName ??
    '—';
  const displayProcess =
    detail?.processName ??
    lookups.processMap.get(employee.processId) ??
    employee.processName ??
    '—';

  const { traineeHistory } = employee;
  const ojtPct = Math.min(
    100,
    Math.round(
      (traineeHistory.ojtHoursCompleted / traineeHistory.ojtHoursRequired) * 100
    )
  );

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/35 backdrop-blur-[1px]" />
        <Dialog.Content className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl focus:outline-none">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
            <div className="flex items-center gap-3.5">
              <div
                className={cn(
                  'flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-xs',
                  employee.avatarColor
                )}
              >
                {getEmployeeInitials(employee.fullName)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Dialog.Title className="text-base font-bold text-navy-900">
                    {displayFullName}
                  </Dialog.Title>
                  <span
                    className={cn(
                      'rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                      STATUS_BADGE[employee.status]
                    )}
                  >
                    {employee.status}
                  </span>
                  {isLoadingDetail && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />
                  )}
                </div>
                <Dialog.Description className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-navy-900">
                    {displayEmployeeId}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1 font-mono text-slate-600">
                    <Link2 className="h-3 w-3 text-brand-600" />
                    Trainee ID: {displayTraineeId}
                  </span>
                </Dialog.Description>
              </div>
            </div>

            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close profile drawer"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {/* Linked Identity Notice */}
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs text-slate-600">
              <Link2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <div>
                <p className="font-semibold text-navy-900">
                  Linked Employee &amp; Trainee Identity
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Employee ID{' '}
                  <strong className="font-mono text-navy-900">
                    {employee.employeeId}
                  </strong>{' '}
                  is permanently linked to original Trainee ID{' '}
                  <strong className="font-mono text-navy-900">
                    {employee.traineeId}
                  </strong>{' '}
                  (converted on {traineeHistory.conversionDate}).
                </p>
              </div>
            </div>

            {/* Contact & Employment Summary */}
            <div className="rounded-xl border border-slate-200/90 p-4">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Personal &amp; Employment Details
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span className="truncate">{displayEmail || '—'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span>{displayMobile || '—'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>
                    Joined:{' '}
                    <strong className="text-navy-900">
                      {displayJoiningDate}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                  <span>
                    Supervisor:{' '}
                    <strong className="text-navy-900">
                      {employee.supervisorName}
                    </strong>
                  </span>
                </div>
                {detail && (
                  <>
                    <div>
                      <span className="text-[11px] text-slate-400">
                        Father&apos;s Name:{' '}
                      </span>
                      <strong className="text-navy-900">
                        {detail.fatherName || '—'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400">
                        Gender / DOB:{' '}
                      </span>
                      <strong className="text-navy-900">
                        {detail.gender || '—'}
                        {detail.dateOfBirth ? ` • ${detail.dateOfBirth}` : ''}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400">
                        Qualification:{' '}
                      </span>
                      <strong className="text-navy-900">
                        {detail.qualification || '—'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400">
                        Emergency Contact:{' '}
                      </span>
                      <strong className="text-navy-900">
                        {detail.emergencyContact || '—'}
                      </strong>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Work Assignment */}
            <div className="rounded-xl border border-slate-200/90 p-4">
              <div className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-navy-900" />
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Organizational &amp; Work Assignment
                </h3>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-[11px] text-slate-400">Regional Unit</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {displayRegion}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Plant</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {displayPlant}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Department</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {displayDept}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Sub-department</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {displaySubDept}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Production Line</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {displayLine}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Process</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {displayProcess}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Assigned Shift</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {employee.shift}
                  </p>
                </div>
              </div>
            </div>

            {/* Skill Level & Operator License */}
            <div className="rounded-xl border border-slate-200/90 p-4">
              <div className="flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-navy-900" />
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Skill Level &amp; Operator License
                </h3>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2">
                  <p className="text-[10px] font-medium text-slate-400">
                    Current Skill Level
                  </p>
                  <span
                    className={cn(
                      'mt-1 inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold',
                      SKILL_BADGE[employee.skillLevel]
                    )}
                  >
                    {employee.skillLevel}
                  </span>
                </div>

                <div className="flex-1 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2">
                  <p className="text-[10px] font-medium text-slate-400">
                    Operator License Status
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        'inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                        LICENSE_BADGE[employee.operatorLicenseStatus]
                      )}
                    >
                      {employee.operatorLicenseStatus}
                    </span>
                    {employee.operatorLicenseNumber && (
                      <span className="font-mono text-[11px] font-semibold text-navy-900">
                        {employee.operatorLicenseNumber}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {employee.operatorLicenseStatus !== 'Certified' && (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200/80 bg-amber-50/60 px-3 py-2 text-[11px] text-amber-900">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>
                    Conversion to employee does not automatically grant an
                    operator license. Practical OJT sign-off and skill
                    evaluation are required prior to independent station
                    deployment.
                  </span>
                </div>
              )}
            </div>

            {/* Previous Trainee & DOJO Training Records */}
            <div className="rounded-xl border border-slate-200/90 p-4">
              <div className="flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-navy-900" />
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Previous Trainee &amp; DOJO Training Record
                </h3>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-[11px] text-slate-400">DOJO Batch</p>
                  <p className="mt-0.5 font-mono font-semibold text-navy-900">
                    {traineeHistory.batchCode}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Day 1–3 Score</p>
                  <p className="mt-0.5 font-semibold text-emerald-700">
                    {traineeHistory.day1To3Score}%
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Medical Check</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 font-semibold text-navy-900">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    {traineeHistory.medicalStatus}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Induction Dates</p>
                  <p className="mt-0.5 font-medium text-slate-700">
                    {traineeHistory.inductionStartDate} to{' '}
                    {traineeHistory.inductionCompletionDate}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Conversion Date</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {traineeHistory.conversionDate}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Approved By</p>
                  <p className="mt-0.5 font-semibold text-navy-900">
                    {traineeHistory.approvedByInstructor}
                  </p>
                </div>
              </div>

              {/* OJT Progress Bar */}
              <div className="mt-4 rounded-lg bg-slate-50 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-navy-900">
                    <ClipboardCheck className="h-3.5 w-3.5 text-brand-600" />
                    OJT Hours Progress
                  </span>
                  <span className="font-mono font-semibold text-navy-900">
                    {traineeHistory.ojtHoursCompleted} /{' '}
                    {traineeHistory.ojtHoursRequired} hrs ({ojtPct}%)
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      ojtPct >= 100 ? 'bg-emerald-600' : 'bg-brand-600'
                    )}
                    style={{ width: `${ojtPct}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                  {traineeHistory.remarks}
                </p>
              </div>
            </div>

            {/* Address, Statutory & Banking (loaded via GET /api/v1/employees/{identifier}) */}
            {detail && (
              <>
                <div className="rounded-xl border border-slate-200/90 p-4">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-navy-900" />
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Address &amp; Transport
                    </h3>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] text-slate-400">Village / PO</p>
                      <p className="mt-0.5 font-semibold text-navy-900">
                        {detail.villagePostOffice || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">District</p>
                      <p className="mt-0.5 font-semibold text-navy-900">
                        {detail.district || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">State / PIN</p>
                      <p className="mt-0.5 font-semibold text-navy-900">
                        {[detail.state, detail.pinCode]
                          .filter(Boolean)
                          .join(' - ') || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">Bus / Route</p>
                      <p className="mt-0.5 font-semibold text-navy-900">
                        {detail.usesBus
                          ? `Yes${detail.routeNumber ? ` (${detail.routeNumber})` : ''}`
                          : 'No'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/90 p-4">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-navy-900" />
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Statutory &amp; Banking Details
                    </h3>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] text-slate-400">Aadhaar</p>
                      <p className="mt-0.5 font-mono font-semibold text-navy-900">
                        {detail.aadhaarMasked || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">UAN</p>
                      <p className="mt-0.5 font-mono font-semibold text-navy-900">
                        {detail.uan || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">ESIC No.</p>
                      <p className="mt-0.5 font-mono font-semibold text-navy-900">
                        {detail.esiNumber || '—'}
                      </p>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <Landmark className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <div>
                        <p className="text-[11px] text-slate-400">Bank</p>
                        <p className="mt-0.5 font-semibold text-navy-900">
                          {detail.bankName || '—'}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">Branch</p>
                      <p className="mt-0.5 font-semibold text-navy-900">
                        {detail.bankBranch || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">IFSC Code</p>
                      <p className="mt-0.5 font-mono font-semibold text-navy-900">
                        {detail.ifscCode || '—'}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Footer Audit Stamp */}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              <span>Last record update: {employee.lastUpdated}</span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between gap-2 border-t border-slate-200 px-6 py-4">
            <div>
              {onDelete && (
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Trash2 className="h-3.5 w-3.5 text-red-600" />}
                  onClick={() => {
                    onOpenChange(false);
                    onDelete(employee);
                  }}
                  className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  Delete
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2">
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
                leftIcon={<Pencil className="h-3.5 w-3.5" />}
                onClick={() => {
                  onOpenChange(false);
                  onEdit(employee);
                }}
              >
                Edit Employee
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
