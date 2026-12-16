import * as Dialog from '@radix-ui/react-dialog';
import { Download, Printer, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import type { TraineeRecord } from '../types';
import {
  downloadBarcodeSvg,
  openPrintableBarcodeSheet,
} from '../utils/printBarcodes';
import { BarcodeGraphic } from './BarcodeGraphic';

interface BarcodePreviewModalProps {
  trainee: TraineeRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMarkPrinted: (traineeId: string) => void;
}

export function BarcodePreviewModal({
  trainee,
  open,
  onOpenChange,
  onMarkPrinted,
}: BarcodePreviewModalProps) {
  if (!trainee || !trainee.barcode) return null;

  const handlePrint = () => {
    const opened = openPrintableBarcodeSheet([trainee]);
    if (opened) {
      onMarkPrinted(trainee.traineeId);
      toast.success(`Print layout opened for ${trainee.name}`);
    } else {
      toast.error('Unable to open print window. Please allow popups.');
    }
  };

  const handleDownload = () => {
    const ok = downloadBarcodeSvg(trainee);
    if (ok) {
      toast.success(`Downloaded barcode for ${trainee.traineeId}`);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/50 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none">
          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <Dialog.Title className="text-base font-bold text-navy-900">
                Trainee Barcode Preview
              </Dialog.Title>
              <Dialog.Description className="text-xs text-slate-500">
                Permanent unique barcode linked to {trainee.traineeId}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Printable Label Card Preview */}
          <div className="p-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                <span className="text-brand-600">YAZAKI · DOJO 2.0</span>
                <span className="rounded-md bg-white px-2 py-0.5 text-navy-900 ring-1 ring-slate-200">
                  {trainee.batch}
                </span>
              </div>

              <div className="mt-3 space-y-1">
                <p className="text-base font-bold text-navy-900">
                  {trainee.name}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                  <span>
                    ID: <strong className="text-navy-900">{trainee.traineeId}</strong>
                  </span>
                  <span>•</span>
                  <span>{trainee.department}</span>
                </div>
                <p className="text-[11px] text-slate-500">{trainee.plant}</p>
              </div>

              <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-4">
                <BarcodeGraphic code={trainee.barcode} height={64} />
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                <span>Status: {trainee.barcodeStatus}</span>
                {trainee.generatedAt && (
                  <span>Generated: {trainee.generatedAt}</span>
                )}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={handleDownload}
            >
              Download
            </Button>
            <Button
              variant="navy"
              size="sm"
              leftIcon={<Printer className="h-3.5 w-3.5" />}
              onClick={handlePrint}
            >
              Print Barcode
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
