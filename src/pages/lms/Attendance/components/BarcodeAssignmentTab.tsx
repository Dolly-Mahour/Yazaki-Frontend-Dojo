import {
  Barcode,
  CheckCircle2,
  Clock,
  Eye,
  FileDown,
  Printer,
  QrCode,
  Search,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import { BATCHES, DEPARTMENTS, PLANTS } from '../mockData';
import type { BarcodeStatus, TraineeRecord } from '../types';
import { openPrintableBarcodeSheet } from '../utils/printBarcodes';
import { BarcodePreviewModal } from './BarcodePreviewModal';

interface BarcodeAssignmentTabProps {
  trainees: TraineeRecord[];
  onGenerateBarcode: (traineeId: string) => void;
  onGenerateAllPending: (traineeIds: string[]) => void;
  onMarkPrinted: (traineeIds: string[]) => void;
}

const STATUS_BADGE_CLASS: Record<BarcodeStatus, string> = {
  Generated: 'border-blue-200 bg-blue-50 text-blue-700',
  Pending: 'border-orange-200 bg-orange-50 text-orange-700',
  Printed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

export function BarcodeAssignmentTab({
  trainees,
  onGenerateBarcode,
  onGenerateAllPending,
  onMarkPrinted,
}: BarcodeAssignmentTabProps) {
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [batchFilter, setBatchFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BarcodeStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewTraineeId, setPreviewTraineeId] = useState<string | null>(null);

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

  const summary = useMemo(() => {
    const total = trainees.length;
    const generated = trainees.filter(
      (t) => t.barcodeStatus === 'Generated' || t.barcodeStatus === 'Printed'
    ).length;
    const pending = trainees.filter((t) => t.barcodeStatus === 'Pending').length;
    const printed = trainees.filter((t) => t.barcodeStatus === 'Printed').length;
    return { total, generated, pending, printed };
  }, [trainees]);

  const allVisibleSelected =
    filteredTrainees.length > 0 &&
    filteredTrainees.every((t) => selectedIds.includes(t.traineeId));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(filteredTrainees.map((t) => t.traineeId));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      const merged = new Set([
        ...selectedIds,
        ...filteredTrainees.map((t) => t.traineeId),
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
    const pendingVisible = filteredTrainees
      .filter((t) => t.barcodeStatus === 'Pending')
      .map((t) => t.traineeId);

    if (pendingVisible.length === 0) {
      toast.info('All filtered trainees already have unique barcodes assigned.');
      return;
    }

    onGenerateAllPending(pendingVisible);
    toast.success(
      `Generated unique barcodes for ${pendingVisible.length} pending trainee(s).`
    );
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
      {/* A. Four Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="dojo-card flex items-center gap-4 rounded-2xl p-4.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-navy-900">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Total Trainees
            </p>
            <p className="text-2xl font-bold text-navy-900">{summary.total}</p>
          </div>
        </div>

        <div className="dojo-card flex items-center gap-4 rounded-2xl p-4.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <QrCode className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Barcode Generated
            </p>
            <p className="text-2xl font-bold text-navy-900">
              {summary.generated}
            </p>
          </div>
        </div>

        <div className="dojo-card flex items-center gap-4 rounded-2xl p-4.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Pending Assignment
            </p>
            <p className="text-2xl font-bold text-navy-900">
              {summary.pending}
            </p>
          </div>
        </div>

        <div className="dojo-card flex items-center gap-4 rounded-2xl p-4.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Printed Barcodes
            </p>
            <p className="text-2xl font-bold text-navy-900">
              {summary.printed}
            </p>
          </div>
        </div>
      </div>

      {/* B. Filters & Bulk Action Bar */}
      <div className="dojo-card rounded-2xl p-4.5 space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            aria-label="Filter by Plant"
            value={plantFilter}
            onChange={(e) => setPlantFilter(e.target.value)}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Plants</option>
            {PLANTS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Batch"
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Batches</option>
            {BATCHES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Barcode Status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | BarcodeStatus)
            }
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Barcode Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Generated">Generated</option>
            <option value="Printed">Printed</option>
          </select>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Name or Trainee ID..."
              aria-label="Search Trainee Name or ID"
              className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-8.5 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Bulk Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
          <p className="text-xs text-slate-500">
            Showing{' '}
            <strong className="text-navy-900">{filteredTrainees.length}</strong>{' '}
            trainee(s)
            {selectedIds.length > 0 && (
              <span>
                {' '}
                ·{' '}
                <strong className="text-brand-600">
                  {selectedIds.length} selected
                </strong>
              </span>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="navy"
              size="sm"
              leftIcon={<Barcode className="h-3.5 w-3.5" />}
              onClick={handleGenerateAll}
            >
              Generate All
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
        </div>
      </div>

      {/* C. Trainee Barcode Assignment Table */}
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
              {filteredTrainees.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-xs text-slate-500"
                  >
                    No trainees match the current filter criteria.
                  </td>
                </tr>
              ) : (
                filteredTrainees.map((t) => {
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
                              leftIcon={<QrCode className="h-3.5 w-3.5" />}
                              onClick={() => {
                                onGenerateBarcode(t.traineeId);
                                toast.success(
                                  `Permanent barcode generated for ${t.name}`
                                );
                              }}
                            >
                              Generate Barcode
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
