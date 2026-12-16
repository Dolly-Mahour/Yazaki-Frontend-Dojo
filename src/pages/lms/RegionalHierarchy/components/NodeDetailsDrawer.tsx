import * as Dialog from '@radix-ui/react-dialog';
import {
  ChevronRight,
  Edit3,
  MapPin,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import { LEVEL_META } from '../mockData';
import type { TreeNodeView } from '../types';

interface NodeDetailsDrawerProps {
  node: TreeNodeView | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (node: TreeNodeView) => void;
  onDelete: (node: TreeNodeView) => void;
  onAddChild: (node: TreeNodeView) => void;
}

export function NodeDetailsDrawer({
  node,
  open,
  onOpenChange,
  onEdit,
  onDelete,
  onAddChild,
}: NodeDetailsDrawerProps) {
  if (!node) return null;

  const meta = LEVEL_META[node.level];

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[1px]" />
        <Dialog.Content className="fixed right-0 top-0 z-50 flex h-screen w-[92vw] max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl focus:outline-none">
          {/* Drawer Header */}
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-5">
            <div className="min-w-0">
              <span
                className={cn(
                  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                  meta.badgeClass
                )}
              >
                {meta.label}
              </span>
              <Dialog.Title className="mt-2 truncate text-lg font-bold text-navy-900">
                {node.name}
              </Dialog.Title>
              <Dialog.Description className="text-xs text-slate-500">
                {node.code ? `Code: ${node.code}` : 'Organizational Node Details'}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close details panel"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 space-y-5 overflow-y-auto p-6 text-xs">
            {/* Status & Child Count */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Status
                </p>
                <span
                  className={cn(
                    'mt-1.5 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                    node.status === 'Active'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-slate-100 text-slate-600'
                  )}
                >
                  {node.status}
                </span>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Direct Children
                </p>
                <p className="mt-1.5 text-sm font-bold text-navy-900">
                  {node.childCount}{' '}
                  <span className="text-xs font-medium text-slate-500">
                    {node.childUnitLabel || 'Items'}
                  </span>
                </p>
              </div>
            </div>

            {/* Parent Hierarchy Path */}
            {node.parentChain.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Parent Hierarchy Path
                </p>
                <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs text-slate-600">
                  {node.parentChain.map((p, idx) => (
                    <span
                      key={`${p.name}-${idx}`}
                      className="inline-flex items-center gap-1"
                    >
                      {idx > 0 && (
                        <ChevronRight className="h-3 w-3 text-slate-400" />
                      )}
                      <span className="font-medium text-navy-900">{p.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Location */}
            {node.location && (
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Location
                </p>
                <p className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <MapPin className="h-3.5 w-3.5 text-brand-600" />
                  {node.location}
                </p>
              </div>
            )}

            {/* Description */}
            {node.description && (
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Description
                </p>
                <p className="leading-relaxed text-slate-600">
                  {node.description}
                </p>
              </div>
            )}

            {/* Mapped Customers (for Line nodes — shows flexible many-to-many mapping) */}
            {node.mappedCustomers && node.mappedCustomers.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Mapped Customers (Flexible Association)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {node.mappedCustomers.map((c) => (
                    <span
                      key={c.id}
                      className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800"
                    >
                      {c.name} ({c.code})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Immediate Children List */}
            {node.children.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Immediate Child Records ({node.children.length})
                </p>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {node.children.map((child) => (
                    <div
                      key={child.key}
                      className="flex items-center justify-between px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-navy-900">
                          {child.name}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {LEVEL_META[child.level].label}
                          {child.code ? ` · ${child.code}` : ''}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                          child.status === 'Active'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-slate-100 text-slate-600'
                        )}
                      >
                        {child.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => {
                onOpenChange(false);
                onDelete(node);
              }}
            >
              Delete
            </Button>

            <div className="flex items-center gap-2">
              {meta.nextLevel && (
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                  onClick={() => {
                    onOpenChange(false);
                    onAddChild(node);
                  }}
                >
                  Add {LEVEL_META[meta.nextLevel].shortLabel}
                </Button>
              )}
              <Button
                variant="navy"
                size="sm"
                leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                onClick={() => {
                  onOpenChange(false);
                  onEdit(node);
                }}
              >
                Edit
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
