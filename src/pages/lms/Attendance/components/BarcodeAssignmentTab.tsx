import {
  Barcode,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileDown,
  Printer,
  QrCode,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import { FilterPanelCard } from '../../../../components/ui/FilterPanelCard';
import { cn } from '../../../../utils/cn';
import type { BarcodeStatus, TraineeRecord } from '../types';
import { openPrintableBarcodeSheet } from '../utils/printBarcodes';
import { BarcodePreviewModal } from './BarcodePreviewModal';

interface BarcodeAssignmentTabProps {
  trainees: TraineeRecord[];
  canGenerateBarcodes?: boolean;
  onGenerateBarcode: (
    traineeDbId: string,
    regenerate?: boolean
  ) => void | Promise<void>;
  onGenerateAllPending: (
    traineeIds: string[],
    regenerate?: boolean
  ) => void | Promise<void>;
  onMarkPrinted: (traineeIds: string[]) => void;
  generatingTraineeId?: string | null;
  isGeneratingAll?: boolean;
}

const STATUS_BADGE_CLASS: Record<BarcodeStatus, string> = {
  Generated: 'border-blue-200 bg-blue-50 text-blue-700',
  Pending: 'border-orange-200 bg-orange-50 text-orange-700',
  Printed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

export function BarcodeAssignmentTab({
  trainees,
  canGenerateBarcodes = true,
  onGenerateBarcode,
  onGenerateAllPending,
  onMarkPrinted,
  generatingTraineeId = null,
  isGeneratingAll = false,
}: BarcodeAssignmentTabProps) {
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [batchFilter, setBatchFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BarcodeStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewTraineeId, setPreviewTraineeId] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const plantOptions = useMemo(
    () =>
      Array.from(
        new Set(trainees.map((t) => t.plant).filter(Boolean))
      ).sort(),
    [trainees]
  );

  const departmentOptions = useMemo(
    () =>
      Array.from(
        new Set(
          trainees
            .filter((t) => plantFilter === 'ALL' || t.plant === plantFilter)
            .map((t) => t.department)
            .filter(Boolean)
        )
      ).sort(),
    [trainees, plantFilter]
  );

  const batchOptions = useMemo(
    () =>
      Array.from(
        new Set(trainees.map((t) => t.batch).filter(Boolean))
      ).sort(),
    [trainees]
  );

  const filteredTrainees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trainees.filter((t) => {
      if (plantFilter !== 'ALL' && t.plant !== plantFilter) return false;
      if (departmentFilter !== 'ALL' && t.department !== departmentFilter)
        return false;
      if (batchFilter !== 'ALL' && t.batch !== batchFilter) return false;
      if (statusFilter !== 'ALL' && t.barcodeStatus !== statusFilter)
        return false;
      if (
        q &&
        !t.name.toLowerCase().includes(q) &&
        !t.traineeId.toLowerCase().includes(q) &&
        !(t.barcode && t.barcode.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [
    trainees,
    plantFilter,
    departmentFilter,
    batchFilter,
    statusFilter,
    searchQuery,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredTrainees.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedTrainees = useMemo(
    () => filteredTrainees.slice(startIdx, startIdx + pageSize),
    [filteredTrainees, startIdx, pageSize]
  );

  const allVisibleSelected =
    paginatedTrainees.length > 0 &&
    paginatedTrainees.every((t) => selectedIds.includes(t.traineeId));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(paginatedTrainees.map((t) => t.traineeId));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      const merged = new Set([
        ...selectedIds,
        ...paginatedTrainees.map((t) => t.traineeId),
      ]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleRow = (traineeId: string) => {
    setSelectedIds((prev) =>
      prev.includes(traineeId)
        ? prev.filter((id) => id !== traineeId)
        : [...prev, traineeId]
    );
  };

  const handleGenerateAll = () => {
    if (!canGenerateBarcodes) {
      toast.warning(
        'Assign an instructor to this batch before generating barcodes.'
      );
      return;
    }
    const pendingVisible = filteredTrainees
      .filter((t) => t.barcodeStatus === 'Pending')
      .map((t) => t.id);

    if (pendingVisible.length === 0) {
      toast.info('All filtered trainees already have unique barcodes assigned.');
      return;
    }

    void onGenerateAllPending(pendingVisible, false);
  };

  const handlePrintSelected = () => {
    const selectedTrainees = trainees.filter(
      (t) => selectedIds.includes(t.traineeId) && Boolean(t.barcode)
    );
    if (selectedTrainees.length === 0) {
      toast.warning(
        'Select at least one trainee with a generated barcode to print.'
      );
      return;
    }
    const opened = openPrintableBarcodeSheet(selectedTrainees);
    if (opened) {
      onMarkPrinted(selectedTrainees.map((t) => t.traineeId));
      toast.success(
        `Opened print layout for ${selectedTrainees.length} barcode label(s).`
      );
    } else {
      toast.error('Please allow popups to open the print-friendly barcode sheet.');
    }
  };

  const handlePrintAll = () => {
    const printable = filteredTrainees.filter((t) => Boolean(t.barcode));
    if (printable.length === 0) {
      toast.warning('No generated barcodes available in the current view.');
      return;
    }
    const opened = openPrintableBarcodeSheet(printable);
    if (opened) {
      onMarkPrinted(printable.map((t) => t.traineeId));
      toast.success(
        `Opened print sheet for ${printable.length} trainee barcode(s).`
      );
    } else {
      toast.error('Please allow popups to open the print-friendly barcode sheet.');
    }
  };

  const handleDownloadPdf = () => {
    const target =
      selectedIds.length > 0
        ? trainees.filter(
            (t) => selectedIds.includes(t.traineeId) && Boolean(t.barcode)
          )
        : filteredTrainees.filter((t) => Boolean(t.barcode));

    if (target.length === 0) {
      toast.warning('No generated barcodes to export as PDF.');
      return;
    }

    const opened = openPrintableBarcodeSheet(target);
    if (opened) {
      toast.info('Use "Save as PDF" in the print dialog to save the barcode sheet.');
    } else {
      toast.error('Please allow popups to export the PDF barcode sheet.');
    }
  };

  const previewTrainee = useMemo(
    () => trainees.find((t) => t.traineeId === previewTraineeId) ?? null,
    [trainees, previewTraineeId]
  );

  return (
    <div className="space-y-5">
      {/* A. Unified Filter Panel Card */}
      <FilterPanelCard
        title="Barcode Assignment"
        headerRight={
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="primary"
              size="sm"
              disabled={!canGenerateBarcodes || isGeneratingAll}
              title={
                canGenerateBarcodes
                  ? 'Generate unique barcodes for all pending trainees'
                  : 'Assign an instructor first to generate barcodes'
              }
              leftIcon={<Barcode className="h-3.5 w-3.5" />}
              onClick={handleGenerateAll}
            >
              {isGeneratingAll ? 'Generating...' : 'Generate All'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Printer className="h-3.5 w-3.5" />}
              onClick={handlePrintSelected}
              disabled={selectedIds.length === 0}
            >
              Print Selected
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Printer className="h-3.5 w-3.5" />}
              onClick={handlePrintAll}
            >
              Print All
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileDown className="h-3.5 w-3.5" />}
              onClick={handleDownloadPdf}
            >
              Download PDF
            </Button>
          </div>
        }
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search Name or Trainee ID..."
            aria-label="Search Trainee Name or ID"
            className="h-7.5 w-48 rounded-full border border-slate-200 bg-slate-50/80 pl-7 pr-2.5 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by Plant"
          value={plantFilter}
          onChange={(e) => {
            setPlantFilter(e.target.value);
            setDepartmentFilter('ALL');
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Plants</option>
          {plantOptions.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Department"
          disabled={plantFilter === 'ALL'}
          value={departmentFilter}
          onChange={(e) => {
            setDepartmentFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Departments</option>
          {departmentOptions.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Batch"
          value={batchFilter}
          onChange={(e) => {
            setBatchFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Batches</option>
          {batchOptions.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Barcode Status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'ALL' | BarcodeStatus);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Barcode Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Generated">Generated</option>
          <option value="Printed">Printed</option>
        </select>
      </FilterPanelCard>

      {/* B. Trainee Barcode Assignment Table */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="w-11 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all visible trainees"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-navy-900"
                  />
                </th>
                <th className="px-4 py-3">Trainee ID</th>
                <th className="px-4 py-3">Trainee Name</th>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Plant</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Barcode Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedTrainees.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-xs text-slate-500"
                  >
                    No trainees match the current filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedTrainees.map((t) => {
                  const isSelected = selectedIds.includes(t.traineeId);
                  const isPending = t.barcodeStatus === 'Pending';

                  return (
                    <tr
                      key={t.id}
                      className={cn(
                        'transition-colors hover:bg-slate-50/80',
                        isSelected && 'bg-slate-50/90'
                      )}
                    >
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          aria-label={`Select ${t.name}`}
                          checked={isSelected}
                          onChange={() => toggleRow(t.traineeId)}
                          className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-navy-900"
                        />
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-navy-900">
                        {t.traineeId}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-navy-900">{t.name}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                          {t.barcode ?? 'No barcode assigned yet'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-700">
                        {t.batch}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{t.plant}</td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {t.department}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                            STATUS_BADGE_CLASS[t.barcodeStatus]
                          )}
                        >
                          {t.barcodeStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {isPending ? (
                            <Button
                              variant="navy"
                              size="sm"
                              disabled={
                                !canGenerateBarcodes ||
                                isGeneratingAll ||
                                generatingTraineeId === t.id
                              }
                              title={
                                canGenerateBarcodes
                                  ? `Generate barcode for ${t.name}`
                                  : 'Assign an instructor first to generate barcodes'
                              }
                              leftIcon={<QrCode className="h-3.5 w-3.5" />}
                              onClick={() => {
                                if (!canGenerateBarcodes) {
                                  toast.warning(
                                    'Assign an instructor first to generate barcodes.'
                                  );
                                  return;
                                }
                                void onGenerateBarcode(t.id, false);
                              }}
                            >
                              {generatingTraineeId === t.id
                                ? 'Generating...'
                                : 'Generate Barcode'}
                            </Button>
                          ) : (
                            <>
                              <Button
                                variant="secondary"
                                size="sm"
                                leftIcon={<Eye className="h-3.5 w-3.5" />}
                                onClick={() => setPreviewTraineeId(t.traineeId)}
                              >
                                View Barcode
                              </Button>
                              <button
                                type="button"
                                title="Regenerate barcode"
                                aria-label={`Regenerate barcode for ${t.name}`}
                                disabled={
                                  !canGenerateBarcodes ||
                                  isGeneratingAll ||
                                  generatingTraineeId === t.id
                                }
                                onClick={() =>
                                  void onGenerateBarcode(t.id, true)
                                }
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-navy-900 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <RefreshCw
                                  className={cn(
                                    'h-3.5 w-3.5',
                                    generatingTraineeId === t.id &&
                                      'animate-spin'
                                  )}
                                />
                              </button>
                              <button
                                type="button"
                                title="Print barcode"
                                aria-label={`Print barcode for ${t.name}`}
                                onClick={() => {
                                  const ok = openPrintableBarcodeSheet([t]);
                                  if (ok) {
                                    onMarkPrinted([t.traineeId]);
                                    toast.success(
                                      `Opened print layout for ${t.name}`
                                    );
                                  }
                                }}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-navy-900"
                              >
                                <Printer className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>
              Showing{' '}
              <strong className="text-navy-900">
                {filteredTrainees.length === 0 ? 0 : startIdx + 1}
              </strong>{' '}
              –{' '}
              <strong className="text-navy-900">
                {Math.min(startIdx + pageSize, filteredTrainees.length)}
              </strong>{' '}
              of{' '}
              <strong className="text-navy-900">
                {filteredTrainees.length}
              </strong>{' '}
              trainees
            </span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-navy-700 focus:outline-none"
            >
              {[10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous page"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 font-semibold text-navy-900">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* E. Barcode Preview Modal */}
      <BarcodePreviewModal
        trainee={previewTrainee}
        open={Boolean(previewTrainee)}
        onOpenChange={(open) => {
          if (!open) setPreviewTraineeId(null);
        }}
        onMarkPrinted={(id) => onMarkPrinted([id])}
      />
    </div>
  );
}
