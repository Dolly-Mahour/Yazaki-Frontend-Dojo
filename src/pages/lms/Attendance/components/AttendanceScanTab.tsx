import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eraser,
  Info,
  Play,
  ScanLine,
  Square,
  UserCheck,
  UserMinus,
  Users,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { useMemo, useRef, useState, type FormEvent } from 'react';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import {
  BATCHES,
  DEFAULT_ATTENDANCE_DATE,
  DEPARTMENTS,
  PLANTS,
} from '../mockData';
import type {
  AttendanceRecord,
  RecentScanRecord,
  ScanFeedback,
  TraineeRecord,
} from '../types';

interface AttendanceScanTabProps {
  trainees: TraineeRecord[];
  attendanceRecords: AttendanceRecord[];
  recentScans: RecentScanRecord[];
  onProcessScan: (params: {
    barcode: string;
    plant: string;
    department: string;
    batch: string;
    date: string;
  }) => ScanFeedback;
}

export function AttendanceScanTab({
  trainees,
  attendanceRecords,
  recentScans,
  onProcessScan,
}: AttendanceScanTabProps) {
  const [selectedPlant, setSelectedPlant] = useState<string>(PLANTS[0]);
  const [selectedDepartment, setSelectedDepartment] = useState<string>(
    DEPARTMENTS[0]
  );
  const [selectedBatch, setSelectedBatch] = useState<string>(BATCHES[0]);
  const [selectedDate, setSelectedDate] = useState<string>(
    DEFAULT_ATTENDANCE_DATE
  );
  const [scannerConnected, setScannerConnected] = useState<boolean>(true);
  const [barcodeInput, setBarcodeInput] = useState<string>('');
  const [lastFeedback, setLastFeedback] = useState<ScanFeedback | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  // Trainees belonging to the selected batch
  const batchTrainees = useMemo(
    () => trainees.filter((t) => t.batch === selectedBatch),
    [trainees, selectedBatch]
  );

  // Live attendance summary for the selected batch & date
  // Rule: Do not automatically mark unscanned trainees as Absent.
  const liveSummary = useMemo(() => {
    const recordsForBatchDate = attendanceRecords.filter(
      (r) => r.batch === selectedBatch && r.date === selectedDate
    );
    const presentIds = new Set(
      recordsForBatchDate
        .filter((r) => r.status === 'Present')
        .map((r) => r.traineeId)
    );
    const absentIds = new Set(
      recordsForBatchDate
        .filter((r) => r.status === 'Absent')
        .map((r) => r.traineeId)
    );

    const total = batchTrainees.length;
    const present = batchTrainees.filter((t) =>
      presentIds.has(t.traineeId)
    ).length;
    const absent = batchTrainees.filter(
      (t) => !presentIds.has(t.traineeId) && absentIds.has(t.traineeId)
    ).length;
    const notYetScanned = Math.max(0, total - present - absent);

    return { total, present, absent, notYetScanned };
  }, [batchTrainees, attendanceRecords, selectedBatch, selectedDate]);

  const handleToggleScanner = () => {
    setScannerConnected((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => inputRef.current?.focus(), 50);
      }
      return next;
    });
  };

  const triggerScan = (codeOverride?: string) => {
    const value = (codeOverride ?? barcodeInput).trim();
    const feedback = onProcessScan({
      barcode: value,
      plant: selectedPlant,
      department: selectedDepartment,
      batch: selectedBatch,
      date: selectedDate,
    });
    setLastFeedback(feedback);
    if (feedback.type === 'success') {
      setBarcodeInput('');
    }
    inputRef.current?.focus();
  };

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!scannerConnected) return;
    triggerScan();
  };

  // Sample barcodes for quick 1-click simulation in demo
  const quickSampleBarcodes = useMemo(() => {
    const batchAssigned = batchTrainees
      .filter((t) => Boolean(t.barcode))
      .slice(0, 3);
    const otherBatchTrainee = trainees.find(
      (t) => t.batch !== selectedBatch && Boolean(t.barcode)
    );
    return {
      batchAssigned,
      otherBatchTrainee,
    };
  }, [batchTrainees, trainees, selectedBatch]);

  return (
    <div className="space-y-5">
      {/* A. Top Operational Controls */}
      <div className="dojo-card rounded-2xl p-4.5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Session Context &amp; Scanner Status
          </p>

          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
              scannerConnected
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-red-200 bg-red-50 text-red-700'
            )}
          >
            {scannerConnected ? (
              <Wifi className="h-3.5 w-3.5" />
            ) : (
              <WifiOff className="h-3.5 w-3.5" />
            )}
            {scannerConnected ? 'Scanner Connected' : 'Scanner Disconnected'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">
              Select Plant
            </label>
            <select
              value={selectedPlant}
              onChange={(e) => setSelectedPlant(e.target.value)}
              className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-800 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              {PLANTS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">
              Select Department
            </label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-800 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">
              Select Batch
            </label>
            <select
              value={selectedBatch}
              onChange={(e) => {
                setSelectedBatch(e.target.value);
                setLastFeedback(null);
              }}
              className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-800 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              {BATCHES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">
              Attendance Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setLastFeedback(null);
              }}
              className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-800 focus:border-navy-700 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* D. Live Attendance Summary (4 cards) */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div className="dojo-card flex items-center gap-3.5 rounded-2xl p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-navy-900">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Total Trainees
            </p>
            <p className="text-xl font-bold text-navy-900">
              {liveSummary.total}
            </p>
          </div>
        </div>

        <div className="dojo-card flex items-center gap-3.5 rounded-2xl p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Present</p>
            <p className="text-xl font-bold text-emerald-700">
              {liveSummary.present}
            </p>
          </div>
        </div>

        <div className="dojo-card flex items-center gap-3.5 rounded-2xl p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <UserMinus className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Absent</p>
            <p className="text-xl font-bold text-red-700">
              {liveSummary.absent}
            </p>
          </div>
        </div>

        <div className="dojo-card flex items-center gap-3.5 rounded-2xl p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Not Yet Scanned
            </p>
            <p className="text-xl font-bold text-orange-700">
              {liveSummary.notYetScanned}
            </p>
          </div>
        </div>
      </div>

      {/* B & C: Barcode Scanning Area + Last Scanned Trainee Card */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Prominent Barcode Scanner Input Area */}
        <div className="dojo-card rounded-2xl p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-white">
                <ScanLine className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-navy-900">
                  Barcode Attendance Scanner
                </h2>
                <p className="text-[11px] text-slate-500">
                  Scan or enter trainee barcode for batch{' '}
                  <strong className="text-navy-900">{selectedBatch}</strong> (
                  {selectedDate})
                </p>
              </div>
            </div>

            <Button
              variant={scannerConnected ? 'secondary' : 'navy'}
              size="sm"
              leftIcon={
                scannerConnected ? (
                  <Square className="h-3 w-3" />
                ) : (
                  <Play className="h-3 w-3" />
                )
              }
              onClick={handleToggleScanner}
            >
              {scannerConnected ? 'Disconnect Scanner' : 'Start Scanner'}
            </Button>
          </div>

          <form onSubmit={handleFormSubmit} className="mt-4 space-y-4">
            <div className="relative">
              <ScanLine className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                disabled={!scannerConnected}
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                placeholder={
                  scannerConnected
                    ? 'Scan trainee barcode (e.g. YZK-DOJO-YZ1810) and press Enter...'
                    : 'Click "Start Scanner" to enable barcode input...'
                }
                aria-label="Barcode input"
                className="h-13 w-full rounded-xl border-2 border-slate-200 bg-slate-50/70 pl-12 pr-4 font-mono text-sm font-semibold text-navy-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-navy-900 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="submit"
                variant="navy"
                size="md"
                disabled={!scannerConnected}
                leftIcon={<ScanLine className="h-4 w-4" />}
              >
                Scan Barcode
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="md"
                leftIcon={<Eraser className="h-4 w-4" />}
                onClick={() => {
                  setBarcodeInput('');
                  inputRef.current?.focus();
                }}
              >
                Clear Input
              </Button>
            </div>
          </form>

          {/* Demo Quick-Test Barcodes */}
          <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5">
            <p className="mb-2 text-[11px] font-semibold text-slate-500">
              Quick Demo Simulation (Click to fill &amp; scan):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {quickSampleBarcodes.batchAssigned.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  disabled={!scannerConnected}
                  onClick={() => {
                    if (t.barcode) {
                      setBarcodeInput(t.barcode);
                      triggerScan(t.barcode);
                    }
                  }}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-navy-900 transition-colors hover:border-navy-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  {t.barcode} ({t.name.split(' ')[0]})
                </button>
              ))}
              {quickSampleBarcodes.otherBatchTrainee?.barcode && (
                <button
                  type="button"
                  disabled={!scannerConnected}
                  onClick={() => {
                    const code =
                      quickSampleBarcodes.otherBatchTrainee?.barcode ?? '';
                    setBarcodeInput(code);
                    triggerScan(code);
                  }}
                  className="cursor-pointer rounded-lg border border-orange-200 bg-orange-50/70 px-2.5 py-1 font-mono text-[11px] font-medium text-orange-700 transition-colors hover:bg-orange-100 disabled:opacity-50"
                >
                  {quickSampleBarcodes.otherBatchTrainee.barcode} (Wrong Batch)
                </button>
              )}
              <button
                type="button"
                disabled={!scannerConnected}
                onClick={() => {
                  setBarcodeInput('INVALID-999');
                  triggerScan('INVALID-999');
                }}
                className="cursor-pointer rounded-lg border border-red-200 bg-red-50/70 px-2.5 py-1 font-mono text-[11px] font-medium text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
              >
                INVALID-999
              </button>
            </div>
          </div>

          {/* Informational DOJO Attendance Rules */}
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue-200/70 bg-blue-50/50 px-3.5 py-2.5 text-[11px] text-slate-600">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
            <span>
              Only trainees registered in <strong>{selectedBatch}</strong> are
              accepted. Unscanned trainees remain <strong>Not Yet Scanned</strong>{' '}
              (not automatically marked absent). Days 1–3 induction &amp; Day 8
              assessment attendance rules apply per DOJO SOP.
            </span>
          </div>
        </div>

        {/* Right: Last Scanned Trainee Card */}
        <div className="dojo-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-5">
          <div>
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-navy-900">
                Last Scanned Trainee
              </h2>
              {lastFeedback && (
                <span className="font-mono text-[11px] text-slate-500">
                  {lastFeedback.scanTime}
                </span>
              )}
            </div>

            {!lastFeedback ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <ScanLine className="h-6 w-6" />
                </div>
                <p className="text-xs font-semibold text-slate-700">
                  Waiting for barcode scan
                </p>
                <p className="mt-1 max-w-xs text-[11px] text-slate-500">
                  Scan a trainee barcode on the left to record attendance and
                  view verification status here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Status Feedback Banner */}
                <div
                  className={cn(
                    'flex items-start gap-2.5 rounded-xl border p-3.5',
                    lastFeedback.type === 'success'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : lastFeedback.type === 'duplicate'
                        ? 'border-orange-200 bg-orange-50 text-orange-800'
                        : 'border-red-200 bg-red-50 text-red-800'
                  )}
                >
                  {lastFeedback.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600" />
                  ) : lastFeedback.type === 'duplicate' ? (
                    <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-orange-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-red-600" />
                  )}
                  <div>
                    <p className="text-xs font-bold">{lastFeedback.title}</p>
                    <p className="mt-0.5 text-[11px] opacity-90">
                      {lastFeedback.message}
                    </p>
                  </div>
                </div>

                {/* Trainee Details (if found) */}
                {lastFeedback.trainee && (
                  <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Trainee Name
                      </p>
                      <p className="mt-0.5 font-bold text-navy-900">
                        {lastFeedback.trainee.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Trainee ID
                      </p>
                      <p className="mt-0.5 font-semibold text-navy-900">
                        {lastFeedback.trainee.traineeId}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Batch
                      </p>
                      <p className="mt-0.5 font-medium text-slate-700">
                        {lastFeedback.trainee.batch}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Department
                      </p>
                      <p className="mt-0.5 font-medium text-slate-700">
                        {lastFeedback.trainee.department}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Scan Time
                      </p>
                      <p className="mt-0.5 font-mono font-medium text-slate-700">
                        {lastFeedback.scanTime}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Attendance Status
                      </p>
                      <span
                        className={cn(
                          'mt-1 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold',
                          lastFeedback.attendanceStatus === 'Present'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-red-200 bg-red-50 text-red-700'
                        )}
                      >
                        {lastFeedback.attendanceStatus ?? 'Rejected'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* E. Recent Scans Table */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="h-4.5 w-1 rounded-full bg-brand-600" />
            <h3 className="text-sm font-bold text-navy-900">Recent Scans</h3>
          </div>
          <span className="text-xs text-slate-500">
            Latest {recentScans.length} scan(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Trainee ID</th>
                <th className="px-4 py-3">Trainee Name</th>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Scan Time</th>
                <th className="px-5 py-3 text-right">Attendance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentScans.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-xs text-slate-500"
                  >
                    No scans recorded in this session yet.
                  </td>
                </tr>
              ) : (
                recentScans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-semibold text-navy-900">
                      {scan.traineeId}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {scan.traineeName}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{scan.batch}</td>
                    <td className="px-4 py-3 font-mono text-slate-600">
                      {scan.scanTime}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {scan.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
