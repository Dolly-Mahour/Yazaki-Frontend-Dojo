import * as Dialog from '@radix-ui/react-dialog';
import { ShieldPlus, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import type { RoleConfig, RoleGroup } from '../types';

interface AddRoleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingRoles: RoleConfig[];
  onCreateRole: (role: RoleConfig) => void;
}

export function AddRoleModal({
  open,
  onOpenChange,
  existingRoles,
  onCreateRole,
}: AddRoleModalProps) {
  const [name, setName] = useState('');
  const [group, setGroup] = useState<RoleGroup>('staff');
  const [description, setDescription] = useState('');
  const [cloneFromId, setCloneFromId] = useState<string>('none');
  const [error, setError] = useState('');

  const resetForm = () => {
    setName('');
    setGroup('staff');
    setDescription('');
    setCloneFromId('none');
    setError('');
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) resetForm();
    onOpenChange(nextOpen);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim().toUpperCase();
    if (!trimmed) {
      setError('Please enter a role name.');
      return;
    }
    if (existingRoles.some((r) => r.name.toUpperCase() === trimmed)) {
      setError('A role with this name already exists.');
      return;
    }

    const template = existingRoles.find((r) => r.id === cloneFromId);
    const newRole: RoleConfig = {
      id: `role-${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
      name: trimmed,
      group,
      description:
        description.trim() ||
        `Custom ${group} role with tailored portal visibility and granular permissions.`,
      userCount: 0,
      visiblePortals: template
        ? { ...template.visiblePortals }
        : { lms: true, manpower: false, defects: false },
      enabledPermissions: template ? [...template.enabledPermissions] : [],
    };

    onCreateRole(newRole);
    resetForm();
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[94vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-100 bg-brand-50 text-brand-600">
                <ShieldPlus className="h-5 w-5" />
              </div>
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Add New Role
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  Create a staff or operator role and configure its permissions.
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

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Role Category */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-900">
                Role Type
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setGroup('staff')}
                  className={cn(
                    'flex cursor-pointer flex-col items-start rounded-xl border p-3 text-left transition-all',
                    group === 'staff'
                      ? 'border-brand-600 bg-brand-50/50 ring-1 ring-brand-600/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  )}
                >
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-600">
                    STAFF ROLE
                  </span>
                  <span className="mt-1.5 text-[11px] text-slate-500">
                    Managers, trainers, engineers &amp; admins
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setGroup('operator')}
                  className={cn(
                    'flex cursor-pointer flex-col items-start rounded-xl border p-3 text-left transition-all',
                    group === 'operator'
                      ? 'border-amber-500 bg-amber-50/60 ring-1 ring-amber-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  )}
                >
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700">
                    OPERATOR ROLE
                  </span>
                  <span className="mt-1.5 text-[11px] text-slate-500">
                    Shop-floor trainees &amp; line operators
                  </span>
                </button>
              </div>
            </div>

            {/* Role Name */}
            <div>
              <label
                htmlFor="new-role-name"
                className="mb-1.5 block text-xs font-semibold text-navy-900"
              >
                Role Name <span className="text-brand-600">*</span>
              </label>
              <input
                id="new-role-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. SHIFT SUPERVISOR"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-medium text-navy-900 uppercase placeholder:normal-case placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              />
              {error && (
                <p className="mt-1 text-xs font-medium text-brand-600">
                  {error}
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="new-role-desc"
                className="mb-1.5 block text-xs font-semibold text-navy-900"
              >
                Description
              </label>
              <textarea
                id="new-role-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what this role oversees across portals..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Clone permissions template */}
            <div>
              <label
                htmlFor="clone-role-select"
                className="mb-1.5 block text-xs font-semibold text-navy-900"
              >
                Copy Permissions From (Optional)
              </label>
              <select
                id="clone-role-select"
                value={cloneFromId}
                onChange={(e) => setCloneFromId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs font-medium text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none"
              >
                <option value="none">Start with empty permissions</option>
                {existingRoles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.enabledPermissions.length} active)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="secondary"
                size="sm"
                className="rounded-full px-4"
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                className="rounded-full px-5"
              >
                Create Role
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
