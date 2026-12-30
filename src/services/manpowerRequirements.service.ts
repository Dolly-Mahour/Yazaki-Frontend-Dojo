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
  private readonly http: IHttpClient;
  private readonly basePath = '/manpower-requirements';

  constructor(http: IHttpClient) {
    this.http = http;
  }

  getAll(
    filters?: ManpowerRequirementFilters
  ): Promise<ManpowerRequirementRecord[]> {
    return this.http.get<ManpowerRequirementRecord[]>(this.basePath, {
      params: filters
        ? {
            regionalUnitId: filters.regionalUnitId,
            plantId: filters.plantId,
            departmentId: filters.departmentId,
            subDepartmentId: filters.subDepartmentId,
            customerId: filters.customerId,
            lineId: filters.lineId,
            processId: filters.processId,
            shift: filters.shift,
            month: filters.month,
            year: filters.year,
            skillLevel: filters.skillLevel,
          }
        : undefined,
    });
  }

  getById(id: number): Promise<ManpowerRequirementRecord> {
    return this.http.get<ManpowerRequirementRecord>(`${this.basePath}/${id}`);
  }

  create(
    payload: ManpowerRequirementPayload
  ): Promise<ManpowerRequirementRecord> {
    return this.http.post<ManpowerRequirementRecord>(this.basePath, payload);
  }

  update(
    id: number,
    payload: ManpowerRequirementPayload
  ): Promise<ManpowerRequirementRecord> {
    return this.http.put<ManpowerRequirementRecord>(
      `${this.basePath}/${id}`,
      payload
    );
  }

  remove(id: number): Promise<{ id: number }> {
    return this.http.delete<{ id: number }>(`${this.basePath}/${id}`);
  }
}
