export type InstructorGrade = 'Grade 1' | 'Grade 2';

export type SharedTrainingStage =
  | '3-Day Foundation Training'
  | '8-Day Safety & Quality Training'
  | '15-Day OJT Supervision'
  | '6-Day Appraisal';

export type AssignmentStatus = 'Active' | 'Scheduled' | 'Completed' | 'Ended';

export interface InstructorRecord {
  id: string;
  instructorId: string;
  name: string;
  email: string;
  phone: string;
  grade: InstructorGrade;
  regionalUnitId: string;
  plantId: string;
  departmentId: string;
  maxCapacityBatches: number;
  specializations: string[];
  evaluationResponsibilities: string[];
  trainingHistory: Array<{
    batchCode: string;
    stage: SharedTrainingStage;
    period: string;
    traineesTrained: number;
    passRate: string;
  }>;
}

export interface InstructorAssignmentRecord {
  id: string;
  assignmentId: string;
  instructorId: string;
  batchCode: string;
  batchSize: number;
  regionalUnitId: string;
  plantId: string;
  departmentId: string;
  trainingStage: SharedTrainingStage;
  courseModule: string;
  startDate: string;
  endDate: string;
  shift: 'A' | 'B' | 'C';
  status: AssignmentStatus;
  remarks: string;
}

export interface SharedBatchInfo {
  batchCode: string;
  batchName: string;
  regionalUnitId: string;
  plantId: string;
  departmentId: string;
  joiningDate: string;
  size: number;
  stage: SharedTrainingStage;
}

export interface ProcessQualification {
  processId: string;
  lineId: string;
  skillLevel: 'L0' | 'L1' | 'L2' | 'L3';
  licenceStatus: 'Certified' | 'Pending Evaluation' | 'Not Issued';
  licenceNumber?: string;
  validTill?: string; // Only shown when available — never invented
}

export type OperatorDeployStatus =
  | 'Assigned'
  | 'Unassigned'
  | 'Pending Deployment'
  | 'Under Training'
  | 'Inactive';

export interface OperatorRecord {
  id: string;
  employeeId: string;
  traineeId: string;
  fullName: string;
  employmentStatus: 'Active' | 'Under OJT' | 'On Hold' | 'Inactive';
  ojtStatus: 'Completed' | 'In Progress' | 'Not Started';
  appraisalStatus: 'Completed' | 'In Progress' | 'Pending';
  overallSkillLevel: 'L0' | 'L1' | 'L2' | 'L3';
  qualifications: ProcessQualification[];
  // Current deployment
  regionalUnitId: string;
  plantId: string;
  departmentId: string;
  subDepartmentId: string;
  customerId: string;
  lineId: string;
  processId: string;
  workstation: string;
  shift: 'A' | 'B' | 'C';
  supervisor: string;
  assignmentStartDate: string;
  assignmentStatus: OperatorDeployStatus;
}

export interface OperatorAssignmentHistoryItem {
  id: string;
  employeeId: string;
  employeeName: string;
  previousAssignment: string;
  currentAssignment: string;
  previousDeptLineProcess: string;
  newDeptLineProcess: string;
  workstation: string;
  shift: 'A' | 'B' | 'C';
  assignmentDate: string;
  assignedBy: string;
  reason: string;
}

export interface EligibleEightDayCandidate {
  traineeId: string;
  name: string;
  batchCode: string;
  plantId: string;
  departmentId: string;
  foundationResult: 'Passed' | 'In Progress' | 'Terminated';
  l0Approval: 'Approved' | 'Pending' | 'Rejected';
  foundationScore: number;
}

export interface EightDayTopicConfig {
  day: number; // 1..8
  title: string;
  isSampleTopic: boolean;
  objectives: string[];
  materialName: string;
  assessmentName: string;
  questionCount: number;
}

export type EightDayStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Attendance Completed'
  | 'Assessment Pending'
  | 'Passed'
  | 'Failed'
  | 'Absent';

export interface EightDayTraineeDayProgress {
  day: number;
  status: EightDayStatus;
  attendance: 'Present' | 'Absent' | 'Pending';
  trainingCompleted: boolean;
  assessmentAttempted: boolean;
  score: number | null;
  result: 'Passed' | 'Failed' | 'Pending' | 'Awaiting Policy Confirmation';
  submittedAt: string | null;
  remarks: string;
}

export interface EightDayTraineeRecord {
  id: string;
  traineeId: string;
  name: string;
  batchCode: string;
  regionalUnitId: string;
  plantId: string;
  departmentId: string;
  assignedInstructorId: string;
  startDate: string;
  scheduleLabel: string;
  days: EightDayTraineeDayProgress[];
  overallStatus:
    | 'In Progress'
    | 'Pending Review'
    | 'Completed'
    | 'Failed / Terminated';
  l1ApprovalStatus:
    | 'Not Ready'
    | 'Pending Review'
    | 'Approved'
    | 'Rejected'
    | 'Eligible for Conversion'
    | 'Converted to Employee';
  instructorRecommendation: string;
  convertedEmployeeId?: string;
}
