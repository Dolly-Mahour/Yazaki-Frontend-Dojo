import {
  Award,
  CalendarClock,
  GraduationCap,
  LayoutGrid,
  Monitor,
  Search,
} from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { cn } from '../../../utils/cn';
import { useLmsDemo } from '../shared/LmsDemoContext';
import { DayWiseTrainingTab } from './components/DayWiseTrainingTab';
import { ResultsApprovalTab } from './components/ResultsApprovalTab';
import { TestManagementTab } from './components/TestManagementTab';
import { TrainingOverviewTab } from './components/TrainingOverviewTab';
import {
  DAY1_SAMPLE_QUESTIONS,
  DEPARTMENTS,
  INITIAL_BATCHES,
  INITIAL_DAY1_QUESTION_PAPERS,
  INITIAL_REMOTE_PAIRINGS,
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
      path: '/lms/foundation-training/day-wise',
      description:
        'Manage Day 1, Day 2, and Day 3 foundation question papers and daily training modules.',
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
  const { getAssignedInstructorForBatch, registerL0ApprovedTrainee } =
    useLmsDemo();

  const activeTab: InitialTrainingTabId = useMemo(() => {
    const p = location.pathname;
    if (p.endsWith('/day-wise')) return 'day-wise';
    if (p.endsWith('/test-management')) return 'test-management';
    if (p.endsWith('/results-approval')) return 'results-approval';
    return 'overview';
  }, [location.pathname]);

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
  const [testConfigs, setTestConfigs] =
    useState<TestConfigItem[]>(INITIAL_TEST_CONFIGS);
  const [questionPapers, setQuestionPapers] = useState<QuestionPaperRecord[]>(
    INITIAL_DAY1_QUESTION_PAPERS
  );
  const [remotePairings, setRemotePairings] = useState<RemotePairingRecord[]>(
    INITIAL_REMOTE_PAIRINGS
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

  const handleUpdateTestConfig = useCallback(
    (id: string, updater: (c: TestConfigItem) => TestConfigItem) => {
      setTestConfigs((prev) =>
        prev.map((c) => (c.id === id ? updater(c) : c))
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

  const day1QuestionPool: QuestionItem[] = useMemo(() => {
    const day1Paper = questionPapers.find((p) => p.trainingDay === 1);
    return day1Paper?.poolQuestions ?? DAY1_SAMPLE_QUESTIONS;
  }, [questionPapers]);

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
      const targetTrainee = trainees.find((t) => t.traineeId === traineeId);
      const targetResult = results.find((r) => r.id === resultId);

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

      if (targetTrainee) {
        registerL0ApprovedTrainee({
          traineeId: targetTrainee.traineeId,
          name: targetTrainee.name,
          batchCode: targetTrainee.batchId,
          plantId: 'plt-gujarat',
          departmentId: 'dept-gj-prod',
          foundationResult: 'Passed',
          l0Approval: 'Approved',
          foundationScore: targetResult?.percentage ?? 88,
        });
      }

      toast.success(
        `Trainee ${traineeId} approved for L0 and now eligible for 8-Day Safety & Quality Training.`
      );
    },
    [trainees, results, registerL0ApprovedTrainee]
  );

  const assignedInstructor = getAssignedInstructorForBatch(
    focusedBatchId,
    '3-Day Foundation Training'
  );

  const currentTabMeta =
    MAIN_TABS.find((t) => t.id === activeTab) ?? MAIN_TABS[0];

  return (
    <div className="space-y-6">
      {/* Page Header — Adapts cleanly to each dedicated nested page */}
      <PageHeader
        title={
          activeTab === 'overview'
            ? '3-Day Foundation Training'
            : currentTabMeta.label
        }
        description={currentTabMeta.description}
        showBreadcrumbs
        breadcrumbs={
          activeTab === 'overview'
            ? [
              { label: 'LMS', path: '/lms/overview' },
              { label: '3-Day Foundation Training' },
            ]
            : [
              { label: 'LMS', path: '/lms/overview' },
              {
                label: '3-Day Foundation Training',
                path: '/lms/foundation-training',
              },
              { label: currentTabMeta.label },
            ]
        }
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

      {/* Four Section Page Navigation Tabs */}
      <div
        role="tablist"
        aria-label="3-Day Foundation Training pages"
        className="dojo-card inline-flex w-full flex-wrap gap-1.5 rounded-2xl p-1.5 sm:w-auto"
      >
        {MAIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => navigateToTab(tab.id)}
              className={cn(
                'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-150 sm:flex-initial sm:text-[13px]',
                isActive
                  ? 'bg-gradient-to-r from-[#344052] via-[#151d28] to-[#020408] text-white shadow-[0_6px_14px_-4px_rgba(2,4,8,0.4)]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Overview-only Stage Tracker, KPIs, and Filters (keeps nested pages uncluttered) */}
      {activeTab === 'overview' && (
        <>

          {/* Top Filters */}
          <div className="dojo-card rounded-2xl p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <select
                aria-label="Filter by Plant"
                value={plantFilter}
                onChange={(e) => setPlantFilter(e.target.value)}
                className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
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
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
              >
                <option value="ALL">All Departments</option>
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
                className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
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
                className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
              />

              <select
                aria-label="Filter by Training Status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'ALL' | TrainingStatus)
                }
                className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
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

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Name or Trainee ID..."
                  aria-label="Search by Trainee Name or Trainee ID"
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-8.5 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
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

        {activeTab === 'day-wise' && (
          <DayWiseTrainingTab
            trainees={trainees}
            testConfigs={testConfigs}
            questionPapers={questionPapers}
            onUpdateQuestionPaper={handleUpdateQuestionPaper}
            selectedBatchId={focusedBatchId}
            onSelectBatchId={setFocusedBatchId}
            batchIds={batchIds}
            onUpdateTrainee={handleUpdateTrainee}
            onLaunchLiveTest={(day, batchId) => {
              setFocusedBatchId(batchId);
              setFocusedTestDay(day);
              navigateToTab('test-management');
            }}
            onJumpToResults={() => navigateToTab('results-approval')}
          />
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
            onUpdateTestConfig={handleUpdateTestConfig}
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
