import type { IHttpClient } from './httpClient';

export type HierarchyStatus = 'Active' | 'Inactive';

export interface HierarchyRegionalUnitRecord {
  id: number;
  name: string;
  code: string | null;
  description: string | null;
  status: HierarchyStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface HierarchyUnitRecord {
  id: number;
  regionalUnitId: number;
  name: string;
  code: string | null;
  location: string | null;
  isDefault: boolean;
  status: HierarchyStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface HierarchyDepartmentRecord {
  id: number;
  unitId: number;
  name: string;
  description: string | null;
  status: HierarchyStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface HierarchySubDepartmentRecord {
  id: number;
  departmentId: number;
  name: string;
  status: HierarchyStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface HierarchyYcCategoryRecord {
  id: number;
  subDepartmentId: number;
  name: string;
  code: string | null;
  description: string | null;
  status: HierarchyStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface HierarchyCustomerRecord {
  id: number;
  ycCategoryId: number;
  name: string;
  code: string | null;
  description: string | null;
  status: HierarchyStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface HierarchyLineRecord {
  id: number;
  customerId: number;
  name: string;
  code: string | null;
  status: HierarchyStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface HierarchyProcessRecord {
  id: number;
  lineId: number;
  name: string;
  code: string | null;
  description: string | null;
  isCritical: boolean;
  status: HierarchyStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface FullHierarchyData {
  regionalUnits: HierarchyRegionalUnitRecord[];
  units: HierarchyUnitRecord[];
  departments: HierarchyDepartmentRecord[];
  subDepartments: HierarchySubDepartmentRecord[];
  ycCategories: HierarchyYcCategoryRecord[];
  customers: HierarchyCustomerRecord[];
  lines: HierarchyLineRecord[];
  processes: HierarchyProcessRecord[];
}

export interface HierarchyCrudResource<TRecord, TPayload> {
  getAll: (parentId?: number) => Promise<TRecord[]>;
  getById: (id: number) => Promise<TRecord>;
  create: (payload: TPayload) => Promise<TRecord>;
  update: (id: number, payload: TPayload) => Promise<TRecord>;
  remove: (id: number) => Promise<{ id: number }>;
}

export class HierarchyService {
  private readonly http: IHttpClient;

  readonly regionalUnits: HierarchyCrudResource<
    HierarchyRegionalUnitRecord,
    Omit<HierarchyRegionalUnitRecord, 'id' | 'createdAt' | 'updatedAt'>
  >;
  readonly units: HierarchyCrudResource<
    HierarchyUnitRecord,
    Omit<HierarchyUnitRecord, 'id' | 'createdAt' | 'updatedAt'>
  >;
  readonly departments: HierarchyCrudResource<
    HierarchyDepartmentRecord,
    Omit<HierarchyDepartmentRecord, 'id' | 'createdAt' | 'updatedAt'>
  >;
  readonly subDepartments: HierarchyCrudResource<
    HierarchySubDepartmentRecord,
    Omit<HierarchySubDepartmentRecord, 'id' | 'createdAt' | 'updatedAt'>
  >;
  readonly ycCategories: HierarchyCrudResource<
    HierarchyYcCategoryRecord,
    Omit<HierarchyYcCategoryRecord, 'id' | 'createdAt' | 'updatedAt'>
  >;
  readonly customers: HierarchyCrudResource<
    HierarchyCustomerRecord,
    Omit<HierarchyCustomerRecord, 'id' | 'createdAt' | 'updatedAt'>
  >;
  readonly lines: HierarchyCrudResource<
    HierarchyLineRecord,
    Omit<HierarchyLineRecord, 'id' | 'createdAt' | 'updatedAt'>
  >;
  readonly processes: HierarchyCrudResource<
    HierarchyProcessRecord,
    Omit<HierarchyProcessRecord, 'id' | 'createdAt' | 'updatedAt'>
  >;

  constructor(http: IHttpClient) {
    this.http = http;

    this.regionalUnits = this.createResource('/hierarchy/regional-units');
    this.units = this.createResource('/hierarchy/units', 'regionalUnitId');
    this.departments = this.createResource('/hierarchy/departments', 'unitId');
    this.subDepartments = this.createResource(
      '/hierarchy/sub-departments',
      'departmentId'
    );
    this.ycCategories = this.createResource(
      '/hierarchy/yc-categories',
      'subDepartmentId'
    );
    this.customers = this.createResource(
      '/hierarchy/customers',
      'ycCategoryId'
    );
    this.lines = this.createResource('/hierarchy/lines', 'customerId');
    this.processes = this.createResource('/hierarchy/processes', 'lineId');
  }

  private createResource<TRecord, TPayload>(
    basePath: string,
    parentQueryKey?: string
  ): HierarchyCrudResource<TRecord, TPayload> {
    return {
      getAll: (parentId?: number) =>
        this.http.get<TRecord[]>(basePath, {
          params:
            parentQueryKey && parentId !== undefined
              ? { [parentQueryKey]: parentId }
              : undefined,
        }),
      getById: (id: number) => this.http.get<TRecord>(`${basePath}/${id}`),
      create: (payload: TPayload) => this.http.post<TRecord>(basePath, payload),
      update: (id: number, payload: TPayload) =>
        this.http.put<TRecord>(`${basePath}/${id}`, payload),
      remove: (id: number) =>
        this.http.delete<{ id: number }>(`${basePath}/${id}`),
    };
  }

  getFullHierarchy(): Promise<FullHierarchyData> {
    return this.http.get<FullHierarchyData>('/hierarchy');
  }
}
