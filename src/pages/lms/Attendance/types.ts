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
  lcEmplId?: string;
  employeeCode?: string;
  name: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email: string;
  phone: string;
  emergencyContactNo1?: string;
  gender?: 'Male' | 'Female' | 'Other';
  fathersName?: string;
  referenceBy?: string;
  bloodGroup?: string;
  maritalStatus?: string;
  birthDate?: string;
  reJoin?: string;
  oldEmployeeCode?: string;
  qualification?: string;
  lastWorkingDate?: string;
  trade?: string;
  batch: string;
  region?: string;
  plant: string;
  department: string;
  subDepartment?: string;
  ycCategory?: string;
  customer?: string;
  line?: string;
  process?: string;
  bus?: string;
  routeNo?: string;
  villagePostOffice?: string;
  district?: string;
  state?: string;
  pinCode?: string;
  aadharCardNo?: string;
  panNo?: string;
  uan?: string;
  esiNo?: string;
  bankName?: string;
  bankBranch?: string;
  ifscCode?: string;
  bankAccountNo?: string;
  age?: string;
  apron?: string;
  experience?: string;
  shift: string;
  doj: string;
  barcode: string | null;
  barcodeStatus: BarcodeStatus;
  generatedAt?: string;
  printedAt?: string;
}

export interface BatchMetaRecord {
  id?: string;
  batchCode: string;
  batchName: string;
  plant: string;
  department: string;
  doj: string;
  endDate?: string;
  traineeCount?: number;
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
  source?: 'Barcode Scan' | 'ACsent / CLMS Sync' | 'Excel Upload';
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
  source: 'Biometric / ACsent Sync' | 'CLMS Sync' | 'Excel Upload';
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
