export type OjtOverallStatus =
  | 'In Progress'
  | 'Completed'
  | 'Pending Evaluation'
  | 'Failed / On Hold';

export type OjtDayStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Completed'
  | 'Pending Evaluation';

export type OjtPerformanceRating =
  | 'Excellent'
  | 'Good'
  | 'Average'
  | 'Needs Improvement';

export type OjtFinalAssessmentStatus =
  | 'Not Ready'
  | 'Pending Review'
  | 'Passed'
  | 'Failed'
  | 'On Hold';

export type OjtDocumentCategory =
  | 'SOP Document'
  | 'Work Instruction'
  | 'Safety Guideline'
  | 'Process Training Material'
  | 'Practical Training Checklist';

export interface OjtDayRecord {
  day: number; // 1..15
  status: OjtDayStatus;
  // Theory Evaluation
  topicCovered: string;
  sopDocument: string;
  theoryNotes: string;
  theoryInstructorRemarks: string;
  // Practical Evaluation
  assignedStation: string;
  practicalTask: string;
  workPerformed: string;
  safetyCompliance: 'Compliant' | 'Needs Coaching' | 'Pending';
  qualityAwareness: 'Strong' | 'Satisfactory' | 'Needs Coaching' | 'Pending';
  processUnderstanding: 'Strong' | 'Satisfactory' | 'Needs Coaching' | 'Pending';
  practicalObservation: string;
  // Daily Evaluation
  evaluationDate: string;
  instructorName: string;
  performanceRating: OjtPerformanceRating;
  strengths: string;
  areasOfImprovement: string;
  remarks: string;
  evaluationStatus: 'Draft' | 'Submitted' | 'Pending';
}

export interface OjtDocumentItem {
  id: string;
  title: string;
  category: OjtDocumentCategory;
  fileName: string;
  uploadedBy: string;
  uploadedAt: string;
  sizeLabel: string;
}

export interface OjtFinalAssessment {
  theorySummary: string;
  practicalSummary: string;
  instructorFinalRemarks: string;
  overallPerformance: OjtPerformanceRating;
  status: OjtFinalAssessmentStatus;
  evaluatedDate?: string;
  evaluatedBy?: string;
}

export interface OjtTraineeRecord {
  id: string;
  traineeId: string;
  employeeId: string;
  traineeName: string;
  batchCode: string;
  plantId: string;
  departmentId: string;
  subDepartmentId: string;
  customerId: string;
  lineId: string;
  processId: string;
  shift: 'A' | 'B' | 'C';
  instructorId: string;
  instructorName: string;
  startDate: string;
  expectedEndDate: string;
  currentDay: number; // 1..15
  status: OjtOverallStatus;
  skillLevel: 'L1' | 'L2';
  days: OjtDayRecord[];
  finalAssessment: OjtFinalAssessment;
  hasAppraisalRecord: boolean;
  appraisalStatusSummary?: string;
  documents: OjtDocumentItem[];
}
