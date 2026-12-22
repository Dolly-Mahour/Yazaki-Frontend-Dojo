import { AlertTriangle, ArrowLeft, CheckCircle2, UserCheck } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { useLmsDemo } from '../shared/LmsDemoContext';
import { BarcodeAssignmentTab } from './components/BarcodeAssignmentTab';
import { buildUniqueBarcode, INITIAL_TRAINEES } from './mockData';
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
    const source = state.trainees ?? INITIAL_TRAINEES;
    return source.filter((t) => t.batch === batchCode);
  });

  const handleGenerateBarcode = useCallback((traineeId: string) => {
    const timestamp = formatNow();
    setBatchTrainees((prev) =>
      prev.map((t) => {
        if (t.traineeId !== traineeId || t.barcode) return t;
        return {
          ...t,
          barcode: buildUniqueBarcode(t.traineeId),
          barcodeStatus: 'Generated',
          generatedAt: timestamp,
        };
      })
    );
  }, []);

  const handleGenerateAllPending = useCallback((traineeIds: string[]) => {
    const idSet = new Set(traineeIds);
    const timestamp = formatNow();
    setBatchTrainees((prev) =>
      prev.map((t) => {
        if (!idSet.has(t.traineeId) || t.barcode) return t;
        return {
          ...t,
          barcode: buildUniqueBarcode(t.traineeId),
          barcodeStatus: 'Generated',
          generatedAt: timestamp,
        };
      })
    );
  }, []);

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
          { label: 'LMS', path: '/lms/overview' },
          { label: 'Batch and Barcode', path: '/lms/barcode' },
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
              onClick={() => navigate('/lms/barcode')}
            >
              Back to Batches
            </Button>
          </div>
        }
      />

      {!assignedInstructor && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-5 py-3.5">
          <div className="flex items-center gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Instructor not assigned:</strong> Assign an instructor to{' '}
              <strong>{batchCode}</strong> before barcodes can be generated.
            </span>
          </div>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<UserCheck className="h-3.5 w-3.5" />}
            onClick={() => navigate('/lms/instructor-assignment')}
          >
            Assign Instructor
          </Button>
        </div>
      )}

      <BarcodeAssignmentTab
        trainees={batchTrainees}
        canGenerateBarcodes={Boolean(assignedInstructor)}
        onGenerateBarcode={handleGenerateBarcode}
        onGenerateAllPending={handleGenerateAllPending}
        onMarkPrinted={handleMarkPrinted}
      />
    </div>
  );
}
