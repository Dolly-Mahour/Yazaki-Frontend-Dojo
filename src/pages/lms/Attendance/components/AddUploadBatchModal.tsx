import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  QrCode,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import { DEPARTMENTS, PLANTS } from '../mockData';
import type { BatchMetaRecord, TraineeRecord } from '../types';
import {
  buildBatchLinkedBarcode,
  downloadExcelTemplateCsv,
} from '../utils/printBarcodes';

interface ParsedUploadRow {
  rowNumber: number;
  name: string;
  traineeId: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  doj: string;
  batchCode: string;
  department: string;
  plant: string;
  trade: string;
  errors: string[];
}

interface AddUploadBatchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingTrainees: TraineeRecord[];
  existingBatches: BatchMetaRecord[];
  onBatchCreated: (
    batchMeta: BatchMetaRecord,
    newTrainees: TraineeRecord[]
  ) => void;
  onIndividualAdded: (trainee: TraineeRecord, batchMeta?: BatchMetaRecord) => void;
  onOpenBatchBarcodes: (batchCode: string) => void;
}

const SAMPLE_FIRST_NAMES = [
  'Aarav', 'Vivaan', 'Aditya', 'Rohan', 'Karan', 'Pranav', 'Siddharth', 'Omkar', 'Nikhil', 'Saurabh',
  'Priya', 'Sneha', 'Pooja', 'Neha', 'Komal', 'Ritu', 'Divya', 'Meera', 'Anjali', 'Kavita',
];
const SAMPLE_LAST_NAMES = [
  'Patel', 'Sharma', 'Kulkarni', 'Deshmukh', 'Verma', 'Yadav', 'Nair', 'Joshi', 'Pawar', 'Shinde',
  'Solanki', 'Chauhan', 'Meena', 'Rana', 'Kadam',
];
const SAMPLE_TRADES = [
  'Wire Harness',
  'Crimping',
  'Final Assembly',
  'Visual QC',
  'Continuity Test',
];

function generateSampleUploadRows(
  batchCode: string,
  count: number
): Omit<ParsedUploadRow, 'errors'>[] {
  const rows: Omit<ParsedUploadRow, 'errors'>[] = [];
  for (let i = 0; i < count; i++) {
    const first = SAMPLE_FIRST_NAMES[i % SAMPLE_FIRST_NAMES.length];
    const last = SAMPLE_LAST_NAMES[(i * 3) % SAMPLE_LAST_NAMES.length];
    const isFemale = i % SAMPLE_FIRST_NAMES.length >= 10;
    const seq = String(i + 1).padStart(3, '0');
    const traineeId = `TRN-2616-${seq}`;

    // Inject 2 realistic validation demo issues on row 12 (duplicate ID) and row 24 (missing mobile)
    rows.push({
      rowNumber: i + 1,
      name: `${first} ${last}`,
      traineeId: i === 11 ? 'TRN-2616-005' : traineeId,
      phone: i === 23 ? '' : `+91 98231 ${String(55100 + i)}`,
      gender: isFemale ? 'Female' : 'Male',
      doj: '2026-12-16',
      batchCode,
      department: DEPARTMENTS[i % 2],
      plant: PLANTS[0],
      trade: SAMPLE_TRADES[i % SAMPLE_TRADES.length],
    });
  }
  return rows;
}

function parseCsvText(text: string): Omit<ParsedUploadRow, 'errors'>[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length <= 1) return [];

  const splitCsvLine = (line: string): string[] => {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  };

  return lines.slice(1).map((line, idx) => {
    const cols = splitCsvLine(line);
    const rawGender = (cols[3] ?? 'Male').toLowerCase();
    const gender: 'Male' | 'Female' | 'Other' =
      rawGender === 'female'
        ? 'Female'
        : rawGender === 'other'
          ? 'Other'
          : 'Male';
    return {
      rowNumber: idx + 1,
      name: cols[0] ?? '',
      traineeId: (cols[1] ?? '').toUpperCase(),
      phone: cols[2] ?? '',
      gender,
      doj: cols[4] ?? new Date().toISOString().slice(0, 10),
      batchCode: (cols[5] ?? 'DOJO-B26-04').toUpperCase(),
      department: cols[6] ?? DEPARTMENTS[0],
      plant: cols[7] ?? PLANTS[0],
      trade: cols[8] ?? 'Wire Harness',
    };
  });
}

export function AddUploadBatchModal({
  open,
  onOpenChange,
  existingTrainees,
  existingBatches,
  onBatchCreated,
  onIndividualAdded,
  onOpenBatchBarcodes,
}: AddUploadBatchModalProps) {
  const [mode, setMode] = useState<'excel' | 'individual'>('excel');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Excel upload state
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [rawRows, setRawRows] = useState<Omit<ParsedUploadRow, 'errors'>[]>([]);
  const [batchName, setBatchName] = useState('DOJO Induction Batch 04');
  const [successSummary, setSuccessSummary] = useState<{
    batchCode: string;
    totalAdded: number;
    barcodesGenerated: number;
  } | null>(null);

  // Individual trainee form state
  const [indName, setIndName] = useState('');
  const [indTraineeId, setIndTraineeId] = useState('');
  const [indPhone, setIndPhone] = useState('');
  const [indGender, setIndGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [indDoj, setIndDoj] = useState(new Date().toISOString().slice(0, 10));
  const [indBatchCode, setIndBatchCode] = useState(
    existingBatches[0]?.batchCode ?? 'DOJO-B26-01'
  );
  const [indDepartment, setIndDepartment] = useState<string>(DEPARTMENTS[0]);
  const [indPlant, setIndPlant] = useState<string>(PLANTS[0]);
  const [indTrade, setIndTrade] = useState('Wire Harness');
  const [indError, setIndError] = useState('');

  const existingIdSet = useMemo(
    () => new Set(existingTrainees.map((t) => t.traineeId.toUpperCase())),
    [existingTrainees]
  );

  // Validate uploaded rows (required fields + duplicate Trainee ID detection)
  const validatedRows: ParsedUploadRow[] = useMemo(() => {
    const seenInFile = new Set<string>();
    return rawRows.map((row) => {
      const errors: string[] = [];
      if (!row.name.trim()) errors.push('Missing Trainee Name');
      if (!row.traineeId.trim()) errors.push('Missing Trainee ID');
      if (!row.phone.trim()) errors.push('Missing Mobile Number');
      if (!row.doj.trim()) errors.push('Missing Date of Joining');
      if (!row.batchCode.trim()) errors.push('Missing Batch Code');

      const normId = row.traineeId.trim().toUpperCase();
      if (normId) {
        if (existingIdSet.has(normId)) {
          errors.push('Trainee ID already exists');
        } else if (seenInFile.has(normId)) {
          errors.push('Duplicate Trainee ID in file');
        }
        seenInFile.add(normId);
      }

      return { ...row, errors };
    });
  }, [rawRows, existingIdSet]);

  const validRows = useMemo(
    () => validatedRows.filter((r) => r.errors.length === 0),
    [validatedRows]
  );
  const invalidRows = useMemo(
    () => validatedRows.filter((r) => r.errors.length > 0),
    [validatedRows]
  );

  const resetAll = () => {
    setUploadedFileName('');
    setRawRows([]);
    setSuccessSummary(null);
    setIndName('');
    setIndTraineeId('');
    setIndPhone('');
    setIndError('');
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) resetAll();
    onOpenChange(next);
  };

  const handleFileSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    setSuccessSummary(null);

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const parsed = parseCsvText(text);
      if (parsed.length > 0) {
        setRawRows(parsed);
      } else {
        // Fallback for binary .xlsx demonstration in frontend-only mode
        const nextNum = existingBatches.length + 1;
        const code = `DOJO-B26-${String(nextNum).padStart(2, '0')}`;
        setRawRows(generateSampleUploadRows(code, 45));
      }
    };
    reader.readAsText(file);
  };

  const handleLoadSampleBatch = () => {
    const nextNum = existingBatches.length + 1;
    const code = `DOJO-B26-${String(nextNum).padStart(2, '0')}`;
    setUploadedFileName(`${code}-Trainees-45.xlsx`);
    setBatchName(`DOJO Induction Batch ${String(nextNum).padStart(2, '0')}`);
    setSuccessSummary(null);
    setRawRows(generateSampleUploadRows(code, 45));
  };

  const handleConfirmBatchUpload = () => {
    if (validRows.length === 0) return;
    const first = validRows[0];
    const timestamp = `${new Date().toISOString().slice(0, 10)} ${new Date().toLocaleTimeString(
      'en-US',
      { hour: '2-digit', minute: '2-digit', hour12: true }
    )}`;

    const newTrainees: TraineeRecord[] = validRows.map((row, idx) => ({
      id: `tr-up-${Date.now()}-${idx}`,
      traineeId: row.traineeId.trim().toUpperCase(),
      name: row.name.trim(),
      email: `${row.name.trim().toLowerCase().replace(/\s+/g, '.')}@yazaki.com`,
      phone: row.phone.trim(),
      gender: row.gender,
      trade: row.trade.trim() || 'Wire Harness',
      batch: row.batchCode.trim().toUpperCase(),
      plant: row.plant.trim() || PLANTS[0],
      department: row.department.trim() || DEPARTMENTS[0],
      shift: 'Shift A',
      doj: row.doj,
      barcode: buildBatchLinkedBarcode(row.batchCode, row.doj, row.traineeId),
      barcodeStatus: 'Generated',
      generatedAt: timestamp,
    }));

    const batchMeta: BatchMetaRecord = {
      batchCode: first.batchCode.trim().toUpperCase(),
      batchName: batchName.trim() || `${first.batchCode} Induction Batch`,
      plant: first.plant.trim() || PLANTS[0],
      department: first.department.trim() || DEPARTMENTS[0],
      doj: first.doj,
      source: 'Excel Upload',
      status: 'Active',
    };

    onBatchCreated(batchMeta, newTrainees);
    setSuccessSummary({
      batchCode: batchMeta.batchCode,
      totalAdded: newTrainees.length,
      barcodesGenerated: newTrainees.length,
    });
  };

  const handleIndividualSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normId = indTraineeId.trim().toUpperCase();
    if (!indName.trim() || !normId || !indPhone.trim()) {
      setIndError('Please fill in Trainee Name, Trainee ID, and Mobile Number.');
      return;
    }
    if (existingIdSet.has(normId)) {
      setIndError(`Trainee ID "${normId}" already exists. Duplicate barcodes are not allowed.`);
      return;
    }

    const normBatch = indBatchCode.trim().toUpperCase();
    const timestamp = `${new Date().toISOString().slice(0, 10)} ${new Date().toLocaleTimeString(
      'en-US',
      { hour: '2-digit', minute: '2-digit', hour12: true }
    )}`;

    const newTrainee: TraineeRecord = {
      id: `tr-ind-${Date.now()}`,
      traineeId: normId,
      name: indName.trim(),
      email: `${indName.trim().toLowerCase().replace(/\s+/g, '.')}@yazaki.com`,
      phone: indPhone.trim(),
      gender: indGender,
      trade: indTrade.trim() || 'Wire Harness',
      batch: normBatch,
      plant: indPlant,
      department: indDepartment,
      shift: 'Shift A',
      doj: indDoj,
      barcode: buildBatchLinkedBarcode(normBatch, indDoj, normId),
      barcodeStatus: 'Generated',
      generatedAt: timestamp,
    };

    const batchExists = existingBatches.some((b) => b.batchCode === normBatch);
    const newBatchMeta: BatchMetaRecord | undefined = batchExists
      ? undefined
      : {
          batchCode: normBatch,
          batchName: `${normBatch} Manual Batch`,
          plant: indPlant,
          department: indDepartment,
          doj: indDoj,
          source: 'Manual',
          status: 'Active',
        };

    onIndividualAdded(newTrainee, newBatchMeta);
    resetAll();
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[92vh] w-[96vw] max-w-4xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <Dialog.Title className="text-base font-bold text-navy-900">
                Add / Upload Training Batch
              </Dialog.Title>
              <Dialog.Description className="text-xs text-slate-500">
                Upload an Excel sheet (30–120 trainees) or register an individual
                trainee with automatic unique barcode generation.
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

          {/* Mode Tabs */}
          {!successSummary && (
            <div className="mt-4 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setMode('excel')}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all',
                  mode === 'excel'
                    ? 'bg-navy-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                )}
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>Upload Excel</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('individual')}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all',
                  mode === 'individual'
                    ? 'bg-navy-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                )}
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Add Individual Trainee</span>
              </button>
            </div>
          )}

          {/* SUCCESS STATE AFTER BATCH CREATION */}
          {successSummary ? (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-base font-bold text-navy-900">
                Batch Created Successfully
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Batch{' '}
                <strong className="font-mono text-navy-900">
                  {successSummary.batchCode}
                </strong>{' '}
                has been registered and unique barcodes have been assigned to
                every trainee.
              </p>

              <div className="mx-auto mt-5 grid max-w-md grid-cols-2 gap-3">
                <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Total Trainees Added
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-navy-900">
                    {successSummary.totalAdded}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Barcodes Generated
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                    {successSummary.barcodesGenerated}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleOpenChange(false)}
                >
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<QrCode className="h-4 w-4" />}
                  onClick={() => {
                    const code = successSummary.batchCode;
                    handleOpenChange(false);
                    onOpenBatchBarcodes(code);
                  }}
                >
                  View &amp; Download Batch Barcodes
                </Button>
              </div>
            </div>
          ) : mode === 'excel' ? (
            /* EXCEL UPLOAD FLOW */
            <div className="mt-5 space-y-4">
              {/* Template + Upload Dropzone */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
                <div className="text-xs">
                  <p className="font-semibold text-navy-900">
                    Step 1: Prepare your trainee Excel / CSV sheet
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Columns: Trainee Name, Trainee ID, Mobile Number, Gender,
                    Date of Joining, Batch Code, Department, Unit / Plant, Trade
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={downloadExcelTemplateCsv}
                >
                  Download Excel Template
                </Button>
              </div>

              {/* Upload Zone */}
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/40 px-6 py-7 text-center">
                <Upload className="h-7 w-7 text-slate-400" />
                <p className="mt-2 text-xs font-semibold text-navy-900">
                  {uploadedFileName
                    ? `Selected file: ${uploadedFileName}`
                    : 'Upload Excel (.xlsx / .csv) containing 30–120 trainees'}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Records will be validated for missing fields and duplicate
                  Trainee IDs before batch creation.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileSelected}
                  className="hidden"
                />

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <Button
                    variant="navy"
                    size="sm"
                    leftIcon={<Upload className="h-3.5 w-3.5" />}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Choose File
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<FileSpreadsheet className="h-3.5 w-3.5" />}
                    onClick={handleLoadSampleBatch}
                  >
                    Load Sample Batch (45 Trainees)
                  </Button>
                </div>
              </div>

              {/* Validation Summary & Preview Table */}
              {validatedRows.length > 0 && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <div className="sm:col-span-1">
                      <label className="mb-1 block text-[11px] font-semibold text-navy-900">
                        Batch Name
                      </label>
                      <input
                        type="text"
                        value={batchName}
                        onChange={(e) => setBatchName(e.target.value)}
                        className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-navy-900 focus:border-navy-700 focus:outline-none"
                      />
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2">
                      <p className="text-[10px] font-bold uppercase text-slate-400">
                        Total Uploaded
                      </p>
                      <p className="text-lg font-extrabold text-navy-900">
                        {validatedRows.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2">
                      <p className="text-[10px] font-bold uppercase text-emerald-700">
                        Valid Records
                      </p>
                      <p className="text-lg font-extrabold text-emerald-700">
                        {validRows.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-2">
                      <p className="text-[10px] font-bold uppercase text-amber-700">
                        Invalid / Duplicates
                      </p>
                      <p className="text-lg font-extrabold text-amber-700">
                        {invalidRows.length}
                      </p>
                    </div>
                  </div>

                  <div className="max-h-60 overflow-auto rounded-xl border border-slate-200">
                    <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                      <thead className="sticky top-0 bg-slate-50">
                        <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="px-3 py-2">#</th>
                          <th className="px-3 py-2">Trainee ID</th>
                          <th className="px-3 py-2">Trainee Name</th>
                          <th className="px-3 py-2">Mobile</th>
                          <th className="px-3 py-2">Batch Code</th>
                          <th className="px-3 py-2">Department</th>
                          <th className="px-3 py-2">Trade</th>
                          <th className="px-3 py-2">Validation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {validatedRows.map((row) => {
                          const hasErr = row.errors.length > 0;
                          return (
                            <tr
                              key={row.rowNumber}
                              className={cn(hasErr && 'bg-amber-50/50')}
                            >
                              <td className="px-3 py-2 font-mono text-slate-400">
                                {row.rowNumber}
                              </td>
                              <td className="px-3 py-2 font-mono font-semibold text-navy-900">
                                {row.traineeId || '—'}
                              </td>
                              <td className="px-3 py-2 font-medium text-navy-900">
                                {row.name || '—'}
                              </td>
                              <td className="px-3 py-2 text-slate-600">
                                {row.phone || '—'}
                              </td>
                              <td className="px-3 py-2 font-mono text-slate-600">
                                {row.batchCode}
                              </td>
                              <td className="px-3 py-2 text-slate-600">
                                {row.department}
                              </td>
                              <td className="px-3 py-2 text-slate-600">
                                {row.trade}
                              </td>
                              <td className="px-3 py-2">
                                {hasErr ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                    {row.errors.join(', ')}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Valid
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={validRows.length === 0}
                  onClick={handleConfirmBatchUpload}
                >
                  Confirm Batch Creation ({validRows.length} Valid)
                </Button>
              </div>
            </div>
          ) : (
            /* INDIVIDUAL TRAINEE FORM */
            <form onSubmit={handleIndividualSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Trainee Name <span className="text-brand-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={indName}
                    onChange={(e) => {
                      setIndName(e.target.value);
                      if (indError) setIndError('');
                    }}
                    placeholder="e.g. Rohan Deshpande"
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Trainee ID <span className="text-brand-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={indTraineeId}
                    onChange={(e) => {
                      setIndTraineeId(e.target.value);
                      if (indError) setIndError('');
                    }}
                    placeholder="e.g. TRN-2616-099"
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 font-mono text-xs uppercase text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Mobile Number <span className="text-brand-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={indPhone}
                    onChange={(e) => setIndPhone(e.target.value)}
                    placeholder="+91 98231 55099"
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Gender
                  </label>
                  <select
                    value={indGender}
                    onChange={(e) =>
                      setIndGender(
                        e.target.value as 'Male' | 'Female' | 'Other'
                      )
                    }
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Date of Joining
                  </label>
                  <input
                    type="date"
                    required
                    value={indDoj}
                    onChange={(e) => setIndDoj(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Select Batch
                  </label>
                  <select
                    value={indBatchCode}
                    onChange={(e) => setIndBatchCode(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {existingBatches.map((b) => (
                      <option key={b.batchCode} value={b.batchCode}>
                        {b.batchCode} — {b.department}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Unit / Plant
                  </label>
                  <select
                    value={indPlant}
                    onChange={(e) => setIndPlant(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {PLANTS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Department
                  </label>
                  <select
                    value={indDepartment}
                    onChange={(e) => setIndDepartment(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Trade
                  </label>
                  <input
                    type="text"
                    value={indTrade}
                    onChange={(e) => setIndTrade(e.target.value)}
                    placeholder="e.g. Wire Harness"
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {indError && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{indError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Add Trainee &amp; Generate Barcode
                </Button>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
