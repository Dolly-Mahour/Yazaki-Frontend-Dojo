import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Cpu,
  Monitor,
  Play,
  Radio,
  RefreshCw,
  Search,
  Square,
  Unlink,
  Usb,
  Users,
  Wand2,
  Wifi,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import {
  DAY1_QUESTION_POOL_50,
  pickShuffledQuestions,
  PROJECTOR_STORAGE_KEY,
} from '../mockData';
import type {
  InitialTrainee,
  ProjectorState,
  QuestionItem,
  RemotePairingRecord,
  TestConfigItem,
  TrainingDayNumber,
} from '../types';
import { StatusBadge } from './StatusBadge';

interface TestManagementTabProps {
  trainees: InitialTrainee[];
  testConfigs: TestConfigItem[];
  remotePairings: RemotePairingRecord[];
  day1QuestionPool?: QuestionItem[];
  assessmentTitle?: string;
  questionCount?: number;
  batchIds: string[];
  initialBatchId: string;
  initialDay: TrainingDayNumber;
  initialSubSection?: 'pairing' | 'live';
  hideSubSectionTabs?: boolean;
  onSelectBatchId?: (batchId: string) => void;
  onNavigateToLiveTest?: (batchId: string) => void;
  onNavigateToPairing?: () => void;
  onUpdateRemotePairings: (
    updater: (prev: RemotePairingRecord[]) => RemotePairingRecord[]
  ) => void;
  onCompleteLiveTest: (params: {
    batchId: string;
    trainingDay: TrainingDayNumber;
    testName: string;
    totalQuestions: number;
    responsesByTrainee: Record<string, Record<number, number>>;
    servedQuestions?: QuestionItem[];
  }) => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;
const FIXED_ASSESSMENT_NAME = 'Aptitude & Introduction Assessment';
const TOTAL_RECEIVER_REMOTES = 120;
const REMOTES_PER_PAGE = 15;

interface DetectedHardwareRemote {
  slot: number;
  hardwareId: string;
  remoteCode: string;
  signalStrength: 'Strong' | 'Good';
  batteryPct: number;
}

const ALL_120_HARDWARE_REMOTES: DetectedHardwareRemote[] = Array.from(
  { length: TOTAL_RECEIVER_REMOTES },
  (_, idx) => {
    const slot = idx + 1;
    const padded3 = String(slot).padStart(3, '0');
    const padded4 = String(slot).padStart(4, '0');
    return {
      slot,
      hardwareId: `HW-YZK-${padded4}`,
      remoteCode: `REM-${padded3}`,
      signalStrength: slot % 7 === 0 ? 'Good' : 'Strong',
      batteryPct: 86 + ((slot * 7) % 15),
    };
  }
);

export function TestManagementTab({
  trainees,
  testConfigs,
  remotePairings,
  day1QuestionPool = DAY1_QUESTION_POOL_50,
  assessmentTitle,
  questionCount,
  batchIds,
  initialBatchId,
  initialDay,
  initialSubSection = 'live',
  hideSubSectionTabs = false,
  onSelectBatchId,
  onNavigateToLiveTest,
  onNavigateToPairing,
  onUpdateRemotePairings,
  onCompleteLiveTest,
}: TestManagementTabProps) {
  const [subSection, setSubSection] = useState<'pairing' | 'live'>(
    initialSubSection
  );

  useEffect(() => {
    setSubSection(initialSubSection);
  }, [initialSubSection]);

  // Receiver & 120-Remote Detection state
  const [receiverStatus, setReceiverStatus] = useState<
    'disconnected' | 'scanning' | 'connected'
  >('disconnected');
  const [detectedRemotes, setDetectedRemotes] = useState<
    DetectedHardwareRemote[]
  >([]);
  const [remoteSearch, setRemoteSearch] = useState('');
  const [mappingFilter, setMappingFilter] = useState<
    'all' | 'mapped' | 'unmapped'
  >('all');
  const [remotePage, setRemotePage] = useState(1);

  // Live Test Console state
  const [liveBatchId, setLiveBatchId] = useState<string>(initialBatchId);
  const liveDay: TrainingDayNumber = initialDay;
  const effectiveAssessmentName = assessmentTitle ?? FIXED_ASSESSMENT_NAME;
  const [testRunning, setTestRunning] = useState<boolean>(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);

  // Map: traineeId -> { [questionIdx]: selectedOptionIndex }
  // Prevents duplicate/multiple submissions per question & persists across remote replacement!
  const [savedResponses, setSavedResponses] = useState<
    Record<string, Record<number, number>>
  >({});

  useEffect(() => {
    setLiveBatchId(initialBatchId);
  }, [initialBatchId]);

  const activeConfig = useMemo(
    () =>
      testConfigs.find((c) => c.trainingDay === liveDay) ?? testConfigs[0],
    [testConfigs, liveDay]
  );

  const totalQuestions = Math.min(
    questionCount ?? activeConfig?.totalQuestions ?? 25,
    Math.max(1, day1QuestionPool.length)
  );
  const [shuffledQuestions, setShuffledQuestions] = useState<QuestionItem[]>(() =>
    pickShuffledQuestions(day1QuestionPool, totalQuestions)
  );
  const [shuffleSessionCount, setShuffleSessionCount] = useState<number>(1);

  useEffect(() => {
    setShuffledQuestions(pickShuffledQuestions(day1QuestionPool, totalQuestions));
    setCurrentQuestionIdx(0);
    setTestRunning(false);
    setSavedResponses({});
  }, [day1QuestionPool, totalQuestions, liveDay, effectiveAssessmentName]);

  const activeQuestions = shuffledQuestions;
  const currentQuestion =
    activeQuestions[currentQuestionIdx] ?? activeQuestions[0];

  const batchTrainees = useMemo(
    () =>
      trainees
        .filter(
          (t) => t.batchId === liveBatchId && t.overallStatus !== 'Terminated'
        )
        .sort((a, b) =>
          a.traineeId.localeCompare(b.traineeId, undefined, {
            numeric: true,
            sensitivity: 'base',
          })
        ),
    [trainees, liveBatchId]
  );

  // Sync live state to localStorage for Projector Display route (strictly no answers/scores)
  useEffect(() => {
    if (!currentQuestion) return;
    const remoteStatuses = batchTrainees
      .map((t) => {
        const pairing = remotePairings.find((p) => p.traineeId === t.traineeId);
        if (!pairing?.remoteId) return null;
        return {
          remoteId: pairing.remoteId,
          answered: savedResponses[t.traineeId]?.[currentQuestionIdx] !== undefined,
        };
      })
      .filter((item): item is { remoteId: string; answered: boolean } =>
        Boolean(item)
      );

    const payload: ProjectorState = {
      isActive: testRunning,
      testName: effectiveAssessmentName,
      batchId: liveBatchId,
      trainingDay: liveDay,
      currentQuestionIndex: currentQuestionIdx,
      totalQuestions: activeQuestions.length,
      questionPrompt: currentQuestion.prompt,
      options: currentQuestion.options,
      remoteStatuses,
    };
    try {
      window.localStorage.setItem(
        PROJECTOR_STORAGE_KEY,
        JSON.stringify(payload)
      );
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [
    testRunning,
    activeConfig,
    liveBatchId,
    liveDay,
    currentQuestionIdx,
    activeQuestions.length,
    currentQuestion,
    batchTrainees,
    remotePairings,
    savedResponses,
  ]);

  const responsesReceivedForCurrent = useMemo(
    () =>
      batchTrainees.filter(
        (t) => savedResponses[t.traineeId]?.[currentQuestionIdx] !== undefined
      ).length,
    [batchTrainees, savedResponses, currentQuestionIdx]
  );

  const responsesPendingForCurrent = Math.max(
    0,
    batchTrainees.length - responsesReceivedForCurrent
  );

  const assignSequentialRemotes = (
    remotesList: DetectedHardwareRemote[],
    targetBatchId: string,
    orderedTrainees: InitialTrainee[]
  ) => {
    const sortedRemotes = [...remotesList].sort((a, b) => a.slot - b.slot);
    const pairsToAssign = Math.min(orderedTrainees.length, sortedRemotes.length);

    onUpdateRemotePairings((prev) => {
      // Remove previous pairings for this batch so 1st trainee always maps to Remote 001, 2nd to 002, etc.
      const otherBatches = prev.filter((p) => p.batchId !== targetBatchId);
      const sequentialPairings: RemotePairingRecord[] = [];
      for (let i = 0; i < pairsToAssign; i++) {
        const trainee = orderedTrainees[i];
        const remote = sortedRemotes[i];
        sequentialPairings.push({
          id: `rp-${trainee.traineeId}-${Date.now()}-${i}`,
          traineeId: trainee.traineeId,
          traineeName: trainee.name,
          batchId: targetBatchId,
          remoteId: remote.hardwareId,
          pairingStatus: 'Paired',
          lastConnectionStatus: `Online · Signal ${remote.signalStrength}`,
        });
      }
      return [...sequentialPairings, ...otherBatches];
    });

    return pairsToAssign;
  };

  const handleConnectAndDetectRemotes = () => {
    setReceiverStatus('scanning');
    setRemotePage(1);
    window.setTimeout(() => {
      setDetectedRemotes(ALL_120_HARDWARE_REMOTES);
      setReceiverStatus('connected');
      const pairedCount = assignSequentialRemotes(
        ALL_120_HARDWARE_REMOTES,
        liveBatchId,
        batchTrainees
      );
      toast.success(
        `Receiver connected — ${TOTAL_RECEIVER_REMOTES} remotes detected and ${pairedCount} trainee(s) paired sequentially (001 → REM-001, 002 → REM-002...).`
      );
    }, 500);
  };

  // Lookup maps for the currently selected active batch
  const batchPairings = useMemo(
    () => remotePairings.filter((p) => p.batchId === liveBatchId && p.remoteId),
    [remotePairings, liveBatchId]
  );

  // Map remote hardwareId (or legacy remoteCode) -> RemotePairingRecord
  const remoteToPairingMap = useMemo(() => {
    const map = new Map<string, RemotePairingRecord>();
    for (const rp of batchPairings) {
      if (rp.remoteId) {
        map.set(rp.remoteId, rp);
      }
    }
    return map;
  }, [batchPairings]);

  // Map traineeId -> hardwareId/remoteId for quick duplicate prevention
  const traineeToRemoteMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const rp of batchPairings) {
      if (rp.remoteId) {
        map.set(rp.traineeId, rp.remoteId);
      }
    }
    return map;
  }, [batchPairings]);

  const handleMapRemoteToTrainee = (
    remote: DetectedHardwareRemote,
    traineeId: string
  ) => {
    if (!traineeId) {
      // Unmap this hardware remote
      onUpdateRemotePairings((prev) =>
        prev.map((p) =>
          p.remoteId === remote.hardwareId || p.remoteId === remote.remoteCode
            ? {
                ...p,
                remoteId: null,
                pairingStatus: 'Not Paired',
                lastConnectionStatus: 'Unmapped',
              }
            : p
        )
      );
      toast.info(`Unmapped hardware remote ${remote.hardwareId}.`);
      return;
    }

    const trainee = batchTrainees.find((t) => t.traineeId === traineeId);
    if (!trainee) return;

    onUpdateRemotePairings((prev) => {
      // Clear any previous student mapped to this exact hardwareId
      const cleaned = prev.map((p) =>
        p.remoteId === remote.hardwareId || p.remoteId === remote.remoteCode
          ? {
              ...p,
              remoteId: null,
              pairingStatus: 'Not Paired' as const,
              lastConnectionStatus: 'Reassigned',
            }
          : p
      );

      const existingIdx = cleaned.findIndex(
        (p) => p.traineeId === trainee.traineeId
      );
      if (existingIdx >= 0) {
        return cleaned.map((p, idx) =>
          idx === existingIdx
            ? {
                ...p,
                batchId: liveBatchId,
                remoteId: remote.hardwareId,
                pairingStatus: 'Paired',
                lastConnectionStatus: `Online · Signal ${remote.signalStrength}`,
              }
            : p
        );
      }

      return [
        {
          id: `rp-${trainee.traineeId}-${Date.now()}`,
          traineeId: trainee.traineeId,
          traineeName: trainee.name,
          batchId: liveBatchId,
          remoteId: remote.hardwareId,
          pairingStatus: 'Paired',
          lastConnectionStatus: `Online · Signal ${remote.signalStrength}`,
        },
        ...cleaned,
      ];
    });

    toast.success(
      `Mapped ${remote.hardwareId} → ${trainee.name} (${trainee.traineeId}).`
    );
  };

  const handleAutoMapBatch = () => {
    if (detectedRemotes.length === 0) {
      toast.warning('Connect receiver and detect remotes first.');
      return;
    }
    if (batchTrainees.length === 0) {
      toast.info(`No eligible trainees found in ${liveBatchId}.`);
      return;
    }

    const pairsToAssign = assignSequentialRemotes(
      detectedRemotes,
      liveBatchId,
      batchTrainees
    );

    toast.success(
      `Paired ${pairsToAssign} trainee(s) in ${liveBatchId} in ascending ID order (1st Trainee → REM-001, 2nd → REM-002...).`
    );
  };

  const filteredDetectedRemotes = useMemo(() => {
    const q = remoteSearch.trim().toLowerCase();
    return detectedRemotes.filter((remote) => {
      const mapped =
        remoteToPairingMap.get(remote.hardwareId) ??
        remoteToPairingMap.get(remote.remoteCode);
      if (mappingFilter === 'mapped' && !mapped) return false;
      if (mappingFilter === 'unmapped' && mapped) return false;
      if (!q) return true;
      return (
        remote.hardwareId.toLowerCase().includes(q) ||
        remote.remoteCode.toLowerCase().includes(q) ||
        (mapped?.traineeName.toLowerCase().includes(q) ?? false) ||
        (mapped?.traineeId.toLowerCase().includes(q) ?? false)
      );
    });
  }, [detectedRemotes, remoteToPairingMap, mappingFilter, remoteSearch]);

  const totalRemotePages = Math.max(
    1,
    Math.ceil(filteredDetectedRemotes.length / REMOTES_PER_PAGE)
  );
  const safeRemotePage = Math.min(remotePage, totalRemotePages);
  const paginatedDetectedRemotes = useMemo(() => {
    const start = (safeRemotePage - 1) * REMOTES_PER_PAGE;
    return filteredDetectedRemotes.slice(start, start + REMOTES_PER_PAGE);
  }, [filteredDetectedRemotes, safeRemotePage]);

  const mappedStudentsCount = useMemo(
    () =>
      batchTrainees.filter((t) => traineeToRemoteMap.has(t.traineeId)).length,
    [batchTrainees, traineeToRemoteMap]
  );

  const allStudentsAssigned =
    batchTrainees.length > 0 && mappedStudentsCount >= batchTrainees.length;

  // Determine the batch with paired remotes for Conduct Aptitude Test (25Q)
  const pairedBatchId = useMemo(() => {
    if (batchPairings.length > 0) return liveBatchId;
    const anyPaired = remotePairings.find((p) => Boolean(p.remoteId));
    return anyPaired?.batchId ?? null;
  }, [batchPairings.length, liveBatchId, remotePairings]);

  const hasPairedRemotes = Boolean(pairedBatchId);

  useEffect(() => {
    if (
      subSection === 'live' &&
      pairedBatchId &&
      pairedBatchId !== liveBatchId
    ) {
      setLiveBatchId(pairedBatchId);
      onSelectBatchId?.(pairedBatchId);
    }
  }, [subSection, pairedBatchId, liveBatchId, onSelectBatchId]);

  const handleSimulateRemoteResponse = (
    traineeId: string,
    optionIdx: number
  ) => {
    if (!testRunning) {
      toast.warning('Click "Start Test" before recording remote responses.');
      return;
    }

    // Rule: Do not allow multiple submissions for one question / prevent duplicate records
    if (savedResponses[traineeId]?.[currentQuestionIdx] !== undefined) {
      toast.warning(
        `Response already locked for ${traineeId} on Question ${currentQuestionIdx + 1}. Duplicate submission blocked.`
      );
      return;
    }

    setSavedResponses((prev) => ({
      ...prev,
      [traineeId]: {
        ...(prev[traineeId] ?? {}),
        [currentQuestionIdx]: optionIdx,
      },
    }));
  };

  const handleEndTest = () => {
    setTestRunning(false);
    onCompleteLiveTest({
      batchId: liveBatchId,
      trainingDay: liveDay,
      testName: effectiveAssessmentName,
      totalQuestions: activeQuestions.length,
      responsesByTrainee: savedResponses,
      servedQuestions: activeQuestions,
    });
    toast.success('Test ended and results recorded in Results & Approval.');
  };

  const handleOpenProjectorWindow = () => {
    window.open('/lms/initial-training/projector', '_blank');
  };

  return (
    <div className="space-y-5">
      {/* Sub-Section Switcher (hidden when parent already provides top tabs) */}
      {!hideSubSectionTabs && (
        <div className="dojo-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'pairing' as const, label: 'A. Remote Pairing', icon: Radio },
              { id: 'live' as const, label: 'B. Live Test Console & Projector', icon: Monitor },
            ].map((item) => {
              const Icon = item.icon;
              const active = subSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSubSection(item.id)}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all',
                    active
                      ? 'bg-navy-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Monitor className="h-3.5 w-3.5 text-brand-600" />}
            onClick={handleOpenProjectorWindow}
          >
            Open Projector Display
          </Button>
        </div>
      )}

      {/* A. REMOTE PAIRING (6-Step Hardware Receiver & Student Mapping Flow) */}
      {subSection === 'pairing' && (
        <div className="space-y-4">
          {/* Stepper + Batch Selection + 120-Remote Receiver Detection Card */}
          <div className="dojo-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
              <h2 className="text-sm font-bold text-navy-900">
                Wireless Remote Receiver &amp; Student Mapping
              </h2>

              {/* Receiver Status Pill */}
              <div
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold',
                  receiverStatus === 'connected'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : receiverStatus === 'scanning'
                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                )}
              >
                <span
                  className={cn(
                    'h-2 w-2 rounded-full',
                    receiverStatus === 'connected'
                      ? 'bg-emerald-500'
                      : receiverStatus === 'scanning'
                        ? 'animate-pulse bg-amber-500'
                        : 'bg-slate-400'
                  )}
                />
                {receiverStatus === 'connected'
                  ? `Receiver Connected · ${detectedRemotes.length} Remotes Online`
                  : receiverStatus === 'scanning'
                    ? 'Scanning 120 RF Channels...'
                    : 'Receiver Disconnected'}
              </div>
            </div>

            {/* 3-Step Visual Workflow Strip */}
            <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
              {/* Step 1: Select Active DOJO Batch */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[10px] font-bold text-white">
                    1
                  </span>
                  <span className="text-xs font-bold text-navy-900">
                    Select Active DOJO Batch
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <select
                    aria-label="Select Active DOJO Batch"
                    value={liveBatchId}
                    onChange={(e) => {
                      setLiveBatchId(e.target.value);
                      onSelectBatchId?.(e.target.value);
                      setRemotePage(1);
                    }}
                    className="h-9 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-navy-900 focus:border-navy-800 focus:outline-none"
                  >
                    {batchIds.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-600">
                    <Users className="h-3.5 w-3.5 text-brand-600" />
                    {batchTrainees.length} Students
                  </span>
                </div>
              </div>

              {/* Step 2: Connect 120 Remotes & Detect */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white',
                      receiverStatus === 'connected'
                        ? 'bg-emerald-600'
                        : 'bg-navy-900'
                    )}
                  >
                    2
                  </span>
                  <span className="text-xs font-bold text-navy-900">
                    Connect Receiver &amp; Detect ({TOTAL_RECEIVER_REMOTES}{' '}
                    Remotes)
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <Button
                    variant={receiverStatus === 'connected' ? 'secondary' : 'navy'}
                    size="sm"
                    disabled={receiverStatus === 'scanning'}
                    leftIcon={
                      receiverStatus === 'connected' ? (
                        <RefreshCw className="h-3.5 w-3.5" />
                      ) : (
                        <Usb className="h-3.5 w-3.5" />
                      )
                    }
                    onClick={handleConnectAndDetectRemotes}
                  >
                    {receiverStatus === 'scanning'
                      ? 'Detecting Remotes...'
                      : receiverStatus === 'connected'
                        ? 'Re-Scan 120 Remotes'
                        : 'Connect & Detect 120 Remotes'}
                  </Button>
                </div>
              </div>

              {/* Step 3: Map Detected Hardware IDs to Students */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white',
                      mappedStudentsCount > 0 ? 'bg-emerald-600' : 'bg-navy-900'
                    )}
                  >
                    3
                  </span>
                  <span className="text-xs font-bold text-navy-900">
                    Map Hardware IDs to Students
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <span className="rounded-md bg-emerald-50 px-2 py-1 text-emerald-700">
                      Mapped: {mappedStudentsCount}/{batchTrainees.length}
                    </span>
                    <span className="rounded-md bg-slate-200/70 px-2 py-1 text-slate-600">
                      Free:{' '}
                      {Math.max(0, detectedRemotes.length - mappedStudentsCount)}
                    </span>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={receiverStatus !== 'connected'}
                    leftIcon={<Wand2 className="h-3.5 w-3.5 text-brand-600" />}
                    onClick={handleAutoMapBatch}
                  >
                    Auto-Map Batch
                  </Button>
                </div>
              </div>
            </div>

            {/* Ready Banner: Show Select QP & Start Test once all students have remotes assigned */}
            {allStudentsAssigned && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-emerald-950">
                      All {batchTrainees.length} students in {liveBatchId} have
                      remotes assigned!
                    </p>
                    <p className="text-[11px] text-emerald-800/80">
                      Proceed to Conduct Aptitude Test (25Q) to start the{' '}
                      {effectiveAssessmentName}.
                    </p>
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  onClick={() => {
                    onSelectBatchId?.(liveBatchId);
                    if (onNavigateToLiveTest) {
                      onNavigateToLiveTest(liveBatchId);
                    } else {
                      setSubSection('live');
                    }
                  }}
                >
                  Select QP &amp; Start Test
                </Button>
              </div>
            )}
          </div>

          {/* Detected Remotes Table */}
          <div className="dojo-card overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-navy-900">
                  <Cpu className="h-4 w-4" />
                </div>
                <h3 className="text-xs font-bold text-navy-900">
                  Detected Hardware Remotes ({detectedRemotes.length})
                </h3>
              </div>

              {receiverStatus === 'connected' && (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={remoteSearch}
                      onChange={(e) => {
                        setRemoteSearch(e.target.value);
                        setRemotePage(1);
                      }}
                      placeholder="Search Hardware ID or Student..."
                      className="h-8 w-56 rounded-full border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-navy-900 focus:border-navy-800 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="inline-flex rounded-full border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-semibold">
                    {(
                      [
                        { id: 'all', label: `All (${detectedRemotes.length})` },
                        { id: 'mapped', label: `Mapped (${mappedStudentsCount})` },
                        {
                          id: 'unmapped',
                          label: `Unmapped (${Math.max(0, detectedRemotes.length - mappedStudentsCount)})`,
                        },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setMappingFilter(f.id);
                          setRemotePage(1);
                        }}
                        className={cn(
                          'cursor-pointer rounded-full px-2.5 py-1 transition-all',
                          mappingFilter === f.id
                            ? 'bg-white text-navy-900 shadow-2xs'
                            : 'text-slate-500 hover:text-navy-900'
                        )}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {receiverStatus !== 'connected' ? (
              <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-navy-900">
                  <Radio
                    className={cn(
                      'h-5 w-5',
                      receiverStatus === 'scanning' && 'animate-spin text-brand-600'
                    )}
                  />
                </div>
                <p className="mt-3 text-sm font-bold text-navy-900">
                  {receiverStatus === 'scanning'
                    ? 'Detecting all 120 wireless remotes...'
                    : 'No Remotes Detected Yet'}
                </p>
                <p className="mt-1 max-w-md text-xs text-slate-500">
                  Connect the RF receiver to detect and map remotes for{' '}
                  <strong>{liveBatchId}</strong>.
                </p>
                {receiverStatus === 'disconnected' && (
                  <Button
                    variant="navy"
                    size="sm"
                    className="mt-4"
                    leftIcon={<Usb className="h-3.5 w-3.5" />}
                    onClick={handleConnectAndDetectRemotes}
                  >
                    Connect &amp; Detect 120 Remotes
                  </Button>
                )}
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-3">Slot #</th>
                        <th className="px-4 py-3">Hardware ID</th>
                        <th className="px-4 py-3">Remote Code</th>
                        <th className="px-4 py-3">Receiver Signal</th>
                        <th className="px-4 py-3">
                          Map to Student ({liveBatchId})
                        </th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedDetectedRemotes.map((remote) => {
                        const mappedRecord =
                          remoteToPairingMap.get(remote.hardwareId) ??
                          remoteToPairingMap.get(remote.remoteCode);

                        return (
                          <tr
                            key={remote.hardwareId}
                            className={cn(
                              'transition-colors hover:bg-slate-50/80',
                              mappedRecord && 'bg-emerald-50/20'
                            )}
                          >
                            <td className="px-4 py-2.5 font-mono text-slate-500">
                              #{String(remote.slot).padStart(3, '0')}
                            </td>
                            <td className="px-4 py-2.5">
                              <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold text-navy-900">
                                <Cpu className="h-3 w-3 text-brand-600" />
                                {remote.hardwareId}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 font-mono font-semibold text-slate-600">
                              {remote.remoteCode}
                            </td>
                            <td className="px-4 py-2.5">
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                                <Wifi className="h-3.5 w-3.5" />
                                {remote.signalStrength} · {remote.batteryPct}%
                              </span>
                            </td>
                            <td className="px-4 py-2.5">
                              <select
                                aria-label={`Map ${remote.hardwareId} to student`}
                                value={mappedRecord?.traineeId ?? ''}
                                onChange={(e) =>
                                  handleMapRemoteToTrainee(
                                    remote,
                                    e.target.value
                                  )
                                }
                                className={cn(
                                  'h-8 w-full max-w-[260px] rounded-lg border px-2.5 text-xs font-medium focus:border-navy-800 focus:outline-none',
                                  mappedRecord
                                    ? 'border-emerald-200 bg-emerald-50/60 font-semibold text-navy-900'
                                    : 'border-slate-200 bg-white text-slate-600'
                                )}
                              >
                                <option value="">— Unassigned —</option>
                                {batchTrainees.map((t) => {
                                  const existingRemote =
                                    traineeToRemoteMap.get(t.traineeId);
                                  const mappedElsewhere =
                                    Boolean(existingRemote) &&
                                    existingRemote !== remote.hardwareId &&
                                    existingRemote !== remote.remoteCode;
                                  return (
                                    <option
                                      key={t.traineeId}
                                      value={t.traineeId}
                                    >
                                      {t.name} ({t.traineeId})
                                      {mappedElsewhere
                                        ? ` [Mapped: ${existingRemote}]`
                                        : ''}
                                    </option>
                                  );
                                })}
                              </select>
                            </td>
                            <td className="px-4 py-2.5">
                              <StatusBadge
                                status={
                                  mappedRecord ? 'Paired' : 'Not Paired'
                                }
                              />
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              {mappedRecord ? (
                                <Button
                                  variant="danger"
                                  size="sm"
                                  leftIcon={<Unlink className="h-3 w-3" />}
                                  onClick={() =>
                                    handleMapRemoteToTrainee(remote, '')
                                  }
                                >
                                  Unmap
                                </Button>
                              ) : (
                                <span className="text-[11px] text-slate-400">
                                  Ready
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-600">
                  <span>
                    Showing{' '}
                    <strong>
                      {filteredDetectedRemotes.length === 0
                        ? 0
                        : (safeRemotePage - 1) * REMOTES_PER_PAGE + 1}
                    </strong>
                    –
                    <strong>
                      {Math.min(
                        safeRemotePage * REMOTES_PER_PAGE,
                        filteredDetectedRemotes.length
                      )}
                    </strong>{' '}
                    of <strong>{filteredDetectedRemotes.length}</strong>{' '}
                    detected remotes
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={safeRemotePage <= 1}
                      leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
                      onClick={() =>
                        setRemotePage((p) => Math.max(1, p - 1))
                      }
                    >
                      Prev
                    </Button>
                    <span className="px-2 font-semibold text-navy-900">
                      Page {safeRemotePage} / {totalRemotePages}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={safeRemotePage >= totalRemotePages}
                      rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
                      onClick={() =>
                        setRemotePage((p) =>
                          Math.min(totalRemotePages, p + 1)
                        )
                      }
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* C. LIVE TEST CONSOLE */}
      {subSection === 'live' && !hasPairedRemotes && (
        <div className="dojo-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
            <Radio className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-navy-900">
            No batch remotes are paired yet
          </h3>
          <p className="mt-1.5 max-w-md text-xs text-slate-500">
            Pair remotes for a batch before starting{' '}
            <strong>{effectiveAssessmentName}</strong>.
          </p>
          <Button
            variant="navy"
            size="sm"
            className="mt-5"
            leftIcon={<Radio className="h-3.5 w-3.5" />}
            onClick={() => {
              if (onNavigateToPairing) {
                onNavigateToPairing();
              } else {
                setSubSection('pairing');
              }
            }}
          >
            Go to Remote Connection
          </Button>
        </div>
      )}

      {subSection === 'live' && hasPairedRemotes && (
        <div className="space-y-5">
          {/* Console Top Status Bar */}
          <div className="dojo-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs font-bold text-navy-900">
                  <Users className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Paired Batch: {liveBatchId}</span>
                  <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    {mappedStudentsCount}/{batchTrainees.length} Paired
                  </span>
                </div>

                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-navy-900">
                  <ClipboardCheck className="h-3.5 w-3.5 text-brand-600" />
                  <span>
                    {effectiveAssessmentName} ({activeQuestions.length} MCQs)
                  </span>
                </div>

                <StatusBadge status={testRunning ? 'Active' : 'Draft'} />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {hideSubSectionTabs && (
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Monitor className="h-3.5 w-3.5 text-brand-600" />}
                    onClick={handleOpenProjectorWindow}
                  >
                    Open Projector Display
                  </Button>
                )}
                {!testRunning ? (
                  <Button
                    variant="navy"
                    size="sm"
                    leftIcon={<Play className="h-3.5 w-3.5" />}
                    onClick={() => {
                      const freshlyShuffled = pickShuffledQuestions(
                        day1QuestionPool,
                        totalQuestions
                      );
                      setShuffledQuestions(freshlyShuffled);
                      setShuffleSessionCount((c) => c + 1);
                      setCurrentQuestionIdx(0);
                      setSavedResponses({});
                      setTestRunning(true);
                      toast.success(
                        `Live test started — ${freshlyShuffled.length} questions freshly shuffled from ${day1QuestionPool.length}-question pool (Set #${shuffleSessionCount + 1}).`
                      );
                    }}
                  >
                    Start Test
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Square className="h-3.5 w-3.5" />}
                    onClick={handleEndTest}
                  >
                    End Test
                  </Button>
                )}
              </div>
            </div>

            {/* Live Metrics Strip */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Test Name
                </p>
                <p className="mt-0.5 truncate text-xs font-bold text-navy-900">
                  {effectiveAssessmentName}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Question
                </p>
                <p className="mt-0.5 text-sm font-bold text-navy-900">
                  {currentQuestionIdx + 1} / {activeQuestions.length}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Total Trainees
                </p>
                <p className="mt-0.5 text-sm font-bold text-navy-900">
                  {batchTrainees.length}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50/70 p-3">
                <p className="text-[10px] font-semibold uppercase text-emerald-700">
                  Responses Received
                </p>
                <p className="mt-0.5 text-sm font-bold text-emerald-800">
                  {responsesReceivedForCurrent}
                </p>
              </div>
              <div className="rounded-xl bg-orange-50/70 p-3">
                <p className="text-[10px] font-semibold uppercase text-orange-700">
                  Responses Pending
                </p>
                <p className="mt-0.5 text-sm font-bold text-orange-800">
                  {responsesPendingForCurrent}
                </p>
              </div>
            </div>
          </div>

          {/* Question + Live Remote Monitor */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Current Question Card */}
            <div className="dojo-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-7">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                  Current Question ({currentQuestionIdx + 1} of{' '}
                  {activeQuestions.length})
                </p>
                <h3 className="mt-2 text-base font-bold leading-snug text-navy-900">
                  {currentQuestion?.prompt}
                </h3>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {currentQuestion?.options.map((opt, idx) => (
                    <div
                      key={OPTION_LABELS[idx]}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-[11px] font-bold text-white">
                        {OPTION_LABELS[idx]}
                      </span>
                      <span className="text-slate-700">{opt}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={currentQuestionIdx === 0}
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                  onClick={() =>
                    setCurrentQuestionIdx((i) => Math.max(0, i - 1))
                  }
                >
                  Previous Question
                </Button>
                <Button
                  variant="navy"
                  size="sm"
                  disabled={currentQuestionIdx >= activeQuestions.length - 1}
                  rightIcon={<ChevronRight className="h-4 w-4" />}
                  onClick={() =>
                    setCurrentQuestionIdx((i) =>
                      Math.min(activeQuestions.length - 1, i + 1)
                    )
                  }
                >
                  Next Question
                </Button>
              </div>
            </div>

            {/* Simulated Remote Response Monitor */}
            <div className="dojo-card rounded-2xl p-5 lg:col-span-5">
              <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-navy-900">
                    Trainee Remote Responses
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    One submission per question · Hidden from projector
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {batchTrainees.map((t) => {
                  const pairing = remotePairings.find(
                    (p) => p.traineeId === t.traineeId
                  );
                  const submittedOpt =
                    savedResponses[t.traineeId]?.[currentQuestionIdx];
                  const hasSubmitted = submittedOpt !== undefined;

                  return (
                    <div
                      key={t.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-navy-900">
                          {t.name}{' '}
                          <span className="font-normal text-slate-500">
                            ({t.traineeId})
                          </span>
                        </p>
                        <p className="font-mono text-[10px] text-slate-500">
                          Remote: {pairing?.remoteId ?? 'Not Paired'}
                        </p>
                      </div>

                      {hasSubmitted ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          Submitted (Locked)
                        </span>
                      ) : (
                        <div className="flex items-center gap-1">
                          {OPTION_LABELS.map((lbl, idx) => (
                            <button
                              key={lbl}
                              type="button"
                              onClick={() =>
                                handleSimulateRemoteResponse(t.traineeId, idx)
                              }
                              title={`Simulate remote press ${lbl}`}
                              className="h-7 w-7 cursor-pointer rounded-lg border border-slate-300 bg-white text-[11px] font-bold text-navy-900 transition-colors hover:bg-navy-900 hover:text-white"
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
