import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileQuestion,
  Monitor,
  Pencil,
  Play,
  Plus,
  Search,
  Shuffle,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import type {
  InitialTrainee,
  QuestionItem,
  QuestionPaperRecord,
  TestConfigItem,
  TrainingDayNumber,
} from '../types';

export type Day1StepId =
  | 'aptitude-test'
  | 'color-blindness'
  | 'health-checkup';

interface DayWiseTrainingTabProps {
  activeDay: TrainingDayNumber;
  day1Mode?: 'batches' | 'aptitude-questions';
  onSelectDay1Step?: (step: Day1StepId, batchId?: string) => void;
  trainees: InitialTrainee[];
  testConfigs: TestConfigItem[];
  questionPapers: QuestionPaperRecord[];
  onUpdateQuestionPaper: (
    paperId: string,
    updater: (paper: QuestionPaperRecord) => QuestionPaperRecord
  ) => void;
  selectedBatchId: string;
  onSelectBatchId: (batchId: string) => void;
  batchIds: string[];
  onLaunchLiveTest: (day: TrainingDayNumber, batchId: string) => void;
  onJumpToResults: () => void;
}

const DAY_TABS: Array<{
  day: TrainingDayNumber;
  label: string;
  subtitle: string;
}> = [
  {
    day: 1,
    label: 'Day 1 — Foundation & Aptitude',
    subtitle: 'Day 1 question paper and assessment workspace',
  },
  {
    day: 2,
    label: 'Day 2 — Training & Assessment',
    subtitle: 'Day 2 question paper and assessment workspace',
  },
  {
    day: 3,
    label: 'Day 3 — Training & Assessment',
    subtitle: 'Day 3 question paper and assessment workspace',
  },
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const QUESTIONS_PER_PAGE = 8;

export function DayWiseTrainingTab({
  activeDay,
  day1Mode = 'batches',
  onSelectDay1Step,
  trainees,
  questionPapers,
  onUpdateQuestionPaper,
  selectedBatchId,
  onSelectBatchId,
  batchIds,
  onLaunchLiveTest,
}: DayWiseTrainingTabProps) {
  const [editingPaperId, setEditingPaperId] = useState<string | null>(null);
  const [selectedQuestionIdx, setSelectedQuestionIdx] = useState<number>(0);
  const [questionSearch, setQuestionSearch] = useState('');
  const [listPage, setListPage] = useState(1);

  const batchSummaries = useMemo(() => {
    return batchIds.map((bId) => {
      const members = trainees.filter((t) => t.batchId === bId);
      const first = members[0];
      const cvPass = members.filter(
        (m) => m.day1.colourVisionResult === 'Pass'
      ).length;
      const cvFail = members.filter(
        (m) => m.day1.colourVisionResult === 'Fail'
      ).length;
      const medFit = members.filter(
        (m) => m.day1.medicalStatus === 'Fit'
      ).length;
      const medUnfit = members.filter(
        (m) => m.day1.medicalStatus === 'Unfit'
      ).length;
      const aptPass = members.filter((m) => m.day1.aptitudePassed).length;
      const aptDone = members.filter((m) => m.day1.aptitudeCompleted).length;

      return {
        batchId: bId,
        plant: first?.plant ?? 'Plant 01 — Pune Harness',
        department: first?.department ?? 'Wire Harness Assembly',
        total: members.length,
        cvPass,
        cvFail,
        cvPending: Math.max(0, members.length - cvPass - cvFail),
        medFit,
        medUnfit,
        medPending: Math.max(0, members.length - medFit - medUnfit),
        aptPass,
        aptFail: Math.max(0, aptDone - aptPass),
        aptPending: Math.max(0, members.length - aptDone),
      };
    });
  }, [batchIds, trainees]);

  const currentTab =
    DAY_TABS.find((t) => t.day === activeDay) ?? DAY_TABS[0];

  const dayPapers = useMemo(
    () => questionPapers.filter((p) => p.trainingDay === activeDay),
    [questionPapers, activeDay]
  );

  const editingPaper =
    questionPapers.find((p) => p.id === editingPaperId) ?? null;

  const filteredQuestions = useMemo(() => {
    if (!editingPaper) return [];
    const q = questionSearch.trim().toLowerCase();
    return editingPaper.poolQuestions
      .map((item, idx) => ({ item, originalIndex: idx }))
      .filter(
        ({ item }) =>
          !q ||
          item.prompt.toLowerCase().includes(q) ||
          item.options.some((opt) => opt.toLowerCase().includes(q))
      );
  }, [editingPaper, questionSearch]);

  const totalListPages = Math.max(
    1,
    Math.ceil(filteredQuestions.length / QUESTIONS_PER_PAGE)
  );
  const safeListPage = Math.min(listPage, totalListPages);
  const pageStart = (safeListPage - 1) * QUESTIONS_PER_PAGE;
  const paginatedQuestions = filteredQuestions.slice(
    pageStart,
    pageStart + QUESTIONS_PER_PAGE
  );

  const activeQuestion =
    editingPaper?.poolQuestions[selectedQuestionIdx] ??
    editingPaper?.poolQuestions[0] ??
    null;

  const handleOpenEditor = (paper: QuestionPaperRecord) => {
    setEditingPaperId(paper.id);
    setSelectedQuestionIdx(0);
    setQuestionSearch('');
    setListPage(1);
  };

  const handleUpdateCurrentQuestion = (
    updater: (q: QuestionItem) => QuestionItem
  ) => {
    if (!editingPaper || !activeQuestion) return;
    onUpdateQuestionPaper(editingPaper.id, (paper) => ({
      ...paper,
      poolQuestions: paper.poolQuestions.map((q, idx) =>
        idx === selectedQuestionIdx ? updater(q) : q
      ),
      updatedAt: new Date().toISOString().slice(0, 10),
    }));
  };

  const handleAddQuestion = () => {
    if (!editingPaper) return;
    const nextNum = editingPaper.poolQuestions.length + 1;
    const newQuestion: QuestionItem = {
      id: `q-day${editingPaper.trainingDay}-${Date.now()}`,
      questionNumber: nextNum,
      section: editingPaper.sectionName,
      prompt: `New Question #${nextNum} — Enter question text here...`,
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctOptionIndex: 0,
      marks: 4,
      negativeMarks: 0,
    };
    onUpdateQuestionPaper(editingPaper.id, (paper) => ({
      ...paper,
      poolQuestions: [...paper.poolQuestions, newQuestion],
      updatedAt: new Date().toISOString().slice(0, 10),
    }));
    const newIdx = editingPaper.poolQuestions.length;
    setSelectedQuestionIdx(newIdx);
    setListPage(Math.ceil((newIdx + 1) / QUESTIONS_PER_PAGE));
    toast.success(`Added Question #${nextNum} to ${editingPaper.code}.`);
  };

  const handleDeleteQuestion = (idxToDelete: number) => {
    if (!editingPaper) return;
    if (editingPaper.poolQuestions.length <= 1) {
      toast.warning('A question paper must contain at least 1 question.');
      return;
    }
    onUpdateQuestionPaper(editingPaper.id, (paper) => ({
      ...paper,
      poolQuestions: paper.poolQuestions
        .filter((_, idx) => idx !== idxToDelete)
        .map((q, i) => ({ ...q, questionNumber: i + 1 })),
      updatedAt: new Date().toISOString().slice(0, 10),
    }));
    setSelectedQuestionIdx((prev) =>
      Math.max(0, Math.min(prev, editingPaper.poolQuestions.length - 2))
    );
    toast.info('Question removed from pool.');
  };

  return (
    <div className="space-y-5">
      {/* Active Batch Selector Bar (Shown on Day 2/3 or Question Paper mode; Day 1 Batches table already lists all batches) */}
      {(activeDay !== 1 || day1Mode === 'aptitude-questions') && (
        <div className="dojo-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <div>
            <p className="text-xs font-bold text-navy-900">
              {activeDay === 1
                ? 'Day 1 — Aptitude Question Paper Pool (50 Questions)'
                : currentTab.label}
            </p>
            <p className="text-[11px] text-slate-500">
              {activeDay === 1
                ? 'Edit or add questions in the 50-question pool. 25 shuffled questions are delivered per live remote test.'
                : `Select a batch below to complete Day ${activeDay} activities.`}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label
              htmlFor="daywise-batch-select"
              className="font-semibold text-slate-500"
            >
              Active Batch:
            </label>
            <select
              id="daywise-batch-select"
              value={selectedBatchId}
              onChange={(e) => onSelectBatchId(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-3 font-mono text-xs font-bold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              {batchIds.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* TWO-PANE QUESTION PAPER EDITOR (When editing/viewing a Day 1 Question Paper) */}
      {editingPaper && activeQuestion ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
                onClick={() => setEditingPaperId(null)}
              >
                Back to Question Papers
              </Button>
              <div>
                <h3 className="text-sm font-bold text-navy-900">
                  {editingPaper.title}{' '}
                  <span className="font-mono text-xs text-slate-400">
                    ({editingPaper.code})
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  {editingPaper.poolQuestions.length} total questions in pool ·{' '}
                  {editingPaper.deliveryCount} randomly shuffled every time live
                  test starts
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              leftIcon={<Play className="h-3.5 w-3.5" />}
              onClick={() => onLaunchLiveTest(activeDay, selectedBatchId)}
            >
              Launch Shuffled Live Test ({editingPaper.deliveryCount} Qs)
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Sidebar: Question List (Matched to Screenshot) */}
            <aside className="dojo-card flex flex-col rounded-2xl p-4 lg:col-span-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold leading-snug text-navy-900">
                  Questions in {editingPaper.sectionName}
                </h4>
                <button
                  type="button"
                  onClick={handleAddQuestion}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-brand-600 px-3 py-1.5 text-[11px] font-semibold text-white shadow-xs transition-colors hover:bg-brand-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Question</span>
                </button>
              </div>

              <div className="relative mt-3">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={questionSearch}
                  onChange={(e) => {
                    setQuestionSearch(e.target.value);
                    setListPage(1);
                  }}
                  placeholder="Search questions..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8.5 pr-3 text-xs text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="mt-3 flex-1 space-y-2">
                {paginatedQuestions.map(({ item, originalIndex }) => {
                  const isSelected = originalIndex === selectedQuestionIdx;
                  const ansLetter =
                    OPTION_LETTERS[item.correctOptionIndex] ?? 'A';
                  return (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedQuestionIdx(originalIndex)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedQuestionIdx(originalIndex);
                        }
                      }}
                      className={cn(
                        'flex cursor-pointer items-start justify-between gap-2 rounded-xl border p-3 text-left transition-all',
                        isSelected
                          ? 'border-brand-500 bg-red-50/35 shadow-2xs'
                          : 'border-slate-200/80 bg-white hover:border-slate-300'
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            'truncate text-xs font-semibold',
                            isSelected ? 'text-brand-700' : 'text-navy-900'
                          )}
                        >
                          {originalIndex + 1}. {item.prompt}
                        </p>
                        <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                          Ans: Option {ansLetter}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete question ${originalIndex + 1}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteQuestion(originalIndex);
                        }}
                        className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-brand-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Sidebar Pagination */}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                <span>
                  Showing {filteredQuestions.length === 0 ? 0 : pageStart + 1}{' '}
                  to{' '}
                  {Math.min(
                    pageStart + QUESTIONS_PER_PAGE,
                    filteredQuestions.length
                  )}{' '}
                  of {filteredQuestions.length} questions
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={safeListPage <= 1}
                    onClick={() => setListPage((p) => Math.max(1, p - 1))}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={safeListPage >= totalListPages}
                    onClick={() =>
                      setListPage((p) => Math.min(totalListPages, p + 1))
                    }
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </aside>

            {/* Right Pane: Question Editor (Matched to Screenshot) */}
            <div className="dojo-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-8">
              <div className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-navy-900">
                    Question Text
                  </label>
                  <textarea
                    rows={3}
                    value={activeQuestion.prompt}
                    onChange={(e) =>
                      handleUpdateCurrentQuestion((q) => ({
                        ...q,
                        prompt: e.target.value,
                      }))
                    }
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-navy-900 focus:border-navy-700 focus:outline-none"
                  />
                </div>

                {/* Options List */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-navy-900">
                        Options ({activeQuestion.options.length})
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Max options: 6
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={activeQuestion.options.length >= 6}
                      onClick={() =>
                        handleUpdateCurrentQuestion((q) => ({
                          ...q,
                          options: [
                            ...q.options,
                            `Option ${OPTION_LETTERS[q.options.length] ?? ''}`,
                          ],
                        }))
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1 text-[11px] font-semibold text-brand-600 hover:bg-red-50 disabled:opacity-40"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add Option</span>
                    </button>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {activeQuestion.options.map((optText, optIdx) => {
                      const isRight =
                        activeQuestion.correctOptionIndex === optIdx;
                      const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);

                      return (
                        <div
                          key={`${activeQuestion.id}-opt-${optIdx}`}
                          className={cn(
                            'flex items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-all',
                            isRight
                              ? 'border-emerald-300 bg-emerald-50/50'
                              : 'border-slate-200 bg-white'
                          )}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateCurrentQuestion((q) => ({
                                ...q,
                                correctOptionIndex: optIdx,
                              }))
                            }
                            aria-label={`Mark option ${letter} as right answer`}
                            className={cn(
                              'flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-2',
                              isRight
                                ? 'border-emerald-600'
                                : 'border-slate-300'
                            )}
                          >
                            {isRight && (
                              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                            )}
                          </button>

                          <span className="w-4 shrink-0 text-xs font-bold text-navy-900">
                            {letter}
                          </span>

                          <input
                            type="text"
                            value={optText}
                            onChange={(e) => {
                              const val = e.target.value;
                              handleUpdateCurrentQuestion((q) => ({
                                ...q,
                                options: q.options.map((o, i) =>
                                  i === optIdx ? val : o
                                ),
                              }));
                            }}
                            className="min-w-0 flex-1 bg-transparent text-xs font-medium text-navy-900 focus:outline-none"
                          />

                          {isRight ? (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                              <Check className="h-3 w-3" />
                              <span>Right Answer</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateCurrentQuestion((q) => ({
                                  ...q,
                                  correctOptionIndex: optIdx,
                                }))
                              }
                              className="shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-navy-900"
                            >
                              Mark Right
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={activeQuestion.options.length <= 2}
                            onClick={() =>
                              handleUpdateCurrentQuestion((q) => {
                                const nextOpts = q.options.filter(
                                  (_, i) => i !== optIdx
                                );
                                return {
                                  ...q,
                                  options: nextOpts,
                                  correctOptionIndex: Math.min(
                                    q.correctOptionIndex,
                                    nextOpts.length - 1
                                  ),
                                };
                              })
                            }
                            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-brand-600 disabled:opacity-30"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <p className="mt-2 text-[11px] text-slate-400">
                    Select the radio button or click &ldquo;Mark Right&rdquo; to
                    mark the correct answer for this question.
                  </p>
                </div>

                {/* Marks & Negative Marks */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-navy-900">
                      Marks <span className="text-brand-600">*</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={activeQuestion.marks ?? 4}
                      onChange={(e) =>
                        handleUpdateCurrentQuestion((q) => ({
                          ...q,
                          marks: Math.max(1, Number(e.target.value) || 1),
                        }))
                      }
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-navy-900">
                      Negative Marks
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={activeQuestion.negativeMarks ?? 0}
                      onChange={(e) =>
                        handleUpdateCurrentQuestion((q) => ({
                          ...q,
                          negativeMarks: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Editor Footer Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={selectedQuestionIdx <= 0}
                  onClick={() =>
                    setSelectedQuestionIdx((idx) => Math.max(0, idx - 1))
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Previous Question</span>
                </button>

                <span className="text-xs font-bold text-navy-900">
                  Question {selectedQuestionIdx + 1} of{' '}
                  {editingPaper.poolQuestions.length}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      toast.success(
                        `Saved Question ${selectedQuestionIdx + 1} in ${editingPaper.code}.`
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Save Question</span>
                  </button>

                  <button
                    type="button"
                    disabled={
                      selectedQuestionIdx >=
                      editingPaper.poolQuestions.length - 1
                    }
                    onClick={() =>
                      setSelectedQuestionIdx((idx) =>
                        Math.min(
                          editingPaper.poolQuestions.length - 1,
                          idx + 1
                        )
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span>Next Question</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : activeDay === 1 && day1Mode === 'aptitude-questions' ? (
        /* DAY 1 — APTITUDE QUESTION PAPER & EDIT VIEW */
        <div className="dojo-card overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-navy-900">
                Day 1 Question Papers — Aptitude Test
              </h2>
              <p className="text-xs text-slate-500">
                Each live test randomly shuffles 25 questions from the
                50-question pool on the classroom projector with paired wireless
                remotes.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-700">
                <Shuffle className="h-3.5 w-3.5" />
                Auto-Shuffle Enabled (25 from 50)
              </span>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Monitor className="h-3.5 w-3.5" />}
                onClick={() =>
                  window.open(
                    '/lms/initial-training/projector',
                    '_blank',
                    'noopener,noreferrer'
                  )
                }
              >
                Open Projector Screen
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="whitespace-nowrap px-4 py-3">Paper Code</th>
                  <th className="whitespace-nowrap px-4 py-3">
                    Question Paper Name
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-center">
                    Question Pool
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-center">
                    Live Test Delivery
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-center">
                    Pass Mark
                  </th>
                  <th className="whitespace-nowrap px-4 py-3">Status</th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dayPapers.map((paper) => (
                  <tr
                    key={paper.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono font-bold text-navy-900">
                      {paper.code}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <p className="font-semibold text-navy-900">
                        {paper.title}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Updated {paper.updatedAt}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-center">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-navy-900">
                        {paper.poolQuestions.length} Questions
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-center">
                      <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-blue-700">
                        {paper.deliveryCount} Shuffled Qs
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-center font-semibold text-navy-900">
                      {paper.passPercentage}%
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                        {paper.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<Pencil className="h-3.5 w-3.5" />}
                          onClick={() => handleOpenEditor(paper)}
                        >
                          Edit Questions ({paper.poolQuestions.length})
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<Play className="h-3.5 w-3.5" />}
                          onClick={() =>
                            onLaunchLiveTest(activeDay, selectedBatchId)
                          }
                        >
                          Conduct Live Test
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeDay === 1 ? (
        <div className="space-y-5">
          {/* BATCHES IN DAY 1 TABLE (Shown on click of Day 1) */}
          <div className="dojo-card overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-sm font-bold text-navy-900">
                  Batches in Day 1 — Foundation &amp; Aptitude
                </h2>
                <p className="text-xs text-slate-500">
                  Overview of all active batches and their Color Blindness,
                  Health Checkup, and Aptitude Test completion status.
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {batchSummaries.length} Active Batches
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    <th className="px-4 py-3">Batch Code</th>
                    <th className="px-4 py-3">Plant</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3 text-center">Trainees</th>
                    <th className="px-4 py-3 text-center">
                      Color Blindness (Pass / Pend / Fail)
                    </th>
                    <th className="px-4 py-3 text-center">
                      Health Checkup (Fit / Pend / Unfit)
                    </th>
                    <th className="px-4 py-3 text-center">
                      Aptitude Test (Pass / Pend / Fail)
                    </th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {batchSummaries.map((b) => {
                    const isCurrent = b.batchId === selectedBatchId;
                    return (
                      <tr
                        key={b.batchId}
                        onClick={() => onSelectBatchId(b.batchId)}
                        className={cn(
                          'cursor-pointer whitespace-nowrap transition-colors',
                          isCurrent
                            ? 'bg-blue-50/40'
                            : 'hover:bg-slate-50/80'
                        )}
                      >
                        <td className="px-4 py-3.5 font-mono font-bold text-navy-900">
                          <span className="inline-flex items-center gap-2">
                            {b.batchId}
                            {isCurrent && (
                              <span className="rounded-full bg-navy-900 px-2 py-0.5 font-sans text-[10px] font-semibold text-white">
                                Selected
                              </span>
                            )}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {b.plant}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {b.department}
                        </td>
                        <td className="px-4 py-3.5 text-center font-bold text-navy-900">
                          {b.total}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span className="font-semibold text-emerald-700">
                            {b.cvPass}
                          </span>
                          <span className="mx-1 text-slate-300">/</span>
                          <span className="font-semibold text-amber-600">
                            {b.cvPending}
                          </span>
                          <span className="mx-1 text-slate-300">/</span>
                          <span className="font-semibold text-red-600">
                            {b.cvFail}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span className="font-semibold text-emerald-700">
                            {b.medFit}
                          </span>
                          <span className="mx-1 text-slate-300">/</span>
                          <span className="font-semibold text-amber-600">
                            {b.medPending}
                          </span>
                          <span className="mx-1 text-slate-300">/</span>
                          <span className="font-semibold text-red-600">
                            {b.medUnfit}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span className="font-semibold text-emerald-700">
                            {b.aptPass}
                          </span>
                          <span className="mx-1 text-slate-300">/</span>
                          <span className="font-semibold text-amber-600">
                            {b.aptPending}
                          </span>
                          <span className="mx-1 text-slate-300">/</span>
                          <span className="font-semibold text-red-600">
                            {b.aptFail}
                          </span>
                        </td>
                        <td
                          className="px-4 py-3.5 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="secondary"
                              size="sm"
                              leftIcon={<Eye className="h-3.5 w-3.5" />}
                              onClick={() =>
                                onSelectDay1Step?.('color-blindness', b.batchId)
                              }
                            >
                              Color Sheet
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              leftIcon={<Stethoscope className="h-3.5 w-3.5" />}
                              onClick={() =>
                                onSelectDay1Step?.('health-checkup', b.batchId)
                              }
                            >
                              Health Sheet
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              leftIcon={<Play className="h-3.5 w-3.5" />}
                              onClick={() =>
                                onSelectDay1Step?.('aptitude-test', b.batchId)
                              }
                            >
                              Aptitude Test
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* EMPTY QUESTION PAPER TEMPLATE (Day 2 and Day 3) */
        <div className="dojo-card flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/90 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
            <FileQuestion className="h-7 w-7" />
          </div>

          <span className="mt-4 inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Day {activeDay} · {selectedBatchId}
          </span>

          <h3 className="mt-3 text-base font-bold text-navy-900">
            No Question Paper Added Yet
          </h3>

          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
            No question paper has been configured or uploaded for{' '}
            <strong className="text-navy-900">Day {activeDay}</strong> (
            {currentTab.subtitle}). Add a Day {activeDay} question paper in Test
            Management to enable assessments for this training day.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => onLaunchLiveTest(activeDay, selectedBatchId)}
            >
              Add Day {activeDay} Question Paper
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Monitor className="h-3.5 w-3.5" />}
              onClick={() => onLaunchLiveTest(activeDay, selectedBatchId)}
            >
              Open Test Management
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
