import * as Dialog from '@radix-ui/react-dialog';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import { LEVEL_META } from '../mockData';
import type { TreeNodeView } from '../types';

interface DeleteConfirmModalProps {
  node: TreeNodeView | null;
  childCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmDelete: (node: TreeNodeView) => void;
}

export function DeleteConfirmModal({
  node,
  childCount,
  open,
  onOpenChange,
  onConfirmDelete,
}: DeleteConfirmModalProps) {
  if (!node) return null;

  const hasChildren = childCount > 0;
  const levelLabel = LEVEL_META[node.level].label;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/50 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <Dialog.Title className="text-base font-bold text-navy-900">
              {hasChildren ? 'Cannot Delete Record' : `Delete ${levelLabel}`}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close confirmation dialog"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="p-6">
            {hasChildren ? (
              <div className="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 text-xs text-orange-900">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                <div className="space-y-1">
                  <p className="font-bold">
                    Deletion Blocked — Child Records Exist
                  </p>
                  <p className="leading-relaxed">
                    <strong>{node.name}</strong> ({levelLabel}) currently has{' '}
                    <strong>{childCount}</strong> linked child record(s). Remove
                    or reassign all child records before deleting this node.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <div className="space-y-1">
                  <p className="font-bold">Confirm Permanent Removal</p>
                  <p className="leading-relaxed">
                    Are you sure you want to delete{' '}
                    <strong>{node.name}</strong> ({levelLabel})? This action
                    cannot be undone in the current session.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              {hasChildren ? 'Understood' : 'Cancel'}
            </Button>
            {!hasChildren && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  onConfirmDelete(node);
                  onOpenChange(false);
                }}
              >
                Delete Record
              </Button>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
