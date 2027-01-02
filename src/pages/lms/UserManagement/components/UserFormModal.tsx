import * as Dialog from '@radix-ui/react-dialog';
import {
  ChevronDown,
  Eye,
  EyeOff,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Button } from '../../../../components/ui/Button';
import {
  useTrainingService,
  useWorkersService,
  type RoleRecord,
  type WorkerRecord,
} from '../../../../services';
import { cn } from '../../../../utils/cn';
import { AVATAR_COLORS } from '../mockData';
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
  roleId?: number | null;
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
  roles: RoleRecord[];
  onSubmit: (payload: UserFormPayload) => void | Promise<void>;
}

type DirectoryFilter = 'all' | 'trainee' | 'employee';

interface RecordedPerson {
  key: string;
  kind: 'trainee' | 'employee';
  fullName: string;
  identifier: string;
  email: string;
  mobileNumber: string;
  regionName: string;
  plantName: string;
  departmentName: string;
  subDepartmentName: string;
}

const PORTAL_DISPLAY_LABELS: Array<{
  key: keyof RoleRecord['visiblePortals'];
  label: string;
}> = [
  { key: 'lms', label: 'Learning Center' },
  { key: 'manpower', label: 'Manpower Management' },
  { key: 'defects', label: 'Defect Management' },
];

export function UserFormModal({
  open,
  onOpenChange,
  mode,
  editingUser,
  roles,
  onSubmit,
}: UserFormModalProps) {
  const workersService = useWorkersService();
  const trainingService = useTrainingService();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRoleName, setSelectedRoleName] = useState<string>('');
  const [status, setStatus] = useState<UserAccountStatus>('Active');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Recorded Employee / DOJO Trainee selector state
  const [recordedTrainees, setRecordedTrainees] = useState<WorkerRecord[]>([]);
  const [recordedEmployees, setRecordedEmployees] = useState<WorkerRecord[]>(
    []
  );
  const [directoryFilter, setDirectoryFilter] =
    useState<DirectoryFilter>('all');
  const [directorySearch, setDirectorySearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<RecordedPerson | null>(
    null
  );
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Load recorded employees and DOJO trainees when Create modal opens
  useEffect(() => {
    if (!open || mode !== 'create') return;
    let cancelled = false;

    Promise.all([
      trainingService.getAllBatchTrainees().catch(() => [] as WorkerRecord[]),
      workersService
        .getAllEmployees({ page: 1, pageSize: 500 })
        .then((res) => res.items)
        .catch(() => [] as WorkerRecord[]),
    ]).then(([traineesList, employeesList]) => {
      if (cancelled) return;
      setRecordedTrainees(traineesList.filter((t) => t.isActive !== false));
      setRecordedEmployees(
        employeesList.filter(
          (e) =>
            e.isActive !== false &&
            (e.role ?? '').trim().toUpperCase() !== 'TRAINEE'
        )
      );
    });

    return () => {
      cancelled = true;
    };
  }, [open, mode, trainingService, workersService]);

  // Close searchable dropdown when clicking outside
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [dropdownOpen]);

  // Reset form on open
  useEffect(() => {
    if (!open) return;
    setError('');
    setPassword('');
    setShowPassword(false);
    setDirectoryFilter('all');
    setDirectorySearch('');
    setDropdownOpen(false);
    setSelectedPerson(null);
    setIsSubmitting(false);

    if (mode === 'edit' && editingUser) {
      setFullName(editingUser.fullName);
      setEmail(editingUser.email);
      setStatus(editingUser.status);
      setSelectedRoleName(editingUser.role || roles[0]?.name || 'Admin');
      return;
    }

    setFullName('');
    setEmail('');
    setStatus('Active');
    setSelectedRoleName(roles[0]?.name ?? 'Admin');
  }, [open, mode, editingUser, roles]);

  const recordedPeople: RecordedPerson[] = useMemo(() => {
    const traineeItems: RecordedPerson[] = recordedTrainees.map((t) => ({
      key: `trainee-${t.id}`,
      kind: 'trainee',
      fullName: t.fullName,
      identifier: (t.lcEmplId || t.workerCode || '').trim(),
      email: (t.email ?? '').trim(),
      mobileNumber: (t.primaryContact ?? '').trim(),
      regionName: (t.regionName ?? '').trim(),
      plantName: (t.plantName ?? '').trim(),
      departmentName: (t.departmentName ?? '').trim(),
      subDepartmentName: (t.subDepartmentName ?? '').trim(),
    }));

    const employeeItems: RecordedPerson[] = recordedEmployees.map((e) => ({
      key: `employee-${e.id}`,
      kind: 'employee',
      fullName: e.fullName,
      identifier: (e.employeeCode || e.workerCode || '').trim(),
      email: (e.email ?? '').trim(),
      mobileNumber: (e.primaryContact ?? '').trim(),
      regionName: (e.regionName ?? '').trim(),
      plantName: (e.plantName ?? '').trim(),
      departmentName: (e.departmentName ?? '').trim(),
      subDepartmentName: (e.subDepartmentName ?? '').trim(),
    }));

    return [...traineeItems, ...employeeItems];
  }, [recordedTrainees, recordedEmployees]);

  const filteredPeople = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    return recordedPeople.filter((p) => {
      if (directoryFilter === 'trainee' && p.kind !== 'trainee') return false;
      if (directoryFilter === 'employee' && p.kind !== 'employee') return false;
      if (!q) return true;
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.identifier.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
      );
    });
  }, [recordedPeople, directoryFilter, directorySearch]);

  const selectedRoleObj = useMemo(() => {
    const norm = selectedRoleName.trim().toLowerCase();
    return (
      roles.find(
        (r) => r.name.toLowerCase() === norm || r.code.toLowerCase() === norm
      ) ??
      roles[0] ??
      null
    );
  }, [roles, selectedRoleName]);

  const visiblePortalNames = useMemo(() => {
    if (!selectedRoleObj) return [];
    return PORTAL_DISPLAY_LABELS.filter(
      (p) => selectedRoleObj.visiblePortals[p.key]
    ).map((p) => p.label);
  }, [selectedRoleObj]);

  const handleSelectPerson = (person: RecordedPerson) => {
    setSelectedPerson(person);
    setDirectorySearch(
      `${person.fullName}${person.identifier ? ` (${person.identifier})` : ''}`
    );
    setFullName(person.fullName);
    if (person.email) {
      setEmail(person.email);
    }
    setDropdownOpen(false);
    if (error) setError('');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Full Name is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid Email Address.');
      return;
    }
    if (mode === 'create' && password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (mode === 'edit' && password && password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (!selectedRoleName.trim()) {
      setError('Please select a role.');
      return;
    }

    const derivedUsername =
      editingUser?.username ||
      email.trim().split('@')[0] ||
      fullName.trim().toLowerCase().replace(/\s+/g, '.');

    setIsSubmitting(true);
    setError('');
    try {
      await onSubmit({
        mode,
        id: editingUser?.id,
        fullName: fullName.trim(),
        email: email.trim(),
        username: derivedUsername,
        ...(password ? { password } : {}),
        mobileNumber:
          selectedPerson?.mobileNumber || editingUser?.mobileNumber || '—',
        employeeId:
          selectedPerson?.identifier || editingUser?.employeeId || '—',
        role: selectedRoleObj?.name ?? selectedRoleName.trim(),
        roleId: selectedRoleObj?.id ?? editingUser?.roleId ?? null,
        regionalUnitId:
          selectedPerson?.regionName || editingUser?.regionalUnitId || '',
        plantId: selectedPerson?.plantName || editingUser?.plantId || '',
        departmentId:
          selectedPerson?.departmentName || editingUser?.departmentId || '',
        subDepartmentId:
          selectedPerson?.subDepartmentName ||
          editingUser?.subDepartmentId ||
          '',
        status,
        avatarColor:
          editingUser?.avatarColor ??
          AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      });
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save user account.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/45 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[92vh] w-[94vw] max-w-[500px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-full border border-brand-100 bg-brand-50 text-brand-600">
                <UserPlus className="h-4.5 w-4.5" />
              </div>
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  {mode === 'edit' ? 'Edit User' : 'Create New User'}
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  {mode === 'edit'
                    ? 'Update user account details and role assignment.'
                    : 'Assign a system role and portal access to a user.'}
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Scrollable Form */}
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="flex flex-1 flex-col overflow-y-auto px-6 py-5"
            noValidate
          >
            <div className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-xs font-medium text-brand-700"
                >
                  {error}
                </div>
              )}

              {/* Select Recorded Employee or DOJO Trainee Box */}
              {mode === 'create' && (
                <div className="rounded-2xl border border-brand-100/90 bg-brand-50/30 p-4">
                  <div className="flex items-center gap-2 text-brand-600">
                    <UserPlus className="h-4 w-4 shrink-0" />
                    <span className="text-xs font-bold">
                      Select Recorded Employee or DOJO Trainee
                    </span>
                  </div>

                  {/* Searchable Dropdown Input */}
                  <div ref={dropdownRef} className="relative mt-3">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={directorySearch}
                      onFocus={() => setDropdownOpen(true)}
                      onChange={(e) => {
                        setDirectorySearch(e.target.value);
                        setDropdownOpen(true);
                        if (!e.target.value.trim()) setSelectedPerson(null);
                      }}
                      placeholder="Type to search employee or trainee (ID, name, email)..."
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-9 text-xs text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15 focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Toggle directory list"
                      onClick={() => setDropdownOpen((o) => !o)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-navy-900"
                    >
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 transition-transform',
                          dropdownOpen && 'rotate-180'
                        )}
                      />
                    </button>

                    {dropdownOpen && (
                      <div className="absolute left-0 right-0 top-full z-20 mt-1.5 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                        {filteredPeople.length === 0 ? (
                          <div className="px-3.5 py-3 text-center text-xs text-slate-400">
                            No matching employees or DOJO trainees found.
                          </div>
                        ) : (
                          filteredPeople.slice(0, 50).map((person) => (
                            <button
                              key={person.key}
                              type="button"
                              onClick={() => handleSelectPerson(person)}
                              className={cn(
                                'flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-left text-xs transition-colors hover:bg-brand-50/60',
                                selectedPerson?.key === person.key &&
                                  'bg-brand-50'
                              )}
                            >
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-navy-900">
                                  {person.fullName}
                                </p>
                                <p className="truncate text-[11px] text-slate-500">
                                  {person.identifier || 'No ID'}
                                  {person.email ? ` · ${person.email}` : ''}
                                </p>
                              </div>
                              <span
                                className={cn(
                                  'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                                  person.kind === 'trainee'
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-slate-100 text-navy-900'
                                )}
                              >
                                {person.kind === 'trainee'
                                  ? 'DOJO Trainee'
                                  : 'Employee'}
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  {/* Filter Pills */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {(
                      [
                        {
                          id: 'all',
                          label: `All (${recordedPeople.length})`,
                        },
                        {
                          id: 'trainee',
                          label: `DOJO Trainees (${recordedTrainees.length})`,
                        },
                        {
                          id: 'employee',
                          label: `Employees (${recordedEmployees.length})`,
                        },
                      ] as const
                    ).map((pill) => {
                      const active = directoryFilter === pill.id;
                      return (
                        <button
                          key={pill.id}
                          type="button"
                          onClick={() => setDirectoryFilter(pill.id)}
                          className={cn(
                            'cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors',
                            active
                              ? 'border-brand-600 bg-brand-600 text-white shadow-xs'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:text-navy-900'
                          )}
                        >
                          {pill.label}
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-2.5 text-[11px] text-slate-500">
                    Search and select an employee or DOJO trainee to auto-fill
                    their credentials.
                  </p>
                </div>
              )}

              {/* Full Name */}
              <div>
                <label
                  htmlFor="user-full-name"
                  className="mb-1.5 block text-xs font-semibold text-navy-900"
                >
                  Full Name <span className="text-brand-600">*</span>
                </label>
                <input
                  id="user-full-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter full name"
                  className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/15 focus:outline-none"
                />
              </div>

              {/* Email Address */}
              <div>
                <label
                  htmlFor="user-email-address"
                  className="mb-1.5 block text-xs font-semibold text-navy-900"
                >
                  Email Address <span className="text-brand-600">*</span>
                </label>
                <input
                  id="user-email-address"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter email address"
                  className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/15 focus:outline-none"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="user-password"
                  className="mb-1.5 block text-xs font-semibold text-navy-900"
                >
                  {mode === 'edit' ? (
                    'Password (Optional)'
                  ) : (
                    <>
                      Password <span className="text-brand-600">*</span>
                    </>
                  )}
                </label>
                <div className="relative">
                  <input
                    id="user-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={
                      mode === 'edit'
                        ? 'Leave blank to keep existing password'
                        : 'Enter password (min 6 characters)'
                    }
                    className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-3.5 pr-10 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-navy-900"
                  >
                    {showPassword ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Must be at least 6 characters long.
                </p>
              </div>

              {/* Role Assignment */}
              <div>
                <label
                  htmlFor="user-role-assignment"
                  className="mb-1.5 block text-xs font-semibold text-navy-900"
                >
                  Role Assignment <span className="text-brand-600">*</span>
                </label>
                <div className="relative">
                  <select
                    id="user-role-assignment"
                    value={selectedRoleName}
                    onChange={(e) => setSelectedRoleName(e.target.value)}
                    className="h-10.5 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/60 pl-3.5 pr-9 text-sm font-medium text-navy-900 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/15 focus:outline-none"
                  >
                    {roles.length === 0 ? (
                      <option value={selectedRoleName || 'Admin'}>
                        {selectedRoleName || 'Admin'}
                      </option>
                    ) : (
                      roles.map((r) => (
                        <option key={r.id} value={r.name}>
                          {r.name}
                        </option>
                      ))
                    )}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                </div>

                {/* Role Permission Preview */}
                {selectedRoleObj && (
                  <div className="mt-2.5 rounded-xl border border-brand-100 bg-brand-50/40 px-4 py-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-navy-900">
                        Role Permission Preview ({selectedRoleObj.name})
                      </span>
                      <span className="font-bold text-brand-600">
                        {selectedRoleObj.enabledPermissions.length}{' '}
                        {selectedRoleObj.enabledPermissions.length === 1
                          ? 'permission'
                          : 'permissions'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Portals:{' '}
                      <strong className="font-semibold text-navy-900">
                        {visiblePortalNames.length > 0
                          ? visiblePortalNames.join(', ')
                          : 'None'}
                      </strong>
                    </p>
                  </div>
                )}
              </div>

              {/* Status */}
              <div>
                <label
                  htmlFor="user-status"
                  className="mb-1.5 block text-xs font-semibold text-navy-900"
                >
                  Status
                </label>
                <div className="relative">
                  <select
                    id="user-status"
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as UserAccountStatus)
                    }
                    className="h-10.5 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/60 pl-3.5 pr-9 text-sm font-medium text-navy-900 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/15 focus:outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    {mode === 'edit' && status === 'Pending' && (
                      <option value="Pending">Pending</option>
                    )}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 flex items-center justify-end gap-2 pt-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={isSubmitting}
                className="rounded-full px-4"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSubmitting}
                className="rounded-full px-5"
              >
                {isSubmitting
                  ? 'Saving...'
                  : mode === 'edit'
                    ? 'Save Changes'
                    : 'Create User'}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
