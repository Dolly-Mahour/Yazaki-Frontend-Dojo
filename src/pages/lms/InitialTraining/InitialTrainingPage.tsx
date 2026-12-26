import {
  Award,
  BookOpen,
  CalendarClock,
  FileText,
  GraduationCap,
  LayoutGrid,
  Monitor,
  Play,
  Radio,
  Search,
} from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { FilterPanelCard } from '../../../components/ui/FilterPanelCard';
import { cn } from '../../../utils/cn';
import {
  getDay1AptitudePaper,
  getDayCourseForDay,
  getDayExamPaper,
  toLiveTestQuestionPool,
  useCoursesAndPapersStorage,
} from '../CoursesAndPapers/storage';
import { useLmsDemo } from '../shared/LmsDemoContext';
import { HealthCheckupSheet } from './components/HealthCheckupSheet';
import { MaterialStudyTab } from './components/MaterialStudyTab';
import { ResultsApprovalTab } from './components/ResultsApprovalTab';
import { TestManagementTab } from './components/TestManagementTab';
import { TrainingOverviewTab } from './components/TrainingOverviewTab';
import {
  DAY1_SAMPLE_QUESTIONS,
  DEPARTMENTS,
  INITIAL_BATCHES,
  INITIAL_DAY1_QUESTION_PAPERS,
  INITIAL_TEST_CONFIGS,
  INITIAL_TEST_RESULTS,
  INITIAL_TRAINEES,
  PLANTS,
} from './mockData';
import type {
  InitialTrainee,
  InitialTrainingTabId,
  QuestionItem,
  QuestionPaperRecord,
  RemotePairingRecord,
  TestConfigItem,
  TestResultRecord,
  TrainingBatch,
  TrainingDayNumber,
  TrainingStatus,
} from './types';

const MAIN_TABS: Array<{
  id: InitialTrainingTabId;
  label: string;
  path: string;
  description: string;
  icon: typeof LayoutGrid;
}> = [
    {
      id: 'overview',
      label: 'Training Overview',
      path: '/lms/foundation-training',
      description:
        'Manage initial trainee induction, medical clearance, aptitude and foundation assessments.',
      icon: LayoutGrid,
    },
    {
      id: 'day-wise',
      label: 'Day-wise Training',
      path: '/lms/foundation-training/day-1/aptitude-questions',
      description:
        'Step-by-step Day 1 through Day 5 training activities, sheets, and assessments.',
      icon: CalendarClock,
    },
    {
      id: 'test-management',
      label: 'Test Management',
      path: '/lms/foundation-training/test-management',
      description:
        'Configure foundation question papers, pair classroom remotes, and run live projector tests.',
      icon: Monitor,
    },
    {
      id: 'results-approval',
      label: 'Results & Approval',
      path: '/lms/foundation-training/results-approval',
      description:
        'Review foundation assessment results, approve or reject scores, and issue L0 decisions.',
      icon: Award,
    },
  ];

export function InitialTrainingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { getAssignedInstructorForBatch } = useLmsDemo();
  const { courses: storedCourses } = useCoursesAndPapersStorage();

  const activeDayFromRoute: TrainingDayNumber = useMemo(() => {
    const p = location.pathname;
    if (p.includes('/day-2')) return 2;
    if (p.includes('/day-3')) return 3;
    if (p.includes('/day-4')) return 4;
    if (p.includes('/day-5')) return 5;
    return 1;
  }, [location.pathname]);

  const activeDay1Step:
    | 'aptitude-test'
    | 'color-blindness'
    | 'health-checkup' = useMemo(() => {
    const p = location.pathname;
    if (p.endsWith('/color-blindness')) return 'color-blindness';
    if (p.endsWith('/health-sheet')) return 'health-checkup';
    return 'aptitude-test';
  }, [location.pathname]);

  const isDay1SubPage = useMemo(() => {
    const p = location.pathname;
    return (
      p.endsWith('/aptitude-questions') ||
      p.endsWith('/color-blindness') ||
      p.endsWith('/health-sheet')
    );
  }, [location.pathname]);

  const activeTab: InitialTrainingTabId = useMemo(() => {
    const p = location.pathname;
    if (
      p.includes('/day-wise') ||
      p.includes('/day-1') ||
      p.includes('/day-2') ||
      p.includes('/day-3') ||
      p.includes('/day-4') ||
      p.includes('/day-5')
    ) {
      return 'day-wise';
    }
    if (p.endsWith('/test-management')) return 'test-management';
    if (p.endsWith('/results-approval')) return 'results-approval';
    return 'overview';
  }, [location.pathname]);

  const handleSelectDay1Step = useCallback(
    (
      step: 'aptitude-test' | 'color-blindness' | 'health-checkup',
      batchId?: string
    ) => {
      if (batchId) {
        setFocusedBatchId(batchId);
      }
      const slug =
        step === 'color-blindness'
          ? 'color-blindness'
          : step === 'health-checkup'
            ? 'health-sheet'
            : 'aptitude-questions';
      navigate(`/lms/foundation-training/day-1/${slug}`);
    },
    [navigate]
  );

  // Sub-tab inside Day 1 workspace (Material Study -> Remote Connection -> Tests)
  const [aptitudeSubTab, setAptitudeSubTab] = useState<
    'material' | 'pairing' | 'live' | 'day1-paper'
  >('material');

  // Sub-tab inside Days 2–5 workspace (Material Study -> Remote Connection -> Conduct Day N Paper)
  const [laterDaySubTab, setLaterDaySubTab] = useState<
    'material' | 'pairing' | 'live'
  >('material');

  const navigateToTab = useCallback(
    (tabId: InitialTrainingTabId) => {
      const match = MAIN_TABS.find((t) => t.id === tabId);
      navigate(match?.path ?? '/lms/foundation-training');
    },
    [navigate]
  );

  // Shared frontend state across all 4 tabs
  const [batches, setBatches] = useState<TrainingBatch[]>(INITIAL_BATCHES);
  const [trainees, setTrainees] = useState<InitialTrainee[]>(INITIAL_TRAINEES);
  const [testConfigs] = useState<TestConfigItem[]>(INITIAL_TEST_CONFIGS);
  const [questionPapers, setQuestionPapers] = useState<QuestionPaperRecord[]>(
    INITIAL_DAY1_QUESTION_PAPERS
  );
  const [remotePairings, setRemotePairings] = useState<RemotePairingRecord[]>(
    []
  );
  const [results, setResults] =
    useState<TestResultRecord[]>(INITIAL_TEST_RESULTS);

  // Top-level filters
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [batchFilter, setBatchFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TrainingStatus>(
    'ALL'
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Cross-tab context state
  const [focusedBatchId, setFocusedBatchId] = useState<string>(
    INITIAL_BATCHES[0].batchId
  );
  const [focusedTestDay, setFocusedTestDay] = useState<TrainingDayNumber>(1);

  const batchIds = useMemo(() => batches.map((b) => b.batchId), [batches]);

  // Filtered views
  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      if (plantFilter !== 'ALL' && b.plant !== plantFilter) return false;
      if (departmentFilter !== 'ALL' && b.department !== departmentFilter)
        return false;
      if (batchFilter !== 'ALL' && b.batchId !== batchFilter) return false;
      if (dateFilter && b.startDate !== dateFilter) return false;
      if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
      return true;
    });
  }, [batches, plantFilter, departmentFilter, batchFilter, dateFilter, statusFilter]);

  const filteredTrainees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trainees.filter((t) => {
      if (plantFilter !== 'ALL' && t.plant !== plantFilter) return false;
      if (departmentFilter !== 'ALL' && t.department !== departmentFilter)
        return false;
      if (batchFilter !== 'ALL' && t.batchId !== batchFilter) return false;
      if (statusFilter !== 'ALL' && t.overallStatus !== statusFilter)
        return false;
      if (
        q &&
        !t.name.toLowerCase().includes(q) &&
        !t.traineeId.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [trainees, plantFilter, departmentFilter, batchFilter, statusFilter, searchQuery]);

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return results.filter((r) => {
      if (batchFilter !== 'ALL' && r.batchId !== batchFilter) return false;
      if (
        q &&
        !r.traineeName.toLowerCase().includes(q) &&
        !r.traineeId.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [results, batchFilter, searchQuery]);

  // Handlers
  const handleStartBatchTraining = useCallback((batchId: string) => {
    setBatches((prev) =>
      prev.map((b) =>
        b.batchId === batchId ? { ...b, status: 'In Progress' } : b
      )
    );
    toast.success(`Batch ${batchId} training started.`);
  }, []);

  const handleUpdateTrainee = useCallback(
    (traineeId: string, updater: (t: InitialTrainee) => InitialTrainee) => {
      setTrainees((prev) =>
        prev.map((t) => (t.traineeId === traineeId ? updater(t) : t))
      );
    },
    []
  );

  const handleUpdateQuestionPaper = useCallback(
    (
      paperId: string,
      updater: (paper: QuestionPaperRecord) => QuestionPaperRecord
    ) => {
      setQuestionPapers((prev) =>
        prev.map((p) => (p.id === paperId ? updater(p) : p))
      );
    },
    []
  );

  // Live question pools pulled directly from localStorage Courses & Papers
  const day1AptitudePaper = useMemo(
    () => getDay1AptitudePaper(storedCourses),
    [storedCourses]
  );
  const day1AptitudePool = useMemo(() => {
    const fromStorage = toLiveTestQuestionPool(day1AptitudePaper);
    return fromStorage.length > 0 ? fromStorage : DAY1_SAMPLE_QUESTIONS;
  }, [day1AptitudePaper]);

  const day1ExamPaper = useMemo(
    () => getDayExamPaper(storedCourses, 1),
    [storedCourses]
  );
  const day1ExamPool = useMemo(() => {
    const fromStorage = toLiveTestQuestionPool(day1ExamPaper);
    return fromStorage.length > 0 ? fromStorage : DAY1_SAMPLE_QUESTIONS;
  }, [day1ExamPaper]);

  const activeDayExamPaper = useMemo(
    () => getDayExamPaper(storedCourses, activeDayFromRoute),
    [storedCourses, activeDayFromRoute]
  );
  const activeDayExamPool = useMemo(() => {
    const fromStorage = toLiveTestQuestionPool(activeDayExamPaper);
    return fromStorage.length > 0 ? fromStorage : DAY1_SAMPLE_QUESTIONS;
  }, [activeDayExamPaper]);

  const day1Course = useMemo(
    () => getDayCourseForDay(storedCourses, 1),
    [storedCourses]
  );
  const activeDayCourse = useMemo(
    () => getDayCourseForDay(storedCourses, activeDayFromRoute),
    [storedCourses, activeDayFromRoute]
  );

  const day1QuestionPool: QuestionItem[] = day1ExamPool;

  const handleCompleteLiveTest = useCallback(
    ({
      batchId,
      trainingDay,
      testName,
      totalQuestions,
      responsesByTrainee,
      servedQuestions,
    }: {
      batchId: string;
      trainingDay: TrainingDayNumber;
      testName: string;
      totalQuestions: number;
      responsesByTrainee: Record<string, Record<number, number>>;
      servedQuestions?: QuestionItem[];
    }) => {
      const gradingQuestions = servedQuestions ?? day1QuestionPool;
      const participating = trainees.filter(
        (t) =>
          t.batchId === batchId &&
          t.overallStatus !== 'Terminated' &&
          responsesByTrainee[t.traineeId] &&
          Object.keys(responsesByTrainee[t.traineeId]).length > 0
      );

      if (participating.length === 0) return;

      const newResults: TestResultRecord[] = participating.map((t) => {
        const answers = responsesByTrainee[t.traineeId] ?? {};
        let correctCount = 0;
        for (const [qIdxStr, optIdx] of Object.entries(answers)) {
          const q = gradingQuestions[Number(qIdxStr)];
          if (q && q.correctOptionIndex === optIdx) {
            correctCount += 1;
          }
        }
        const answeredCount = Object.keys(answers).length;
        const pct = Math.round(
          (correctCount / Math.max(1, answeredCount)) * 100
        );
        const passed = pct >= 80;

        return {
          id: `res-${Date.now()}-${t.traineeId}`,
          traineeId: t.traineeId,
          traineeName: t.name,
          batchId,
          trainingDay,
          testName,
          totalMarks: totalQuestions,
          obtainedMarks: Math.round((pct / 100) * totalQuestions),
          percentage: pct,
          result: passed ? 'Passed' : 'Failed',
          attempt: '1 / 1',
          approvalStatus: 'Pending',
        };
      });

      setResults((prev) => [...newResults, ...prev]);
    },
    [trainees]
  );

  const handleApproveResult = useCallback((resultId: string) => {
    setResults((prev) =>
      prev.map((r) =>
        r.id === resultId ? { ...r, approvalStatus: 'Approved' } : r
      )
    );
    toast.success('Test result approved by instructor.');
  }, []);

  const handleRejectResult = useCallback((resultId: string) => {
    setResults((prev) =>
      prev.map((r) =>
        r.id === resultId ? { ...r, approvalStatus: 'Rejected' } : r
      )
    );
    toast.warning('Test result marked as Rejected.');
  }, []);

  const handlePromoteToL0 = useCallback(
    (traineeId: string, resultId: string) => {
      setTrainees((prev) =>
        prev.map((t) =>
          t.traineeId === traineeId
            ? { ...t, promotedToL0: true, overallStatus: 'Completed' }
            : t
        )
      );
      setResults((prev) =>
        prev.map((r) =>
          r.id === resultId ? { ...r, approvalStatus: 'Promoted to L0' } : r
        )
      );

      toast.success(
        `Trainee ${traineeId} approved for L0 and ready for next training stage.`
      );
    },
    []
  );

  const assignedInstructor = getAssignedInstructorForBatch(
    focusedBatchId,
    '5-Days Training'
  );

  const currentTabMeta =
    MAIN_TABS.find((t) => t.id === activeTab) ?? MAIN_TABS[0];

  const dayHeaderMeta: Record<
    TrainingDayNumber,
    { title: string; breadcrumb: string }
  > = {
    1: {
      title: 'Day 1 — Training & Assessment',
      breadcrumb: 'Day 1',
    },
    2: {
      title: 'Day 2 — Training & Assessment',
      breadcrumb: 'Day 2',
    },
    3: {
      title: 'Day 3 — Training & Assessment',
      breadcrumb: 'Day 3',
    },
    4: {
      title: 'Day 4 — Training & Assessment',
      breadcrumb: 'Day 4',
    },
    5: {
      title: 'Day 5 — Final & L0 Assessment',
      breadcrumb: 'Day 5',
    },
  };

  const day1SubPageMeta: Record<
    'aptitude-test' | 'color-blindness' | 'health-checkup',
    { title: string; breadcrumb: string }
  > = {
    'aptitude-test': {
      title: 'Day 1 — Training & Assessment',
      breadcrumb: 'Training & Test',
    },
    'color-blindness': {
      title: 'Day 1 — Health Checkups',
      breadcrumb: 'Health Checkups',
    },
    'health-checkup': {
      title: 'Day 1 — Health Checkups',
      breadcrumb: 'Health Checkups',
    },
  };

  const pageTitle =
    activeTab === 'overview'
      ? '5-Days Training'
      : activeTab === 'day-wise'
        ? activeDayFromRoute === 1 && isDay1SubPage
          ? day1SubPageMeta[activeDay1Step].title
          : dayHeaderMeta[activeDayFromRoute].title
        : currentTabMeta.label;

  const pageDescription =
    activeTab === 'day-wise' ? undefined : currentTabMeta.description;

  const pageBreadcrumbs =
    activeTab === 'overview'
      ? [
          { label: 'LMS', path: '/lms/overview' },
          { label: '5-Days Training' },
        ]
      : activeTab === 'day-wise'
        ? activeDayFromRoute === 1 && isDay1SubPage
          ? [
              { label: 'LMS', path: '/lms/overview' },
              { label: '5-Days Training', path: '/lms/foundation-training' },
              { label: 'Day 1' },
              { label: day1SubPageMeta[activeDay1Step].breadcrumb },
            ]
          : [
              { label: 'LMS', path: '/lms/overview' },
              { label: '5-Days Training', path: '/lms/foundation-training' },
              { label: dayHeaderMeta[activeDayFromRoute].breadcrumb },
            ]
        : [
            { label: 'LMS', path: '/lms/overview' },
            { label: '5-Days Training', path: '/lms/foundation-training' },
            { label: currentTabMeta.label },
          ];

  return (
    <div className="space-y-6">
      {/* Page Header — Adapts cleanly to each dedicated nested page */}
      <PageHeader
        title={pageTitle}
        description={pageDescription}
        showBreadcrumbs
        breadcrumbs={pageBreadcrumbs}
        actions={
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs shadow-2xs">
            <GraduationCap className="h-4 w-4 text-brand-600" />
            <span className="font-mono font-bold text-navy-900">
              {focusedBatchId}
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">Instructor:</span>
            <span className="font-semibold text-navy-900">
              {assignedInstructor
                ? `${assignedInstructor.name} (${assignedInstructor.grade})`
                : 'Unassigned — Assign in Instructor Assignment'}
            </span>
          </div>
        }
      />

      {/* Overview-only Stage Tracker, KPIs, and Filters (keeps nested pages uncluttered) */}
      {activeTab === 'overview' && (
        <>

          {/* Unified Filter Panel Card */}
          <FilterPanelCard title="5-Days Training">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Name or Trainee ID..."
                aria-label="Search by Trainee Name or Trainee ID"
                className="h-7.5 w-48 rounded-full border border-slate-200 bg-slate-50/80 pl-7 pr-2.5 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by Plant"
              value={plantFilter}
              onChange={(e) => {
                setPlantFilter(e.target.value);
                setDepartmentFilter('ALL');
              }}
              className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Plants</option>
              {PLANTS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Department"
              disabled={plantFilter === 'ALL'}
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
            >
              <option value="ALL">All Depts</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Batch"
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Batches</option>
              {batchIds.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <input
              type="date"
              aria-label="Filter by Training Date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="h-7.5 rounded-full border border-slate-200 bg-white px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:outline-none"
            />

            <select
              aria-label="Filter by Training Status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | TrainingStatus)
              }
              className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Pending">Pending</option>
              <option value="Passed">Passed</option>
              <option value="Failed">Failed</option>
              <option value="Terminated">Terminated</option>
              <option value="Completed">Completed</option>
            </select>
          </FilterPanelCard>
        </>
      )}

      {/* Active Nested Page View */}
      <div>
        {activeTab === 'overview' && (
          <TrainingOverviewTab
            batches={filteredBatches}
            trainees={filteredTrainees}
            allTrainees={trainees}
            onStartBatchTraining={handleStartBatchTraining}
            onJumpToBatchDayWise={(batchId) => {
              setFocusedBatchId(batchId);
              navigateToTab('day-wise');
            }}
          />
        )}

        {activeTab === 'day-wise' &&
          activeDayFromRoute === 1 &&
          isDay1SubPage &&
          activeDay1Step === 'aptitude-test' && (
            <div className="space-y-5">
              {/* Day 1 Workspace Tabs: Material Study -> Remote Connection -> Conduct Aptitude Test -> Conduct Day 1 Paper */}
              <div
                role="tablist"
                aria-label="Day 1 assessment workspace"
                className="dojo-card inline-flex w-full flex-wrap gap-1.5 rounded-2xl p-1.5 sm:w-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={aptitudeSubTab === 'material'}
                  onClick={() => setAptitudeSubTab('material')}
                  className={cn(
                    'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-150 sm:flex-initial sm:text-[13px]',
                    aptitudeSubTab === 'material'
                      ? 'bg-gradient-to-r from-[#344052] via-[#151d28] to-[#020408] text-white shadow-[0_6px_14px_-4px_rgba(2,4,8,0.4)]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                  )}
                >
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span>Material Study</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={aptitudeSubTab === 'pairing'}
                  onClick={() => setAptitudeSubTab('pairing')}
                  className={cn(
                    'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-150 sm:flex-initial sm:text-[13px]',
                    aptitudeSubTab === 'pairing'
                      ? 'bg-gradient-to-r from-[#344052] via-[#151d28] to-[#020408] text-white shadow-[0_6px_14px_-4px_rgba(2,4,8,0.4)]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                  )}
                >
                  <Radio className="h-4 w-4 shrink-0" />
                  <span>Remote Connection</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={aptitudeSubTab === 'live'}
                  onClick={() => setAptitudeSubTab('live')}
                  className={cn(
                    'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-150 sm:flex-initial sm:text-[13px]',
                    aptitudeSubTab === 'live'
                      ? 'bg-gradient-to-r from-[#344052] via-[#151d28] to-[#020408] text-white shadow-[0_6px_14px_-4px_rgba(2,4,8,0.4)]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                  )}
                >
                  <Play className="h-4 w-4 shrink-0" />
                  <span>
                    Aptitude Test ({day1AptitudePaper?.totalMarks ?? 10}M)
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={aptitudeSubTab === 'day1-paper'}
                  onClick={() => setAptitudeSubTab('day1-paper')}
                  className={cn(
                    'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-150 sm:flex-initial sm:text-[13px]',
                    aptitudeSubTab === 'day1-paper'
                      ? 'bg-gradient-to-r from-[#344052] via-[#151d28] to-[#020408] text-white shadow-[0_6px_14px_-4px_rgba(2,4,8,0.4)]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                  )}
                >
                  <FileText className="h-4 w-4 shrink-0" />
                  <span>
                    Day 1 Paper ({day1ExamPaper?.deliveryCount ?? 25}Q)
                  </span>
                </button>
              </div>

              {aptitudeSubTab === 'material' ? (
                <MaterialStudyTab
                  trainingDay={1}
                  course={day1Course}
                  batchIds={batchIds}
                  selectedBatchId={focusedBatchId}
                  onSelectBatchId={setFocusedBatchId}
                  onProceedToTest={() => setAptitudeSubTab('pairing')}
                />
              ) : (
                <TestManagementTab
                  trainees={trainees}
                  testConfigs={testConfigs}
                  remotePairings={remotePairings}
                  day1QuestionPool={
                    aptitudeSubTab === 'day1-paper'
                      ? day1ExamPool
                      : day1AptitudePool
                  }
                  assessmentTitle={
                    aptitudeSubTab === 'day1-paper'
                      ? (day1ExamPaper?.title ??
                        'Day 1 — Foundation Paper (25 Shuffled Qs)')
                      : (day1AptitudePaper?.title ??
                        'Day 1 — Aptitude Test (10 Marks)')
                  }
                  questionCount={
                    aptitudeSubTab === 'day1-paper'
                      ? (day1ExamPaper?.deliveryCount ?? 25)
                      : (day1AptitudePaper?.deliveryCount ??
                        day1AptitudePool.length)
                  }
                  batchIds={batchIds}
                  initialBatchId={focusedBatchId}
                  initialDay={1}
                  initialSubSection={
                    aptitudeSubTab === 'pairing' ? 'pairing' : 'live'
                  }
                  hideSubSectionTabs
                  onSelectBatchId={setFocusedBatchId}
                  onNavigateToLiveTest={(batchId) => {
                    setFocusedBatchId(batchId);
                    setAptitudeSubTab('live');
                  }}
                  onNavigateToPairing={() => setAptitudeSubTab('pairing')}
                  onUpdateRemotePairings={setRemotePairings}
                  onCompleteLiveTest={handleCompleteLiveTest}
                />
              )}
            </div>
          )}

        {activeTab === 'day-wise' &&
          activeDayFromRoute === 1 &&
          isDay1SubPage &&
          (activeDay1Step === 'health-checkup' ||
            activeDay1Step === 'color-blindness') && (
            <HealthCheckupSheet
              batches={batches}
              trainees={trainees}
              selectedBatchId={focusedBatchId}
              onSelectBatchId={setFocusedBatchId}
              assignedTrainerName={assignedInstructor?.name}
              onUpdateTrainee={handleUpdateTrainee}
            />
          )}

        {activeTab === 'day-wise' &&
          activeDayFromRoute === 1 &&
          !isDay1SubPage && (
            <Navigate
              to="/lms/foundation-training/day-1/aptitude-questions"
              replace
            />
          )}

        {activeTab === 'day-wise' && activeDayFromRoute !== 1 && (
          <div className="space-y-5">
            {/* Days 2–5 Workspace Tabs: Material Study -> Remote Connection -> Conduct Day N Paper (25 Marks) */}
            <div
              role="tablist"
              aria-label={`Day ${activeDayFromRoute} examination workspace`}
              className="dojo-card inline-flex w-full flex-wrap gap-1.5 rounded-2xl p-1.5 sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={laterDaySubTab === 'material'}
                onClick={() => setLaterDaySubTab('material')}
                className={cn(
                  'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-150 sm:flex-initial sm:text-[13px]',
                  laterDaySubTab === 'material'
                    ? 'bg-gradient-to-r from-[#344052] via-[#151d28] to-[#020408] text-white shadow-[0_6px_14px_-4px_rgba(2,4,8,0.4)]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                )}
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Material Study</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={laterDaySubTab === 'pairing'}
                onClick={() => setLaterDaySubTab('pairing')}
                className={cn(
                  'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-150 sm:flex-initial sm:text-[13px]',
                  laterDaySubTab === 'pairing'
                    ? 'bg-gradient-to-r from-[#344052] via-[#151d28] to-[#020408] text-white shadow-[0_6px_14px_-4px_rgba(2,4,8,0.4)]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                )}
              >
                <Radio className="h-4 w-4 shrink-0" />
                <span>Remote Connection</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={laterDaySubTab === 'live'}
                onClick={() => setLaterDaySubTab('live')}
                className={cn(
                  'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-150 sm:flex-initial sm:text-[13px]',
                  laterDaySubTab === 'live'
                    ? 'bg-gradient-to-r from-[#344052] via-[#151d28] to-[#020408] text-white shadow-[0_6px_14px_-4px_rgba(2,4,8,0.4)]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                )}
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span>
                  Day {activeDayFromRoute} Paper (
                  {activeDayExamPaper?.totalMarks ?? 25}Q)
                </span>
              </button>
            </div>

            {laterDaySubTab === 'material' ? (
              <MaterialStudyTab
                trainingDay={activeDayFromRoute}
                course={activeDayCourse}
                batchIds={batchIds}
                selectedBatchId={focusedBatchId}
                onSelectBatchId={setFocusedBatchId}
                onProceedToTest={() => setLaterDaySubTab('pairing')}
              />
            ) : (
              <TestManagementTab
                trainees={trainees}
                testConfigs={testConfigs}
                remotePairings={remotePairings}
                day1QuestionPool={activeDayExamPool}
                assessmentTitle={
                  activeDayExamPaper?.title ??
                  `Day ${activeDayFromRoute} — Examination (25 Marks)`
                }
                questionCount={activeDayExamPaper?.deliveryCount ?? 25}
                batchIds={batchIds}
                initialBatchId={focusedBatchId}
                initialDay={activeDayFromRoute}
                initialSubSection={laterDaySubTab}
                hideSubSectionTabs
                onSelectBatchId={setFocusedBatchId}
                onNavigateToLiveTest={(batchId) => {
                  setFocusedBatchId(batchId);
                  setLaterDaySubTab('live');
                }}
                onNavigateToPairing={() => setLaterDaySubTab('pairing')}
                onUpdateRemotePairings={setRemotePairings}
                onCompleteLiveTest={handleCompleteLiveTest}
              />
            )}
          </div>
        )}

        {activeTab === 'test-management' && (
          <TestManagementTab
            trainees={trainees}
            testConfigs={testConfigs}
            remotePairings={remotePairings}
            day1QuestionPool={day1QuestionPool}
            batchIds={batchIds}
            initialBatchId={focusedBatchId}
            initialDay={focusedTestDay}
            onUpdateRemotePairings={setRemotePairings}
            onCompleteLiveTest={handleCompleteLiveTest}
          />
        )}

        {activeTab === 'results-approval' && (
          <ResultsApprovalTab
            results={filteredResults}
            trainees={trainees}
            onApproveResult={handleApproveResult}
            onRejectResult={handleRejectResult}
            onPromoteToL0={handlePromoteToL0}
          />
        )}
      </div>
    </div>
  );
}
