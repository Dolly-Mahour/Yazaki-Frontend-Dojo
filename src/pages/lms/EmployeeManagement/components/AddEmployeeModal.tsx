import * as Dialog from '@radix-ui/react-dialog';
import { AlertCircle, UserPlus, X } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import {
  useWorkersService,
  type FullHierarchyData,
} from '../../../../services';
import { INITIAL_HIERARCHY_DATA } from '../../RegionalHierarchy/mockData';

interface AddEmployeeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hierarchy: FullHierarchyData | null;
  onCreated: () => Promise<void> | void;
}

const INPUT_CLASS =
  'h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none';
const LABEL_CLASS = 'mb-1 block text-[11px] font-semibold text-navy-900';

const INITIAL_FORM = {
  employeeCode: '',
  workerCode: '',
  firstName: '',
  middleName: '',
  lastName: '',
  fatherName: '',
  gender: 'MALE' as 'MALE' | 'FEMALE' | 'OTHER',
  dateOfBirth: '',
  bloodGroup: '',
  maritalStatus: '' as '' | 'MARRIED' | 'UNMARRIED' | 'OTHER',
  qualification: '',
  dateOfJoining: new Date().toISOString().slice(0, 10),
  primaryContact: '',
  emergencyContact: '',
  regionId: '',
  plantId: '',
  departmentId: '',
  subDepartmentId: '',
  lineId: '',
  processId: '',
  shiftId: 'Shift A',
  district: '',
  state: '',
  pinCode: '',
  aadhaar: '',
  pan: '',
  uan: '',
  esiNumber: '',
  bankName: '',
  bankBranch: '',
  ifscCode: '',
  bankAccountNumber: '',
};

export function AddEmployeeModal({
  open,
  onOpenChange,
  hierarchy,
  onCreated,
}: AddEmployeeModalProps) {
  const workersService = useWorkersService();
  const [form, setForm] = useState(INITIAL_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const regionalUnits = useMemo(
    () =>
      hierarchy && hierarchy.regionalUnits.length > 0
        ? hierarchy.regionalUnits.map((r) => ({ id: String(r.id), name: r.name }))
        : INITIAL_HIERARCHY_DATA.regionalUnits.map((r) => ({
            id: r.id,
            name: r.name,
          })),
    [hierarchy]
  );
  const allPlants = useMemo(
    () =>
      hierarchy && hierarchy.units.length > 0
        ? hierarchy.units.map((u) => ({
            id: String(u.id),
            regionalUnitId: String(u.regionalUnitId),
            name: u.name,
          }))
        : INITIAL_HIERARCHY_DATA.plants.map((p) => ({
            id: p.id,
            regionalUnitId: p.regionalUnitId,
            name: p.name,
          })),
    [hierarchy]
  );
  const plants = useMemo(
    () =>
      allPlants.filter(
        (u) => !form.regionId || u.regionalUnitId === form.regionId
      ),
    [allPlants, form.regionId]
  );
  const allDepartments = useMemo(
    () =>
      hierarchy && hierarchy.departments.length > 0
        ? hierarchy.departments.map((d) => ({
            id: String(d.id),
            unitId: String(d.unitId),
            name: d.name,
          }))
        : INITIAL_HIERARCHY_DATA.departments.map((d) => ({
            id: d.id,
            unitId: d.plantId,
            name: d.name,
          })),
    [hierarchy]
  );
  const departments = useMemo(
    () =>
      allDepartments.filter((d) => !form.plantId || d.unitId === form.plantId),
    [allDepartments, form.plantId]
  );
  const allSubDepartments = useMemo(
    () =>
      hierarchy && hierarchy.subDepartments.length > 0
        ? hierarchy.subDepartments.map((s) => ({
            id: String(s.id),
            departmentId: String(s.departmentId),
            name: s.name,
          }))
        : INITIAL_HIERARCHY_DATA.subDepartments.map((s) => ({
            id: s.id,
            departmentId: s.departmentId,
            name: s.name,
          })),
    [hierarchy]
  );
  const subDepartments = useMemo(
    () =>
      allSubDepartments.filter(
        (s) => !form.departmentId || s.departmentId === form.departmentId
      ),
    [allSubDepartments, form.departmentId]
  );
  const lines = useMemo(
    () =>
      hierarchy && hierarchy.lines.length > 0
        ? hierarchy.lines.map((l) => ({ id: String(l.id), name: l.name }))
        : INITIAL_HIERARCHY_DATA.lines.map((l) => ({ id: l.id, name: l.name })),
    [hierarchy]
  );
  const allProcesses = useMemo(
    () =>
      hierarchy && hierarchy.processes.length > 0
        ? hierarchy.processes.map((p) => ({
            id: String(p.id),
            lineId: String(p.lineId),
            name: p.name,
          }))
        : INITIAL_HIERARCHY_DATA.processes.map((p) => ({
            id: p.id,
            lineId: p.lineId,
            name: p.name,
          })),
    [hierarchy]
  );
  const processes = useMemo(
    () =>
      allProcesses.filter((p) => !form.lineId || p.lineId === form.lineId),
    [allProcesses, form.lineId]
  );

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setForm({
        ...INITIAL_FORM,
        dateOfJoining: new Date().toISOString().slice(0, 10),
      });
      setErrorMessage(null);
      setIsSaving(false);
    }
    onOpenChange(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim()) {
      setErrorMessage('First Name is required.');
      return;
    }
    if (!form.primaryContact.trim() || form.primaryContact.trim().length < 6) {
      setErrorMessage('Primary Contact (min 6 digits) is required.');
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);
    try {
      const selectedRegionName =
        regionalUnits.find((r) => r.id === form.regionId)?.name ?? null;
      const selectedPlantName =
        allPlants.find((p) => p.id === form.plantId)?.name ?? null;
      const selectedDeptName =
        allDepartments.find((d) => d.id === form.departmentId)?.name ?? null;
      const selectedSubDeptName =
        allSubDepartments.find((s) => s.id === form.subDepartmentId)?.name ??
        null;
      const selectedLineName =
        lines.find((l) => l.id === form.lineId)?.name ?? null;
      const selectedProcessName =
        allProcesses.find((p) => p.id === form.processId)?.name ?? null;

      const res = await workersService.createEmployee({
        ...(form.workerCode.trim() ? { workerCode: form.workerCode.trim().toUpperCase() } : {}),
        employeeCode: form.employeeCode.trim()
          ? form.employeeCode.trim().toUpperCase()
          : null,
        firstName: form.firstName.trim(),
        middleName: form.middleName.trim() || null,
        lastName: form.lastName.trim() || null,
        fatherName: form.fatherName.trim() || null,
        gender: form.gender,
        dateOfBirth: form.dateOfBirth || null,
        bloodGroup: form.bloodGroup.trim() || null,
        maritalStatus: form.maritalStatus || null,
        qualification: form.qualification.trim() || null,
        dateOfJoining: form.dateOfJoining || null,
        primaryContact: form.primaryContact.trim(),
        emergencyContact: form.emergencyContact.trim() || null,
        region: selectedRegionName,
        plant: selectedPlantName,
        departmentCode: selectedDeptName,
        subDepartmentCode: selectedSubDeptName,
        line: selectedLineName,
        process: selectedProcessName,
        shiftId: form.shiftId || null,
        district: form.district.trim() || null,
        state: form.state.trim() || null,
        pinCode: form.pinCode.trim() || null,
        aadhaar: form.aadhaar.trim() || null,
        pan: form.pan.trim().toUpperCase() || null,
        uan: form.uan.trim() || null,
        esiNumber: form.esiNumber.trim() || null,
        bankName: form.bankName.trim() || null,
        bankBranch: form.bankBranch.trim() || null,
        ifscCode: form.ifscCode.trim().toUpperCase() || null,
        bankAccountNumber: form.bankAccountNumber.trim() || null,
      });

      await onCreated();
      toast.success(
        `Added employee ${res.worker.fullName} (${res.worker.employeeCode ?? res.worker.workerCode}).`
      );
      handleOpenChange(false);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to add employee.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/45 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[92vh] w-[96vw] max-w-4xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <Dialog.Title className="text-base font-bold text-navy-900">
                Add Employee
              </Dialog.Title>
              <Dialog.Description className="text-xs text-slate-500">
                Register a single employee directly into the DOJO 2.0 Employee
                Directory with permanent barcode activation.
              </Dialog.Description>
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

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-5">
            {errorMessage && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* 1. Identity & Personal */}
            <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/40 p-4">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-navy-900">
                1. Identity &amp; Personal Details
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={LABEL_CLASS}>Employee Code</label>
                  <input
                    type="text"
                    value={form.employeeCode}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, employeeCode: e.target.value }))
                    }
                    placeholder="Auto-generated if blank"
                    className={`${INPUT_CLASS} font-mono uppercase`}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>LC Emp ID / Trainee ID</label>
                  <input
                    type="text"
                    value={form.workerCode}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, workerCode: e.target.value }))
                    }
                    placeholder="Auto-generated if blank"
                    className={`${INPUT_CLASS} font-mono uppercase`}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>
                    First Name <span className="text-brand-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.firstName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, firstName: e.target.value }))
                    }
                    placeholder="e.g. Aarav"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Middle Name</label>
                  <input
                    type="text"
                    value={form.middleName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, middleName: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Last Name</label>
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, lastName: e.target.value }))
                    }
                    placeholder="e.g. Sharma"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Father&apos;s Name</label>
                  <input
                    type="text"
                    value={form.fatherName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, fatherName: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        gender: e.target.value as 'MALE' | 'FEMALE' | 'OTHER',
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Date of Joining</label>
                  <input
                    type="date"
                    value={form.dateOfJoining}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, dateOfJoining: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>
                    Primary Contact <span className="text-brand-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.primaryContact}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, primaryContact: e.target.value }))
                    }
                    placeholder="e.g. 9876543210"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Emergency Contact</label>
                  <input
                    type="text"
                    value={form.emergencyContact}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        emergencyContact: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Date of Birth</label>
                  <input
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, dateOfBirth: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Qualification</label>
                  <input
                    type="text"
                    value={form.qualification}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, qualification: e.target.value }))
                    }
                    placeholder="ITI / Diploma / 12th"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>

            {/* 2. Organizational Hierarchy & Shift */}
            <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/40 p-4">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-navy-900">
                2. Organization &amp; Shift Assignment
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={LABEL_CLASS}>Region</label>
                  <select
                    value={form.regionId}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        regionId: e.target.value,
                        plantId: '',
                        departmentId: '',
                        subDepartmentId: '',
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">Select Region</option>
                    {regionalUnits.map((r) => (
                      <option key={r.id} value={String(r.id)}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Plant</label>
                  <select
                    value={form.plantId}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        plantId: e.target.value,
                        departmentId: '',
                        subDepartmentId: '',
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">Select Plant</option>
                    {plants.map((p) => (
                      <option key={p.id} value={String(p.id)}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Department</label>
                  <select
                    value={form.departmentId}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        departmentId: e.target.value,
                        subDepartmentId: '',
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">Select Department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={String(d.id)}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Sub-Department</label>
                  <select
                    value={form.subDepartmentId}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        subDepartmentId: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">Select Sub-Department</option>
                    {subDepartments.map((s) => (
                      <option key={s.id} value={String(s.id)}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Line</label>
                  <select
                    value={form.lineId}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        lineId: e.target.value,
                        processId: '',
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">Select Line</option>
                    {lines.map((l) => (
                      <option key={l.id} value={String(l.id)}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Process</label>
                  <select
                    value={form.processId}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, processId: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">Select Process</option>
                    {processes.map((p) => (
                      <option key={p.id} value={String(p.id)}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Shift</label>
                  <select
                    value={form.shiftId}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, shiftId: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="Shift A">Shift A</option>
                    <option value="General">General</option>
                    <option value="Shift B">Shift B</option>
                    <option value="Shift C">Shift C</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 3. Statutory & Banking (Optional) */}
            <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/40 p-4">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-navy-900">
                3. Statutory &amp; Banking Details (Optional)
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={LABEL_CLASS}>Aadhaar No.</label>
                  <input
                    type="text"
                    value={form.aadhaar}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, aadhaar: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>PAN No.</label>
                  <input
                    type="text"
                    value={form.pan}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, pan: e.target.value }))
                    }
                    className={`${INPUT_CLASS} uppercase`}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>UAN</label>
                  <input
                    type="text"
                    value={form.uan}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, uan: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>ESIC No.</label>
                  <input
                    type="text"
                    value={form.esiNumber}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, esiNumber: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Bank Name</label>
                  <input
                    type="text"
                    value={form.bankName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, bankName: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Bank Branch</label>
                  <input
                    type="text"
                    value={form.bankBranch}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, bankBranch: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>IFSC Code</label>
                  <input
                    type="text"
                    value={form.ifscCode}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, ifscCode: e.target.value }))
                    }
                    className={`${INPUT_CLASS} uppercase`}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Bank Account No.</label>
                  <input
                    type="text"
                    value={form.bankAccountNumber}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        bankAccountNumber: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <Button
                variant="secondary"
                size="sm"
                disabled={isSaving}
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSaving}
                leftIcon={<UserPlus className="h-3.5 w-3.5" />}
              >
                {isSaving ? 'Adding Employee...' : 'Add Employee'}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
