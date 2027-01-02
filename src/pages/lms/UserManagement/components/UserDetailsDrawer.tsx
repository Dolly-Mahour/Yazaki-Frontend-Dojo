import * as Dialog from '@radix-ui/react-dialog';
import {
  Building2,
  CheckCircle2,
  Clock,
  Edit3,
  Mail,
  Phone,
  Power,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import type { RoleRecord } from '../../../../services';
import { cn } from '../../../../utils/cn';
import { INITIAL_HIERARCHY_DATA } from '../../RegionalHierarchy/mockData';
import { getInitials, ROLE_PERMISSIONS } from '../mockData';
import type { SystemUser } from '../types';

interface UserDetailsDrawerProps {
  user: SystemUser | null;
  roles?: RoleRecord[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (user: SystemUser) => void;
  onToggleStatus: (user: SystemUser) => void;
}

export function UserDetailsDrawer({
  user,
  roles = [],
  open,
  onOpenChange,
  onEdit,
  onToggleStatus,
}: UserDetailsDrawerProps) {
  if (!user) return null;

  const region = INITIAL_HIERARCHY_DATA.regionalUnits.find(
    (r) => r.id === user.regionalUnitId
  );
  const plant = INITIAL_HIERARCHY_DATA.plants.find(
    (p) => p.id === user.plantId
  );
  const dept = INITIAL_HIERARCHY_DATA.departments.find(
    (d) => d.id === user.departmentId
  );
  const subDept = INITIAL_HIERARCHY_DATA.subDepartments.find(
    (s) => s.id === user.subDepartmentId
  );
  const matchedRbacRole = roles.find(
    (r) =>
      r.name.toLowerCase() === user.role.toLowerCase() ||
      r.code.toLowerCase() === user.role.toLowerCase()
  );
  const fallbackSummary = ROLE_PERMISSIONS[user.role];
  const roleScope =
    matchedRbacRole?.description ||
    fallbackSummary?.scope ||
    'Role permissions managed via Roles & Permissions (RBAC).';
  const rolePermissionsList = matchedRbacRole
    ? matchedRbacRole.enabledPermissions
    : (fallbackSummary?.permissions ?? []);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[1px]" />
        <Dialog.Content className="fixed right-0 top-0 z-50 flex h-screen w-[92vw] max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl focus:outline-none">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-5">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-xs',
                  user.avatarColor
                )}
              >
                {getInitials(user.fullName)}
              </div>
              <div className="min-w-0">
                <Dialog.Title className="truncate text-base font-bold text-navy-900">
                  {user.fullName}
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  {user.role} · {user.employeeId}
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close user details"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-5 overflow-y-auto p-6 text-xs">
            {/* Status & Last Login */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Account Status
                </p>
                <span
                  className={cn(
                    'mt-1.5 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                    user.status === 'Active'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : user.status === 'Pending'
                        ? 'border-orange-200 bg-orange-50 text-orange-700'
                        : 'border-slate-200 bg-slate-100 text-slate-600'
                  )}
                >
                  {user.status}
                </span>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Last Login
                </p>
                <p className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-navy-900">
                  <Clock className="h-3 w-3 text-slate-400" />
                  {user.lastLogin}
                </p>
              </div>
            </div>

            {/* Contact & Login */}
            <div className="space-y-2 rounded-xl border border-slate-200 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Contact &amp; Identity
              </p>
              <p className="flex items-center gap-2 text-slate-700">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <span>{user.email}</span>
              </p>
              <p className="flex items-center gap-2 text-slate-700">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                <span>{user.mobileNumber}</span>
              </p>
              <p className="text-[11px] text-slate-500">
                Username:{' '}
                <strong className="font-mono text-navy-900">
                  {user.username}
                </strong>{' '}
                · Created: {user.createdAt}
              </p>
            </div>

            {/* Organizational Access */}
            <div className="space-y-2 rounded-xl border border-slate-200 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Building2 className="h-3.5 w-3.5" />
                Organizational Access
              </p>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div>
                  <p className="text-[10px] text-slate-400">Regional Unit</p>
                  <p className="font-semibold text-navy-900">
                    {region?.name ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Plant</p>
                  <p className="font-semibold text-navy-900">
                    {plant?.name ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Department</p>
                  <p className="font-medium text-slate-700">
                    {dept?.name ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Sub-department</p>
                  <p className="font-medium text-slate-700">
                    {subDept?.name ?? '—'}
                  </p>
                </div>
              </div>
            </div>

            {/* Permissions Summary */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-navy-900">
                <ShieldCheck className="h-3.5 w-3.5 text-brand-600" />
                Role Permissions ({user.role})
              </p>
              <p className="text-[11px] text-slate-500">{roleScope}</p>
              <ul className="space-y-1.5 pt-1">
                {rolePermissionsList.length === 0 ? (
                  <li className="text-[11px] text-slate-400">
                    No active permissions assigned.
                  </li>
                ) : (
                  rolePermissionsList.map((perm) => (
                    <li
                      key={perm}
                      className="flex items-center gap-2 text-[11px] font-medium text-slate-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{perm}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
            <Button
              variant={user.status === 'Active' ? 'danger' : 'secondary'}
              size="sm"
              leftIcon={<Power className="h-3.5 w-3.5" />}
              onClick={() => {
                onToggleStatus(user);
                onOpenChange(false);
              }}
            >
              {user.status === 'Active' ? 'Deactivate' : 'Activate'}
            </Button>

            <Button
              variant="navy"
              size="sm"
              leftIcon={<Edit3 className="h-3.5 w-3.5" />}
              onClick={() => {
                onOpenChange(false);
                onEdit(user);
              }}
            >
              Edit User
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
