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
  // Temporarily disabled while only the Login API is integrated.
  // private readonly http: IHttpClient;
  // private readonly basePath = '/api/v1/dojo-requirements';

  constructor(_http: IHttpClient) {
    // this.http = http;
  }

  getAll(_filters?: DojoRequirementFilters): Promise<DojoRequirementRecord[]> {
    // return this.http.get<DojoRequirementRecord[]>(this.basePath, {
    //   params: filters
    //     ? {
    //         region: filters.region,
    //         plant: filters.plant,
    //         month: filters.month,
    //         year: filters.year,
    //         skillLevel: filters.skillLevel,
    //       }
    //     : undefined,
    // });
    return Promise.resolve([]);
  }

  getById(_id: number): Promise<DojoRequirementRecord> {
    // return this.http.get<DojoRequirementRecord>(`${this.basePath}/${id}`);
    return Promise.reject(
      new Error('DOJO Requirements API is temporarily disabled.')
    );
  }

  create(_payload: DojoRequirementPayload): Promise<DojoRequirementRecord> {
    // return this.http.post<DojoRequirementRecord>(this.basePath, payload);
    return Promise.reject(
      new Error('DOJO Requirements API is temporarily disabled.')
    );
  }

  update(
    _id: number,
    _payload: DojoRequirementPayload
  ): Promise<DojoRequirementRecord> {
    // return this.http.put<DojoRequirementRecord>(
    //   `${this.basePath}/${id}`,
    //   payload
    // );
    return Promise.reject(
      new Error('DOJO Requirements API is temporarily disabled.')
    );
  }

  remove(_id: number): Promise<{ id: number }> {
    // return this.http.delete<{ id: number }>(`${this.basePath}/${id}`);
    return Promise.reject(
      new Error('DOJO Requirements API is temporarily disabled.')
    );
  }
}
