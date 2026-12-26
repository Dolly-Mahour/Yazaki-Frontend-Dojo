import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import type {
  CourseCategory,
  CourseQuestionItem,
  CourseQuestionPaper,
  CourseRecord,
  FoundationDayNumber,
} from '../types';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const QUESTIONS_PER_PAGE = 8;
const FOUNDATION_DAYS: FoundationDayNumber[] = [1, 2, 3, 4, 5];

interface QuestionPaperEditorViewProps {
  course: CourseRecord;
  category?: CourseCategory;
  initialPaper?: CourseQuestionPaper | null;
  onCancel: () => void;
  onSave: (courseId: string, paper: CourseQuestionPaper, isNew: boolean) => void;
}

function createDefaultQuestion(num: number): CourseQuestionItem {
  return {
    id: `q-${Date.now()}-${num}`,
    prompt: `Question #${num} — Enter question text here...`,
    options: ['Option A', 'Option B', 'Option C', 'Option D'],
    correctIndex: 0,
    marks: 4,
    negativeMarks: 0,
  };
}

export function QuestionPaperEditorView({
  course,
  category,
  initialPaper,
  onCancel,
  onSave,
}: QuestionPaperEditorViewProps) {
  const [editingPaperId] = useState<string | null>(
    initialPaper?.id ?? null
  );
  const isNew = !editingPaperId;

  const [paperCode, setPaperCode] = useState(
    initialPaper?.code ??
      (course.dayNumber
        ? `QP-D${course.dayNumber}-${String(course.papers.length + 1).padStart(2, '0')}`
        : `QP-${course.code.slice(-3)}-${String(course.papers.length + 1).padStart(2, '0')}`)
  );
  const [paperTitle, setPaperTitle] = useState(
    initialPaper?.title ??
      (course.dayNumber
        ? `Day ${course.dayNumber} — ${course.title} Paper`
        : `${course.title} Assessment Paper`)
  );
  const [dayNumber, setDayNumber] = useState<FoundationDayNumber>(
    initialPaper?.dayNumber ?? course.dayNumber ?? 1
  );
  const [passPercentage, setPassPercentage] = useState<number>(
    initialPaper?.passPercentage ?? 80
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(
    initialPaper?.durationMinutes ?? 30
  );

  const [questions, setQuestions] = useState<CourseQuestionItem[]>(() =>
    initialPaper && initialPaper.questions.length > 0
      ? initialPaper.questions.map((q) => ({
          ...q,
          options: [...q.options],
          negativeMarks: q.negativeMarks ?? 0,
        }))
      : [createDefaultQuestion(1)]
  );

  const [selectedQuestionIdx, setSelectedQuestionIdx] = useState(0);
  const [questionSearch, setQuestionSearch] = useState('');
  const [listPage, setListPage] = useState(1);

  const filteredQuestions = useMemo(() => {
    const q = questionSearch.trim().toLowerCase();
    return questions
      .map((item, idx) => ({ item, originalIndex: idx }))
      .filter(
        ({ item }) =>
          !q ||
          item.prompt.toLowerCase().includes(q) ||
          item.options.some((opt) => opt.toLowerCase().includes(q))
      );
  }, [questions, questionSearch]);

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
    questions[selectedQuestionIdx] ?? questions[0] ?? null;

  const handleUpdateCurrentQuestion = (
    updater: (q: CourseQuestionItem) => CourseQuestionItem
  ) => {
    if (!activeQuestion) return;
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === selectedQuestionIdx ? updater(q) : q))
    );
  };

  const handleAddQuestion = () => {
    const nextNum = questions.length + 1;
    const newQ = createDefaultQuestion(nextNum);
    setQuestions((prev) => [...prev, newQ]);
    const newIdx = questions.length;
    setSelectedQuestionIdx(newIdx);
    setListPage(Math.ceil((newIdx + 1) / QUESTIONS_PER_PAGE));
    toast.success(`Added Question #${nextNum}.`);
  };

  const handleDeleteQuestion = (idxToDelete: number) => {
    if (questions.length <= 1) {
      toast.warning('A question paper must contain at least 1 question.');
      return;
    }
    setQuestions((prev) => prev.filter((_, idx) => idx !== idxToDelete));
    setSelectedQuestionIdx((prev) =>
      Math.max(0, Math.min(prev, questions.length - 2))
    );
    toast.info('Question removed.');
  };

  const handleSavePaper = () => {
    if (!paperTitle.trim() || !paperCode.trim()) {
      toast.error('Please enter both Paper Code and Paper Title.');
      return;
    }
    const existingObj = editingPaperId
      ? course.papers.find((p) => p.id === editingPaperId)
      : undefined;
    const savedPaper: CourseQuestionPaper = {
      id: editingPaperId ?? `qp-${Date.now()}`,
      code: paperCode.trim().toUpperCase(),
      title: paperTitle.trim(),
      dayNumber: category?.isFoundationFiveDays ? dayNumber : undefined,
      passPercentage,
      durationMinutes,
      totalQuestions: questions.length,
      deliveryCount: existingObj?.deliveryCount ?? Math.min(25, questions.length),
      totalMarks:
        existingObj?.totalMarks ??
        questions.reduce((sum, q) => sum + (q.marks || 1), 0),
      shuffleOnStart: existingObj?.shuffleOnStart ?? true,
      questions,
      createdAt:
        existingObj?.createdAt ?? new Date().toISOString().slice(0, 10),
      status: 'Active',
    };
    onSave(course.id, savedPaper, isNew);
  };

  return (
    <div className="space-y-4">
      {/* Top Action Header Bar (Matches Day 1 Two-Pane Question Paper Editor) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
            onClick={onCancel}
          >
            Back to Courses
          </Button>
          <div>
            <h3 className="text-sm font-bold text-navy-900">
              {paperTitle || 'New Question Paper'}{' '}
              <span className="font-mono text-xs text-slate-400">
                ({paperCode || 'NEW'})
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Course: <strong className="text-navy-900">{course.code}</strong> ·{' '}
              {questions.length} total question
              {questions.length === 1 ? '' : 's'} · Pass {passPercentage}% ·{' '}
              {durationMinutes} min
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          size="sm"
          leftIcon={<Save className="h-3.5 w-3.5" />}
          onClick={handleSavePaper}
        >
          {isNew ? 'Save Question Paper' : 'Update Question Paper'}
        </Button>
      </div>

      {/* Compact Paper Settings Strip */}
      <div className="dojo-card grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div>
          <label className="mb-1 block text-[11px] font-bold text-navy-900">
            Paper Code *
          </label>
          <input
            type="text"
            value={paperCode}
            onChange={(e) => setPaperCode(e.target.value)}
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 font-mono text-xs uppercase text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-bold text-navy-900">
            Question Paper Title *
          </label>
          <input
            type="text"
            value={paperTitle}
            onChange={(e) => setPaperTitle(e.target.value)}
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
          />
        </div>
        {category?.isFoundationFiveDays && (
          <div>
            <label className="mb-1 block text-[11px] font-bold text-navy-900">
              Training Day (1–5)
            </label>
            <select
              value={dayNumber}
              onChange={(e) =>
                setDayNumber(Number(e.target.value) as FoundationDayNumber)
              }
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              {FOUNDATION_DAYS.map((d) => (
                <option key={d} value={d}>
                  Day {d}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label className="mb-1 block text-[11px] font-bold text-navy-900">
            Pass %
          </label>
          <input
            type="number"
            min={40}
            max={100}
            value={passPercentage}
            onChange={(e) =>
              setPassPercentage(Math.max(40, Math.min(100, Number(e.target.value) || 80)))
            }
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-navy-900">
            Duration (Min)
          </label>
          <input
            type="number"
            min={5}
            max={180}
            value={durationMinutes}
            onChange={(e) =>
              setDurationMinutes(Math.max(5, Number(e.target.value) || 30))
            }
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* TWO-PANE QUESTION PAPER EDITOR (Exact Same UI as Day 1 Aptitude Test) */}
      {activeQuestion && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Sidebar: Question List */}
          <aside className="dojo-card flex flex-col rounded-2xl p-4 lg:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold leading-snug text-navy-900">
                Questions in {course.code}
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
                const ansLetter = OPTION_LETTERS[item.correctIndex] ?? 'A';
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
                Showing {filteredQuestions.length === 0 ? 0 : pageStart + 1} to{' '}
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

          {/* Right Pane: Question Editor */}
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
                    const isRight = activeQuestion.correctIndex === optIdx;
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
                              correctIndex: optIdx,
                            }))
                          }
                          aria-label={`Mark option ${letter} as right answer`}
                          className={cn(
                            'flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-2',
                            isRight ? 'border-emerald-600' : 'border-slate-300'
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
                                correctIndex: optIdx,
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
                                correctIndex: Math.min(
                                  q.correctIndex,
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
                Question {selectedQuestionIdx + 1} of {questions.length}
              </span>

              <button
                type="button"
                disabled={selectedQuestionIdx >= questions.length - 1}
                onClick={() =>
                  setSelectedQuestionIdx((idx) =>
                    Math.min(questions.length - 1, idx + 1)
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Next Question</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
