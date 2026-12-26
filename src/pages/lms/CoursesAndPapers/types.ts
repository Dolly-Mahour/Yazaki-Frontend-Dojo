export type CourseStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED';

export type CourseRequirement = 'Mandatory' | 'Optional';

export type FoundationDayNumber = 1 | 2 | 3 | 4 | 5;

export interface CourseCategory {
  id: string;
  name: string;
  shortLabel: string;
  levelBadge: string;
  description: string;
  isFoundationFiveDays?: boolean;
  isCustom?: boolean;
}

export interface CourseQuestionItem {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  marks: number;
  negativeMarks?: number;
}

export interface CourseQuestionPaper {
  id: string;
  code: string;
  title: string;
  dayNumber?: FoundationDayNumber;
  passPercentage: number;
  durationMinutes: number;
  totalQuestions: number;
  deliveryCount?: number;
  totalMarks?: number;
  shuffleOnStart?: boolean;
  questions: CourseQuestionItem[];
  createdAt: string;
  status: 'Active' | 'Draft';
}

export interface CourseMaterialItem {
  id: string;
  title: string;
  fileName: string;
  type: 'PDF' | 'PPT' | 'Video' | 'SOP';
  uploadedAt: string;
  sizeLabel: string;
}

export interface CourseRecord {
  id: string;
  code: string;
  title: string;
  categoryId: string;
  categoryTag: string;
  levelBadge: string;
  dayNumber?: FoundationDayNumber;
  isAptitudeOnly?: boolean;
  requirement: CourseRequirement;
  status: CourseStatus;
  department: string;
  placement: string;
  papers: CourseQuestionPaper[];
  materials: CourseMaterialItem[];
  passRatePct: number;
  attemptsCount: number;
}
