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
  private readonly http: IHttpClient;

  constructor(http: IHttpClient) {
    this.http = http;
  }

  getBatches(isActive?: boolean): Promise<TrainingBatchRecord[]> {
    return this.http.get<TrainingBatchRecord[]>('/training/batches', {
      params: isActive !== undefined ? { isActive } : undefined,
    });
  }

  getBatchById(id: string): Promise<TrainingBatchRecord> {
    return this.http.get<TrainingBatchRecord>(`/training/batches/${id}`);
  }

  createBatch(payload: CreateBatchPayload): Promise<TrainingBatchRecord> {
    return this.http.post<TrainingBatchRecord>('/training/batches', payload);
  }

  updateBatch(
    id: string,
    payload: Partial<CreateBatchPayload>
  ): Promise<TrainingBatchRecord> {
    return this.http.patch<TrainingBatchRecord>(
      `/training/batches/${id}`,
      payload
    );
  }

  getBatchTrainees(batchId: string): Promise<TrainingEnrollmentRecord[]> {
    return this.http.get<TrainingEnrollmentRecord[]>(
      `/training/batches/${batchId}/trainees`
    );
  }

  async uploadBatchTraineesExcel(
    batchId: string,
    file: File
  ): Promise<BulkTraineeUploadResult> {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    const fileBase64 = btoa(binary);

    return this.http.post<BulkTraineeUploadResult>(
      `/training/batches/${batchId}/upload-trainees`,
      { fileBase64, fileName: file.name },
      { fallbackErrorMessage: 'Failed to upload trainee Excel file.' }
    );
  }

  uploadBatchTraineesRows(
    batchId: string,
    rows: Array<Record<string, unknown>>
  ): Promise<BulkTraineeUploadResult> {
    return this.http.post<BulkTraineeUploadResult>(
      `/training/batches/${batchId}/upload-trainees`,
      { rows },
      { fallbackErrorMessage: 'Failed to upload trainees to batch.' }
    );
  }

  enrollWorker(payload: {
    workerId: string;
    batchId: string;
    totalRequiredTests?: number;
  }): Promise<TrainingEnrollmentRecord> {
    return this.http.post<TrainingEnrollmentRecord>(
      '/training/enrollments',
      payload
    );
  }

  getEnrollments(filters?: {
    workerId?: string;
    batchId?: string;
    eligibilityStatus?: string;
    trainingStatus?: string;
  }): Promise<TrainingEnrollmentRecord[]> {
    return this.http.get<TrainingEnrollmentRecord[]>('/training/enrollments', {
      params: filters,
    });
  }

  evaluateEligibility(enrollmentId: string): Promise<unknown> {
    return this.http.post(
      `/training/enrollments/${enrollmentId}/evaluate-eligibility`
    );
  }
}
