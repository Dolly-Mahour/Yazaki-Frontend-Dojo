import type { IHttpClient } from './httpClient';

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

export class TrainingService {
  // Temporarily disabled while only the Login API is integrated.
  // private readonly http: IHttpClient;

  constructor(_http: IHttpClient) {
    // this.http = http;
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
