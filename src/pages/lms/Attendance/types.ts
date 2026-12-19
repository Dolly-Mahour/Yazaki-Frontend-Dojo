export type BarcodeStatus = 'Generated' | 'Pending' | 'Printed';

export type AttendanceStatus = 'Present' | 'Absent' | 'Pending';

export type AttendanceTabId =
  | 'batches'
  | 'barcode-assignment'
  | 'attendance-scan'
  | 'attendance-register';

export type LabelsPerPageOption = 4 | 6 | 8 | 12;

export interface TraineeRecord {
  id: string;
  traineeId: string;
  name: string;
  email: string;
  phone: string;
  gender?: 'Male' | 'Female' | 'Other';
  trade?: string;
  batch: string;
  plant: string;
  department: string;
  shift: string;
  doj: string;
  barcode: string | null;
  barcodeStatus: BarcodeStatus;
  generatedAt?: string;
  printedAt?: string;
}

export interface BatchMetaRecord {
  batchCode: string;
  batchName: string;
  plant: string;
  department: string;
  doj: string;
  source: 'Excel Upload' | 'Manual';
  status: 'Active' | 'Completed';
}

export interface AttendanceRecord {
  id: string;
  traineeId: string;
  traineeName: string;
  batch: string;
  plant: string;
  department: string;
  date: string; // YYYY-MM-DD
  checkInTime: string; // e.g., '08:42:15 AM' or '—'
  status: AttendanceStatus;
  trainingDayLabel?: string; // e.g., 'Day 1', 'Day 2', 'Day 3', 'Day 8 Assessment'
  source?: 'Barcode Scan' | 'ACsent / CLMS Sync';
}

export type EmployeeAttendanceStatus = 'Present' | 'Absent' | 'Late' | 'On Leave';

export interface EmployeeAttendanceRecord {
  id: string;
  employeeId: string;
  traineeId: string;
  employeeName: string;
  plant: string;
  department: string;
  line: string;
  shift: string;
  skillLevel: string;
  date: string; // YYYY-MM-DD
  checkInTime: string;
  checkOutTime: string;
  status: EmployeeAttendanceStatus;
  source: 'Biometric / ACsent Sync' | 'CLMS Sync';
}

export interface RecentScanRecord {
  id: string;
  traineeId: string;
  traineeName: string;
  batch: string;
  department: string;
  barcode: string;
  scanTime: string;
  status: AttendanceStatus;
}

export type ScanFeedbackType =
  | 'success'
  | 'duplicate'
  | 'invalid'
  | 'not-found'
  | 'wrong-batch';

export interface ScanFeedback {
  type: ScanFeedbackType;
  title: string;
  message: string;
  trainee?: TraineeRecord;
  scanTime: string;
  attendanceStatus?: AttendanceStatus;
}
