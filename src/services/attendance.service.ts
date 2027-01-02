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
  // Temporarily disabled while only the Login API is integrated.
  // private readonly http: IHttpClient;

  constructor(_http: IHttpClient) {
    // this.http = http;
  }

  mark(_payload: MarkAttendancePayload): Promise<{
    attendance: AttendanceRecord;
    eligibility: unknown;
  }> {
    // return this.http.post('/api/v1/attendance/mark', payload);
    return Promise.reject(
      new Error('Attendance API is temporarily disabled.')
    );
  }

  bulkMark(_records: MarkAttendancePayload[]): Promise<{
    marked: AttendanceRecord[];
    failed: Array<{ index: number; workerId: string; date: string; error: string }>;
    evaluatedEnrollments: unknown[];
  }> {
    // return this.http.post('/api/v1/attendance/bulk', { records });
    return Promise.reject(
      new Error('Attendance API is temporarily disabled.')
    );
  }

  async uploadExcel(
    _file: File,
    _defaultType?: AttendanceType
  ): Promise<BulkAttendanceUploadResult> {
    // const buffer = await file.arrayBuffer();
    // const bytes = new Uint8Array(buffer);
    // let binary = '';
    // const chunkSize = 0x8000;
    // for (let i = 0; i < bytes.length; i += chunkSize) {
    //   binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    // }
    // const fileBase64 = btoa(binary);
    //
    // return this.http.post<BulkAttendanceUploadResult>(
    //   '/api/v1/attendance/bulk-upload',
    //   { fileBase64, fileName: file.name },
    //   {
    //     ...(defaultType ? { params: { type: defaultType } } : {}),
    //     fallbackErrorMessage: 'Failed to upload attendance Excel file.',
    //   }
    // );
    return Promise.reject(
      new Error('Attendance API is temporarily disabled.')
    );
  }

  getAll(_filters?: {
    workerId?: string;
    enrollmentId?: string;
    type?: AttendanceType;
    status?: AttendanceStatus;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<AttendanceRecord[]> {
    // return this.http.get<AttendanceRecord[]>('/api/v1/attendance', {
    //   params: filters,
    // });
    return Promise.resolve([]);
  }

  correct(
    _id: string,
    _payload: {
      status?: AttendanceStatus;
      checkIn?: string | null;
      checkOut?: string | null;
      remarks?: string | null;
    }
  ): Promise<{ attendance: AttendanceRecord; eligibility: unknown }> {
    // return this.http.patch(`/api/v1/attendance/${id}`, payload);
    return Promise.reject(
      new Error('Attendance API is temporarily disabled.')
    );
  }

  getByWorker(_workerId: string): Promise<AttendanceRecord[]> {
    // return this.http.get<AttendanceRecord[]>(`/api/v1/attendance/worker/${workerId}`);
    return Promise.resolve([]);
  }

  getByEnrollment(_enrollmentId: string): Promise<AttendanceRecord[]> {
    // return this.http.get<AttendanceRecord[]>(
    //   `/api/v1/attendance/enrollment/${enrollmentId}`
    // );
    return Promise.resolve([]);
  }

  getSummary(_filters?: {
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
    // return this.http.get('/api/v1/attendance/summary', { params: filters });
    return Promise.resolve({
      totalRecords: 0,
      present: 0,
      absent: 0,
      approvedLeave: 0,
      holiday: 0,
      notMarked: 0,
      dojoTrainingRecords: 0,
      regularEmployeeRecords: 0,
    });
  }
}
