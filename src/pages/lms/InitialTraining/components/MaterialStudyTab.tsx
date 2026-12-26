import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Film,
  Maximize2,
  Monitor,
  Presentation,
  Radio,
  Square,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '../../../../utils/cn';
import type { CourseMaterialItem, CourseRecord } from '../../CoursesAndPapers/types';
import {
  buildSlidesForMaterial,
  writeMaterialProjectorState,
  type MaterialProjectorState,
} from '../materialProjector';
import type { TrainingDayNumber } from '../types';

interface MaterialStudyTabProps {
  trainingDay: TrainingDayNumber;
  course: CourseRecord | null;
  batchIds: string[];
  selectedBatchId: string;
  onSelectBatchId: (batchId: string) => void;
  onProceedToTest: () => void;
}

function getMaterialBadgeStyle(type: CourseMaterialItem['type']) {
  switch (type) {
    case 'PPT':
      return {
        icon: Presentation,
        badge: 'border-amber-200 bg-amber-50 text-amber-700',
      };
    case 'Video':
      return {
        icon: Film,
        badge: 'border-purple-200 bg-purple-50 text-purple-700',
      };
    case 'SOP':
      return {
        icon: FileSpreadsheet,
        badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      };
    default:
      return {
        icon: FileText,
        badge: 'border-sky-200 bg-sky-50 text-sky-700',
      };
  }
}

export function MaterialStudyTab({
  trainingDay,
  course,
  batchIds,
  selectedBatchId,
  onSelectBatchId,
  onProceedToTest,
}: MaterialStudyTabProps) {
  const navigate = useNavigate();
  const materials = useMemo(() => course?.materials ?? [], [course]);

  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(
    () => materials[0]?.id ?? ''
  );
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isProjecting, setIsProjecting] = useState(false);
  const [isFullscreenOverlay, setIsFullscreenOverlay] = useState(false);

  // Reset selected material when day or materials change
  useEffect(() => {
    if (materials.length === 0) {
      setSelectedMaterialId('');
      setCurrentSlideIndex(0);
      return;
    }
    const stillExists = materials.some((m) => m.id === selectedMaterialId);
    if (!stillExists) {
      setSelectedMaterialId(materials[0].id);
      setCurrentSlideIndex(0);
    }
  }, [materials, selectedMaterialId, trainingDay]);

  const selectedMaterial = useMemo(
    () =>
      materials.find((m) => m.id === selectedMaterialId) ??
      materials[0] ??
      null,
    [materials, selectedMaterialId]
  );

  const slides = useMemo(() => {
    if (!selectedMaterial) return [];
    return buildSlidesForMaterial(
      trainingDay,
      selectedMaterial,
      course?.title ?? `Day ${trainingDay} Foundation Course`
    );
  }, [trainingDay, selectedMaterial, course]);

  const safeSlideIndex = Math.min(
    Math.max(0, currentSlideIndex),
    Math.max(0, slides.length - 1)
  );
  const currentSlide = slides[safeSlideIndex] ?? null;

  const publishProjectorState = useCallback(
    (active: boolean, slideIdx: number) => {
      if (!selectedMaterial || !course) return;
      const payload: MaterialProjectorState = {
        isActive: active,
        batchId: selectedBatchId,
        trainingDay,
        courseCode: course.code,
        courseTitle: course.title,
        materialId: selectedMaterial.id,
        materialTitle: selectedMaterial.title,
        materialFileName: selectedMaterial.fileName,
        materialType: selectedMaterial.type,
        currentSlideIndex: slideIdx,
        slides,
        updatedAt: Date.now(),
      };
      writeMaterialProjectorState(payload);
    },
    [selectedMaterial, course, selectedBatchId, trainingDay, slides]
  );

  // Keep projector synced whenever slide, material, or batch changes while projecting
  useEffect(() => {
    if (isProjecting && selectedMaterial && course) {
      publishProjectorState(true, safeSlideIndex);
    }
  }, [isProjecting, selectedMaterial, course, safeSlideIndex, publishProjectorState]);

  const handleRunOnProjector = () => {
    if (!selectedMaterial) {
      toast.warning('Select a study material first.');
      return;
    }
    setIsProjecting(true);
    publishProjectorState(true, safeSlideIndex);
    window.open(
      '/lms/initial-training/material-projector',
      'dojo-material-projector',
      'noopener,noreferrer'
    );
    toast.success(
      `Projecting "${selectedMaterial.title}" on classroom projector.`
    );
  };

  const handleStopProjection = () => {
    setIsProjecting(false);
    publishProjectorState(false, safeSlideIndex);
    toast.info('Material projection stopped.');
  };

  const handleStepSlide = useCallback(
    (delta: number) => {
      if (slides.length === 0) return;
      setCurrentSlideIndex((prev) =>
        Math.max(0, Math.min(slides.length - 1, prev + delta))
      );
    },
    [slides.length]
  );

  // Keyboard shortcuts when fullscreen overlay is open
  useEffect(() => {
    if (!isFullscreenOverlay) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreenOverlay(false);
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        handleStepSlide(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepSlide(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreenOverlay, handleStepSlide]);

  return (
    <div className="space-y-4">
      {/* Slim Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-bold text-navy-900">
            {course?.title ?? `Day ${trainingDay} Study Material`}
          </h2>
          {isProjecting && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <Radio className="h-3 w-3 animate-pulse" />
              Projecting
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select Training Batch"
            value={selectedBatchId}
            onChange={(e) => onSelectBatchId(e.target.value)}
            className="h-8.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:outline-none"
          >
            {batchIds.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => navigate('/lms/courses-papers')}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Manage
          </button>

          <button
            type="button"
            onClick={onProceedToTest}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 text-xs font-semibold text-white transition hover:bg-navy-800"
          >
            <span>Next: Test</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Split View: Materials List + Projector Preview */}
      {materials.length === 0 ? (
        <div className="dojo-card rounded-2xl p-10 text-center">
          <BookOpen className="mx-auto mb-2.5 h-9 w-9 text-slate-300" />
          <h3 className="text-sm font-bold text-navy-900">
            No materials added for Day {trainingDay}
          </h3>
          <button
            type="button"
            onClick={() => navigate('/lms/courses-papers')}
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Add Material
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Column: Course Materials List */}
          <div className="dojo-card rounded-2xl p-4 lg:col-span-4">
            <h3 className="mb-3 px-1 text-xs font-bold uppercase tracking-wider text-slate-500">
              Materials ({materials.length})
            </h3>

            <div className="space-y-2">
              {materials.map((mat) => {
                const isSelected = mat.id === selectedMaterial?.id;
                const { icon: TypeIcon, badge } = getMaterialBadgeStyle(
                  mat.type
                );
                return (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => {
                      setSelectedMaterialId(mat.id);
                      setCurrentSlideIndex(0);
                    }}
                    className={cn(
                      'w-full cursor-pointer rounded-xl border p-3 text-left transition-all',
                      isSelected
                        ? 'border-navy-900 bg-navy-900/5 shadow-2xs'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold',
                          badge
                        )}
                      >
                        <TypeIcon className="h-3 w-3" />
                        {mat.type}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400">
                        {mat.sizeLabel}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm font-bold text-navy-900">
                      {mat.title}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500">
                      {mat.fileName}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Projector Preview & Controls */}
          <div className="dojo-card flex flex-col rounded-2xl p-4 lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-navy-900">
                {selectedMaterial?.title}
              </h3>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsFullscreenOverlay(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 transition hover:bg-slate-50"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Fullscreen
                </button>

                {isProjecting && (
                  <button
                    type="button"
                    onClick={handleStopProjection}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    Stop
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleRunOnProjector}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700"
                >
                  <Monitor className="h-3.5 w-3.5" />
                  Run on Projector
                </button>
              </div>
            </div>

            {/* Slide Stage Preview */}
            {currentSlide && (
              <div className="flex flex-1 flex-col justify-between rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-6 text-white shadow-inner">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/40 bg-brand-600/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-red-200">
                    <Presentation className="h-3.5 w-3.5" />
                    Slide {currentSlide.slideNumber} / {slides.length}
                  </span>

                  <h4 className="mt-3 text-xl font-extrabold leading-snug text-white sm:text-2xl">
                    {currentSlide.heading}
                  </h4>
                  <p className="mt-1 text-xs font-medium text-slate-300">
                    {currentSlide.subtitle}
                  </p>

                  <ul className="mt-4 space-y-2">
                    {currentSlide.keyPoints.map((pt, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl border border-slate-700/70 bg-slate-800/60 px-4 py-2.5 text-xs leading-relaxed text-slate-100 sm:text-sm"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Slide Navigation Footer */}
                <div className="mt-5 flex items-center justify-between border-t border-slate-700/80 pt-3.5">
                  <button
                    type="button"
                    disabled={safeSlideIndex === 0}
                    onClick={() => handleStepSlide(-1)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>

                  <div className="flex items-center gap-1.5">
                    {slides.map((s, idx) => (
                      <button
                        key={s.slideNumber}
                        type="button"
                        aria-label={`Go to slide ${s.slideNumber}`}
                        onClick={() => setCurrentSlideIndex(idx)}
                        className={cn(
                          'h-2 cursor-pointer rounded-full transition-all',
                          idx === safeSlideIndex
                            ? 'w-6 bg-brand-600'
                            : 'w-2 bg-slate-600 hover:bg-slate-400'
                        )}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={safeSlideIndex >= slides.length - 1}
                    onClick={() => handleStepSlide(1)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* In-App Fullscreen Projector Overlay */}
      {isFullscreenOverlay && currentSlide && selectedMaterial && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-white">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-8 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Batch {selectedBatchId} · Day {trainingDay} Material Study ·{' '}
                {selectedMaterial.fileName}
              </p>
              <h2 className="text-lg font-bold text-white">
                {selectedMaterial.title}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-bold">
                Slide {safeSlideIndex + 1} / {slides.length}
              </span>
              <button
                type="button"
                onClick={() => setIsFullscreenOverlay(false)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
              >
                <X className="h-4 w-4" />
                Exit Fullscreen (Esc)
              </button>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-8 py-10">
            <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-10 shadow-2xl sm:p-14">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/40 bg-brand-600/20 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-red-200">
                <Presentation className="h-4 w-4" />
                Day {trainingDay} · Slide {currentSlide.slideNumber} of{' '}
                {slides.length}
              </span>
              <h3 className="mt-5 text-3xl font-extrabold leading-tight text-white sm:text-5xl">
                {currentSlide.heading}
              </h3>
              <p className="mt-3 text-lg text-slate-300 sm:text-xl">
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
                  <span className="text-base font-bold sm:text-lg">
                    {currentSlide.callout}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-800 bg-slate-900 px-8 py-4">
            <p className="text-xs text-slate-400">
              Use <span className="font-semibold text-white">← / →</span> to
              change slides · <span className="font-semibold text-white">Esc</span>{' '}
              to exit
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeSlideIndex === 0}
                onClick={() => handleStepSlide(-1)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                disabled={safeSlideIndex >= slides.length - 1}
                onClick={() => handleStepSlide(1)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next Slide
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
