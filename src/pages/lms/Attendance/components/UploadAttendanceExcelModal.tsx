import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  Upload,
  X,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import {
  useAttendanceService,
  type BulkAttendanceUploadResult,
} from '../../../../services';

interface UploadAttendanceExcelModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploaded: (result: BulkAttendanceUploadResult) => Promise<void> | void;
}

export function UploadAttendanceExcelModal({
  open,
  onOpenChange,
  onUploaded,
}: UploadAttendanceExcelModalProps) {
  const attendanceService = useAttendanceService();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadResult, setUploadResult] =
    useState<BulkAttendanceUploadResult | null>(null);

  const resetState = () => {
    setSelectedFile(null);
    setIsUploading(false);
    setErrorMessage(null);
    setUploadResult(null);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) resetState();
    onOpenChange(next);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSelectedFile(file);
    setErrorMessage(null);
    setUploadResult(null);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setIsUploading(true);
    setErrorMessage(null);
    setUploadResult(null);

    try {
      const result = await attendanceService.uploadExcel(selectedFile);
      setUploadResult(result);
      await onUploaded(result);

      if (result.markedCount > 0 && result.failedCount === 0) {
        toast.success(
          `Uploaded ${result.markedCount} attendance record(s) from ${selectedFile.name}.`
        );
      } else if (result.markedCount > 0 && result.failedCount > 0) {
        toast.warning(
          `Imported ${result.markedCount} record(s), with ${result.failedCount} issue(s) shown in the modal.`
        );
      } else {
        setErrorMessage(
          `No attendance records were imported (${result.failedCount} row issue(s) found). Review the details below.`
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to upload attendance Excel file.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/45 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[95vw] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <Dialog.Title className="text-base font-bold text-navy-900">
                Upload Attendance Excel
              </Dialog.Title>
              <Dialog.Description className="text-xs text-slate-500">
                Upload an Excel (.xlsx) or CSV attendance sheet (supports
                row-wise Date/Status or daily date columns with codes P/G, AB,
                H/D, P/A, P/B, P/C).
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="mt-5 space-y-4">
            {/* File Drop / Picker */}
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 px-6 py-7 text-center">
              <FileSpreadsheet className="h-8 w-8 text-emerald-600" />
              <p className="mt-2 text-xs font-semibold text-navy-900">
                {selectedFile
                  ? `Selected: ${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)`
                  : 'Select your LC / Employee Attendance Excel (.xlsx or .csv) file'}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Any formatting, missing-column, duplicate, or unknown-employee
                issues will be displayed right here.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="mt-4 flex items-center gap-2">
                <Button
                  variant="navy"
                  size="sm"
                  disabled={isUploading}
                  leftIcon={<Upload className="h-3.5 w-3.5" />}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {selectedFile ? 'Choose Another File' : 'Choose Excel File'}
                </Button>
              </div>
            </div>

            {/* File / Server Error Alert inside Modal */}
            {errorMessage && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <div className="space-y-0.5">
                  <p className="font-bold text-red-800">Excel Upload Issue</p>
                  <p className="leading-relaxed">{errorMessage}</p>
                </div>
              </div>
            )}

            {/* Upload Summary */}
            {uploadResult && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                    <p className="text-[10px] font-bold uppercase text-slate-400">
                      Total Rows Read
                    </p>
                    <p className="text-lg font-extrabold text-navy-900">
                      {uploadResult.totalRows}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5">
                    <p className="text-[10px] font-bold uppercase text-emerald-700">
                      Records Imported
                    </p>
                    <p className="text-lg font-extrabold text-emerald-700">
                      {uploadResult.markedCount}
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-2.5">
                    <p className="text-[10px] font-bold uppercase text-amber-700">
                      Rows / Cells With Issues
                    </p>
                    <p className="text-lg font-extrabold text-amber-700">
                      {uploadResult.failedCount}
                    </p>
                  </div>
                </div>

                {uploadResult.markedCount > 0 &&
                  uploadResult.failedCount === 0 && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>
                        All {uploadResult.markedCount} attendance record(s) were
                        imported and are now shown in the attendance table.
                      </span>
                    </div>
                  )}

                {/* Row-wise Excel issues table */}
                {uploadResult.failed.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-amber-800">
                      Excel Row Issues ({uploadResult.failed.length})
                    </p>
                    <div className="max-h-56 overflow-auto rounded-xl border border-amber-200">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead className="sticky top-0 bg-amber-50">
                          <tr className="border-b border-amber-200 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                            <th className="px-3 py-2">Row #</th>
                            <th className="px-3 py-2">Employee / Trainee ID</th>
                            <th className="px-3 py-2">Date</th>
                            <th className="px-3 py-2">Issue</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-amber-100 bg-white">
                          {uploadResult.failed.map((item, idx) => (
                            <tr key={`${item.rowNumber}-${idx}`}>
                              <td className="whitespace-nowrap px-3 py-2 font-mono font-semibold text-navy-900">
                                {item.rowNumber}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2 font-mono text-slate-700">
                                {item.identifier ?? '—'}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                                {item.date ?? '—'}
                              </td>
                              <td className="px-3 py-2 text-red-700">
                                {item.error}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <Button
                variant="secondary"
                size="sm"
                disabled={isUploading}
                onClick={() => handleOpenChange(false)}
              >
                {uploadResult ? 'Close & View Table' : 'Cancel'}
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={!selectedFile || isUploading}
                leftIcon={<Upload className="h-3.5 w-3.5" />}
                onClick={() => void handleUpload()}
              >
                {isUploading ? 'Uploading...' : 'Upload Attendance'}
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
