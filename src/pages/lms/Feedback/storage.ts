import { useCallback, useEffect, useState } from 'react';
import type { FeedbackStatus, FeedbackSubmission } from './types';

const STORAGE_KEY = 'dojo2_plant_feedback_v1';
const UPDATE_EVENT = 'dojo2-feedback-updated';

const SEED_FEEDBACK: FeedbackSubmission[] = [
  {
    id: 'FB-2026-001',
    submittedAt: '2026-12-29T09:42:00.000Z',
    plantName: 'Gujarat Plant',
    regionName: 'West Region',
    departmentName: 'Production',
    shift: 'Shift A',
    personName: 'Ramesh Verma',
    employeeOrTraineeId: 'YZ-OP-1042',
    personType: 'Operator',
    isAnonymous: false,
    category: 'Equipment & Workstation',
    rating: 4,
    subject: 'Crimping station lighting improvement',
    comments:
      'Line 2 crimping station overhead LED flickers occasionally during early Shift A hours. Replacing the strip will improve visual inspection accuracy.',
    status: 'New',
    source: 'QR Code Scan',
  },
  {
    id: 'FB-2026-002',
    submittedAt: '2026-12-28T14:15:00.000Z',
    plantName: 'Pune Plant',
    regionName: 'West Region',
    departmentName: 'DOJO Center',
    shift: 'General',
    personName: 'Pooja Deshmukh',
    employeeOrTraineeId: 'YZ-TR-2218',
    personType: 'DOJO Trainee',
    isAnonymous: false,
    category: 'Training Quality',
    rating: 5,
    subject: 'Hands-on harness routing practice very helpful',
    comments:
      'The Day 3 practical demonstration on wire routing and connector locking clips made the station standard very clear. Requesting 15 more minutes on taping practice.',
    status: 'Reviewed',
    source: 'QR Code Scan',
    reviewNotes: 'Shared with DOJO Lead Instructor for next batch schedule.',
    reviewedAt: '2026-12-29T06:30:00.000Z',
  },
  {
    id: 'FB-2026-003',
    submittedAt: '2026-12-27T11:20:00.000Z',
    plantName: 'Chennai Plant',
    regionName: 'South Region',
    departmentName: 'Assembly',
    shift: 'Shift B',
    personName: 'Anonymous',
    employeeOrTraineeId: '—',
    personType: 'Operator',
    isAnonymous: true,
    category: 'Facility & Safety',
    rating: 3,
    subject: 'Drinking water dispenser near Bay 4 needs servicing',
    comments:
      'The cooling unit at Bay 4 water point has been dispensing warm water since Tuesday afternoon. Please arrange maintenance.',
    status: 'Action Taken',
    source: 'QR Code Scan',
    reviewNotes: 'Facility team serviced the compressor on 28 Dec.',
    reviewedAt: '2026-12-28T10:00:00.000Z',
  },
  {
    id: 'FB-2026-004',
    submittedAt: '2026-12-26T16:05:00.000Z',
    plantName: 'Bhiwadi Plant',
    regionName: 'North Region',
    departmentName: 'Quality',
    shift: 'Shift A',
    personName: 'Sandeep Yadav',
    employeeOrTraineeId: 'YZ-ST-0814',
    personType: 'Line Leader / Staff',
    isAnonymous: false,
    category: 'Instructor & Supervision',
    rating: 5,
    subject: 'Excellent OJT handoff support for new L1 operators',
    comments:
      'Instructors accompanied the new batch during their first shift on Line 1 and verified each operator on critical checks.',
    status: 'Reviewed',
    source: 'QR Code Scan',
  },
];

export function loadFeedbackSubmissions(): FeedbackSubmission[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_FEEDBACK));
      return SEED_FEEDBACK;
    }
    const parsed = JSON.parse(raw) as FeedbackSubmission[];
    return Array.isArray(parsed) ? parsed : SEED_FEEDBACK;
  } catch {
    return SEED_FEEDBACK;
  }
}

function persistFeedbackSubmissions(items: FeedbackSubmission[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(UPDATE_EVENT));
  } catch {
    // Ignore storage quota / access errors
  }
}

export function addFeedbackSubmission(
  input: Omit<FeedbackSubmission, 'id' | 'submittedAt' | 'status'>
): FeedbackSubmission {
  const current = loadFeedbackSubmissions();
  const year = new Date().getFullYear();
  const nextNumber = current.length + 1;
  const id = `FB-${year}-${String(nextNumber).padStart(3, '0')}`;

  const created: FeedbackSubmission = {
    ...input,
    id,
    submittedAt: new Date().toISOString(),
    status: 'New',
  };

  persistFeedbackSubmissions([created, ...current]);
  return created;
}

export function updateFeedbackReview(
  id: string,
  status: FeedbackStatus,
  reviewNotes: string
): FeedbackSubmission[] {
  const current = loadFeedbackSubmissions();
  const updated = current.map((item) =>
    item.id === id
      ? {
          ...item,
          status,
          reviewNotes: reviewNotes.trim() || undefined,
          reviewedAt: new Date().toISOString(),
        }
      : item
  );
  persistFeedbackSubmissions(updated);
  return updated;
}

export function useFeedbackStorage() {
  const [submissions, setSubmissions] = useState<FeedbackSubmission[]>(() =>
    loadFeedbackSubmissions()
  );

  const reload = useCallback(() => {
    setSubmissions(loadFeedbackSubmissions());
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) reload();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(UPDATE_EVENT, reload);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(UPDATE_EVENT, reload);
    };
  }, [reload]);

  const updateReview = useCallback(
    (id: string, status: FeedbackStatus, reviewNotes: string) => {
      const next = updateFeedbackReview(id, status, reviewNotes);
      setSubmissions(next);
    },
    []
  );

  return {
    submissions,
    reload,
    updateReview,
  };
}
