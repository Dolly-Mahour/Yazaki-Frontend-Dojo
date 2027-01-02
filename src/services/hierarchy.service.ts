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
  // Temporarily disabled while only the Login API is integrated.
  // private readonly http: IHttpClient;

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

  constructor(_http: IHttpClient) {
    // this.http = http;

    this.regionalUnits = this.createResource('/api/v1/hierarchy/regional-units');
    this.units = this.createResource('/api/v1/hierarchy/units', 'regionalUnitId');
    this.departments = this.createResource('/api/v1/hierarchy/departments', 'unitId');
    this.subDepartments = this.createResource(
      '/api/v1/hierarchy/sub-departments',
      'departmentId'
    );
    this.ycCategories = this.createResource(
      '/api/v1/hierarchy/yc-categories',
      'subDepartmentId'
    );
    this.customers = this.createResource(
      '/api/v1/hierarchy/customers',
      'ycCategoryId'
    );
    this.lines = this.createResource('/api/v1/hierarchy/lines', 'customerId');
    this.processes = this.createResource('/api/v1/hierarchy/processes', 'lineId');
  }

  private createResource<TRecord, TPayload>(
    _basePath: string,
    _parentQueryKey?: string
  ): HierarchyCrudResource<TRecord, TPayload> {
    return {
      getAll: (_parentId?: number) => {
        // return this.http.get<TRecord[]>(basePath, {
        //   params:
        //     parentQueryKey && parentId !== undefined
        //       ? { [parentQueryKey]: parentId }
        //       : undefined,
        // });
        return Promise.resolve([]);
      },
      getById: (_id: number) => {
        // return this.http.get<TRecord>(`${basePath}/${id}`);
        return Promise.reject(
          new Error('Hierarchy API is temporarily disabled.')
        );
      },
      create: (_payload: TPayload) => {
        // return this.http.post<TRecord>(basePath, payload);
        return Promise.reject(
          new Error('Hierarchy API is temporarily disabled.')
        );
      },
      update: (_id: number, _payload: TPayload) => {
        // return this.http.put<TRecord>(`${basePath}/${id}`, payload);
        return Promise.reject(
          new Error('Hierarchy API is temporarily disabled.')
        );
      },
      remove: (_id: number) => {
        // return this.http.delete<{ id: number }>(`${basePath}/${id}`);
        return Promise.reject(
          new Error('Hierarchy API is temporarily disabled.')
        );
      },
    };
  }

  getFullHierarchy(): Promise<FullHierarchyData> {
    // return this.http.get<FullHierarchyData>('/api/v1/hierarchy');
    return Promise.resolve({
      regionalUnits: [],
      units: [],
      departments: [],
      subDepartments: [],
      ycCategories: [],
      customers: [],
      lines: [],
      processes: [],
    });
  }
}
