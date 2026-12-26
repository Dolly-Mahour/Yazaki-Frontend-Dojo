import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Maximize2,
  Minimize2,
  Monitor,
  Presentation,
  Radio,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { BrandLogo } from '../../../components/common/BrandLogo';
import {
  MATERIAL_PROJECTOR_STORAGE_KEY,
  readMaterialProjectorState,
  writeMaterialProjectorState,
  type MaterialProjectorState,
} from './materialProjector';

/**
 * Standalone Classroom Projector Display for 5-Days Training Material Study.
 * Synced live via localStorage with the LC Trainer's Material Study tab.
 */
export function MaterialProjectorPage() {
  const [state, setState] = useState<MaterialProjectorState | null>(() =>
    readMaterialProjectorState()
  );
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setState(readMaterialProjectorState());
    const handleStorage = (event: StorageEvent) => {
      if (event.key === MATERIAL_PROJECTOR_STORAGE_KEY) {
        sync();
      }
    };
    window.addEventListener('storage', handleStorage);
    const interval = window.setInterval(sync, 600);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const stepSlide = useCallback(
    (delta: number) => {
      if (!state || state.slides.length === 0) return;
      const nextIdx = Math.max(
        0,
        Math.min(state.slides.length - 1, state.currentSlideIndex + delta)
      );
      if (nextIdx === state.currentSlideIndex) return;
      const updated: MaterialProjectorState = {
        ...state,
        currentSlideIndex: nextIdx,
        updatedAt: Date.now(),
      };
      setState(updated);
      writeMaterialProjectorState(updated);
    },
    [state]
  );

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        stepSlide(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        stepSlide(-1);
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepSlide, toggleFullscreen]);

  const slides = state?.slides ?? [];
  const currentIdx = Math.min(
    Math.max(0, state?.currentSlideIndex ?? 0),
    Math.max(0, slides.length - 1)
  );
  const currentSlide = slides[currentIdx] ?? null;
  const progressPct =
    slides.length > 0 ? Math.round(((currentIdx + 1) / slides.length) * 100) : 0;

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white">
      {/* Top Projector Bar */}
      <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-8 py-4">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-white px-3 py-1.5">
            <BrandLogo size="sm" />
          </div>
          <div className="border-l border-slate-700 pl-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {state
                ? `Batch ${state.batchId} · Day ${state.trainingDay} Material Study · ${state.courseCode}`
                : 'DOJO Classroom Material Projector'}
            </p>
            <h1 className="text-lg font-bold text-white">
              {state?.materialTitle ?? 'Waiting for LC Trainer'}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {state?.isActive && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              Projecting Live
            </span>
          )}
          {slides.length > 0 && (
            <div className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-bold text-white">
              Slide {currentIdx + 1} / {slides.length}
            </div>
          )}
          <button
            type="button"
            onClick={toggleFullscreen}
            title="Toggle Fullscreen (F)"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
            <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-slate-800">
        <div
          className="h-full bg-brand-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Slide Canvas */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-8 py-10">
        {!state || !state.isActive || !currentSlide ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-16 text-center shadow-xl">
            <Monitor className="mx-auto mb-5 h-14 w-14 text-slate-500" />
            <h2 className="text-3xl font-bold text-white">
              Waiting for LC Trainer to Start Material Projection
            </h2>
            <p className="mt-3 text-base text-slate-400">
              Select a study material under 5-Days Training → Material Study and
              click <span className="font-semibold text-white">Run on Projector</span>.
            </p>
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800/90 p-10 shadow-2xl sm:p-14">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/40 bg-brand-600/20 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-red-200">
                <Presentation className="h-4 w-4" />
                <span>
                  Day {state.trainingDay} · Slide {currentSlide.slideNumber} of{' '}
                  {slides.length}
                </span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/80 px-3.5 py-1.5 text-xs font-medium text-slate-300">
                <FileText className="h-3.5 w-3.5 text-slate-400" />
                <span>{state.materialFileName}</span>
                <span className="rounded bg-slate-700 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">
                  {state.materialType}
                </span>
              </div>
            </div>

            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              {currentSlide.heading}
            </h2>
            <p className="mt-3 text-lg font-medium text-slate-300 sm:text-xl">
              {currentSlide.subtitle}
            </p>

            <div className="mt-8 space-y-4">
              {currentSlide.keyPoints.map((point, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-4 rounded-2xl border border-slate-700/80 bg-slate-800/60 px-6 py-4"
                >
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
                  <p className="text-lg leading-relaxed text-slate-100 sm:text-xl">
                    {point}
                  </p>
                </div>
              ))}
            </div>

            {currentSlide.callout && (
              <div className="mt-8 flex items-center gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-6 py-4 text-amber-200">
                <BookOpen className="h-5 w-5 shrink-0 text-amber-300" />
                <span className="text-base font-bold tracking-wide sm:text-lg">
                  {currentSlide.callout}
                </span>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Slide Control Bar */}
      {state?.isActive && slides.length > 0 && (
        <footer className="flex items-center justify-between border-t border-slate-800 bg-slate-900/95 px-8 py-4">
          <p className="text-xs text-slate-400">
            Use <span className="font-semibold text-slate-200">← / →</span> arrow
            keys to navigate slides · Press{' '}
            <span className="font-semibold text-slate-200">F</span> for
            fullscreen
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => stepSlide(-1)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <button
              type="button"
              disabled={currentIdx >= slides.length - 1}
              onClick={() => stepSlide(1)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next Slide
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
