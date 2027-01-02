import type { IHttpClient } from './httpClient';

export interface ManpowerRequirementRecord {
  id: number;
  regionalUnitId: string;
  plantId: string;
  departmentId: string;
  subDepartmentId: string;
  customerId: string;
  lineId: string;
  processId: string;
  shift: 'Shift A' | 'General' | 'Shift B' | 'Shift C';
  month: string;
  year: number;
  skillLevel: 'L0' | 'L1' | 'L2' | 'L3' | 'L4';
  requirementCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export type ManpowerRequirementPayload = Omit<
  ManpowerRequirementRecord,
  'id' | 'createdAt' | 'updatedAt'
>;

export interface ManpowerRequirementFilters {
  regionalUnitId?: string;
  plantId?: string;
  departmentId?: string;
  subDepartmentId?: string;
  customerId?: string;
  lineId?: string;
  processId?: string;
  shift?: string;
  month?: string;
  year?: string;
  skillLevel?: string;
}

export class ManpowerRequirementsService {
  // Temporarily disabled while only the Login API is integrated.
  // private readonly http: IHttpClient;
  // private readonly basePath = '/api/v1/manpower-requirements';

  constructor(_http: IHttpClient) {
    // this.http = http;
  }

  getAll(
    _filters?: ManpowerRequirementFilters
  ): Promise<ManpowerRequirementRecord[]> {
    // return this.http.get<ManpowerRequirementRecord[]>(this.basePath, {
    //   params: filters
    //     ? {
    //         regionalUnitId: filters.regionalUnitId,
    //         plantId: filters.plantId,
    //         departmentId: filters.departmentId,
    //         subDepartmentId: filters.subDepartmentId,
    //         customerId: filters.customerId,
    //         lineId: filters.lineId,
    //         processId: filters.processId,
    //         shift: filters.shift,
    //         month: filters.month,
    //         year: filters.year,
    //         skillLevel: filters.skillLevel,
    //       }
    //     : undefined,
    // });
    return Promise.resolve([]);
  }

  getById(_id: number): Promise<ManpowerRequirementRecord> {
    // return this.http.get<ManpowerRequirementRecord>(`${this.basePath}/${id}`);
    return Promise.reject(
      new Error('Manpower Requirements API is temporarily disabled.')
    );
  }

  create(
    _payload: ManpowerRequirementPayload
  ): Promise<ManpowerRequirementRecord> {
    // return this.http.post<ManpowerRequirementRecord>(this.basePath, payload);
    return Promise.reject(
      new Error('Manpower Requirements API is temporarily disabled.')
    );
  }

  update(
    _id: number,
    _payload: ManpowerRequirementPayload
  ): Promise<ManpowerRequirementRecord> {
    // return this.http.put<ManpowerRequirementRecord>(
    //   `${this.basePath}/${id}`,
    //   payload
    // );
    return Promise.reject(
      new Error('Manpower Requirements API is temporarily disabled.')
    );
  }

  remove(_id: number): Promise<{ id: number }> {
    // return this.http.delete<{ id: number }>(`${this.basePath}/${id}`);
    return Promise.reject(
      new Error('Manpower Requirements API is temporarily disabled.')
    );
  }
}
