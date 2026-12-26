import { useCallback, useEffect, useState } from 'react';
import type { QuestionItem } from '../InitialTraining/types';
import { INITIAL_COURSES } from './mockData';
import type {
  CourseQuestionPaper,
  CourseRecord,
  FoundationDayNumber,
} from './types';

export const COURSES_STORAGE_KEY = 'dojo2_courses_and_papers_v4';
const COURSES_SYNC_EVENT = 'dojo2-courses-updated';

export function loadCoursesFromStorage(): CourseRecord[] {
  try {
    const raw = window.localStorage.getItem(COURSES_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        COURSES_STORAGE_KEY,
        JSON.stringify(INITIAL_COURSES)
      );
      return INITIAL_COURSES;
    }
    const parsed = JSON.parse(raw) as CourseRecord[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to initial seed data if storage is unavailable or corrupted
  }
  return INITIAL_COURSES;
}

export function saveCoursesToStorage(courses: CourseRecord[]): void {
  try {
    window.localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(courses));
    window.dispatchEvent(new Event(COURSES_SYNC_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function useCoursesAndPapersStorage() {
  const [courses, setCoursesState] = useState<CourseRecord[]>(() =>
    loadCoursesFromStorage()
  );

  const setCourses = useCallback(
    (updater: CourseRecord[] | ((prev: CourseRecord[]) => CourseRecord[])) => {
      setCoursesState((prev) => {
        const next =
          typeof updater === 'function' ? updater(prev) : updater;
        saveCoursesToStorage(next);
        return next;
      });
    },
    []
  );

  useEffect(() => {
    const sync = () => {
      setCoursesState(loadCoursesFromStorage());
    };
    window.addEventListener(COURSES_SYNC_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(COURSES_SYNC_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return { courses, setCourses };
}

/**
 * Finds the Day 1 Aptitude Test paper from Courses & Papers.
 */
export function getDay1AptitudePaper(
  courses: CourseRecord[]
): CourseQuestionPaper | null {
  const allDay1Papers = courses.flatMap((c) =>
    c.papers.filter((p) => p.dayNumber === 1 || c.dayNumber === 1)
  );
  const aptPaper = allDay1Papers.find(
    (p) =>
      p.code.toLowerCase().includes('apt') ||
      p.title.toLowerCase().includes('aptitude')
  );
  return aptPaper ?? allDay1Papers[0] ?? null;
}

/**
 * Finds the Day N (1..5) 25-shuffled-question paper from Courses & Papers.
 * For Day 1, excludes the Aptitude paper so "Conduct Day 1 Paper" uses the 50-question Day 1 pool.
 */
export function getDayExamPaper(
  courses: CourseRecord[],
  day: FoundationDayNumber
): CourseQuestionPaper | null {
  const dayPapers = courses.flatMap((c) =>
    c.papers.filter((p) => p.dayNumber === day || c.dayNumber === day)
  );
  if (day === 1) {
    const nonApt = dayPapers.find(
      (p) =>
        !p.code.toLowerCase().includes('apt') &&
        !p.title.toLowerCase().includes('aptitude')
    );
    if (nonApt) return nonApt;
  }
  return dayPapers[0] ?? null;
}

/**
 * Finds the Day N (1..5) training course (excluding the Aptitude-only card)
 * so Material Study can display the study materials for that day.
 */
export function getDayCourseForDay(
  courses: CourseRecord[],
  day: FoundationDayNumber
): CourseRecord | null {
  const nonApt = courses.find(
    (c) => c.dayNumber === day && !c.isAptitudeOnly
  );
  return nonApt ?? courses.find((c) => c.dayNumber === day) ?? null;
}

/**
 * Converts a CourseQuestionPaper's questions into InitialTraining QuestionItem[] format.
 */
export function toLiveTestQuestionPool(
  paper: CourseQuestionPaper | null
): QuestionItem[] {
  if (!paper) return [];
  return paper.questions.map((q, idx) => ({
    id: q.id,
    questionNumber: idx + 1,
    prompt: q.prompt,
    options: [...q.options],
    correctOptionIndex: q.correctIndex,
    marks: q.marks,
    negativeMarks: q.negativeMarks ?? 0,
    section: paper.title,
  }));
}
