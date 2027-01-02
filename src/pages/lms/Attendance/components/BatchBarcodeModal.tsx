import * as Dialog from '@radix-ui/react-dialog';
import {
  Barcode,
  CheckSquare,
  Download,
  Eye,
  Printer,
  QrCode,
  RefreshCw,
  Search,
  Square,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import type { LabelsPerPageOption, TraineeRecord } from '../types';
import {
  downloadBarcodeSvg,
  openPrintableBarcodeSheet,
} from '../utils/printBarcodes';
import { BarcodeGraphic } from './BarcodeGraphic';

interface BatchBarcodeModalProps {
  batchCode: string | null;
  trainees: TraineeRecord[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMarkPrinted: (traineeIds: string[]) => void;
  onGenerateTraineeBarcode?: (
    traineeDbId: string,
    regenerate?: boolean
  ) => Promise<void>;
  onGenerateBatchBarcodes?: (
    batchCode: string,
    regenerate?: boolean
  ) => Promise<void>;
  generatingTraineeId?: string | null;
  isGeneratingBatchBarcodes?: boolean;
}

const LABELS_PER_PAGE_OPTIONS: LabelsPerPageOption[] = [4, 6, 8, 12];

export function BatchBarcodeModal({
  batchCode,
  trainees,
  open,
  onOpenChange,
  onMarkPrinted,
  onGenerateTraineeBarcode,
  onGenerateBatchBarcodes,
  generatingTraineeId = null,
  isGeneratingBatchBarcodes = false,
}: BatchBarcodeModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [labelsPerPage, setLabelsPerPage] = useState<LabelsPerPageOption>(8);
  const [previewTraineeId, setPreviewTraineeId] = useState<string | null>(null);

  const batchTrainees = useMemo(
    () => (batchCode ? trainees.filter((t) => t.batch === batchCode) : []),
    [trainees, batchCode]
  );

  const filteredTrainees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return batchTrainees;
    return batchTrainees.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.traineeId.toLowerCase().includes(q) ||
        (t.barcode ?? '').toLowerCase().includes(q)
    );
  }, [batchTrainees, searchQuery]);

  useEffect(() => {
    if (open) {
      setSearchQuery('');
      setSelectedIds(new Set());
      setPreviewTraineeId(batchTrainees[0]?.traineeId ?? null);
    }
  }, [open, batchCode, batchTrainees]);

  if (!batchCode) return null;

  const allFilteredSelected =
    filteredTrainees.length > 0 &&
    filteredTrainees.every((t) => selectedIds.has(t.traineeId));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      const next = new Set(selectedIds);
      for (const t of filteredTrainees) next.delete(t.traineeId);
      setSelectedIds(next);
    } else {
      const next = new Set(selectedIds);
      for (const t of filteredTrainees) next.add(t.traineeId);
      setSelectedIds(next);
    }
  };

  const toggleOne = (traineeId: string) => {
    const next = new Set(selectedIds);
    if (next.has(traineeId)) next.delete(traineeId);
    else next.add(traineeId);
    setSelectedIds(next);
  };

  const handlePrintSelected = () => {
    const selected = batchTrainees.filter(
      (t) => selectedIds.has(t.traineeId) && t.barcode
    );
    if (selected.length === 0) {
      toast.warning('Select at least one trainee with a barcode.');
      return;
    }
    const ok = openPrintableBarcodeSheet(selected, labelsPerPage);
    if (ok) {
      onMarkPrinted(selected.map((t) => t.traineeId));
      toast.success(
        `Opened print sheet for ${selected.length} barcode(s) (${labelsPerPage} labels/page).`
      );
    } else {
      toast.error('Please allow pop-ups to open the print-friendly barcode sheet.');
    }
  };

  const handlePrintAll = () => {
    const valid = batchTrainees.filter((t) => Boolean(t.barcode));
    if (valid.length === 0) {
      toast.warning('No generated barcodes available in this batch.');
      return;
    }
    const ok = openPrintableBarcodeSheet(valid, labelsPerPage);
    if (ok) {
      onMarkPrinted(valid.map((t) => t.traineeId));
      toast.success(
        `Opened print sheet for all ${valid.length} barcode(s) in ${batchCode} (${labelsPerPage} labels/page).`
      );
    } else {
      toast.error('Please allow pop-ups to open the print-friendly barcode sheet.');
    }
  };

  const previewTrainee =
    batchTrainees.find((t) => t.traineeId === previewTraineeId) ??
    batchTrainees[0] ??
    null;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[92vh] w-[96vw] max-w-5xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-navy-900">
                <QrCode className="h-5 w-5" />
              </div>
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Batch Barcode Management — {batchCode}
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  {batchTrainees.length} trainees · Preview, select, choose
                  labels per page, and download/print barcodes.
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close barcode modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Controls Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-6 py-3">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search trainee or barcode..."
                className="h-8.5 w-full rounded-lg border border-slate-200 bg-white pl-8.5 pr-3 text-xs text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <span>Labels / Page:</span>
                <select
                  value={labelsPerPage}
                  onChange={(e) =>
                    setLabelsPerPage(Number(e.target.value) as LabelsPerPageOption)
                  }
                  className="h-8.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:outline-none"
                >
                  {LABELS_PER_PAGE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt} per page
                    </option>
                  ))}
                </select>
              </label>

              {onGenerateBatchBarcodes && (
                <Button
                  variant="navy"
                  size="sm"
                  leftIcon={<Barcode className="h-3.5 w-3.5" />}
                  disabled={
                    isGeneratingBatchBarcodes || batchTrainees.length === 0
                  }
                  onClick={() => void onGenerateBatchBarcodes(batchCode, false)}
                >
                  {isGeneratingBatchBarcodes
                    ? 'Generating...'
                    : 'Generate All Barcodes'}
                </Button>
              )}

              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Printer className="h-3.5 w-3.5" />}
                disabled={selectedIds.size === 0}
                onClick={handlePrintSelected}
              >
                Download Selected ({selectedIds.size})
              </Button>

              <Button
                variant="primary"
                size="sm"
                leftIcon={<Printer className="h-3.5 w-3.5" />}
                onClick={handlePrintAll}
              >
                Download All ({batchTrainees.length})
              </Button>
            </div>
          </div>

          {/* Two-Pane Body: Trainee List + Individual Barcode Preview */}
          <div className="grid min-h-0 flex-1 grid-cols-1 divide-y divide-slate-200 overflow-hidden lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Trainee Barcode Table */}
            <div className="overflow-y-auto lg:col-span-7">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-slate-50">
                  <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="w-10 px-4 py-2.5">
                      <button
                        type="button"
                        onClick={toggleSelectAll}
                        aria-label="Select all trainees"
                        className="flex cursor-pointer items-center text-slate-500 hover:text-navy-900"
                      >
                        {allFilteredSelected ? (
                          <CheckSquare className="h-4 w-4 text-navy-900" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </button>
                    </th>
                    <th className="px-3 py-2.5">Trainee</th>
                    <th className="px-3 py-2.5">Barcode ID</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTrainees.map((t) => {
                    const checked = selectedIds.has(t.traineeId);
                    const isPreviewed =
                      previewTrainee?.traineeId === t.traineeId;
                    return (
                      <tr
                        key={t.id}
                        className={cn(
                          'transition-colors hover:bg-slate-50/80',
                          isPreviewed && 'bg-slate-50'
                        )}
                      >
                        <td className="px-4 py-2.5">
                          <button
                            type="button"
                            onClick={() => toggleOne(t.traineeId)}
                            className="flex cursor-pointer items-center text-slate-500 hover:text-navy-900"
                          >
                            {checked ? (
                              <CheckSquare className="h-4 w-4 text-navy-900" />
                            ) : (
                              <Square className="h-4 w-4" />
                            )}
                          </button>
                        </td>
                        <td className="px-3 py-2.5">
                          <p className="font-semibold text-navy-900">
                            {t.name}
                          </p>
                          <p className="font-mono text-[11px] text-slate-400">
                            {t.traineeId} · DOJ {t.doj}
                          </p>
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px] font-medium text-slate-700">
                          {t.barcode ?? 'Pending'}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={cn(
                              'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                              t.barcodeStatus === 'Printed'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : t.barcodeStatus === 'Generated'
                                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                                  : 'border-slate-200 bg-slate-100 text-slate-600'
                            )}
                          >
                            {t.barcodeStatus}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            {!t.barcode && onGenerateTraineeBarcode ? (
                              <Button
                                variant="navy"
                                size="sm"
                                disabled={
                                  generatingTraineeId === t.id ||
                                  isGeneratingBatchBarcodes
                                }
                                leftIcon={<QrCode className="h-3 w-3" />}
                                onClick={() =>
                                  void onGenerateTraineeBarcode(t.id, false)
                                }
                              >
                                {generatingTraineeId === t.id
                                  ? 'Generating...'
                                  : 'Generate'}
                              </Button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewTraineeId(t.traineeId)
                                  }
                                  title="Preview barcode"
                                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-navy-900"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={!t.barcode}
                                  onClick={() => {
                                    if (downloadBarcodeSvg(t)) {
                                      toast.success(
                                        `Downloaded barcode SVG for ${t.name}.`
                                      );
                                    }
                                  }}
                                  title="Download individual barcode"
                                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-navy-900 disabled:opacity-40"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                </button>
                                {onGenerateTraineeBarcode && (
                                  <button
                                    type="button"
                                    disabled={
                                      generatingTraineeId === t.id ||
                                      isGeneratingBatchBarcodes
                                    }
                                    onClick={() =>
                                      void onGenerateTraineeBarcode(t.id, true)
                                    }
                                    title="Regenerate barcode"
                                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-navy-900 disabled:opacity-40"
                                  >
                                    <RefreshCw
                                      className={cn(
                                        'h-3.5 w-3.5',
                                        generatingTraineeId === t.id &&
                                          'animate-spin'
                                      )}
                                    />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Right: Individual Barcode Label Preview */}
            <div className="flex flex-col justify-between bg-slate-50/60 p-6 lg:col-span-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Individual Barcode Preview
                </p>

                {previewTrainee && previewTrainee.barcode ? (
                  <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600">
                        YAZAKI · DOJO 2.0
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-navy-900">
                        {previewTrainee.batch}
                      </span>
                    </div>

                    <div className="mt-3">
                      <p className="text-base font-bold text-navy-900">
                        {previewTrainee.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        <span className="font-mono font-semibold">
                          {previewTrainee.traineeId}
                        </span>{' '}
                        · DOJ: {previewTrainee.doj}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {previewTrainee.department}
                        {previewTrainee.trade
                          ? ` · ${previewTrainee.trade}`
                          : ''}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-dashed border-slate-200 pt-4">
                      <BarcodeGraphic
                        code={previewTrainee.barcode}
                        height={64}
                      />
                    </div>

                    <div className="mt-4 flex items-center justify-end gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Download className="h-3.5 w-3.5" />}
                        onClick={() => {
                          if (downloadBarcodeSvg(previewTrainee)) {
                            toast.success(
                              `Downloaded barcode for ${previewTrainee.name}.`
                            );
                          }
                        }}
                      >
                        Download SVG
                      </Button>
                    </div>
                  </div>
                ) : previewTrainee ? (
                  <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-center">
                    <p className="text-sm font-bold text-navy-900">
                      {previewTrainee.name}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-slate-500">
                      {previewTrainee.traineeId}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      No barcode has been generated yet for this trainee.
                    </p>
                    {onGenerateTraineeBarcode && (
                      <div className="mt-4 flex justify-center">
                        <Button
                          variant="navy"
                          size="sm"
                          disabled={
                            generatingTraineeId === previewTrainee.id ||
                            isGeneratingBatchBarcodes
                          }
                          leftIcon={<QrCode className="h-3.5 w-3.5" />}
                          onClick={() =>
                            void onGenerateTraineeBarcode(
                              previewTrainee.id,
                              false
                            )
                          }
                        >
                          {generatingTraineeId === previewTrainee.id
                            ? 'Generating...'
                            : 'Generate Barcode'}
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-slate-500">
                    Select a trainee to preview their generated barcode label.
                  </p>
                )}
              </div>

              <div className="mt-6 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[11px] text-slate-500">
                <strong className="text-navy-900">Print-Friendly Sheet:</strong>{' '}
                Each barcode uniquely encodes Batch Code, Date of Joining, and
                Trainee ID. Duplicate barcodes are automatically prevented.
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
