export type EntityStatus = 'Active' | 'Inactive';

export type HierarchyLevel =
  | 'regional-unit'
  | 'plant'
  | 'department'
  | 'sub-department'
  | 'yc-category'
  | 'customer'
  | 'line'
  | 'process';

export interface RegionalUnit {
  id: string;
  name: string;
  code: string;
  description: string;
  status: EntityStatus;
}

export interface Plant {
  id: string;
  regionalUnitId: string;
  name: string;
  code: string;
  location: string;
  status: EntityStatus;
}

export interface Department {
  id: string;
  plantId: string;
  name: string;
  description: string;
  status: EntityStatus;
}

export interface SubDepartment {
  id: string;
  plantId: string;
  departmentId: string;
  name: string;
  status: EntityStatus;
}

export interface YcCategory {
  id: string;
  plantId: string;
  departmentId: string;
  subDepartmentId: string;
  name: string;
  code: string;
  description: string;
  status: EntityStatus;
}

export interface Customer {
  id: string;
  ycCategoryId?: string;
  name: string;
  code: string;
  description: string;
  status: EntityStatus;
}

/**
 * Lines reference Sub-department/Department/Plant and maintain a flexible
 * many-to-many `customerIds` mapping instead of forcing a rigid 1-to-1 parent.
 */
export interface Line {
  id: string;
  plantId: string;
  departmentId: string;
  subDepartmentId: string;
  ycCategoryId: string;
  customerIds: string[];
  name: string;
  code: string;
  status: EntityStatus;
}

export interface ProcessItem {
  id: string;
  plantId: string;
  departmentId: string;
  subDepartmentId: string;
  lineId: string;
  name: string;
  code: string;
  description: string;
  isCritical?: boolean;
  status: EntityStatus;
}

export interface HierarchyDataset {
  regionalUnits: RegionalUnit[];
  plants: Plant[];
  departments: Department[];
  subDepartments: SubDepartment[];
  ycCategories: YcCategory[];
  customers: Customer[];
  lines: Line[];
  processes: ProcessItem[];
}

export interface TreeNodeView {
  key: string; // Unique tree key (handles many-to-many customer appearances cleanly)
  entityId: string;
  level: HierarchyLevel;
  name: string;
  code?: string;
  status: EntityStatus;
  description?: string;
  location?: string;
  isCritical?: boolean;
  childCount: number;
  childUnitLabel: string;
  parentChain: Array<{ level: HierarchyLevel; name: string }>;
  mappedCustomers?: Customer[];
  children: TreeNodeView[];
  // Context IDs for pre-filling "Add Child"
  contextIds: {
    regionalUnitId?: string;
    plantId?: string;
    departmentId?: string;
    subDepartmentId?: string;
    ycCategoryId?: string;
    customerId?: string;
    lineId?: string;
  };
}
