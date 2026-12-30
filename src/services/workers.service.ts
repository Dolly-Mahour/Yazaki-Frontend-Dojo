import type { AttendanceRecord } from './attendance.service';
import type { IHttpClient } from './httpClient';
import type { TrainingEnrollmentRecord } from './training.service';

export type WorkerStatus = 'TRAINEE' | 'EMPLOYEE' | 'INACTIVE';

export interface WorkerRecord {
  id: string;
  workerCode: string;
  employeeCode: string | null;
  status: WorkerStatus;
  firstName: string;
  middleName: string | null;
  lastName: string | null;
  fullName: string;
  fatherName: string | null;
  gender: 'MALE' | 'FEMALE' | 'OTHER' | null;
  dateOfBirth: string | null;
  age?: number | null;
  bloodGroup: string | null;
  maritalStatus: 'MARRIED' | 'UNMARRIED' | 'OTHER' | null;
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
}

export interface WorkerListFilters {
  status?: WorkerStatus | 'ALL';
  regionId?: number;
  plantId?: number;
  departmentId?: number;
  lineId?: number;
  processId?: number;
  shiftId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface CreateWorkerPayload {
  workerCode?: string;
  employeeCode?: string | null;
  firstName: string;
  middleName?: string | null;
  lastName?: string | null;
  fullName?: string | null;
  fatherName?: string | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
  dateOfBirth?: string | null;
  bloodGroup?: string | null;
  maritalStatus?: 'MARRIED' | 'UNMARRIED' | 'OTHER' | null;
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
  regionId?: number | null;
  plantId?: number | null;
  departmentId?: number | null;
  subDepartmentId?: number | null;
  ycCategoryId?: number | null;
  customerId?: number | null;
  lineId?: number | null;
  processId?: number | null;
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
  successCount: number;
  failureCount: number;
  succeeded: Array<{
    rowNumber: number;
    workerId: string;
    workerCode: string;
    employeeCode: string;
    fullName: string;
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
      regionId: filters.regionId,
      plantId: filters.plantId,
      departmentId: filters.departmentId,
      lineId: filters.lineId,
      processId: filters.processId,
      shiftId: filters.shiftId,
      search: filters.search,
      page: filters.page,
      pageSize: filters.pageSize,
    };
  }

  getAllWorkers(filters?: WorkerListFilters): Promise<PaginatedWorkersResponse> {
    return this.http.get<PaginatedWorkersResponse>('/workers', {
      params: this.toParams(filters),
    });
  }

  getAllTrainees(filters?: WorkerListFilters): Promise<PaginatedWorkersResponse> {
    return this.http.get<PaginatedWorkersResponse>('/trainees', {
      params: this.toParams(filters),
    });
  }

  getAllEmployees(filters?: WorkerListFilters): Promise<PaginatedWorkersResponse> {
    return this.http.get<PaginatedWorkersResponse>('/employees', {
      params: this.toParams(filters),
    });
  }

  getById(id: string): Promise<WorkerRecord> {
    return this.http.get<WorkerRecord>(`/workers/${id}`);
  }

  registerTrainee(
    payload: CreateWorkerPayload
  ): Promise<{ worker: WorkerRecord; enrollmentId: string | null }> {
    return this.http.post('/trainees', payload);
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
    return this.http.post('/employees', payload);
  }

  updateWorker(
    id: string,
    payload: Partial<CreateWorkerPayload> & { status?: WorkerStatus }
  ): Promise<WorkerRecord> {
    return this.http.patch<WorkerRecord>(`/workers/${id}`, payload);
  }

  removeWorker(
    id: string
  ): Promise<{ id: string; mode: 'SOFT_DEACTIVATED' | 'DELETED' }> {
    return this.http.delete(`/workers/${id}`);
  }

  convertToEmployee(
    id: string,
    remarks?: string
  ): Promise<{
    converted: boolean;
    alreadyConverted: boolean;
    workerId: string;
    employeeCode: string;
    worker: WorkerRecord;
  }> {
    return this.http.post(`/workers/${id}/convert-to-employee`, {
      ...(remarks ? { remarks } : {}),
    });
  }

  getEmployeeAttendance(id: string): Promise<AttendanceRecord[]> {
    return this.http.get<AttendanceRecord[]>(`/employees/${id}/attendance`);
  }

  getEmployeeTrainingHistory(id: string): Promise<TrainingEnrollmentRecord[]> {
    return this.http.get<TrainingEnrollmentRecord[]>(
      `/employees/${id}/training-history`
    );
  }

  getEmployeeConversionHistory(id: string): Promise<WorkerConversionRecord[]> {
    return this.http.get<WorkerConversionRecord[]>(
      `/employees/${id}/conversion-history`
    );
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
      '/employees/bulk-upload',
      { fileBase64, fileName: file.name },
      { fallbackErrorMessage: 'Failed to upload employee Excel file.' }
    );
  }
}
