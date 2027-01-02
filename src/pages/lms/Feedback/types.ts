export type FeedbackCategory =
  | 'Training Quality'
  | 'Facility & Safety'
  | 'Instructor & Supervision'
  | 'Equipment & Workstation'
  | 'Workplace & Welfare'
  | 'General';

export type FeedbackPersonType =
  | 'Operator'
  | 'DOJO Trainee'
  | 'Line Leader / Staff'
  | 'Contractor / Visitor';

export type FeedbackStatus = 'New' | 'Reviewed' | 'Action Taken';

export type FeedbackRating = 1 | 2 | 3 | 4 | 5;

export interface FeedbackSubmission {
  id: string;
  submittedAt: string;
  plantName: string;
  regionName: string;
  departmentName: string;
  shift: string;
  personName: string;
  employeeOrTraineeId: string;
  personType: FeedbackPersonType;
  isAnonymous: boolean;
  category: FeedbackCategory;
  rating: FeedbackRating;
  subject: string;
  comments: string;
  status: FeedbackStatus;
  source: 'QR Code Scan' | 'Direct Link';
  reviewNotes?: string;
  reviewedAt?: string;
}

export const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  'Training Quality',
  'Facility & Safety',
  'Instructor & Supervision',
  'Equipment & Workstation',
  'Workplace & Welfare',
  'General',
];

export const FEEDBACK_PERSON_TYPES: FeedbackPersonType[] = [
  'Operator',
  'DOJO Trainee',
  'Line Leader / Staff',
  'Contractor / Visitor',
];

export const FEEDBACK_STATUSES: FeedbackStatus[] = [
  'New',
  'Reviewed',
  'Action Taken',
];

export const RATING_LABELS: Record<FeedbackRating, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};
