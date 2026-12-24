import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Activity,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronRight,
  Cog,
  Edit3,
  Eye,
  GitBranch,
  Globe,
  Layers,
  MoreVertical,
  Plus,
  Tag,
  Trash2,
} from 'lucide-react';
import { cn } from '../../../../utils/cn';
import { LEVEL_META } from '../mockData';
import type { HierarchyLevel, TreeNodeView } from '../types';

interface HierarchyTreeProps {
  nodes: TreeNodeView[];
  expandedKeys: Set<string>;
  onToggleExpand: (key: string) => void;
  onViewDetails: (node: TreeNodeView) => void;
  onAddChild: (node: TreeNodeView) => void;
  onEdit: (node: TreeNodeView) => void;
  onDelete: (node: TreeNodeView) => void;
}

const LEVEL_ICONS: Record<HierarchyLevel, typeof Globe> = {
  'regional-unit': Globe,
  plant: Building2,
  department: Layers,
  'sub-department': GitBranch,
  'yc-category': Tag,
  customer: Briefcase,
  line: Activity,
  process: Cog,
};

function TreeBranch({
  node,
  depth,
  expandedKeys,
  onToggleExpand,
  onViewDetails,
  onAddChild,
  onEdit,
  onDelete,
}: {
  node: TreeNodeView;
  depth: number;
  expandedKeys: Set<string>;
  onToggleExpand: (key: string) => void;
  onViewDetails: (node: TreeNodeView) => void;
  onAddChild: (node: TreeNodeView) => void;
  onEdit: (node: TreeNodeView) => void;
  onDelete: (node: TreeNodeView) => void;
}) {
  const isExpanded = expandedKeys.has(node.key);
  const hasChildren = node.children.length > 0;
  const meta = LEVEL_META[node.level];
  const Icon = LEVEL_ICONS[node.level];

  const handleRowClick = () => {
    if (hasChildren) {
      onToggleExpand(node.key);
    } else {
      onViewDetails(node);
    }
  };

  return (
    <div className="relative">
      {/* Node Row */}
      <div
        onClick={handleRowClick}
        className={cn(
          'group relative flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-2.5 transition-all hover:border-slate-200/90 hover:bg-slate-50/90',
          depth === 0 && 'border-slate-200/80 bg-white shadow-2xs'
        )}
      >
        {/* Left: Chevron + Icon + Name + Code + Level Badge */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {/* Expand/Collapse Chevron */}
          <button
            type="button"
            aria-label={isExpanded ? 'Collapse node' : 'Expand node'}
            onClick={(e) => {
              e.stopPropagation();
              if (hasChildren) onToggleExpand(node.key);
            }}
            className={cn(
              'flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors',
              hasChildren
                ? 'cursor-pointer hover:bg-slate-200/70 hover:text-navy-900'
                : 'invisible'
            )}
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>

          {/* Level Icon Badge */}
          <div
            className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
              meta.iconBgClass
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.9} />
          </div>

          {/* Name + Optional Code + Level Pill */}
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="truncate text-[13px] font-bold text-navy-900">
              {node.name}
            </span>

            {node.code && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500">
                {node.code}
              </span>
            )}

            <span
              className={cn(
                'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                meta.badgeClass
              )}
            >
              {meta.shortLabel}
            </span>

            {node.level === 'line' &&
              node.mappedCustomers &&
              node.mappedCustomers.length > 1 && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                  Shared ({node.mappedCustomers.length} Customers)
                </span>
              )}
          </div>
        </div>

        {/* Right: Child Count Pill + Status Badge + Three-Dot Action Menu */}
        <div
          className="flex shrink-0 items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {node.childCount > 0 && (
            <span className="hidden rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 sm:inline-flex">
              {node.childCount} {node.childUnitLabel}
            </span>
          )}

          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
              node.status === 'Active'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-slate-100 text-slate-500'
            )}
          >
            {node.status}
          </span>

          {/* Three-Dot Action Menu */}
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                aria-label={`Actions for ${node.name}`}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-navy-900 focus:outline-none"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={6}
                className="z-50 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl focus:outline-none"
              >
                <DropdownMenu.Item
                  onSelect={() => onViewDetails(node)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 outline-none hover:bg-slate-100 hover:text-navy-900"
                >
                  <Eye className="h-3.5 w-3.5 text-slate-400" />
                  <span>View Details</span>
                </DropdownMenu.Item>

                {meta.nextLevel && (
                  <DropdownMenu.Item
                    onSelect={() => onAddChild(node)}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 outline-none hover:bg-slate-100 hover:text-navy-900"
                  >
                    <Plus className="h-3.5 w-3.5 text-slate-400" />
                    <span>Add {LEVEL_META[meta.nextLevel].shortLabel}</span>
                  </DropdownMenu.Item>
                )}

                <DropdownMenu.Item
                  onSelect={() => onEdit(node)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 outline-none hover:bg-slate-100 hover:text-navy-900"
                >
                  <Edit3 className="h-3.5 w-3.5 text-slate-400" />
                  <span>Edit</span>
                </DropdownMenu.Item>

                <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />

                <DropdownMenu.Item
                  onSelect={() => onDelete(node)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-red-600 outline-none hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </div>

      {/* Recursive Children with Subtle Connecting Tree Guide Lines */}
      {hasChildren && isExpanded && (
        <div className="relative ml-5 mt-1 space-y-1 border-l border-slate-200 pl-4 sm:ml-6 sm:pl-5">
          {node.children.map((child) => (
            <div key={child.key} className="relative">
              {/* Horizontal connector tick */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-4 top-5 h-px w-3.5 bg-slate-200 sm:-left-5 sm:w-4"
              />
              <TreeBranch
                node={child}
                depth={depth + 1}
                expandedKeys={expandedKeys}
                onToggleExpand={onToggleExpand}
                onViewDetails={onViewDetails}
                onAddChild={onAddChild}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function HierarchyTree({
  nodes,
  expandedKeys,
  onToggleExpand,
  onViewDetails,
  onAddChild,
  onEdit,
  onDelete,
}: HierarchyTreeProps) {
  if (nodes.length === 0) {
    return (
      <div className="py-12 text-center text-xs text-slate-500">
        No organizational hierarchy records match your current search or filter
        criteria.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {nodes.map((rootNode) => (
        <TreeBranch
          key={rootNode.key}
          node={rootNode}
          depth={0}
          expandedKeys={expandedKeys}
          onToggleExpand={onToggleExpand}
          onViewDetails={onViewDetails}
          onAddChild={onAddChild}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
