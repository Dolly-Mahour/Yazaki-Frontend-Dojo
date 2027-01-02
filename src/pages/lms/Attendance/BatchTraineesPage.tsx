import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { useTrainingService } from '../../../services';
import { useLmsDemo } from '../shared/LmsDemoContext';
import { BarcodeAssignmentTab } from './components/BarcodeAssignmentTab';
import { DEPARTMENTS, PLANTS } from './mockData';
import type { BatchMetaRecord, TraineeRecord } from './types';

interface BatchLocationState {
  batch?: BatchMetaRecord;
  trainees?: TraineeRecord[];
}

function formatNow(): string {
  const now = new Date();
  return `${now.toISOString().slice(0, 10)} ${now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })}`;
}

export function BatchTraineesPage() {
  const { batchCode = '' } = useParams<{ batchCode: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const trainingService = useTrainingService();
  const { instructorAssignments, instructors } = useLmsDemo();
  const state = (location.state ?? {}) as BatchLocationState;

  const assignedInstructor = useMemo(() => {
    const activeAssignment = instructorAssignments.find(
      (a) => a.batchCode === batchCode && a.status === 'Active'
    );
    if (!activeAssignment) return null;
    return (
      instructors.find(
        (i) => i.instructorId === activeAssignment.instructorId
      ) ?? null
    );
  }, [instructorAssignments, instructors, batchCode]);

  // Scoped strictly to this particular batch's trainees only
  const [batchTrainees, setBatchTrainees] = useState<TraineeRecord[]>(() => {
    const source = state.trainees ?? [];
    return source.filter((t) => t.batch === batchCode);
  });
  const [generatingTraineeId, setGeneratingTraineeId] = useState<string | null>(
    null
  );
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);

  const loadLiveBatchTrainees = useCallback(async () => {
    if (!batchCode) return;
    try {
      const allWorkers = await trainingService.getAllBatchTrainees({
        batchNo: batchCode,
      });
      const workers = allWorkers.filter((w) => w.isActive !== false);
      setBatchTrainees(
        workers.map((w) => {
          const traineeId = (w.lcEmplId || w.workerCode).trim();
          const doj = (w.dateOfJoining || w.createdAt).slice(0, 10);
          const genderUpper = (w.gender ?? '').toUpperCase();
          const gender: TraineeRecord['gender'] =
            genderUpper === 'FEMALE' || genderUpper === 'F'
              ? 'Female'
              : genderUpper === 'OTHER'
                ? 'Other'
                : 'Male';
          const existingBarcode = w.barcodeValue?.trim() || null;
          return {
            id: w.id,
            traineeId,
            lcEmplId: traineeId,
            employeeCode: w.employeeCode ?? '',
            name: w.fullName,
            email:
              w.email ||
              `${w.fullName.toLowerCase().replace(/\s+/g, '.')}@yazaki.com`,
            phone: w.primaryContact || '—',
            gender,
            trade: w.processName || 'Wire Harness',
            batch: w.batchNo?.trim() || batchCode,
            plant: w.plantName?.trim() || state.batch?.plant || PLANTS[0],
            department:
              w.departmentName?.trim() ||
              state.batch?.department ||
              DEPARTMENTS[0],
            shift: w.shiftId || 'Shift A',
            doj,
            barcode: existingBarcode,
            barcodeStatus: existingBarcode ? 'Generated' : 'Pending',
          };
        })
      );
    } catch {
      // Keep navigation state fallback if backend is unreachable
    }
  }, [trainingService, batchCode, state.batch]);

  useEffect(() => {
    void loadLiveBatchTrainees();
  }, [loadLiveBatchTrainees]);

  const handleGenerateBarcode = useCallback(
    async (traineeDbId: string, regenerate = false) => {
      setGeneratingTraineeId(traineeDbId);
      try {
        const updated = await trainingService.generateTraineeBarcode(
          traineeDbId,
          regenerate
        );
        const generatedBarcode = updated.barcodeValue?.trim() || null;
        const timestamp = formatNow();
        setBatchTrainees((prev) =>
          prev.map((t) =>
            t.id === traineeDbId
              ? {
                  ...t,
                  barcode: generatedBarcode,
                  barcodeStatus: generatedBarcode ? 'Generated' : 'Pending',
                  generatedAt: generatedBarcode ? timestamp : t.generatedAt,
                }
              : t
          )
        );
        toast.success(
          regenerate
            ? `Barcode regenerated for ${updated.fullName}: ${generatedBarcode ?? ''}`
            : `Barcode generated for ${updated.fullName}: ${generatedBarcode ?? ''}`
        );
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : 'Failed to generate trainee barcode.'
        );
      } finally {
        setGeneratingTraineeId(null);
      }
    },
    [trainingService]
  );

  const handleGenerateAllPending = useCallback(
    async (_traineeIds: string[], regenerate = false) => {
      if (!batchCode) return;
      setIsGeneratingAll(true);
      try {
        const result = await trainingService.generateBatchBarcodes(
          batchCode,
          regenerate
        );
        const barcodeById = new Map(
          result.items.map((item) => [
            item.id,
            item.barcodeValue?.trim() || null,
          ])
        );
        const timestamp = formatNow();
        setBatchTrainees((prev) =>
          prev.map((t) => {
            if (!barcodeById.has(t.id)) return t;
            const nextBarcode = barcodeById.get(t.id) ?? null;
            return {
              ...t,
              barcode: nextBarcode,
              barcodeStatus: nextBarcode
                ? t.barcodeStatus === 'Printed' && !regenerate
                  ? 'Printed'
                  : 'Generated'
                : 'Pending',
              generatedAt: nextBarcode ? timestamp : t.generatedAt,
            };
          })
        );

        if (result.generatedCount > 0) {
          toast.success(
            `Batch ${result.batchNo}: generated ${result.generatedCount} barcode(s)` +
              (result.alreadyGeneratedCount > 0
                ? `, ${result.alreadyGeneratedCount} already existed`
                : '') +
              (result.skippedCount > 0
                ? `, ${result.skippedCount} skipped`
                : '') +
              '.'
          );
        } else if (
          result.alreadyGeneratedCount > 0 &&
          result.skippedCount === 0
        ) {
          toast.info(
            `All ${result.alreadyGeneratedCount} active trainee(s) in ${result.batchNo} already have barcodes.`
          );
        } else if (result.skippedCount > 0) {
          toast.warning(
            `Batch ${result.batchNo}: ${result.skippedCount} trainee(s) skipped due to missing BatchNo, DOJ, or LCEmplId.`
          );
        }
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : 'Failed to generate batch barcodes.'
        );
      } finally {
        setIsGeneratingAll(false);
      }
    },
    [trainingService, batchCode]
  );

  const handleMarkPrinted = useCallback((traineeIds: string[]) => {
    const idSet = new Set(traineeIds);
    const timestamp = formatNow();
    setBatchTrainees((prev) =>
      prev.map((t) => {
        if (!idSet.has(t.traineeId) || !t.barcode) return t;
        return {
          ...t,
          barcodeStatus: 'Printed',
          printedAt: timestamp,
        };
      })
    );
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Barcode Assignment — ${batchCode}`}
        description={
          state.batch
            ? `${state.batch.batchName} · ${state.batch.plant} · ${state.batch.department}`
            : `Generate, preview, download, and print barcodes for trainees in batch ${batchCode}.`
        }
        showBreadcrumbs
        breadcrumbs={[
          { label: 'LC', path: '/lc/overview' },
          { label: 'Batch and Barcode', path: '/lc/barcode' },
          { label: `Barcode Assignment (${batchCode})` },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {assignedInstructor && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  Instructor: {assignedInstructor.name} (
                  {assignedInstructor.grade})
                </span>
              </span>
            )}
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              onClick={() => navigate('/lc/barcode')}
            >
              Back to Batches
            </Button>
          </div>
        }
      />

      <BarcodeAssignmentTab
        trainees={batchTrainees}
        canGenerateBarcodes={true}
        onGenerateBarcode={handleGenerateBarcode}
        onGenerateAllPending={handleGenerateAllPending}
        onMarkPrinted={handleMarkPrinted}
        generatingTraineeId={generatingTraineeId}
        isGeneratingAll={isGeneratingAll}
      />
    </div>
  );
}
