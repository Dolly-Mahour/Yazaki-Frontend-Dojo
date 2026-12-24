export type TrainingStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Pending'
  | 'Passed'
  | 'Failed'
  | 'Terminated'
  | 'Completed';

export type MedicalFitnessStatus = 'Fit' | 'Unfit' | 'Pending';

export type ColourVisionResult = 'Pass' | 'Fail' | 'Pending';

export type PairingStatus = 'Paired' | 'Not Paired' | 'Connection Error';

export type ApprovalStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Promoted to L0';

export type TrainingDayNumber = 1 | 2 | 3 | 4 | 5;

export type InitialTrainingTabId =
  | 'overview'
  | 'day-wise'
  | 'test-management'
  | 'results-approval';

export interface TrainingBatch {
  id: string;
  batchId: string;
  batchName: string;
  plant: string;
  department: string;
  instructor: string;
  startDate: string;
  status: TrainingStatus;
}

export interface Day1Record {
  attendanceRecorded: boolean;
  attendanceDateTime: string | null;
  medicalStatus: MedicalFitnessStatus;
  medicalExamDate: string;
  doctorName: string;
  medicalRemarks: string;
  colourVisionResult: ColourVisionResult;
  colourVisionScore: number | null; // 100% required to pass
  aptitudeCompleted: boolean;
  aptitudeScore: number | null; // out of 25
  aptitudePercentage: number | null; // 80% required
  aptitudePassed: boolean;
}

export interface Day2Record {
  attendanceRecorded: boolean;
  trainingDate: string;
  instructorName: string;
  trainingCompleted: boolean;
  testAssigned: boolean;
  testConducted: boolean;
  testScore: number | null;
  testPercentage: number | null;
  testPassed: boolean;
  attemptUsed: number;
  instructorVerified: boolean;
}

export interface Day3Record {
  attendanceRecorded: boolean;
  trainingDate: string;
  instructorName: string;
  trainingCompleted: boolean;
  testAssigned: boolean;
  testConducted: boolean;
  testScore: number | null;
  testPercentage: number | null;
  testPassed: boolean;
  attemptUsed: number;
  instructorVerified: boolean;
  day3ECode: string; // Separate configurable field (not assumed equal to EmpID)
  submittedForApproval: boolean;
}

export interface InitialTrainee {
  id: string;
  traineeId: string;
  barcode: string;
  name: string;
  batchId: string;
  plant: string;
  department: string;
  currentDay: TrainingDayNumber;
  attendanceStatus: 'Present' | 'Absent' | 'Pending';
  extraDaysRequired: number; // Absence-related extra days
  overallStatus: TrainingStatus;
  promotedToL0: boolean;
  day1: Day1Record;
  day2: Day2Record;
  day3: Day3Record;
}

export interface QuestionItem {
  id: string;
  questionNumber: number;
  prompt: string;
  options: string[];
  correctOptionIndex: number; // Never shown on projector
  marks?: number;
  negativeMarks?: number;
  section?: string;
}

export interface QuestionPaperRecord {
  id: string;
  code: string;
  title: string;
  trainingDay: TrainingDayNumber;
  sectionName: string;
  poolQuestions: QuestionItem[];
  deliveryCount: number; // e.g., 25 shuffled from 50
  passPercentage: number; // 80%
  shuffleOnStart: boolean;
  status: 'Active' | 'Draft';
  updatedAt: string;
}

export interface TestConfigItem {
  id: string;
  testName: string;
  trainingDay: TrainingDayNumber;
  questionBank: string;
  totalQuestions: number | null; // 25 for Day 1; configurable for Day 2 & Day 3
  passingPercentage: number; // 80%
  attemptLimit: number; // 1
  durationMinutes: number | null; // Configurable if defined
  assignedBatchId: string;
  status: 'Draft' | 'Active' | 'Completed';
}

export interface RemotePairingRecord {
  id: string;
  traineeId: string;
  traineeName: string;
  batchId: string;
  remoteId: string | null;
  pairingStatus: PairingStatus;
  lastConnectionStatus: string;
}

export interface TestResultRecord {
  id: string;
  traineeId: string;
  traineeName: string;
  batchId: string;
  trainingDay: TrainingDayNumber;
  testName: string;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  result: 'Passed' | 'Failed';
  attempt: string;
  approvalStatus: ApprovalStatus;
}

export interface ProjectorRemoteStatus {
  remoteId: string;
  answered: boolean;
}

export interface ProjectorState {
  isActive: boolean;
  testName: string;
  batchId: string;
  trainingDay: TrainingDayNumber;
  currentQuestionIndex: number;
  totalQuestions: number;
  questionPrompt: string;
  options: string[];
  remoteStatuses?: ProjectorRemoteStatus[];
}
