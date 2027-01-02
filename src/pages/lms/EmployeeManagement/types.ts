export type EmployeeStatus = 'Active' | 'Under OJT' | 'On Hold' | 'Inactive';

export type SkillLevel = 'L0' | 'L1' | 'L2' | 'L3';

export type ShiftCode = 'Shift A' | 'Shift B' | 'Shift C' | 'General';

export type OperatorLicenseStatus =
  | 'Not Issued'
  | 'Pending Evaluation'
  | 'Certified';

export interface TraineeHistoryRecord {
  batchCode: string;
  inductionStartDate: string;
  inductionCompletionDate: string;
  conversionDate: string;
  day1To3Score: number;
  medicalStatus: 'Fit' | 'Fit with Observation';
  medicalClearedDate: string;
  approvedByInstructor: string;
  ojtHoursCompleted: number;
  ojtHoursRequired: number;
  remarks: string;
}

export interface EmployeeRecord {
  id: string;
  employeeId: string;
  traineeId: string;
  fullName: string;
  email: string;
  role?: string;
  mobileNumber: string;
  joiningDate: string;
  regionalUnitId: string;
  plantId: string;
  departmentId: string;
  subDepartmentId: string;
  lineId: string;
  processId: string;
  regionName?: string;
  plantName?: string;
  departmentName?: string;
  subDepartmentName?: string;
  lineName?: string;
  processName?: string;
  shift: ShiftCode;
  skillLevel: SkillLevel;
  operatorLicenseStatus: OperatorLicenseStatus;
  operatorLicenseNumber?: string;
  status: EmployeeStatus;
  supervisorName: string;
  avatarColor: string;
  lastUpdated: string;
  traineeHistory: TraineeHistoryRecord;
}
