import type { IHttpClient } from './httpClient';
import type {
  PaginatedWorkersResponse,
  WorkerRecord,
} from './workers.service';

export interface TrainingBatchRecord {
  id: string;
  batchNumber: string;
  batchName: string | null;
  scheduledDays: number;
  eligibilityDays: number;
  requiredPresentDays: number;
  maximumAbsences: number;
  scheduledDatesJson: string | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  traineeCount: number;
  eligibleCount: number;
  convertedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TrainingEnrollmentRecord {
  id: string;
  workerId: string;
  batchId: string;
  batchNumber: string;
  batchName: string | null;
  workerCode: string;
  employeeCode: string | null;
  workerFullName: string;
  workerStatus: string;
  trainingStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  eligibilityStatus: 'PENDING' | 'ELIGIBLE' | 'NOT_ELIGIBLE';
  complianceStatus: 'PENDING' | 'COMPLIANT' | 'REVIEW_REQUIRED';
  reviewReason: string | null;
  scheduledDays: number;
  eligibilityDays: number;
  requiredPresentDays: number;
  maximumAbsences: number;
  presentDays: number;
  absentDays: number;
  earlyPresentDays: number;
  temporaryBarcode?: string | null;
  permanentBarcode?: string | null;
  testsCompleted: number;
  totalRequiredTests: number;
  trainingStartDate: string | null;
  trainingEndDate: string | null;
  eligibleAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBatchPayload {
  batchNumber: string;
  batchName?: string | null;
  scheduledDays?: number;
  eligibilityDays?: number;
  requiredPresentDays?: number;
  maximumAbsences?: number;
  scheduledDates?: string[];
  startDate: string;
  endDate: string;
  isActive?: boolean;
}

export interface BulkTraineeUploadResult {
  totalRows: number;
  successCount: number;
  failureCount: number;
  succeeded: Array<{
    rowNumber: number;
    workerId: string;
    workerCode: string;
    fullName: string;
    dateOfJoining: string;
    batchId: string;
    batchNumber: string;
    enrollmentId: string;
    temporaryBarcode: {
      id: string;
      barcodeValue: string;
      barcodeType: 'TEMPORARY';
      status: 'ACTIVE';
      validFrom: string;
      validUntil: string;
      scheduledDates: string[];
    };
  }>;
  failed: Array<{
    rowNumber: number;
    identifier: string | null;
    errors: string[];
  }>;
}

export interface BatchTraineeListFilters {
  page?: number;
  pageSize?: number;
  batchNo?: string;
  search?: string;
  plant?: string;
  department?: string;
  sort_by?:
    | 'id'
    | 'lcEmplId'
    | 'employeeName'
    | 'batchNo'
    | 'contractFromDOJ'
    | 'createdAt';
  sort_dir?: 'asc' | 'desc';
}

export interface BatchUploadRowError {
  rowNumber: number;
  lcEmplId: string | null;
  reason: string;
}

export interface BatchUploadResult {
  totalRows: number;
  insertedCount: number;
  skippedCount: number;
  batchNo: string | null;
  errors: BatchUploadRowError[];
}

export interface CreateBatchTraineePayload {
  LCEmplId: string;
  EmployeeName: string;
  SNo?: number | null;
  BatchNo?: string | null;
  FirstName?: string | null;
  MiddleName?: string | null;
  LastName?: string | null;
  Gender?: string | null;
  FathersName?: string | null;
  ReferenceByContr?: string | null;
  BloodGroup?: string | null;
  MaritalStatus?: string | null;
  ContractFromDOJ?: string | null;
  BirthDate?: string | null;
  ReJoin?: string | null;
  OldEmployeeCode?: string | null;
  Qualification?: string | null;
  ContactNoPrimary?: string | null;
  EmergencyContactNo1?: string | null;
  LastWorkingDate?: string | null;
  Region?: string | null;
  Plant?: string | null;
  DepartmentCode?: string | null;
  SubDepartmentCode?: string | null;
  YCCategory?: string | null;
  Customer?: string | null;
  Line?: string | null;
  Process?: string | null;
  Bus?: string | null;
  RouteNo?: string | null;
  VillagePostOffice?: string | null;
  Distt?: string | null;
  State?: string | null;
  PinCode?: string | null;
  AadharCardNo?: string | null;
  PanNo?: string | null;
  UAN?: string | null;
  ESINo?: string | null;
  BankName?: string | null;
  BankBranch?: string | null;
  IFSCCode?: string | null;
  BankAccountNo?: string | null;
  Age?: number | null;
  Apron?: string | null;
  Exp?: string | null;
  Email?: string | null;
}

export type UpdateBatchTraineePayload = Partial<CreateBatchTraineePayload> & {
  IsActive?: boolean;
};

export interface BatchTraineeDeleteResult {
  id: string;
  deleted?: boolean;
  isActive?: boolean;
}

export interface BatchBarcodeRowError {
  traineeId: number;
  lcEmplId: string | null;
  reason: string;
}

export interface BatchBarcodeGenerateResult {
  batchNo: string;
  total: number;
  generatedCount: number;
  alreadyGeneratedCount: number;
  skippedCount: number;
  errors: BatchBarcodeRowError[];
  items: WorkerRecord[];
}

export class TrainingService {
  private readonly http: IHttpClient;

  constructor(http: IHttpClient) {
    this.http = http;
  }

  listBatchTrainees(
    filters?: BatchTraineeListFilters
  ): Promise<PaginatedWorkersResponse> {
    return this.http.get<PaginatedWorkersResponse>('/api/v1/batches/trainees', {
      params: filters
        ? {
            page: filters.page,
            pageSize: filters.pageSize,
            batchNo: filters.batchNo,
            search: filters.search,
            plant: filters.plant,
            department: filters.department,
            sort_by: filters.sort_by,
            sort_dir: filters.sort_dir,
          }
        : undefined,
      fallbackErrorMessage: 'Failed to load batch trainees.',
    });
  }

  async getAllBatchTrainees(
    filters?: Omit<BatchTraineeListFilters, 'page' | 'pageSize'>
  ): Promise<WorkerRecord[]> {
    const firstPage = await this.listBatchTrainees({
      ...filters,
      page: 1,
      pageSize: 500,
    });
    let allItems = [...firstPage.items];
    const totalPages =
      firstPage.totalPages ??
      Math.max(1, Math.ceil(firstPage.total / Math.max(1, firstPage.pageSize)));
    if (totalPages > 1) {
      const extraPages = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, idx) =>
          this.listBatchTrainees({
            ...filters,
            page: idx + 2,
            pageSize: 500,
          })
        )
      );
      for (const res of extraPages) {
        allItems = allItems.concat(res.items);
      }
    }
    return allItems;
  }

  uploadBatchTrainees(
    file: File,
    batchNo?: string
  ): Promise<BatchUploadResult> {
    const formData = new FormData();
    formData.append('file', file);
    if (batchNo && batchNo.trim()) {
      formData.append('batch_no', batchNo.trim());
    }
    return this.http.post<BatchUploadResult>(
      '/api/v1/batches/upload',
      formData,
      { fallbackErrorMessage: 'Failed to upload batch trainees file.' }
    );
  }

  createBatchTrainee(
    payload: CreateBatchTraineePayload
  ): Promise<WorkerRecord> {
    return this.http.post<WorkerRecord>('/api/v1/batches/trainee', payload, {
      fallbackErrorMessage: 'Failed to add batch trainee.',
    });
  }

  updateBatchTrainee(
    traineeId: string | number,
    payload: UpdateBatchTraineePayload
  ): Promise<WorkerRecord> {
    return this.http.patch<WorkerRecord>(
      `/api/v1/batches/trainees/${encodeURIComponent(String(traineeId))}`,
      payload,
      { fallbackErrorMessage: 'Failed to update batch trainee.' }
    );
  }

  replaceBatchTrainee(
    traineeId: string | number,
    payload: UpdateBatchTraineePayload
  ): Promise<WorkerRecord> {
    return this.http.put<WorkerRecord>(
      `/api/v1/batches/trainees/${encodeURIComponent(String(traineeId))}`,
      payload,
      { fallbackErrorMessage: 'Failed to update batch trainee.' }
    );
  }

  deleteBatchTrainee(
    traineeId: string | number
  ): Promise<BatchTraineeDeleteResult> {
    return this.http.delete<BatchTraineeDeleteResult>(
      `/api/v1/batches/trainees/${encodeURIComponent(String(traineeId))}`,
      { fallbackErrorMessage: 'Failed to delete batch trainee.' }
    );
  }

  generateTraineeBarcode(
    traineeId: string | number,
    regenerate?: boolean
  ): Promise<WorkerRecord> {
    return this.http.post<WorkerRecord>(
      `/api/v1/batches/trainees/${encodeURIComponent(String(traineeId))}/barcode`,
      undefined,
      {
        params: regenerate !== undefined ? { regenerate } : undefined,
        fallbackErrorMessage: 'Failed to generate trainee barcode.',
      }
    );
  }

  generateBatchBarcodes(
    batchNo: string,
    regenerate?: boolean
  ): Promise<BatchBarcodeGenerateResult> {
    return this.http.post<BatchBarcodeGenerateResult>(
      `/api/v1/batches/${encodeURIComponent(batchNo.trim())}/barcodes/generate`,
      undefined,
      {
        params: regenerate !== undefined ? { regenerate } : undefined,
        fallbackErrorMessage: 'Failed to generate batch barcodes.',
      }
    );
  }

  getBatches(_isActive?: boolean): Promise<TrainingBatchRecord[]> {
    // return this.http.get<TrainingBatchRecord[]>('/api/v1/training/batches', {
    //   params: isActive !== undefined ? { isActive } : undefined,
    // });
    return Promise.resolve([]);
  }

  getBatchById(_id: string): Promise<TrainingBatchRecord> {
    // return this.http.get<TrainingBatchRecord>(`/api/v1/training/batches/${id}`);
    return Promise.reject(new Error('Training API is temporarily disabled.'));
  }

  createBatch(_payload: CreateBatchPayload): Promise<TrainingBatchRecord> {
    // return this.http.post<TrainingBatchRecord>('/api/v1/training/batches', payload);
    return Promise.reject(new Error('Training API is temporarily disabled.'));
  }

  updateBatch(
    _id: string,
    _payload: Partial<CreateBatchPayload>
  ): Promise<TrainingBatchRecord> {
    // return this.http.patch<TrainingBatchRecord>(
    //   `/api/v1/training/batches/${id}`,
    //   payload
    // );
    return Promise.reject(new Error('Training API is temporarily disabled.'));
  }

  deleteBatch(_id: string): Promise<TrainingBatchRecord> {
    // return this.http.delete<TrainingBatchRecord>(`/api/v1/training/batches/${id}`);
    return Promise.reject(new Error('Training API is temporarily disabled.'));
  }

  getBatchTrainees(_batchId: string): Promise<TrainingEnrollmentRecord[]> {
    // return this.http.get<TrainingEnrollmentRecord[]>(
    //   `/api/v1/training/batches/${batchId}/trainees`
    // );
    return Promise.resolve([]);
  }

  async uploadBatchTraineesExcel(
    _batchId: string,
    _file: File
  ): Promise<BulkTraineeUploadResult> {
    // const buffer = await file.arrayBuffer();
    // const bytes = new Uint8Array(buffer);
    // let binary = '';
    // const chunkSize = 0x8000;
    // for (let i = 0; i < bytes.length; i += chunkSize) {
    //   binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    // }
    // const fileBase64 = btoa(binary);
    //
    // return this.http.post<BulkTraineeUploadResult>(
    //   `/api/v1/training/batches/${batchId}/upload-trainees`,
    //   { fileBase64, fileName: file.name },
    //   { fallbackErrorMessage: 'Failed to upload trainee Excel file.' }
    // );
    return Promise.reject(new Error('Training API is temporarily disabled.'));
  }

  uploadBatchTraineesRows(
    _batchId: string,
    _rows: Array<Record<string, unknown>>
  ): Promise<BulkTraineeUploadResult> {
    // return this.http.post<BulkTraineeUploadResult>(
    //   `/api/v1/training/batches/${batchId}/upload-trainees`,
    //   { rows },
    //   { fallbackErrorMessage: 'Failed to upload trainees to batch.' }
    // );
    return Promise.reject(new Error('Training API is temporarily disabled.'));
  }

  enrollWorker(_payload: {
    workerId: string;
    batchId: string;
    totalRequiredTests?: number;
  }): Promise<TrainingEnrollmentRecord> {
    // return this.http.post<TrainingEnrollmentRecord>(
    //   '/api/v1/training/enrollments',
    //   payload
    // );
    return Promise.reject(new Error('Training API is temporarily disabled.'));
  }

  getEnrollments(_filters?: {
    workerId?: string;
    batchId?: string;
    eligibilityStatus?: string;
    trainingStatus?: string;
  }): Promise<TrainingEnrollmentRecord[]> {
    // return this.http.get<TrainingEnrollmentRecord[]>('/api/v1/training/enrollments', {
    //   params: filters,
    // });
    return Promise.resolve([]);
  }

  evaluateEligibility(_enrollmentId: string): Promise<unknown> {
    // return this.http.post(
    //   `/api/v1/training/enrollments/${enrollmentId}/evaluate-eligibility`
    // );
    return Promise.reject(new Error('Training API is temporarily disabled.'));
  }
}
