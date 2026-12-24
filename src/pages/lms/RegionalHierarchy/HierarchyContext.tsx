import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { toast } from 'sonner';
import type { FormSubmitPayload } from './components/HierarchyFormModal';
import { INITIAL_HIERARCHY_DATA, LEVEL_META } from './mockData';
import type { HierarchyDataset, HierarchyLevel } from './types';

interface HierarchyContextValue {
  dataset: HierarchyDataset;
  submitRecord: (payload: FormSubmitPayload) => void;
  deleteRecord: (level: HierarchyLevel, entityId: string, name: string) => void;
  countChildren: (level: HierarchyLevel, entityId: string) => number;
}

const HierarchyContext = createContext<HierarchyContextValue | undefined>(
  undefined
);

export function HierarchyProvider({ children }: { children: ReactNode }) {
  const [dataset, setDataset] = useState<HierarchyDataset>(
    INITIAL_HIERARCHY_DATA
  );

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
        case 'yc-category': {
          const ycLines = dataset.lines.filter(
            (l) => l.ycCategoryId === entityId
          );
          return new Set(ycLines.flatMap((l) => l.customerIds)).size;
        }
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

  const submitRecord = useCallback((payload: FormSubmitPayload) => {
    const newId = `${payload.level.slice(0, 4)}-${Date.now()}`;

    if (payload.mode === 'create') {
      setDataset((prev) => {
        switch (payload.level) {
          case 'regional-unit':
            return {
              ...prev,
              regionalUnits: [
                ...prev.regionalUnits,
                {
                  id: newId,
                  name: payload.name,
                  code: payload.code || 'REG-NEW',
                  description: payload.description,
                  status: payload.status,
                },
              ],
            };
          case 'plant':
            return {
              ...prev,
              plants: [
                ...prev.plants,
                {
                  id: newId,
                  regionalUnitId: payload.regionalUnitId,
                  name: payload.name,
                  code: payload.code || 'PLT-NEW',
                  location: payload.location || 'India',
                  status: payload.status,
                },
              ],
            };
          case 'department':
            return {
              ...prev,
              departments: [
                ...prev.departments,
                {
                  id: newId,
                  plantId: payload.plantId,
                  name: payload.name,
                  description: payload.description,
                  status: payload.status,
                },
              ],
            };
          case 'sub-department':
            return {
              ...prev,
              subDepartments: [
                ...prev.subDepartments,
                {
                  id: newId,
                  plantId: payload.plantId,
                  departmentId: payload.departmentId,
                  name: payload.name,
                  status: payload.status,
                },
              ],
            };
          case 'yc-category':
            return {
              ...prev,
              ycCategories: [
                ...prev.ycCategories,
                {
                  id: newId,
                  plantId: payload.plantId,
                  departmentId: payload.departmentId,
                  subDepartmentId: payload.subDepartmentId,
                  name: payload.name,
                  code: payload.code || 'YC-NEW',
                  description: payload.description,
                  status: payload.status,
                },
              ],
            };
          case 'customer':
            return {
              ...prev,
              customers: [
                ...prev.customers,
                {
                  id: newId,
                  name: payload.name,
                  code: payload.code || 'OEM-NEW',
                  description: payload.description,
                  status: payload.status,
                },
              ],
            };
          case 'line':
            return {
              ...prev,
              lines: [
                ...prev.lines,
                {
                  id: newId,
                  plantId: payload.plantId,
                  departmentId: payload.departmentId,
                  subDepartmentId: payload.subDepartmentId,
                  ycCategoryId: payload.ycCategoryId,
                  customerIds: payload.customerIds,
                  name: payload.name,
                  code: payload.code || 'LN-NEW',
                  status: payload.status,
                },
              ],
            };
          case 'process':
            return {
              ...prev,
              processes: [
                ...prev.processes,
                {
                  id: newId,
                  plantId: payload.plantId,
                  departmentId: payload.departmentId,
                  subDepartmentId: payload.subDepartmentId,
                  lineId: payload.lineId,
                  name: payload.name,
                  code: payload.code || 'PR-NEW',
                  description: payload.description,
                  status: payload.status,
                },
              ],
            };
        }
      });
      toast.success(
        `Added ${LEVEL_META[payload.level].label}: ${payload.name}`
      );
      return;
    }

    if (!payload.entityId) return;
    setDataset((prev) => {
      switch (payload.level) {
        case 'regional-unit':
          return {
            ...prev,
            regionalUnits: prev.regionalUnits.map((r) =>
              r.id === payload.entityId
                ? {
                    ...r,
                    name: payload.name,
                    code: payload.code,
                    description: payload.description,
                    status: payload.status,
                  }
                : r
            ),
          };
        case 'plant':
          return {
            ...prev,
            plants: prev.plants.map((p) =>
              p.id === payload.entityId
                ? {
                    ...p,
                    regionalUnitId: payload.regionalUnitId,
                    name: payload.name,
                    code: payload.code,
                    location: payload.location,
                    status: payload.status,
                  }
                : p
            ),
          };
        case 'department':
          return {
            ...prev,
            departments: prev.departments.map((d) =>
              d.id === payload.entityId
                ? {
                    ...d,
                    plantId: payload.plantId,
                    name: payload.name,
                    description: payload.description,
                    status: payload.status,
                  }
                : d
            ),
          };
        case 'sub-department':
          return {
            ...prev,
            subDepartments: prev.subDepartments.map((s) =>
              s.id === payload.entityId
                ? {
                    ...s,
                    plantId: payload.plantId,
                    departmentId: payload.departmentId,
                    name: payload.name,
                    status: payload.status,
                  }
                : s
            ),
          };
        case 'yc-category':
          return {
            ...prev,
            ycCategories: prev.ycCategories.map((yc) =>
              yc.id === payload.entityId
                ? {
                    ...yc,
                    plantId: payload.plantId,
                    departmentId: payload.departmentId,
                    subDepartmentId: payload.subDepartmentId,
                    name: payload.name,
                    code: payload.code,
                    description: payload.description,
                    status: payload.status,
                  }
                : yc
            ),
          };
        case 'customer':
          return {
            ...prev,
            customers: prev.customers.map((c) =>
              c.id === payload.entityId
                ? {
                    ...c,
                    name: payload.name,
                    code: payload.code,
                    description: payload.description,
                    status: payload.status,
                  }
                : c
            ),
          };
        case 'line':
          return {
            ...prev,
            lines: prev.lines.map((l) =>
              l.id === payload.entityId
                ? {
                    ...l,
                    plantId: payload.plantId,
                    departmentId: payload.departmentId,
                    subDepartmentId: payload.subDepartmentId,
                    ycCategoryId: payload.ycCategoryId,
                    customerIds: payload.customerIds,
                    name: payload.name,
                    code: payload.code,
                    status: payload.status,
                  }
                : l
            ),
          };
        case 'process':
          return {
            ...prev,
            processes: prev.processes.map((pr) =>
              pr.id === payload.entityId
                ? {
                    ...pr,
                    plantId: payload.plantId,
                    departmentId: payload.departmentId,
                    subDepartmentId: payload.subDepartmentId,
                    lineId: payload.lineId,
                    name: payload.name,
                    code: payload.code,
                    description: payload.description,
                    status: payload.status,
                  }
                : pr
            ),
          };
      }
    });
    toast.success(`Updated ${LEVEL_META[payload.level].label}: ${payload.name}`);
  }, []);

  const deleteRecord = useCallback(
    (level: HierarchyLevel, entityId: string, name: string) => {
      setDataset((prev) => {
        switch (level) {
          case 'regional-unit':
            return {
              ...prev,
              regionalUnits: prev.regionalUnits.filter(
                (r) => r.id !== entityId
              ),
            };
          case 'plant':
            return {
              ...prev,
              plants: prev.plants.filter((p) => p.id !== entityId),
            };
          case 'department':
            return {
              ...prev,
              departments: prev.departments.filter((d) => d.id !== entityId),
            };
          case 'sub-department':
            return {
              ...prev,
              subDepartments: prev.subDepartments.filter(
                (s) => s.id !== entityId
              ),
            };
          case 'yc-category':
            return {
              ...prev,
              ycCategories: prev.ycCategories.filter(
                (yc) => yc.id !== entityId
              ),
            };
          case 'customer':
            return {
              ...prev,
              customers: prev.customers.filter((c) => c.id !== entityId),
            };
          case 'line':
            return {
              ...prev,
              lines: prev.lines.filter((l) => l.id !== entityId),
            };
          case 'process':
            return {
              ...prev,
              processes: prev.processes.filter((pr) => pr.id !== entityId),
            };
        }
      });
      toast.success(`Deleted ${LEVEL_META[level].label}: ${name}`);
    },
    []
  );

  const value = useMemo(
    () => ({ dataset, submitRecord, deleteRecord, countChildren }),
    [dataset, submitRecord, deleteRecord, countChildren]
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
