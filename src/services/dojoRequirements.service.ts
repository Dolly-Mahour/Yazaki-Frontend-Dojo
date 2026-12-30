import type { IHttpClient } from './httpClient';

export interface DojoRequirementRecord {
  id: number;
  region: string;
  plant: string;
  month: string;
  year: number;
  skillLevel: 'L0' | 'L1' | 'L2';
  requirementCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface DojoRequirementPayload {
  region: string;
  plant: string;
  month: string;
  year: number;
  skillLevel: 'L0' | 'L1' | 'L2';
  requirementCount: number;
}

export interface DojoRequirementFilters {
  region?: string;
  plant?: string;
  month?: string;
  year?: string;
  skillLevel?: string;
}

export class DojoRequirementsService {
  private readonly http: IHttpClient;
  private readonly basePath = '/dojo-requirements';

  constructor(http: IHttpClient) {
    this.http = http;
  }

  getAll(filters?: DojoRequirementFilters): Promise<DojoRequirementRecord[]> {
    return this.http.get<DojoRequirementRecord[]>(this.basePath, {
      params: filters
        ? {
            region: filters.region,
            plant: filters.plant,
            month: filters.month,
            year: filters.year,
            skillLevel: filters.skillLevel,
          }
        : undefined,
    });
  }

  getById(id: number): Promise<DojoRequirementRecord> {
    return this.http.get<DojoRequirementRecord>(`${this.basePath}/${id}`);
  }

  create(payload: DojoRequirementPayload): Promise<DojoRequirementRecord> {
    return this.http.post<DojoRequirementRecord>(this.basePath, payload);
  }

  update(
    id: number,
    payload: DojoRequirementPayload
  ): Promise<DojoRequirementRecord> {
    return this.http.put<DojoRequirementRecord>(
      `${this.basePath}/${id}`,
      payload
    );
  }

  remove(id: number): Promise<{ id: number }> {
    return this.http.delete<{ id: number }>(`${this.basePath}/${id}`);
  }
}
