import type { IHttpClient } from './httpClient';

export type UserStatus = 'Active' | 'Inactive' | 'Pending';

export interface UserRecord {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
  roleId: number;
  departmentId: number | null;
  department: string | null;
  region: string | null;
  plant: string | null;
  status: UserStatus;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserPayload {
  email: string;
  username?: string;
  password: string;
  fullName: string;
  role: string;
  roleId?: number | null;
  departmentId?: number | null;
  department?: string | null;
  region?: string | null;
  plant?: string | null;
  status?: UserStatus;
}

export interface UpdateUserPayload {
  email: string;
  username?: string;
  password?: string;
  fullName: string;
  role: string;
  roleId?: number | null;
  departmentId?: number | null;
  department?: string | null;
  region?: string | null;
  plant?: string | null;
  status?: UserStatus;
}

export interface UserFilters {
  role?: string;
  region?: string;
  plant?: string;
  department?: string;
  status?: string;
  search?: string;
}

export class UsersService {
  // Temporarily disabled while only the Login API is integrated.
  // private readonly http: IHttpClient;
  // private readonly basePath = '/api/v1/users';

  constructor(_http: IHttpClient) {
    // this.http = http;
  }

  getAll(_filters?: UserFilters): Promise<UserRecord[]> {
    // return this.http.get<UserRecord[]>(this.basePath, {
    //   params: filters
    //     ? {
    //         role: filters.role,
    //         region: filters.region,
    //         plant: filters.plant,
    //         department: filters.department,
    //         status: filters.status,
    //         search: filters.search,
    //       }
    //     : undefined,
    // });
    return Promise.resolve([]);
  }

  getById(_id: number): Promise<UserRecord> {
    // return this.http.get<UserRecord>(`${this.basePath}/${id}`);
    return Promise.reject(new Error('Users API is temporarily disabled.'));
  }

  create(_payload: CreateUserPayload): Promise<UserRecord> {
    // return this.http.post<UserRecord>(this.basePath, payload);
    return Promise.reject(new Error('Users API is temporarily disabled.'));
  }

  update(_id: number, _payload: UpdateUserPayload): Promise<UserRecord> {
    // return this.http.put<UserRecord>(`${this.basePath}/${id}`, payload);
    return Promise.reject(new Error('Users API is temporarily disabled.'));
  }

  remove(_id: number): Promise<{ id: number }> {
    // return this.http.delete<{ id: number }>(`${this.basePath}/${id}`);
    return Promise.reject(new Error('Users API is temporarily disabled.'));
  }
}
