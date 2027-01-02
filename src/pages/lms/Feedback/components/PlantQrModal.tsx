import * as Dialog from '@radix-ui/react-dialog';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Printer,
  QrCode,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import { buildQrSvgString, generateQrMatrix } from '../utils/qrCode';

export interface PlantOption {
  id: string;
  name: string;
  regionName: string;
}

export interface DepartmentOption {
  id: string;
  name: string;
  plantId: string;
}

interface PlantQrModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plants: PlantOption[];
  departments: DepartmentOption[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function PlantQrModal({
  open,
  onOpenChange,
  plants,
  departments,
}: PlantQrModalProps) {
  const [selectedPlantId, setSelectedPlantId] = useState<string>(
    plants[0]?.id ?? ''
  );
  const [selectedDeptId, setSelectedDeptId] = useState<string>('ALL');
  const [copied, setCopied] = useState(false);

  const activePlant = useMemo(() => {
    if (plants.length === 0) return null;
    return plants.find((p) => p.id === selectedPlantId) ?? plants[0];
  }, [plants, selectedPlantId]);

  const plantDepts = useMemo(() => {
    if (!activePlant) return [];
    return departments.filter((d) => d.plantId === activePlant.id);
  }, [departments, activePlant]);

  const activeDept = useMemo(
    () =>
      selectedDeptId === 'ALL'
        ? null
        : plantDepts.find((d) => d.id === selectedDeptId) ?? null,
    [plantDepts, selectedDeptId]
  );

  const feedbackUrl = useMemo(() => {
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}/feedback`
        : '/feedback';
    const params = new URLSearchParams();
    if (activePlant) {
      params.set('plant', activePlant.name);
      if (activePlant.regionName) params.set('region', activePlant.regionName);
    }
    if (activeDept) {
      params.set('dept', activeDept.name);
    }
    params.set('src', 'qr');
    return `${base}?${params.toString()}`;
  }, [activePlant, activeDept]);

  const qrMatrix = useMemo(() => generateQrMatrix(feedbackUrl), [feedbackUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(feedbackUrl);
      setCopied(true);
      toast.success('Feedback form link copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy link. Please copy it manually.');
    }
  };

  const handleDownloadSvg = () => {
    const svg = buildQrSvgString(feedbackUrl, 512);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (activePlant?.name ?? 'Plant')
      .replace(/[^a-zA-Z0-9_-]+/g, '_');
    link.href = url;
    link.download = `Feedback_QR_${safeName}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded QR code SVG for ${activePlant?.name ?? 'Plant'}.`);
  };

  const handlePrintPoster = () => {
    const win = window.open('', '_blank', 'width=760,height=920');
    if (!win) {
      toast.error('Pop-up blocked. Please allow pop-ups to print the QR poster.');
      return;
    }

    const svg = buildQrSvgString(feedbackUrl, 300);
    const plantLabel = escapeHtml(activePlant?.name ?? 'Yazaki Plant');
    const regionLabel = escapeHtml(activePlant?.regionName ?? '');
    const deptLabel = activeDept ? escapeHtml(activeDept.name) : '';
    const safeUrl = escapeHtml(feedbackUrl);

    win.document.open();
    win.document.write(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Plant Feedback QR — ${plantLabel}</title>
  <style>
    body { font-family: Inter, system-ui, -apple-system, sans-serif; margin: 0; padding: 32px; background: #f8fafc; color: #0e1a35; display: flex; justify-content: center; }
    .poster { width: 540px; background: #ffffff; border: 2px solid #0e1a35; border-radius: 20px; overflow: hidden; text-align: center; }
    .banner { background: #0e1a35; color: #ffffff; padding: 24px 28px; }
    .accent { width: 48px; height: 4px; background: #d1151a; border-radius: 99px; margin: 0 auto 12px; }
    .banner h1 { margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
    .banner p { margin: 6px 0 0; font-size: 13px; color: #cbd5e1; }
    .body { padding: 32px 28px 28px; }
    .pill { display: inline-block; background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; border-radius: 999px; padding: 6px 16px; font-size: 13px; font-weight: 700; margin-bottom: 20px; }
    .qr-wrap { display: inline-block; padding: 16px; border: 2px dashed #cbd5e1; border-radius: 16px; background: #ffffff; }
    .instruction { margin: 20px 0 6px; font-size: 16px; font-weight: 700; color: #0e1a35; }
    .sub { margin: 0; font-size: 12.5px; color: #475569; line-height: 1.5; }
    .url { margin-top: 18px; font-family: monospace; font-size: 10.5px; color: #64748b; word-break: break-all; background: #f1f5f9; padding: 8px 12px; border-radius: 8px; }
    @media print { body { background: #ffffff; padding: 0; } }
  </style>
</head>
<body>
  <div class="poster">
    <div class="banner">
      <div class="accent"></div>
      <h1>Share Your Plant Feedback</h1>
      <p>Yazaki India Private Limited — DOJO 2.0 Learning Center</p>
    </div>
    <div class="body">
      <div class="pill">${plantLabel}${regionLabel ? ` · ${regionLabel}` : ''}${deptLabel ? ` · ${deptLabel}` : ''}</div>
      <div class="qr-wrap">${svg}</div>
      <p class="instruction">Scan this QR code with your phone camera</p>
      <p class="sub">Share suggestions, training feedback, workstation concerns, or safety observations. Anonymous submissions are supported.</p>
      <div class="url">${safeUrl}</div>
    </div>
  </div>
  <script>window.onload = function () { window.print(); };</script>
</body>
</html>`);
    win.document.close();
  };

  const quiet = 4;
  const viewBoxSize = qrMatrix.length + quiet * 2;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-900/50 backdrop-blur-xs" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[95vw] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none">
          <div className="flex items-center justify-between border-b border-slate-100 bg-navy-900 px-5 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600/90 text-white">
                <QrCode className="h-4 w-4" />
              </div>
              <div>
                <Dialog.Title className="text-sm font-bold">
                  Plant Feedback QR Code
                </Dialog.Title>
                <Dialog.Description className="text-[11px] text-slate-300">
                  Print or share this QR code so plant personnel can submit feedback
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="space-y-4 p-5">
            {/* Plant & Optional Department Selectors */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Select Plant
                </label>
                <select
                  value={activePlant?.id ?? ''}
                  onChange={(e) => {
                    setSelectedPlantId(e.target.value);
                    setSelectedDeptId('ALL');
                  }}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                >
                  {plants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                      {p.regionName ? ` (${p.regionName})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Department (Optional)
                </label>
                <select
                  value={selectedDeptId}
                  onChange={(e) => setSelectedDeptId(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                >
                  <option value="ALL">All Departments (Plant-Wide)</option>
                  {plantDepts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Scannable QR Preview Card */}
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center">
              <span className="mb-3 inline-flex items-center rounded-full border border-red-200 bg-red-50 px-3 py-0.5 text-[11px] font-bold text-brand-700">
                {activePlant?.name ?? 'Plant'}
                {activeDept ? ` · ${activeDept.name}` : ' · Plant-Wide'}
              </span>

              <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
                <svg
                  viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
                  className="h-48 w-48"
                  shapeRendering="crispEdges"
                  role="img"
                  aria-label={`QR code for ${activePlant?.name ?? 'Plant'} feedback form`}
                >
                  <rect
                    width={viewBoxSize}
                    height={viewBoxSize}
                    fill="#ffffff"
                  />
                  <g fill="#0e1a35">
                    {qrMatrix.map((row, r) =>
                      row.map((dark, c) =>
                        dark ? (
                          <rect
                            key={`${r}-${c}`}
                            x={c + quiet}
                            y={r + quiet}
                            width={1}
                            height={1}
                          />
                        ) : null
                      )
                    )}
                  </g>
                </svg>
              </div>

              <p className="mt-3 text-xs font-semibold text-navy-900">
                Scan with any phone camera to open the Feedback Form
              </p>
              <p className="mt-1 max-w-full break-all rounded-lg bg-white px-2.5 py-1.5 font-mono text-[10.5px] text-slate-500 ring-1 ring-slate-200">
                {feedbackUrl}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={
                    copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )
                  }
                  onClick={handleCopy}
                >
                  {copied ? 'Copied' : 'Copy Link'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                  onClick={() => window.open(feedbackUrl, '_blank', 'noopener')}
                >
                  Open Form
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={handleDownloadSvg}
                >
                  Download SVG
                </Button>
                <Button
                  variant="navy"
                  size="sm"
                  leftIcon={<Printer className="h-3.5 w-3.5" />}
                  onClick={handlePrintPoster}
                >
                  Print Poster
                </Button>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
