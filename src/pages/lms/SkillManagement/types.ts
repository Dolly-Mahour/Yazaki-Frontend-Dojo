export type SkillLevel = 'L0' | 'L1' | 'L2' | 'L3';

export type EmploymentCategory =
  | 'Permanent'
  | 'Contract'
  | 'Company Roll'
  | 'Apprentice';

export type SkillCategory =
  | 'Unskilled'
  | 'Semi-skilled'
  | 'Skilled'
  | 'Highly skilled';

export type ShiftCode = 'A' | 'General' | 'B' | 'C';

export type SkillStatus =
  | 'Certified'
  | 'In Training'
  | 'Upgrade Required'
  | 'Pending Approval';

export type EvaluationType = 'Theory' | 'Practical' | 'Both';

export type ApprovalStatus =
  | 'Scheduled'
  | 'Pending Approval'
  | 'Approved'
  | 'Rejected';

export interface SkillLevelConfig {
  level: SkillLevel;
  title: string;
  description: string;
  nextStepRequirement?: string;
  badgeClass: string;
}

export interface ProcessSkillRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  employmentCategory: EmploymentCategory;
  skillCategory: SkillCategory;
  regionalUnitId: string;
  plantId: string;
  departmentId: string;
  subDepartmentId: string;
  customerId: string;
  lineId: string;
  processId: string;
  shift: ShiftCode;
  currentLevel: SkillLevel;
  targetLevel: SkillLevel;
  lastEvaluationDate: string;
  nextEvaluationDate: string;
  skillStatus: SkillStatus;
  approvalStatus: ApprovalStatus;
  ojtDaysCompleted: number;
  ojtDaysRequired: number;
  appraisalDaysCompleted: number;
  appraisalDaysRequired: number;
  certificationNumber?: string;
  certificationDate?: string;
  operatorLicenseNumber?: string;
  operatorLicenseValidTill?: string;
  avatarColor: string;
}

export interface SkillEvaluationHistoryItem {
  id: string;
  employeeId: string;
  employeeName: string;
  processId: string;
  processName: string;
  previousLevel: SkillLevel;
  newLevel: SkillLevel;
  evaluationType: EvaluationType;
  evaluationDate: string;
  evaluatedBy: string;
  approvalStatus: ApprovalStatus;
  remarks: string;
}

export interface TrainingRecordItem {
  id: string;
  moduleName: string;
  completedDate: string;
  score: number;
  instructor: string;
  status: 'Completed' | 'In Progress';
}

export interface EmployeeProfileMeta {
  employeeId: string;
  email: string;
  phone: string;
  joiningDate: string;
  supervisor: string;
  trainingHistory: TrainingRecordItem[];
}
