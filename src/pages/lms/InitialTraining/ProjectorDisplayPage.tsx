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
  remoteStatuses: [
    { remoteId: 'REM-101', answered: true },
    { remoteId: 'REM-102', answered: true },
    { remoteId: 'REM-103', answered: false },
    { remoteId: 'REM-104', answered: true },
    { remoteId: 'REM-105', answered: false },
    { remoteId: 'REM-106', answered: false },
  ],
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
  const remoteStatuses = state.remoteStatuses ?? [];
  const answeredCount = remoteStatuses.filter((r) => r.answered).length;
  const pendingCount = remoteStatuses.length - answeredCount;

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

            {/* Paired Remote Response Status (Green = Answered, Red = Not Answered) */}
            {remoteStatuses.length > 0 && (
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Remote Response Status · Question {currentNumber}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                    <span className="inline-flex items-center gap-2 text-emerald-700">
                      <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
                      Answered ({answeredCount})
                    </span>
                    <span className="inline-flex items-center gap-2 text-red-700">
                      <span className="h-3 w-3 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.7)]" />
                      Not Answered ({pendingCount})
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
                  {remoteStatuses.map((remote) => (
                    <div
                      key={remote.remoteId}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-bold transition-all ${
                        remote.answered
                          ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                          : 'border-red-200 bg-red-50/70 text-red-900'
                      }`}
                    >
                      <span className="font-mono tracking-tight">
                        {remote.remoteId}
                      </span>
                      <span
                        title={
                          remote.answered ? 'Answered' : 'Not Answered Yet'
                        }
                        className={`h-3.5 w-3.5 shrink-0 rounded-full ${
                          remote.answered
                            ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.85)]'
                            : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.85)]'
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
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
