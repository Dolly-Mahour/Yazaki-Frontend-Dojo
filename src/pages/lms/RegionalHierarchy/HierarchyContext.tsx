import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { toast } from 'sonner';
import {
  useHierarchyService,
  type FullHierarchyData,
} from '../../../services';
import type { FormSubmitPayload } from './components/HierarchyFormModal';
import { LEVEL_META } from './mockData';
import type { HierarchyDataset, HierarchyLevel } from './types';

const EMPTY_DATASET: HierarchyDataset = {
  regionalUnits: [],
  plants: [],
  departments: [],
  subDepartments: [],
  ycCategories: [],
  customers: [],
  lines: [],
  processes: [],
};

function mapFullHierarchyToDataset(data: FullHierarchyData): HierarchyDataset {
  const deptById = new Map(data.departments.map((d) => [d.id, d]));
  const subById = new Map(data.subDepartments.map((s) => [s.id, s]));
  const ycById = new Map(data.ycCategories.map((yc) => [yc.id, yc]));
  const custById = new Map(data.customers.map((c) => [c.id, c]));

  const regionalUnits = data.regionalUnits.map((r) => ({
    id: String(r.id),
    name: r.name,
    code: r.code ?? '',
    description: r.description ?? '',
    status: r.status,
  }));

  const plants = data.units.map((u) => ({
    id: String(u.id),
    regionalUnitId: String(u.regionalUnitId),
    name: u.name,
    code: u.code ?? '',
    location: u.location ?? '',
    status: u.status,
  }));

  const departments = data.departments.map((d) => ({
    id: String(d.id),
    plantId: String(d.unitId),
    name: d.name,
    description: d.description ?? '',
    status: d.status,
  }));

  const subDepartments = data.subDepartments.map((s) => {
    const dept = deptById.get(s.departmentId);
    return {
      id: String(s.id),
      plantId: dept ? String(dept.unitId) : '',
      departmentId: String(s.departmentId),
      name: s.name,
      status: s.status,
    };
  });

  const ycCategories = data.ycCategories.map((yc) => {
    const sub = subById.get(yc.subDepartmentId);
    const dept = sub ? deptById.get(sub.departmentId) : undefined;
    return {
      id: String(yc.id),
      plantId: dept ? String(dept.unitId) : '',
      departmentId: sub ? String(sub.departmentId) : '',
      subDepartmentId: String(yc.subDepartmentId),
      name: yc.name,
      code: yc.code ?? '',
      description: yc.description ?? '',
      status: yc.status,
    };
  });

  const customers = data.customers.map((c) => ({
    id: String(c.id),
    ycCategoryId: String(c.ycCategoryId),
    name: c.name,
    code: c.code ?? '',
    description: c.description ?? '',
    status: c.status,
  }));

  const lines = data.lines.map((l) => {
    const cust = custById.get(l.customerId);
    const yc = cust ? ycById.get(cust.ycCategoryId) : undefined;
    const sub = yc ? subById.get(yc.subDepartmentId) : undefined;
    const dept = sub ? deptById.get(sub.departmentId) : undefined;
    return {
      id: String(l.id),
      plantId: dept ? String(dept.unitId) : '',
      departmentId: sub ? String(sub.departmentId) : '',
      subDepartmentId: yc ? String(yc.subDepartmentId) : '',
      ycCategoryId: cust ? String(cust.ycCategoryId) : '',
      customerIds: [String(l.customerId)],
      name: l.name,
      code: l.code ?? '',
      status: l.status,
    };
  });

  const lineById = new Map(lines.map((l) => [l.id, l]));

  const processes = data.processes.map((p) => {
    const line = lineById.get(String(p.lineId));
    return {
      id: String(p.id),
      plantId: line?.plantId ?? '',
      departmentId: line?.departmentId ?? '',
      subDepartmentId: line?.subDepartmentId ?? '',
      lineId: String(p.lineId),
      name: p.name,
      code: p.code ?? '',
      description: p.description ?? '',
      isCritical: p.isCritical,
      status: p.status,
    };
  });

  return {
    regionalUnits,
    plants,
    departments,
    subDepartments,
    ycCategories,
    customers,
    lines,
    processes,
  };
}

interface HierarchyContextValue {
  dataset: HierarchyDataset;
  isLoading: boolean;
  refresh: () => Promise<void>;
  submitRecord: (payload: FormSubmitPayload) => Promise<void>;
  deleteRecord: (
    level: HierarchyLevel,
    entityId: string,
    name: string
  ) => Promise<void>;
  countChildren: (level: HierarchyLevel, entityId: string) => number;
}

const HierarchyContext = createContext<HierarchyContextValue | undefined>(
  undefined
);

export function HierarchyProvider({ children }: { children: ReactNode }) {
  const hierarchyService = useHierarchyService();
  const [dataset, setDataset] = useState<HierarchyDataset>(EMPTY_DATASET);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const full = await hierarchyService.getFullHierarchy();
      setDataset(mapFullHierarchyToDataset(full));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to load hierarchy data.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [hierarchyService]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const countChildren = useCallback(
    (level: HierarchyLevel, entityId: string): number => {
      switch (level) {
        case 'regional-unit':
          return dataset.plants.filter((p) => p.regionalUnitId === entityId)
            .length;
        case 'plant':
          return dataset.departments.filter((d) => d.plantId === entityId)
            .length;
        case 'department':
          return dataset.subDepartments.filter(
            (s) => s.departmentId === entityId
          ).length;
        case 'sub-department':
          return dataset.ycCategories.filter(
            (yc) => yc.subDepartmentId === entityId
          ).length;
        case 'yc-category':
          return dataset.customers.filter((c) => c.ycCategoryId === entityId)
            .length;
        case 'customer':
          return dataset.lines.filter((l) => l.customerIds.includes(entityId))
            .length;
        case 'line':
          return dataset.processes.filter((p) => p.lineId === entityId).length;
        case 'process':
          return 0;
      }
    },
    [dataset]
  );

  const submitRecord = useCallback(
    async (payload: FormSubmitPayload) => {
      const isCreate = payload.mode === 'create';
      const id = payload.entityId ? Number(payload.entityId) : NaN;
      if (!isCreate && Number.isNaN(id)) return;

      try {
        switch (payload.level) {
          case 'regional-unit': {
            const body = {
              name: payload.name,
              code: payload.code || null,
              description: payload.description || null,
              status: payload.status,
            };
            if (isCreate) {
              await hierarchyService.regionalUnits.create(body);
            } else {
              await hierarchyService.regionalUnits.update(id, body);
            }
            break;
          }
          case 'plant': {
            const body = {
              regionalUnitId: Number(payload.regionalUnitId),
              name: payload.name,
              code: payload.code || null,
              location: payload.location || null,
              isDefault: false,
              status: payload.status,
            };
            if (isCreate) {
              await hierarchyService.units.create(body);
            } else {
              await hierarchyService.units.update(id, body);
            }
            break;
          }
          case 'department': {
            const body = {
              unitId: Number(payload.plantId),
              name: payload.name,
              description: payload.description || null,
              status: payload.status,
            };
            if (isCreate) {
              await hierarchyService.departments.create(body);
            } else {
              await hierarchyService.departments.update(id, body);
            }
            break;
          }
          case 'sub-department': {
            const body = {
              departmentId: Number(payload.departmentId),
              name: payload.name,
              status: payload.status,
            };
            if (isCreate) {
              await hierarchyService.subDepartments.create(body);
            } else {
              await hierarchyService.subDepartments.update(id, body);
            }
            break;
          }
          case 'yc-category': {
            const body = {
              subDepartmentId: Number(payload.subDepartmentId),
              name: payload.name,
              code: payload.code || null,
              description: payload.description || null,
              status: payload.status,
            };
            if (isCreate) {
              await hierarchyService.ycCategories.create(body);
            } else {
              await hierarchyService.ycCategories.update(id, body);
            }
            break;
          }
          case 'customer': {
            const ycId = Number(
              payload.ycCategoryId || dataset.ycCategories[0]?.id
            );
            const body = {
              ycCategoryId: ycId,
              name: payload.name,
              code: payload.code || null,
              description: payload.description || null,
              status: payload.status,
            };
            if (isCreate) {
              await hierarchyService.customers.create(body);
            } else {
              await hierarchyService.customers.update(id, body);
            }
            break;
          }
          case 'line': {
            const primaryCustomerId = Number(
              payload.customerIds[0] || dataset.customers[0]?.id
            );
            const body = {
              customerId: primaryCustomerId,
              name: payload.name,
              code: payload.code || null,
              status: payload.status,
            };
            if (isCreate) {
              await hierarchyService.lines.create(body);
            } else {
              await hierarchyService.lines.update(id, body);
            }
            break;
          }
          case 'process': {
            const body = {
              lineId: Number(payload.lineId),
              name: payload.name,
              code: payload.code || null,
              description: payload.description || null,
              isCritical: Boolean(payload.isCritical),
              status: payload.status,
            };
            if (isCreate) {
              await hierarchyService.processes.create(body);
            } else {
              await hierarchyService.processes.update(id, body);
            }
            break;
          }
        }

        await refresh();
        toast.success(
          `${isCreate ? 'Added' : 'Updated'} ${LEVEL_META[payload.level].label}: ${payload.name}`
        );
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : `Failed to save ${LEVEL_META[payload.level].label}.`
        );
      }
    },
    [hierarchyService, dataset.ycCategories, dataset.customers, refresh]
  );

  const deleteRecord = useCallback(
    async (level: HierarchyLevel, entityId: string, name: string) => {
      const id = Number(entityId);
      if (Number.isNaN(id)) return;

      try {
        switch (level) {
          case 'regional-unit':
            await hierarchyService.regionalUnits.remove(id);
            break;
          case 'plant':
            await hierarchyService.units.remove(id);
            break;
          case 'department':
            await hierarchyService.departments.remove(id);
            break;
          case 'sub-department':
            await hierarchyService.subDepartments.remove(id);
            break;
          case 'yc-category':
            await hierarchyService.ycCategories.remove(id);
            break;
          case 'customer':
            await hierarchyService.customers.remove(id);
            break;
          case 'line':
            await hierarchyService.lines.remove(id);
            break;
          case 'process':
            await hierarchyService.processes.remove(id);
            break;
        }

        await refresh();
        toast.success(`Deleted ${LEVEL_META[level].label}: ${name}`);
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : `Failed to delete ${LEVEL_META[level].label}.`
        );
      }
    },
    [hierarchyService, refresh]
  );

  const value = useMemo(
    () => ({
      dataset,
      isLoading,
      refresh,
      submitRecord,
      deleteRecord,
      countChildren,
    }),
    [dataset, isLoading, refresh, submitRecord, deleteRecord, countChildren]
  );

  return (
    <HierarchyContext.Provider value={value}>
      {children}
    </HierarchyContext.Provider>
  );
}

export function useHierarchy() {
  const ctx = useContext(HierarchyContext);
  if (!ctx) {
    throw new Error('useHierarchy must be used within a HierarchyProvider');
  }
  return ctx;
}
