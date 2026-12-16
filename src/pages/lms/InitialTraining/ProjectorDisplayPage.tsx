import { Monitor, Radio } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BrandLogo } from '../../../components/common/BrandLogo';
import { DAY1_SAMPLE_QUESTIONS, PROJECTOR_STORAGE_KEY } from './mockData';
import type { ProjectorState } from './types';

const DEFAULT_PROJECTOR_STATE: ProjectorState = {
  isActive: true,
  testName: 'Day 1 Aptitude & Induction Assessment',
  batchId: 'DOJO-B26-01',
  trainingDay: 1,
  currentQuestionIndex: 0,
  totalQuestions: DAY1_SAMPLE_QUESTIONS.length,
  questionPrompt: DAY1_SAMPLE_QUESTIONS[0].prompt,
  options: DAY1_SAMPLE_QUESTIONS[0].options,
};

function readProjectorState(): ProjectorState {
  try {
    const raw = window.localStorage.getItem(PROJECTOR_STORAGE_KEY);
    if (!raw) return DEFAULT_PROJECTOR_STATE;
    return JSON.parse(raw) as ProjectorState;
  } catch {
    return DEFAULT_PROJECTOR_STATE;
  }
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

/**
 * Shared Projector Display — strictly excludes correct answers, individual
 * trainee responses, individual scores, and medical/colour vision details.
 */
export function ProjectorDisplayPage() {
  const [state, setState] = useState<ProjectorState>(() => readProjectorState());

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === PROJECTOR_STORAGE_KEY) {
        setState(readProjectorState());
      }
    };
    window.addEventListener('storage', handleStorage);
    const interval = window.setInterval(() => {
      setState(readProjectorState());
    }, 1000);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.clearInterval(interval);
    };
  }, []);

  const currentNumber = state.currentQuestionIndex + 1;
  const progressPct = Math.round(
    (currentNumber / Math.max(1, state.totalQuestions)) * 100
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-navy-900">
      {/* Top Projector Bar */}
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-8 py-4 shadow-2xs">
        <div className="flex items-center gap-4">
          <BrandLogo size="md" />
          <div className="border-l border-slate-200 pl-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Batch {state.batchId} · Day {state.trainingDay} Assessment
            </p>
            <h1 className="text-lg font-bold text-navy-900">
              {state.testName}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Radio className="h-3.5 w-3.5" />
            {state.isActive ? 'Live Projector View' : 'Standby'}
          </span>
          <div className="rounded-xl bg-navy-900 px-4 py-2 text-sm font-bold text-white">
            Question {currentNumber} / {state.totalQuestions}
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="h-2 w-full bg-slate-200">
        <div
          className="h-full bg-brand-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Question Area */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-8 py-10">
        {!state.isActive ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center shadow-sm">
            <Monitor className="mx-auto mb-4 h-12 w-12 text-slate-400" />
            <h2 className="text-2xl font-bold text-navy-900">
              Waiting for Instructor to Start Test
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Please keep your paired wireless trainee remote ready.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
              <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
                Question {currentNumber} of {state.totalQuestions}
              </p>
              <h2 className="mt-3 text-2xl font-bold leading-snug text-navy-900 sm:text-3xl">
                {state.questionPrompt}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {state.options.map((optionText, idx) => (
                <div
                  key={OPTION_LABELS[idx]}
                  className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-base font-bold text-white">
                    {OPTION_LABELS[idx]}
                  </span>
                  <p className="pt-1 text-lg font-medium leading-snug text-slate-800">
                    {optionText}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="flex items-center justify-between border-t border-slate-200 bg-white px-8 py-3 text-xs text-slate-500">
        <span>YAZAKI DOJO 2.0 · Shared Classroom Projector Display</span>
        <span>Progress: {progressPct}%</span>
      </footer>
    </div>
  );
}
