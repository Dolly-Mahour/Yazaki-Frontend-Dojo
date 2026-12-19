import * as Dialog from '@radix-ui/react-dialog';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Monitor,
  Play,
  Radio,
  RefreshCw,
  ScanLine,
  Settings2,
  Square,
  Unlink,
  X,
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
  batchIds: string[];
  initialBatchId: string;
  initialDay: TrainingDayNumber;
  initialSubSection?: 'config' | 'pairing' | 'live';
  onUpdateTestConfig: (
    id: string,
    updater: (c: TestConfigItem) => TestConfigItem
  ) => void;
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

export function TestManagementTab({
  trainees,
  testConfigs,
  remotePairings,
  day1QuestionPool = DAY1_QUESTION_POOL_50,
  batchIds,
  initialBatchId,
  initialDay,
  initialSubSection = 'live',
  onUpdateTestConfig,
  onUpdateRemotePairings,
  onCompleteLiveTest,
}: TestManagementTabProps) {
  const [subSection, setSubSection] = useState<'config' | 'pairing' | 'live'>(
    initialSubSection
  );

  useEffect(() => {
    setSubSection(initialSubSection);
  }, [initialSubSection]);
  const [previewConfigId, setPreviewConfigId] = useState<string | null>(null);

  // Remote Pairing form state
  const [scanTraineeInput, setScanTraineeInput] = useState('');
  const [scanRemoteInput, setScanRemoteInput] = useState('');

  // Live Test Console state
  const [liveBatchId, setLiveBatchId] = useState<string>(initialBatchId);
  const [liveDay, setLiveDay] = useState<TrainingDayNumber>(initialDay);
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

  useEffect(() => {
    setLiveDay(initialDay);
  }, [initialDay]);

  const activeConfig = useMemo(
    () =>
      testConfigs.find((c) => c.trainingDay === liveDay) ?? testConfigs[0],
    [testConfigs, liveDay]
  );

  const totalQuestions = activeConfig?.totalQuestions ?? 25;
  const [shuffledQuestions, setShuffledQuestions] = useState<QuestionItem[]>(() =>
    pickShuffledQuestions(day1QuestionPool, totalQuestions)
  );
  const [shuffleSessionCount, setShuffleSessionCount] = useState<number>(1);

  const activeQuestions = shuffledQuestions;
  const currentQuestion =
    activeQuestions[currentQuestionIdx] ?? activeQuestions[0];

  const batchTrainees = useMemo(
    () =>
      trainees.filter(
        (t) => t.batchId === liveBatchId && t.overallStatus !== 'Terminated'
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
      testName: activeConfig?.testName ?? 'DOJO Assessment',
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

  const handleConfirmPairing = () => {
    const tKey = scanTraineeInput.trim().toUpperCase();
    const rKey = scanRemoteInput.trim().toUpperCase();
    if (!tKey || !rKey) {
      toast.warning('Scan both Trainee Barcode/ID and Remote Barcode first.');
      return;
    }

    const matchedTrainee = trainees.find(
      (t) =>
        t.traineeId.toUpperCase() === tKey || t.barcode.toUpperCase() === tKey
    );
    if (!matchedTrainee) {
      toast.error(`Trainee "${tKey}" not found.`);
      return;
    }

    onUpdateRemotePairings((prev) => {
      const existing = prev.find(
        (p) => p.traineeId === matchedTrainee.traineeId
      );
      if (existing) {
        return prev.map((p) =>
          p.traineeId === matchedTrainee.traineeId
            ? {
                ...p,
                remoteId: rKey,
                pairingStatus: 'Paired',
                lastConnectionStatus: 'Online · Signal Strong',
              }
            : p
        );
      }
      return [
        {
          id: `rp-${Date.now()}`,
          traineeId: matchedTrainee.traineeId,
          traineeName: matchedTrainee.name,
          batchId: matchedTrainee.batchId,
          remoteId: rKey,
          pairingStatus: 'Paired',
          lastConnectionStatus: 'Online · Signal Strong',
        },
        ...prev,
      ];
    });

    setScanTraineeInput('');
    setScanRemoteInput('');
    toast.success(
      `Paired remote ${rKey} to ${matchedTrainee.name} (${matchedTrainee.traineeId}). Previous responses preserved.`
    );
  };

  const handleReplaceRemote = (traineeId: string) => {
    const replacementId = `REM-${Math.floor(300 + Math.random() * 600)}`;
    onUpdateRemotePairings((prev) =>
      prev.map((p) =>
        p.traineeId === traineeId
          ? {
              ...p,
              remoteId: replacementId,
              pairingStatus: 'Paired',
              lastConnectionStatus: 'Replaced · Online',
            }
          : p
      )
    );
    toast.success(
      `Replaced remote for ${traineeId} with ${replacementId}. All previously saved test responses preserved.`
    );
  };

  const handleUnpairRemote = (traineeId: string) => {
    onUpdateRemotePairings((prev) =>
      prev.map((p) =>
        p.traineeId === traineeId
          ? {
              ...p,
              remoteId: null,
              pairingStatus: 'Not Paired',
              lastConnectionStatus: 'Unpaired',
            }
          : p
      )
    );
    toast.info(`Unpaired remote from ${traineeId}`);
  };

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
      testName: activeConfig?.testName ?? `Day ${liveDay} Assessment`,
      totalQuestions: activeQuestions.length,
      responsesByTrainee: savedResponses,
    });
    toast.success('Test ended and results recorded in Results & Approval.');
  };

  const handleOpenProjectorWindow = () => {
    window.open('/lms/initial-training/projector', '_blank');
  };

  const previewConfig = testConfigs.find((c) => c.id === previewConfigId);

  return (
    <div className="space-y-5">
      {/* Sub-Section Switcher */}
      <div className="dojo-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'config' as const, label: 'A. Test Configuration', icon: Settings2 },
            { id: 'pairing' as const, label: 'B. Remote Pairing', icon: Radio },
            { id: 'live' as const, label: 'C. Live Test Console & Projector', icon: Monitor },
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

      {/* A. TEST CONFIGURATION */}
      {subSection === 'config' && (
        <div className="dojo-card overflow-hidden rounded-2xl">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-bold text-navy-900">
              Test Configuration &amp; Batch Assignment
            </h2>
            <p className="text-xs text-slate-500">
              Day 1 Aptitude supports 25 MCQs. Day 2 &amp; Day 3 question counts
              and durations remain configurable via the question bank.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Test Name</th>
                  <th className="px-3 py-3">Training Day</th>
                  <th className="px-4 py-3">Question Bank</th>
                  <th className="px-3 py-3">Total Questions</th>
                  <th className="px-3 py-3">Duration (Min)</th>
                  <th className="px-3 py-3">Pass % / Attempts</th>
                  <th className="px-4 py-3">Assigned Batch</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {testConfigs.map((cfg) => (
                  <tr key={cfg.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3.5 font-semibold text-navy-900">
                      {cfg.testName}
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-slate-700">
                      Day {cfg.trainingDay}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-slate-600">
                      {cfg.questionBank}
                    </td>
                    <td className="px-3 py-3.5">
                      {cfg.trainingDay === 1 ? (
                        <span className="font-bold text-navy-900">25 MCQs</span>
                      ) : (
                        <input
                          type="number"
                          min={5}
                          max={25}
                          placeholder="Config"
                          value={cfg.totalQuestions ?? ''}
                          onChange={(e) => {
                            const val = e.target.value
                              ? Number(e.target.value)
                              : null;
                            onUpdateTestConfig(cfg.id, (c) => ({
                              ...c,
                              totalQuestions: val,
                            }));
                          }}
                          className="h-8 w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-semibold text-navy-900"
                        />
                      )}
                    </td>
                    <td className="px-3 py-3.5">
                      <input
                        type="number"
                        min={5}
                        max={120}
                        placeholder="Optional"
                        value={cfg.durationMinutes ?? ''}
                        onChange={(e) => {
                          const val = e.target.value
                            ? Number(e.target.value)
                            : null;
                          onUpdateTestConfig(cfg.id, (c) => ({
                            ...c,
                            durationMinutes: val,
                          }));
                        }}
                        className="h-8 w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs text-navy-900"
                      />
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-slate-700">
                      {cfg.passingPercentage}% · {cfg.attemptLimit} Attempt
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={cfg.assignedBatchId}
                        onChange={(e) => {
                          onUpdateTestConfig(cfg.id, (c) => ({
                            ...c,
                            assignedBatchId: e.target.value,
                          }));
                          toast.info(`Assigned ${cfg.testName} to ${e.target.value}`);
                        }}
                        className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-navy-900"
                      >
                        {batchIds.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-3.5">
                      <StatusBadge status={cfg.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                          onClick={() => setPreviewConfigId(cfg.id)}
                        >
                          Preview
                        </Button>
                        <Button
                          variant={cfg.status === 'Active' ? 'secondary' : 'navy'}
                          size="sm"
                          onClick={() => {
                            onUpdateTestConfig(cfg.id, (c) => ({
                              ...c,
                              status: c.status === 'Active' ? 'Draft' : 'Active',
                            }));
                            toast.success(
                              `${cfg.testName} ${cfg.status === 'Active' ? 'set to Draft' : 'Activated'}`
                            );
                          }}
                        >
                          {cfg.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* B. REMOTE PAIRING */}
      {subSection === 'pairing' && (
        <div className="space-y-5">
          {/* Pairing Scanner Bar */}
          <div className="dojo-card rounded-2xl p-5">
            <h2 className="text-sm font-bold text-navy-900">
              Wireless Trainee Remote Pairing
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Map one wireless remote per trainee. Authorised remote replacement
              preserves all previously saved test responses.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="relative">
                <ScanLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={scanTraineeInput}
                  onChange={(e) => setScanTraineeInput(e.target.value)}
                  placeholder="Scan Trainee Barcode / ID (e.g. YZ-1815)"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 font-mono text-xs text-navy-900 focus:border-navy-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="relative">
                <Radio className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={scanRemoteInput}
                  onChange={(e) => setScanRemoteInput(e.target.value)}
                  placeholder="Scan Remote Barcode (e.g. REM-205)"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 font-mono text-xs text-navy-900 focus:border-navy-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setScanTraineeInput('YZ-1815');
                    setScanRemoteInput('REM-205');
                  }}
                >
                  Simulate Scan
                </Button>
                <Button
                  variant="navy"
                  size="sm"
                  leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                  onClick={handleConfirmPairing}
                >
                  Confirm Pairing
                </Button>
              </div>
            </div>
          </div>

          {/* Pairing Table */}
          <div className="dojo-card overflow-hidden rounded-2xl">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Trainee Name</th>
                    <th className="px-4 py-3">Trainee ID</th>
                    <th className="px-4 py-3">Batch</th>
                    <th className="px-4 py-3">Remote ID</th>
                    <th className="px-4 py-3">Pairing Status</th>
                    <th className="px-4 py-3">Last Connection Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {remotePairings.map((rp) => (
                    <tr key={rp.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3.5 font-semibold text-navy-900">
                        {rp.traineeName}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-navy-900">
                        {rp.traineeId}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{rp.batchId}</td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-navy-900">
                        {rp.remoteId ?? '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={rp.pairingStatus} />
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {rp.lastConnectionStatus}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                            onClick={() => handleReplaceRemote(rp.traineeId)}
                          >
                            Replace Remote
                          </Button>
                          {rp.remoteId && (
                            <Button
                              variant="danger"
                              size="sm"
                              leftIcon={<Unlink className="h-3.5 w-3.5" />}
                              onClick={() => handleUnpairRemote(rp.traineeId)}
                            >
                              Unpair
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* C. LIVE TEST CONSOLE */}
      {subSection === 'live' && (
        <div className="space-y-5">
          {/* Console Top Status Bar */}
          <div className="dojo-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center gap-3">
                <select
                  aria-label="Select Live Batch"
                  value={liveBatchId}
                  onChange={(e) => setLiveBatchId(e.target.value)}
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-navy-900"
                >
                  {batchIds.map((b) => (
                    <option key={b} value={b}>
                      Batch: {b}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Select Training Day"
                  value={liveDay}
                  onChange={(e) => {
                    setLiveDay(Number(e.target.value) as TrainingDayNumber);
                    setCurrentQuestionIdx(0);
                  }}
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-navy-900"
                >
                  <option value={1}>Day 1 — Aptitude (25 MCQs)</option>
                  <option value={2}>Day 2 — Configured Assessment</option>
                  <option value={3}>Day 3 — Final Initial Assessment</option>
                </select>

                <StatusBadge status={testRunning ? 'Active' : 'Draft'} />
              </div>

              <div className="flex flex-wrap items-center gap-2">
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
                  {activeConfig?.testName}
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

      {/* Preview Questions Modal */}
      <Dialog.Root
        open={Boolean(previewConfig)}
        onOpenChange={(open) => {
          if (!open) setPreviewConfigId(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/50 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[82vh] w-[92vw] max-w-xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Question Bank Preview
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  {previewConfig?.testName} · {previewConfig?.questionBank}
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close preview"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-6">
              {day1QuestionPool.slice(0, 5).map((q) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
                >
                  <p className="font-bold text-navy-900">
                    Q{q.questionNumber}. {q.prompt}
                  </p>
                  <ul className="mt-2 grid grid-cols-1 gap-1 text-[11px] text-slate-600 sm:grid-cols-2">
                    {q.options.map((opt, idx) => (
                      <li key={idx}>
                        <strong>{OPTION_LABELS[idx]}.</strong> {opt}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
