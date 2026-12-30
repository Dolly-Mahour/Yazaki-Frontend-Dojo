import type { IHttpClient } from './httpClient';

export type AttendanceType = 'DOJO_TRAINING' | 'REGULAR_EMPLOYEE';
export type AttendanceStatus =
  | 'PRESENT'
  | 'ABSENT'
  | 'HALF_DAY'
  | 'APPROVED_LEAVE'
  | 'HOLIDAY'
  | 'NOT_MARKED';

export interface BulkAttendanceUploadResult {
  totalRows: number;
  markedCount: number;
  failedCount: number;
  marked: AttendanceRecord[];
  failed: Array<{
    rowNumber: number;
    identifier: string | null;
    date: string | null;
    error: string;
  }>;
  evaluatedEnrollments: unknown[];
}

export interface AttendanceRecord {
  id: string;
  workerId: string;
  workerCode: string;
  employeeCode: string | null;
  workerFullName: string;
  enrollmentId: string | null;
  date: string;
  type: AttendanceType;
  status: AttendanceStatus;
  checkIn: string | null;
  checkOut: string | null;
  source: string | null;
  remarks: string | null;
  markedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MarkAttendancePayload {
  workerId: string;
  enrollmentId?: string | null;
  date: string;
  type?: AttendanceType;
  status: AttendanceStatus;
  checkIn?: string | null;
  checkOut?: string | null;
  source?: string | null;
  remarks?: string | null;
}

export class AttendanceService {
  private readonly http: IHttpClient;

  constructor(http: IHttpClient) {
    this.http = http;
  }

  mark(payload: MarkAttendancePayload): Promise<{
    attendance: AttendanceRecord;
    eligibility: unknown;
  }> {
    return this.http.post('/attendance/mark', payload);
  }

  bulkMark(records: MarkAttendancePayload[]): Promise<{
    marked: AttendanceRecord[];
    failed: Array<{ index: number; workerId: string; date: string; error: string }>;
    evaluatedEnrollments: unknown[];
  }> {
    return this.http.post('/attendance/bulk', { records });
  }

  async uploadExcel(
    file: File,
    defaultType?: AttendanceType
  ): Promise<BulkAttendanceUploadResult> {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    const fileBase64 = btoa(binary);

    return this.http.post<BulkAttendanceUploadResult>(
      '/attendance/bulk-upload',
      { fileBase64, fileName: file.name },
      {
        ...(defaultType ? { params: { type: defaultType } } : {}),
        fallbackErrorMessage: 'Failed to upload attendance Excel file.',
      }
    );
  }

  getAll(filters?: {
    workerId?: string;
    enrollmentId?: string;
    type?: AttendanceType;
    status?: AttendanceStatus;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<AttendanceRecord[]> {
    return this.http.get<AttendanceRecord[]>('/attendance', {
      params: filters,
    });
  }

  correct(
    id: string,
    payload: {
      status?: AttendanceStatus;
      checkIn?: string | null;
      checkOut?: string | null;
      remarks?: string | null;
    }
  ): Promise<{ attendance: AttendanceRecord; eligibility: unknown }> {
    return this.http.patch(`/attendance/${id}`, payload);
  }

  getByWorker(workerId: string): Promise<AttendanceRecord[]> {
    return this.http.get<AttendanceRecord[]>(`/attendance/worker/${workerId}`);
  }

  getByEnrollment(enrollmentId: string): Promise<AttendanceRecord[]> {
    return this.http.get<AttendanceRecord[]>(
      `/attendance/enrollment/${enrollmentId}`
    );
  }

  getSummary(filters?: {
    workerId?: string;
    enrollmentId?: string;
    type?: AttendanceType;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<{
    totalRecords: number;
    present: number;
    absent: number;
    approvedLeave: number;
    holiday: number;
    notMarked: number;
    dojoTrainingRecords: number;
    regularEmployeeRecords: number;
  }> {
    return this.http.get('/attendance/summary', { params: filters });
  }
}
