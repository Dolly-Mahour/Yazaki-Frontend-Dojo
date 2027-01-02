import type { AttendanceRecord } from './attendance.service';
import { API_BASE_URL, type IHttpClient } from './httpClient';
import type { TrainingEnrollmentRecord } from './training.service';

export type WorkerStatus = 'TRAINEE' | 'EMPLOYEE' | 'INACTIVE';

export interface WorkerRecord {
  id: string;
  dbId?: number;
  workerCode: string;
  employeeCode: string | null;
  lcEmplId?: string | null;
  batchNo?: string | null;
  barcodeValue?: string | null;
  email?: string | null;
  role?: string;
  isActive?: boolean;
  status: WorkerStatus;
  firstName: string;
  middleName: string | null;
  lastName: string | null;
  fullName: string;
  fatherName: string | null;
  gender: 'MALE' | 'FEMALE' | 'OTHER' | string | null;
  dateOfBirth: string | null;
  age?: number | null;
  bloodGroup: string | null;
  maritalStatus: 'MARRIED' | 'UNMARRIED' | 'OTHER' | string | null;
  qualification: string | null;
  experienceYears: number | null;
  dateOfJoining: string | null;
  isRejoin: boolean;
  oldEmployeeCode: string | null;
  lastWorkingDate: string | null;
  contractorReference: string | null;
  primaryContact: string;
  emergencyContact: string | null;
  apronRequired: boolean;
  regionId: number | null;
  plantId: number | null;
  departmentId: number | null;
  subDepartmentId: number | null;
  ycCategoryId: number | null;
  customerId: number | null;
  lineId: number | null;
  processId: number | null;
  shiftId: string | null;
  regionName: string | null;
  plantName: string | null;
  departmentName: string | null;
  subDepartmentName: string | null;
  ycCategoryName: string | null;
  customerName: string | null;
  lineName: string | null;
  processName: string | null;
  usesBus: boolean;
  routeNumber: string | null;
  villagePostOffice: string | null;
  district: string | null;
  state: string | null;
  pinCode: string | null;
  aadhaarLast4: string | null;
  aadhaarMasked: string | null;
  hasPan: boolean;
  uan: string | null;
  esiNumber: string | null;
  bankName: string | null;
  bankBranch: string | null;
  ifscCode: string | null;
  hasBankAccount: boolean;
  convertedAt: string | null;
  convertedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedWorkersResponse {
  items: WorkerRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages?: number;
}

export interface WorkerListFilters {
  status?: WorkerStatus | 'ALL';
  region?: string;
  plant?: string;
  department?: string;
  subDepartment?: string;
  line?: string;
  process?: string;
  regionId?: number | string;
  plantId?: number | string;
  departmentId?: number | string;
  lineId?: number | string;
  processId?: number | string;
  shiftId?: string;
  search?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export interface CreateWorkerPayload {
  workerCode?: string;
  lcEmplId?: string | null;
  batchNo?: string | null;
  employeeCode?: string | null;
  email?: string | null;
  role?: string | null;
  firstName: string;
  middleName?: string | null;
  lastName?: string | null;
  fullName?: string | null;
  fatherName?: string | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | string | null;
  dateOfBirth?: string | null;
  bloodGroup?: string | null;
  maritalStatus?: 'MARRIED' | 'UNMARRIED' | 'OTHER' | string | null;
  qualification?: string | null;
  experienceYears?: number | null;
  dateOfJoining?: string | null;
  isRejoin?: boolean;
  oldEmployeeCode?: string | null;
  lastWorkingDate?: string | null;
  contractorReference?: string | null;
  primaryContact: string;
  emergencyContact?: string | null;
  apronRequired?: boolean;
  region?: string | null;
  plant?: string | null;
  departmentCode?: string | null;
  subDepartmentCode?: string | null;
  ycCategory?: string | null;
  customer?: string | null;
  line?: string | null;
  process?: string | null;
  regionId?: number | string | null;
  plantId?: number | string | null;
  departmentId?: number | string | null;
  subDepartmentId?: number | string | null;
  ycCategoryId?: number | string | null;
  customerId?: number | string | null;
  lineId?: number | string | null;
  processId?: number | string | null;
  shiftId?: string | null;
  usesBus?: boolean;
  routeNumber?: string | null;
  villagePostOffice?: string | null;
  district?: string | null;
  state?: string | null;
  pinCode?: string | null;
  aadhaar?: string | null;
  pan?: string | null;
  uan?: string | null;
  esiNumber?: string | null;
  bankName?: string | null;
  bankBranch?: string | null;
  ifscCode?: string | null;
  bankAccountNumber?: string | null;
  batchId?: string | null;
}

export interface WorkerConversionRecord {
  id: string;
  workerId: string;
  previousStatus: string;
  newStatus: string;
  employeeCode: string;
  conversionDate: string;
  approvedBy: string | null;
  remarks: string | null;
  createdAt: string;
}

export interface BulkEmployeeUploadResult {
  totalRows: number;
  insertedCount?: number;
  updatedCount?: number;
  skippedCount?: number;
  successCount: number;
  failureCount: number;
  succeeded: Array<{
    rowNumber: number;
    workerId: string;
    workerCode: string;
    employeeCode: string | null;
    fullName: string;
    action?: 'INSERTED' | 'UPDATED';
    permanentBarcode: string | null;
  }>;
  failed: Array<{
    rowNumber: number;
    identifier: string | null;
    errors: string[];
  }>;
}

export class WorkersService {
  private readonly http: IHttpClient;

  constructor(http: IHttpClient) {
    this.http = http;
  }

  private toParams(filters?: WorkerListFilters) {
    if (!filters) return undefined;
    return {
      status: filters.status,
      region: filters.region,
      plant: filters.plant,
      department: filters.department,
      subDepartment: filters.subDepartment,
      line: filters.line,
      process: filters.process,
      regionId: filters.regionId,
      plantId: filters.plantId,
      departmentId: filters.departmentId,
      lineId: filters.lineId,
      processId: filters.processId,
      shiftId: filters.shiftId,
      search: filters.search,
      sortBy: filters.sortBy,
      sortDir: filters.sortDir,
      page: filters.page,
      pageSize: filters.pageSize,
    };
  }

  getAllWorkers(filters?: WorkerListFilters): Promise<PaginatedWorkersResponse> {
    return this.http.get<PaginatedWorkersResponse>('/api/v1/employees', {
      params: this.toParams(filters),
      fallbackErrorMessage: 'Failed to load workers.',
    });
  }

  getAllTrainees(filters?: WorkerListFilters): Promise<PaginatedWorkersResponse> {
    return this.http.get<PaginatedWorkersResponse>('/api/v1/batches/trainees', {
      params: filters
        ? {
            page: filters.page,
            pageSize: filters.pageSize,
            search: filters.search,
            plant: filters.plant,
            department: filters.department,
            sort_by: filters.sortBy,
            sort_dir: filters.sortDir,
          }
        : undefined,
      fallbackErrorMessage: 'Failed to load batch trainees.',
    });
  }

  getAllEmployees(filters?: WorkerListFilters): Promise<PaginatedWorkersResponse> {
    return this.http.get<PaginatedWorkersResponse>('/api/v1/employees', {
      params: this.toParams(filters),
      fallbackErrorMessage: 'Failed to load employees.',
    });
  }

  getById(id: string): Promise<WorkerRecord> {
    return this.http.get<WorkerRecord>(
      `/api/v1/employees/${encodeURIComponent(id)}`,
      { fallbackErrorMessage: 'Failed to load employee details.' }
    );
  }

  registerTrainee(
    _payload: CreateWorkerPayload
  ): Promise<{ worker: WorkerRecord; enrollmentId: string | null }> {
    return Promise.reject(new Error('Trainees API is not yet implemented.'));
  }

  createEmployee(
    payload: CreateWorkerPayload
  ): Promise<{
    worker: WorkerRecord;
    permanentBarcode: {
      permanentBarcodeId: string;
      permanentBarcodeValue: string;
    };
  }> {
    return this.http.post('/api/v1/employees', payload, {
      fallbackErrorMessage: 'Failed to create employee.',
    });
  }

  replaceEmployee(
    id: string,
    payload: Partial<CreateWorkerPayload> & {
      status?: WorkerStatus;
      isActive?: boolean;
    }
  ): Promise<WorkerRecord> {
    return this.http.put<WorkerRecord>(
      `/api/v1/employees/${encodeURIComponent(id)}`,
      payload,
      { fallbackErrorMessage: 'Failed to update employee.' }
    );
  }

  updateWorker(
    id: string,
    payload: Partial<CreateWorkerPayload> & {
      status?: WorkerStatus;
      isActive?: boolean;
    }
  ): Promise<WorkerRecord> {
    return this.http.patch<WorkerRecord>(
      `/api/v1/employees/${encodeURIComponent(id)}`,
      payload,
      { fallbackErrorMessage: 'Failed to update employee.' }
    );
  }

  removeWorker(
    id: string
  ): Promise<{
    id: string;
    mode: 'SOFT_DEACTIVATED' | 'DELETED';
    isActive?: boolean;
    message?: string;
  }> {
    return this.http.delete(`/api/v1/employees/${encodeURIComponent(id)}`, {
      fallbackErrorMessage: 'Failed to delete employee.',
    });
  }

  convertToEmployee(
    _id: string,
    _remarks?: string
  ): Promise<{
    converted: boolean;
    alreadyConverted: boolean;
    workerId: string;
    employeeCode: string;
    worker: WorkerRecord;
  }> {
    return Promise.reject(
      new Error('Convert-to-employee API is not yet implemented.')
    );
  }

  getEmployeeAttendance(_id: string): Promise<AttendanceRecord[]> {
    return Promise.resolve([]);
  }

  getEmployeeTrainingHistory(_id: string): Promise<TrainingEnrollmentRecord[]> {
    return Promise.resolve([]);
  }

  getEmployeeConversionHistory(_id: string): Promise<WorkerConversionRecord[]> {
    return Promise.resolve([]);
  }

  async uploadEmployeesExcel(file: File): Promise<BulkEmployeeUploadResult> {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    const fileBase64 = btoa(binary);

    return this.http.post<BulkEmployeeUploadResult>(
      '/api/v1/employees/bulk-upload',
      { fileBase64, fileName: file.name },
      { fallbackErrorMessage: 'Failed to upload employee Excel file.' }
    );
  }

  async exportEmployeesExcel(filters?: WorkerListFilters): Promise<Blob> {
    const search = new URLSearchParams();
    const params = this.toParams(filters);
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === '' || value === 'ALL') continue;
        search.set(key, String(value));
      }
    }
    const query = search.toString();
    const url = `${API_BASE_URL}/api/v1/employees/export${query ? `?${query}` : ''}`;

    let token: string | null = null;
    try {
      const raw =
        window.sessionStorage.getItem('dojo_2_0_auth_session') ??
        window.localStorage.getItem('dojo_2_0_auth_session');
      if (raw) {
        const parsed = JSON.parse(raw) as { accessToken?: string };
        token = parsed?.accessToken ?? null;
      }
    } catch {
      token = null;
    }

    let response: Response;
    try {
      response = await fetch(url, {
        method: 'GET',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: 'include',
      });
    } catch {
      throw new Error(
        'Cannot reach the server. Please make sure the backend is running.'
      );
    }

    if (!response.ok) {
      throw new Error('Failed to export employees Excel file.');
    }

    return response.blob();
  }
}
