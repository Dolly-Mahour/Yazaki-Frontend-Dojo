import * as Dialog from '@radix-ui/react-dialog';
import { Check, Info, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import { LEVEL_META } from '../mockData';
import type {
  EntityStatus,
  HierarchyDataset,
  HierarchyLevel,
  TreeNodeView,
} from '../types';

export interface FormSubmitPayload {
  mode: 'create' | 'edit';
  level: HierarchyLevel;
  entityId?: string;
  name: string;
  code: string;
  description: string;
  location: string;
  isCritical: boolean;
  status: EntityStatus;
  regionalUnitId: string;
  plantId: string;
  departmentId: string;
  subDepartmentId: string;
  ycCategoryId: string;
  lineId: string;
  customerIds: string[];
}

interface HierarchyFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  initialLevel: HierarchyLevel;
  editingNode: TreeNodeView | null;
  presetContext?: TreeNodeView['contextIds'];
  dataset: HierarchyDataset;
  onSubmit: (payload: FormSubmitPayload) => void;
}

const ALL_LEVELS: HierarchyLevel[] = [
  'regional-unit',
  'plant',
  'department',
  'sub-department',
  'yc-category',
  'customer',
  'line',
  'process',
];

export function HierarchyFormModal({
  open,
  onOpenChange,
  mode,
  initialLevel,
  editingNode,
  presetContext,
  dataset,
  onSubmit,
}: HierarchyFormModalProps) {
  const [level, setLevel] = useState<HierarchyLevel>(initialLevel);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [isCritical, setIsCritical] = useState(false);
  const [status, setStatus] = useState<EntityStatus>('Active');
  const [regionalUnitId, setRegionalUnitId] = useState('');
  const [plantId, setPlantId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [subDepartmentId, setSubDepartmentId] = useState('');
  const [ycCategoryId, setYcCategoryId] = useState('');
  const [lineId, setLineId] = useState('');
  const [customerIds, setCustomerIds] = useState<string[]>([]);
  const [error, setError] = useState('');

  // Populate initial state when modal opens
  useEffect(() => {
    if (!open) return;
    setError('');

    if (mode === 'edit' && editingNode) {
      setLevel(editingNode.level);
      setName(editingNode.name);
      setCode(editingNode.code ?? '');
      setDescription(editingNode.description ?? '');
      setLocation(editingNode.location ?? '');
      setIsCritical(Boolean(editingNode.isCritical));
      setStatus(editingNode.status);
      setRegionalUnitId(
        editingNode.contextIds.regionalUnitId ??
          dataset.regionalUnits[0]?.id ??
          ''
      );
      setPlantId(
        editingNode.contextIds.plantId ?? dataset.plants[0]?.id ?? ''
      );
      setDepartmentId(
        editingNode.contextIds.departmentId ?? dataset.departments[0]?.id ?? ''
      );
      setSubDepartmentId(
        editingNode.contextIds.subDepartmentId ??
          dataset.subDepartments[0]?.id ??
          ''
      );
      setYcCategoryId(
        editingNode.contextIds.ycCategoryId ??
          dataset.ycCategories[0]?.id ??
          ''
      );
      setLineId(editingNode.contextIds.lineId ?? dataset.lines[0]?.id ?? '');

      if (editingNode.level === 'line') {
        const lineObj = dataset.lines.find((l) => l.id === editingNode.entityId);
        setCustomerIds(lineObj?.customerIds ?? []);
        if (lineObj?.ycCategoryId) {
          setYcCategoryId(lineObj.ycCategoryId);
        }
      } else {
        setCustomerIds([]);
      }
      return;
    }

    // Create mode
    setLevel(initialLevel);
    setName('');
    setCode('');
    setDescription('');
    setLocation('');
    setIsCritical(false);
    setStatus('Active');

    const defaultRegion =
      presetContext?.regionalUnitId ?? dataset.regionalUnits[0]?.id ?? '';
    const defaultPlant =
      presetContext?.plantId ??
      dataset.plants.find((p) => p.regionalUnitId === defaultRegion)?.id ??
      dataset.plants[0]?.id ??
      '';
    const defaultDept =
      presetContext?.departmentId ??
      dataset.departments.find((d) => d.plantId === defaultPlant)?.id ??
      dataset.departments[0]?.id ??
      '';
    const defaultSub =
      presetContext?.subDepartmentId ??
      dataset.subDepartments.find((s) => s.departmentId === defaultDept)?.id ??
      dataset.subDepartments[0]?.id ??
      '';
    const defaultYcCategory =
      presetContext?.ycCategoryId ??
      dataset.ycCategories.find((yc) => yc.subDepartmentId === defaultSub)?.id ??
      dataset.ycCategories[0]?.id ??
      '';
    const defaultLine =
      presetContext?.lineId ??
      dataset.lines.find((l) => l.subDepartmentId === defaultSub)?.id ??
      dataset.lines[0]?.id ??
      '';

    setRegionalUnitId(defaultRegion);
    setPlantId(defaultPlant);
    setDepartmentId(defaultDept);
    setSubDepartmentId(defaultSub);
    setYcCategoryId(defaultYcCategory);
    setLineId(defaultLine);
    setCustomerIds(
      presetContext?.customerId
        ? [presetContext.customerId]
        : dataset.customers[0]
          ? [dataset.customers[0].id]
          : []
    );
  }, [open, mode, initialLevel, editingNode, presetContext, dataset]);

  // Dependent dropdown options
  const availableDepartments = useMemo(
    () => dataset.departments.filter((d) => d.plantId === plantId),
    [dataset.departments, plantId]
  );

  const availableSubDepartments = useMemo(
    () =>
      dataset.subDepartments.filter(
        (s) => s.plantId === plantId && s.departmentId === departmentId
      ),
    [dataset.subDepartments, plantId, departmentId]
  );

  const availableYcCategories = useMemo(
    () =>
      dataset.ycCategories.filter(
        (yc) =>
          yc.plantId === plantId &&
          yc.departmentId === departmentId &&
          yc.subDepartmentId === subDepartmentId
      ),
    [dataset.ycCategories, plantId, departmentId, subDepartmentId]
  );

  const availableLines = useMemo(
    () =>
      dataset.lines.filter(
        (l) =>
          l.plantId === plantId &&
          l.departmentId === departmentId &&
          l.subDepartmentId === subDepartmentId &&
          (!ycCategoryId || l.ycCategoryId === ycCategoryId)
      ),
    [dataset.lines, plantId, departmentId, subDepartmentId, ycCategoryId]
  );

  const handlePlantChange = (nextPlantId: string) => {
    setPlantId(nextPlantId);
    const nextDept =
      dataset.departments.find((d) => d.plantId === nextPlantId)?.id ?? '';
    setDepartmentId(nextDept);
    const nextSub =
      dataset.subDepartments.find((s) => s.departmentId === nextDept)?.id ?? '';
    setSubDepartmentId(nextSub);
    const nextYc =
      dataset.ycCategories.find((yc) => yc.subDepartmentId === nextSub)?.id ??
      '';
    setYcCategoryId(nextYc);
    const nextLine =
      dataset.lines.find((l) => l.subDepartmentId === nextSub)?.id ?? '';
    setLineId(nextLine);
  };

  const handleDepartmentChange = (nextDeptId: string) => {
    setDepartmentId(nextDeptId);
    const nextSub =
      dataset.subDepartments.find((s) => s.departmentId === nextDeptId)?.id ??
      '';
    setSubDepartmentId(nextSub);
    const nextYc =
      dataset.ycCategories.find((yc) => yc.subDepartmentId === nextSub)?.id ??
      '';
    setYcCategoryId(nextYc);
    const nextLine =
      dataset.lines.find((l) => l.subDepartmentId === nextSub)?.id ?? '';
    setLineId(nextLine);
  };

  const handleSubDepartmentChange = (nextSubId: string) => {
    setSubDepartmentId(nextSubId);
    const nextYc =
      dataset.ycCategories.find((yc) => yc.subDepartmentId === nextSubId)?.id ??
      '';
    setYcCategoryId(nextYc);
    const nextLine =
      dataset.lines.find((l) => l.subDepartmentId === nextSubId)?.id ?? '';
    setLineId(nextLine);
  };

  const toggleCustomer = (custId: string) => {
    setCustomerIds((prev) =>
      prev.includes(custId)
        ? prev.filter((id) => id !== custId)
        : [...prev, custId]
    );
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(`Please enter a ${LEVEL_META[level].label} name.`);
      return;
    }
    if (level === 'plant' && !regionalUnitId) {
      setError('Please select a Regional Unit.');
      return;
    }
    if (level === 'department' && !plantId) {
      setError('Please select a Plant.');
      return;
    }
    if (level === 'sub-department' && (!plantId || !departmentId)) {
      setError('Please select both Plant and Department.');
      return;
    }
    if (
      level === 'yc-category' &&
      (!plantId || !departmentId || !subDepartmentId)
    ) {
      setError('Please select Plant, Department, and Sub-department.');
      return;
    }
    if (
      level === 'line' &&
      (!plantId || !departmentId || !subDepartmentId || !ycCategoryId)
    ) {
      setError(
        'Please select Plant, Department, Sub-department, and YC Category.'
      );
      return;
    }
    if (
      level === 'process' &&
      (!plantId || !departmentId || !subDepartmentId || !lineId)
    ) {
      setError('Please select Plant, Department, Sub-department, and Line.');
      return;
    }

    onSubmit({
      mode,
      level,
      entityId: editingNode?.entityId,
      name: name.trim(),
      code: code.trim(),
      description: description.trim(),
      location: location.trim(),
      isCritical,
      status,
      regionalUnitId,
      plantId,
      departmentId,
      subDepartmentId,
      ycCategoryId,
      lineId,
      customerIds,
    });
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/50 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[88vh] w-[94vw] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <Dialog.Title className="text-base font-bold text-navy-900">
                {mode === 'edit'
                  ? `Edit ${LEVEL_META[level].label}`
                  : 'Add Hierarchy Record'}
              </Dialog.Title>
              <Dialog.Description className="text-xs text-slate-500">
                {mode === 'edit'
                  ? 'Update organizational record details and mappings.'
                  : 'Select a hierarchy level and complete the fields below.'}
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

          {/* Form Body */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 space-y-4 overflow-y-auto p-6 text-xs">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 font-medium text-red-700">
                  {error}
                </div>
              )}

              {/* Level Selector (Create Mode) */}
              {mode === 'create' && (
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    Hierarchy Level
                  </label>
                  <select
                    value={level}
                    onChange={(e) => {
                      setLevel(e.target.value as HierarchyLevel);
                      setError('');
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {ALL_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {LEVEL_META[lvl].label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Parent Dependent Selectors */}
              {level === 'plant' && (
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    Regional Unit
                  </label>
                  <select
                    value={regionalUnitId}
                    onChange={(e) => setRegionalUnitId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {dataset.regionalUnits.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.code})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {(level === 'department' ||
                level === 'sub-department' ||
                level === 'yc-category' ||
                level === 'line' ||
                level === 'process') && (
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    Plant
                  </label>
                  <select
                    value={plantId}
                    onChange={(e) => handlePlantChange(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {dataset.plants.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.code})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {(level === 'sub-department' ||
                level === 'yc-category' ||
                level === 'line' ||
                level === 'process') && (
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    Department
                  </label>
                  <select
                    value={departmentId}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {availableDepartments.length === 0 ? (
                      <option value="">No departments in selected plant</option>
                    ) : (
                      availableDepartments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              )}

              {(level === 'yc-category' ||
                level === 'line' ||
                level === 'process') && (
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    Sub-department
                  </label>
                  <select
                    value={subDepartmentId}
                    onChange={(e) => handleSubDepartmentChange(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {availableSubDepartments.length === 0 ? (
                      <option value="">
                        No sub-departments in selected department
                      </option>
                    ) : (
                      availableSubDepartments.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              )}

              {(level === 'line' || level === 'process') && (
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    YC Category (Yazaki Corporation)
                  </label>
                  <select
                    value={ycCategoryId}
                    onChange={(e) => {
                      const nextYc = e.target.value;
                      setYcCategoryId(nextYc);
                      const nextLine =
                        dataset.lines.find((l) => l.ycCategoryId === nextYc)
                          ?.id ?? '';
                      setLineId(nextLine);
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {availableYcCategories.length === 0 ? (
                      <option value="">
                        No YC categories in selected sub-department
                      </option>
                    ) : (
                      availableYcCategories.map((yc) => (
                        <option key={yc.id} value={yc.id}>
                          {yc.name} ({yc.code})
                        </option>
                      ))
                    )}
                  </select>
                </div>
              )}

              {level === 'process' && (
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    Line
                  </label>
                  <select
                    value={lineId}
                    onChange={(e) => setLineId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {availableLines.length === 0 ? (
                      <option value="">No lines in selected sub-department</option>
                    ) : (
                      availableLines.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name} ({l.code})
                        </option>
                      ))
                    )}
                  </select>
                </div>
              )}

              {/* Flexible Many-to-Many Customer Mapping for Lines */}
              {level === 'line' && (
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    Customer Mapping (Flexible Multi-Select)
                  </label>
                  <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                    {dataset.customers.map((c) => {
                      const selected = customerIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleCustomer(c.id)}
                          className={cn(
                            'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
                            selected
                              ? 'border-navy-900 bg-navy-900 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                          )}
                        >
                          {selected && <Check className="h-3 w-3" />}
                          <span>{c.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="flex items-center gap-1 text-[11px] text-slate-500">
                    <Info className="h-3 w-3 shrink-0 text-blue-600" />
                    A line can be mapped to one or multiple customers (many-to-many).
                  </p>
                </div>
              )}

              {/* Name */}
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">
                  {LEVEL_META[level].label} Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={`Enter ${LEVEL_META[level].label.toLowerCase()} name...`}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Code (for levels that have codes) */}
              {level !== 'department' && level !== 'sub-department' && (
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    Code
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. PLT-GJ02, OEM-MHI, LN-04..."
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {/* Location (Plant only) */}
              {level === 'plant' && (
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Sanand, Gujarat"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {/* Description (Regional Unit, Department, YC Category, Customer, Process) */}
              {(level === 'regional-unit' ||
                level === 'department' ||
                level === 'yc-category' ||
                level === 'customer' ||
                level === 'process') && (
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description of scope or operations..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {/* Process Type (Process only) */}
              {level === 'process' && (
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    Process Type
                  </label>
                  <select
                    value={isCritical ? 'critical' : 'non-critical'}
                    onChange={(e) =>
                      setIsCritical(e.target.value === 'critical')
                    }
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    <option value="non-critical">Non-Critical</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              )}

              {/* Status */}
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as EntityStatus)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="navy" size="sm">
                {mode === 'edit' ? 'Save Changes' : 'Create Record'}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
