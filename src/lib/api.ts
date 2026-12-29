export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  'http://localhost:5000/api/v1';

export interface LoginRequest {
  username: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginResponseData {
  accessToken: string;
  user: {
    id: number;
    username: string;
    fullName: string;
    role: string;
  };
}

interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

interface ApiErrorResponse {
  success: false;
  error?: {
    code?: string;
    message?: string;
  };
}

export async function loginApi(
  payload: LoginRequest
): Promise<LoginResponseData> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      'Cannot reach the server. Please make sure the backend is running.'
    );
  }

  let body: ApiSuccessResponse<LoginResponseData> | ApiErrorResponse | null =
    null;
  try {
    body = await response.json();
  } catch {
    // Non-JSON response
  }

  if (!response.ok || !body || !body.success) {
    const message =
      body && !body.success && body.error?.message
        ? body.error.message
        : 'Unable to sign in. Please try again.';
    throw new Error(message);
  }

  return body.data;
}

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

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      credentials: 'include',
    });
  } catch {
    throw new Error(
      'Cannot reach the server. Please make sure the backend is running.'
    );
  }

  let body: ApiSuccessResponse<T> | ApiErrorResponse | null = null;
  try {
    body = await response.json();
  } catch {
    // Non-JSON response
  }

  if (!response.ok || !body || !body.success) {
    const message =
      body && !body.success && body.error?.message
        ? body.error.message
        : 'Request failed. Please try again.';
    throw new Error(message);
  }

  return body.data;
}

export function getDojoRequirementsApi(
  filters?: DojoRequirementFilters
): Promise<DojoRequirementRecord[]> {
  const params = new URLSearchParams();
  if (filters?.region && filters.region !== 'ALL') {
    params.set('region', filters.region);
  }
  if (filters?.plant && filters.plant !== 'ALL') {
    params.set('plant', filters.plant);
  }
  if (filters?.month && filters.month !== 'ALL') {
    params.set('month', filters.month);
  }
  if (filters?.year && filters.year !== 'ALL') {
    params.set('year', filters.year);
  }
  if (filters?.skillLevel && filters.skillLevel !== 'ALL') {
    params.set('skillLevel', filters.skillLevel);
  }
  const query = params.toString();
  return apiRequest<DojoRequirementRecord[]>(
    `/dojo-requirements${query ? `?${query}` : ''}`,
    {
      method: 'GET',
    }
  );
}

export function createDojoRequirementApi(
  payload: DojoRequirementPayload
): Promise<DojoRequirementRecord> {
  return apiRequest<DojoRequirementRecord>('/dojo-requirements', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateDojoRequirementApi(
  id: number,
  payload: DojoRequirementPayload
): Promise<DojoRequirementRecord> {
  return apiRequest<DojoRequirementRecord>(`/dojo-requirements/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteDojoRequirementApi(id: number): Promise<{ id: number }> {
  return apiRequest<{ id: number }>(`/dojo-requirements/${id}`, {
    method: 'DELETE',
  });
}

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

export function getManpowerRequirementsApi(): Promise<
  ManpowerRequirementRecord[]
> {
  return apiRequest<ManpowerRequirementRecord[]>('/manpower-requirements', {
    method: 'GET',
  });
}

export function createManpowerRequirementApi(
  payload: ManpowerRequirementPayload
): Promise<ManpowerRequirementRecord> {
  return apiRequest<ManpowerRequirementRecord>('/manpower-requirements', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateManpowerRequirementApi(
  id: number,
  payload: ManpowerRequirementPayload
): Promise<ManpowerRequirementRecord> {
  return apiRequest<ManpowerRequirementRecord>(`/manpower-requirements/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteManpowerRequirementApi(
  id: number
): Promise<{ id: number }> {
  return apiRequest<{ id: number }>(`/manpower-requirements/${id}`, {
    method: 'DELETE',
  });
}
