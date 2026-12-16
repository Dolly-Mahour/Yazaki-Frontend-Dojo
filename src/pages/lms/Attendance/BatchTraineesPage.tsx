import { ArrowLeft } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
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
  const state = (location.state ?? {}) as BatchLocationState;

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
          { label: 'Barcode Management', path: '/lms/barcode' },
          { label: `Barcode Assignment (${batchCode})` },
        ]}
        actions={
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
            onClick={() => navigate('/lms/barcode')}
          >
            Back to Batches
          </Button>
        }
      />

      <BarcodeAssignmentTab
        trainees={batchTrainees}
        onGenerateBarcode={handleGenerateBarcode}
        onGenerateAllPending={handleGenerateAllPending}
        onMarkPrinted={handleMarkPrinted}
      />
    </div>
  );
}
