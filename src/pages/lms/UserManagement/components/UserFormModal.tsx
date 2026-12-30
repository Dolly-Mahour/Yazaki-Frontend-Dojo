import * as Dialog from '@radix-ui/react-dialog';
import {
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Button } from '../../../../components/ui/Button';
import {
  useHierarchyService,
  type FullHierarchyData,
} from '../../../../services';
import { AVATAR_COLORS, ROLE_PERMISSIONS, USER_ROLES } from '../mockData';
import type { SystemUser, UserAccountStatus, UserRole } from '../types';

export interface UserFormPayload {
  mode: 'create' | 'edit';
  id?: string;
  fullName: string;
  email: string;
  username: string;
  password?: string;
  mobileNumber: string;
  employeeId: string;
  role: UserRole;
  regionalUnitId: string;
  plantId: string;
  departmentId: string;
  subDepartmentId: string;
  status: UserAccountStatus;
  avatarColor: string;
}

interface UserFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  editingUser: SystemUser | null;
  onSubmit: (payload: UserFormPayload) => void;
}

export function UserFormModal({
  open,
  onOpenChange,
  mode,
  editingUser,
  onSubmit,
}: UserFormModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [status, setStatus] = useState<UserAccountStatus>('Active');
  const [role, setRole] = useState<UserRole>('1st Grade Instructor');

  const [regionalUnitId, setRegionalUnitId] = useState('');
  const [plantId, setPlantId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [subDepartmentId, setSubDepartmentId] = useState('');
  const [error, setError] = useState('');

  const hierarchyService = useHierarchyService();
  const [hierarchy, setHierarchy] = useState<FullHierarchyData>({
    regionalUnits: [],
    units: [],
    departments: [],
    subDepartments: [],
    ycCategories: [],
    customers: [],
    lines: [],
    processes: [],
  });

  useEffect(() => {
    let active = true;
    hierarchyService
      .getFullHierarchy()
      .then((data) => {
        if (active) setHierarchy(data);
      })
      .catch(() => {
        // Keep empty on error
      });
    return () => {
      active = false;
    };
  }, [hierarchyService]);

  const regionalUnits = useMemo(
    () =>
      hierarchy.regionalUnits.map((r) => ({
        id: String(r.id),
        name: r.name,
        code: r.code ?? '',
      })),
    [hierarchy.regionalUnits]
  );
  const plants = useMemo(
    () =>
      hierarchy.units.map((u) => ({
        id: String(u.id),
        regionalUnitId: String(u.regionalUnitId),
        name: u.name,
        code: u.code ?? '',
      })),
    [hierarchy.units]
  );
  const departments = useMemo(
    () =>
      hierarchy.departments.map((d) => ({
        id: String(d.id),
        plantId: String(d.unitId),
        name: d.name,
      })),
    [hierarchy.departments]
  );
  const subDepartments = useMemo(
    () =>
      hierarchy.subDepartments.map((s) => ({
        id: String(s.id),
        departmentId: String(s.departmentId),
        name: s.name,
      })),
    [hierarchy.subDepartments]
  );

  useEffect(() => {
    if (!open) return;
    setError('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);

    if (mode === 'edit' && editingUser) {
      setFullName(editingUser.fullName);
      setEmail(editingUser.email);
      setMobileNumber(editingUser.mobileNumber);
      setEmployeeId(editingUser.employeeId);
      setUsername(editingUser.username);
      setStatus(editingUser.status);
      setRole(editingUser.role);
      setRegionalUnitId(editingUser.regionalUnitId);
      setPlantId(editingUser.plantId);
      setDepartmentId(editingUser.departmentId);
      setSubDepartmentId(editingUser.subDepartmentId);
      return;
    }

    // Create defaults
    setFullName('');
    setEmail('');
    setMobileNumber('');
    setEmployeeId('');
    setUsername('');
    setStatus('Active');
    setRole('1st Grade Instructor');

    const defaultRegion = regionalUnits[0]?.id ?? '';
    const defaultPlant =
      plants.find((p) => p.regionalUnitId === defaultRegion)?.id ?? '';
    const defaultDept =
      departments.find((d) => d.plantId === defaultPlant)?.id ?? '';
    const defaultSub =
      subDepartments.find((s) => s.departmentId === defaultDept)?.id ?? '';

    setRegionalUnitId(defaultRegion);
    setPlantId(defaultPlant);
    setDepartmentId(defaultDept);
    setSubDepartmentId(defaultSub);
  }, [open, mode, editingUser, regionalUnits, plants, departments, subDepartments]);

  // Cascading Organizational Access Options
  const availablePlants = useMemo(
    () => plants.filter((p) => p.regionalUnitId === regionalUnitId),
    [plants, regionalUnitId]
  );

  const availableDepartments = useMemo(
    () => departments.filter((d) => d.plantId === plantId),
    [departments, plantId]
  );

  const availableSubDepartments = useMemo(
    () => subDepartments.filter((s) => s.departmentId === departmentId),
    [subDepartments, departmentId]
  );

  const handleRegionChange = (nextRegionId: string) => {
    setRegionalUnitId(nextRegionId);
    const nextPlant =
      plants.find((p) => p.regionalUnitId === nextRegionId)?.id ?? '';
    setPlantId(nextPlant);
    const nextDept = departments.find((d) => d.plantId === nextPlant)?.id ?? '';
    setDepartmentId(nextDept);
    const nextSub =
      subDepartments.find((s) => s.departmentId === nextDept)?.id ?? '';
    setSubDepartmentId(nextSub);
  };

  const handlePlantChange = (nextPlantId: string) => {
    setPlantId(nextPlantId);
    const nextDept =
      departments.find((d) => d.plantId === nextPlantId)?.id ?? '';
    setDepartmentId(nextDept);
    const nextSub =
      subDepartments.find((s) => s.departmentId === nextDept)?.id ?? '';
    setSubDepartmentId(nextSub);
  };

  const handleDepartmentChange = (nextDeptId: string) => {
    setDepartmentId(nextDeptId);
    const nextSub =
      subDepartments.find((s) => s.departmentId === nextDeptId)?.id ?? '';
    setSubDepartmentId(nextSub);
  };

  const roleSummary = ROLE_PERMISSIONS[role];

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Full Name is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid corporate Email Address.');
      return;
    }
    if (!username.trim()) {
      setError('Username is required.');
      return;
    }
    if (mode === 'create') {
      if (password.length < 6) {
        setError('Temporary Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Password and Confirm Password do not match.');
        return;
      }
    } else if (password && password !== confirmPassword) {
      setError('New Password and Confirm Password do not match.');
      return;
    }
    if (!regionalUnitId || !plantId) {
      setError('Please assign a valid Regional Unit and Plant.');
      return;
    }

    onSubmit({
      mode,
      id: editingUser?.id,
      fullName: fullName.trim(),
      email: email.trim(),
      username: username.trim(),
      ...(password ? { password } : {}),
      mobileNumber: mobileNumber.trim() || '—',
      employeeId: employeeId.trim() || '—',
      role,
      regionalUnitId,
      plantId,
      departmentId,
      subDepartmentId,
      status,
      avatarColor:
        editingUser?.avatarColor ??
        AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    });
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/45 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed right-0 top-0 z-50 flex h-screen w-[96vw] max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl focus:outline-none">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <Dialog.Title className="text-base font-bold text-navy-900">
                {mode === 'edit' ? 'Edit User Account' : 'Add New User'}
              </Dialog.Title>
              <Dialog.Description className="text-xs text-slate-500">
                {mode === 'edit'
                  ? 'Update user profile, role assignment, and organizational access.'
                  : 'Create an enterprise DOJO 2.0 user with role-based organizational access.'}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Scrollable Form */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-1 flex-col overflow-hidden"
            noValidate
          >
            <div className="flex-1 space-y-6 overflow-y-auto p-6 text-xs">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 font-medium text-red-700"
                >
                  {error}
                </div>
              )}

              {/* Section A: Personal Information */}
              <section className="space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <UserIcon className="h-4 w-4 text-brand-600" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                    A. Personal Information
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Suresh Kulkarni"
                      className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@yazaki.com"
                      className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Employee ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      placeholder="e.g. YZK-1605"
                      className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* Section B: Login Information */}
              <section className="space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <KeyRound className="h-4 w-4 text-brand-600" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                    B. Login Information
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Username *
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. suresh.kulkarni"
                      className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Account Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value as UserAccountStatus)
                      }
                      className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                    >
                      <option value="Active">Active</option>
                      <option value="Pending">Pending Activation</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      {mode === 'edit'
                        ? 'Reset Password (Optional)'
                        : 'Temporary Password *'}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={
                          mode === 'edit'
                            ? 'Leave blank to keep existing'
                            : 'Min. 6 characters'
                        }
                        className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-9 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label="Toggle password visibility"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-navy-900"
                      >
                        {showPassword ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Confirm Password {mode === 'create' ? '*' : ''}
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-9 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label="Toggle confirm password visibility"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-navy-900"
                      >
                        {showConfirmPassword ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section C: Role Assignment */}
              <section className="space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <ShieldCheck className="h-4 w-4 text-brand-600" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                    C. Role Assignment
                  </h3>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Assigned System Role *
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {USER_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </section>

              {/* Section D: Organizational Access (Cascading Dropdowns) */}
              <section className="space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Building2 className="h-4 w-4 text-brand-600" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                    D. Organizational Access
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Regional Unit *
                    </label>
                    <select
                      value={regionalUnitId}
                      onChange={(e) => handleRegionChange(e.target.value)}
                      className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                    >
                      {regionalUnits.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({r.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Plant *
                    </label>
                    <select
                      value={plantId}
                      onChange={(e) => handlePlantChange(e.target.value)}
                      className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                    >
                      {availablePlants.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Department
                    </label>
                    <select
                      value={departmentId}
                      onChange={(e) => handleDepartmentChange(e.target.value)}
                      className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                    >
                      {availableDepartments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Sub-department
                    </label>
                    <select
                      value={subDepartmentId}
                      onChange={(e) => setSubDepartmentId(e.target.value)}
                      className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                    >
                      {availableSubDepartments.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              {/* Section E: Read-Only Permissions Summary */}
              <section className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                    E. Permissions Summary — {role}
                  </h3>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
                    Read-only
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {roleSummary.scope}
                </p>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {roleSummary.permissions.map((perm) => (
                    <div
                      key={perm}
                      className="flex items-center gap-2 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{perm}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="navy" size="sm">
                {mode === 'edit' ? 'Save Changes' : 'Create User'}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
