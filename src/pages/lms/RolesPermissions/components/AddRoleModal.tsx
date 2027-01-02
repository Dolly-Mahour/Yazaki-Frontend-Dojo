import * as Dialog from '@radix-ui/react-dialog';
import { ShieldPlus, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import type { RoleConfig, RoleGroup } from '../types';

export interface RoleFormPayload {
  name: string;
  group: RoleGroup;
}

interface AddRoleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingRoles: RoleConfig[];
  editingRole?: RoleConfig | null;
  onSubmitRole: (
    payload: RoleFormPayload,
    editingRoleId?: string
  ) => Promise<void>;
}

export function AddRoleModal({
  open,
  onOpenChange,
  existingRoles,
  editingRole = null,
  onSubmitRole,
}: AddRoleModalProps) {
  const isEdit = Boolean(editingRole);
  const [name, setName] = useState('');
  const [group, setGroup] = useState<RoleGroup>('staff');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setIsSubmitting(false);
    if (editingRole) {
      setName(editingRole.name);
      setGroup(editingRole.group);
    } else {
      setName('');
      setGroup('staff');
    }
  }, [open, editingRole]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting) return;
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim().toUpperCase();
    if (!trimmed) {
      setError('Please enter a role name.');
      return;
    }
    if (
      existingRoles.some(
        (r) =>
          r.name.toUpperCase() === trimmed &&
          (!editingRole || r.id !== editingRole.id)
      )
    ) {
      setError('A role with this name already exists.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      await onSubmitRole({ name: trimmed, group }, editingRole?.id);
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEdit
            ? 'Failed to update role.'
            : 'Failed to create role.'
      );
    } finally {
      setIsSubmitting(false);
    }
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
                  {isEdit ? 'Edit Role' : 'Add New Role'}
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  {isEdit
                    ? 'Update role name or role type.'
                    : 'Create a staff or operator role and configure its permissions.'}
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

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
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

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={isSubmitting}
                className="rounded-full px-4"
                onClick={() => handleOpenChange(false)}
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
                  ? isEdit
                    ? 'Saving...'
                    : 'Creating...'
                  : isEdit
                    ? 'Save Role'
                    : 'Create Role'}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
