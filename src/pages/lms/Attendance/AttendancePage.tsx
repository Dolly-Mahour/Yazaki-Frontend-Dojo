import {
  CheckCircle2,
  Layers,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../utils/cn';
import { AddUploadBatchModal } from './components/AddUploadBatchModal';
import { AttendanceRegisterTab } from './components/AttendanceRegisterTab';
import { BatchBarcodeModal } from './components/BatchBarcodeModal';
import {
  DEFAULT_ATTENDANCE_DATE,
  DEPARTMENTS,
  INITIAL_ATTENDANCE_RECORDS,
  INITIAL_TRAINEES,
  PLANTS,
} from './mockData';
import type {
  AttendanceRecord,
  BatchMetaRecord,
  TraineeRecord,
} from './types';

const INITIAL_BATCHES: BatchMetaRecord[] = [
  {
    batchCode: 'DOJO-B26-01',
    batchName: 'Pune Harness Induction Batch 01',
    plant: PLANTS[0],
    department: DEPARTMENTS[0],
    doj: '2026-12-08',
    source: 'Excel Upload',
    status: 'Active',
  },
  {
    batchCode: 'DOJO-B26-02',
    batchName: 'Pune Final Assembly Batch 02',
    plant: PLANTS[0],
    department: DEPARTMENTS[1],
    doj: '2026-12-10',
    source: 'Excel Upload',
    status: 'Active',
  },
  {
    batchCode: 'DOJO-B26-03',
    batchName: 'Chennai & Bhiwadi Multi-Trade Batch 03',
    plant: PLANTS[1],
    department: DEPARTMENTS[2],
    doj: '2026-12-12',
    source: 'Excel Upload',
    status: 'Active',
  },
];

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

function formatCurrentDateTime(): string {
  const now = new Date();
  return `${now.toISOString().slice(0, 10)} ${now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })}`;
}

interface AttendancePageProps {
  mode?: 'barcode' | 'attendance';
}

export function AttendancePage({ mode = 'attendance' }: AttendancePageProps) {
  const navigate = useNavigate();
  const isBarcodePage = mode === 'barcode';
  const [batches, setBatches] = useState<BatchMetaRecord[]>(INITIAL_BATCHES);
  const [trainees, setTrainees] = useState<TraineeRecord[]>(INITIAL_TRAINEES);
  const [attendanceRecords, setAttendanceRecords] = useState<
    AttendanceRecord[]
  >(INITIAL_ATTENDANCE_RECORDS);

  // Batch Listing filter & modals
  const [batchSearch, setBatchSearch] = useState('');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [barcodeModalBatchCode, setBarcodeModalBatchCode] = useState<
    string | null
  >(null);
  const [isSyncingExternal, setIsSyncingExternal] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState('Today, 09:15 AM');

  const handleMarkPrinted = useCallback((traineeIds: string[]) => {
    const idSet = new Set(traineeIds);
    const timestamp = formatCurrentDateTime();
    setTrainees((prev) =>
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

  const handleBatchCreated = useCallback(
    (batchMeta: BatchMetaRecord, newTrainees: TraineeRecord[]) => {
      setBatches((prev) => {
        const exists = prev.some((b) => b.batchCode === batchMeta.batchCode);
        return exists ? prev : [batchMeta, ...prev];
      });
      setTrainees((prev) => [...newTrainees, ...prev]);
      toast.success(
        `Batch ${batchMeta.batchCode} created with ${newTrainees.length} trainees and unique barcodes.`
      );
    },
    []
  );

  const handleIndividualAdded = useCallback(
    (trainee: TraineeRecord, newBatchMeta?: BatchMetaRecord) => {
      if (newBatchMeta) {
        setBatches((prev) => [newBatchMeta, ...prev]);
      }
      setTrainees((prev) => [trainee, ...prev]);
      toast.success(
        `${trainee.name} (${trainee.traineeId}) added to ${trainee.batch} with barcode ${trainee.barcode}.`
      );
    },
    []
  );

  // Simulate ACsent / CLMS external attendance sync
  const handleSyncExternalAttendance = () => {
    setIsSyncingExternal(true);
    setTimeout(() => {
      const syncTime = formatCurrentTime();
      const today = DEFAULT_ATTENDANCE_DATE;

      setAttendanceRecords((prev) => {
        const existingTodayIds = new Set(
          prev.filter((r) => r.date === today).map((r) => r.traineeId)
        );
        const missingTrainees = trainees
          .filter((t) => !existingTodayIds.has(t.traineeId))
          .slice(0, 6);

        const synced: AttendanceRecord[] = missingTrainees.map((t, idx) => ({
          id: `sync-${Date.now()}-${idx}`,
          traineeId: t.traineeId,
          traineeName: t.name,
          batch: t.batch,
          plant: t.plant,
          department: t.department,
          date: today,
          checkInTime: syncTime,
          status: 'Present',
          trainingDayLabel: 'ACsent / CLMS Sync',
          source: 'ACsent / CLMS Sync',
        }));

        return [...synced, ...prev];
      });

      setLastSyncedAt(`Today, ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}`);
      setIsSyncingExternal(false);
      toast.success(
        'Synchronized attendance records from ACsent / CLMS successfully.'
      );
    }, 600);
  };

  // Enriched batch rows for the main Batch Listing Section
  const batchRows = useMemo(() => {
    const q = batchSearch.trim().toLowerCase();
    return batches
      .map((b) => {
        const members = trainees.filter((t) => t.batch === b.batchCode);
        const barcodesGenerated = members.filter((t) => Boolean(t.barcode)).length;
        const presentToday = attendanceRecords.filter(
          (r) =>
            r.batch === b.batchCode &&
            r.date === DEFAULT_ATTENDANCE_DATE &&
            r.status === 'Present'
        ).length;
        const absentToday = Math.max(0, members.length - presentToday);

        return {
          ...b,
          totalTrainees: members.length,
          barcodesGenerated,
          presentToday,
          absentToday,
        };
      })
      .filter((b) => {
        if (!q) return true;
        return (
          b.batchCode.toLowerCase().includes(q) ||
          b.batchName.toLowerCase().includes(q) ||
          b.plant.toLowerCase().includes(q) ||
          b.department.toLowerCase().includes(q)
        );
      });
  }, [batches, trainees, attendanceRecords, batchSearch]);

  const totalGeneratedBarcodes = useMemo(
    () => trainees.filter((t) => Boolean(t.barcode)).length,
    [trainees]
  );

  const presentTodayCount = useMemo(
    () =>
      attendanceRecords.filter(
        (r) => r.date === DEFAULT_ATTENDANCE_DATE && r.status === 'Present'
      ).length,
    [attendanceRecords]
  );

  const pendingBarcodeCount = useMemo(
    () => trainees.filter((t) => !t.barcode).length,
    [trainees]
  );

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title={isBarcodePage ? 'Barcode Management' : 'Trainees Attendance'}
        description={
          isBarcodePage
            ? 'Upload training batches, generate unique trainee barcodes, and download or print barcode sheets.'
            : 'View and export daily trainee attendance registers synced from external attendance & barcode scanning software .'
        }
        showBreadcrumbs
        breadcrumbs={[
          { label: 'LMS', path: '/lms/overview' },
          { label: isBarcodePage ? 'Barcode Management' : 'Trainees Attendance' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {!isBarcodePage && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={
                  <RefreshCw
                    className={cn(
                      'h-3.5 w-3.5',
                      isSyncingExternal && 'animate-spin'
                    )}
                  />
                }
                onClick={handleSyncExternalAttendance}
              >
                Sync ACsent / CLMS
              </Button>
            )}
            {isBarcodePage && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => setUploadModalOpen(true)}
              >
                Add / Upload Batch
              </Button>
            )}
          </div>
        }
      />

      {/* Compact Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="dojo-card flex items-center justify-between rounded-2xl border-t-[3px] border-t-navy-900 px-5 py-3.5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Batches
            </p>
            <p className="mt-1 text-2xl font-extrabold text-navy-900">
              {batches.length}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-navy-900">
            <Layers className="h-4.5 w-4.5" />
          </div>
        </div>

        <div className="dojo-card flex items-center justify-between rounded-2xl border-t-[3px] border-t-blue-600 px-5 py-3.5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Registered Trainees
            </p>
            <p className="mt-1 text-2xl font-extrabold text-navy-900">
              {trainees.length}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Users className="h-4.5 w-4.5" />
          </div>
        </div>

        {isBarcodePage ? (
          <>
            <div className="dojo-card flex items-center justify-between rounded-2xl border-t-[3px] border-t-emerald-500 px-5 py-3.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Unique Barcodes Active
                </p>
                <p className="mt-1 text-2xl font-extrabold text-navy-900">
                  {totalGeneratedBarcodes}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <QrCode className="h-4.5 w-4.5" />
              </div>
            </div>

            <div className="dojo-card flex items-center justify-between rounded-2xl border-t-[3px] border-t-amber-500 px-5 py-3.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Pending Barcodes
                </p>
                <p className="mt-1 text-2xl font-extrabold text-navy-900">
                  {pendingBarcodeCount}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <QrCode className="h-4.5 w-4.5" />
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="dojo-card flex items-center justify-between rounded-2xl border-t-[3px] border-t-emerald-500 px-5 py-3.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Present Today
                </p>
                <p className="mt-1 text-2xl font-extrabold text-navy-900">
                  {presentTodayCount}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-4.5 w-4.5" />
              </div>
            </div>

            <div className="dojo-card flex items-center justify-between rounded-2xl border-t-[3px] border-t-slate-400 px-5 py-3.5">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  ACsent / CLMS Sync
                </p>
                <p className="mt-1 truncate text-sm font-bold text-navy-900">
                  {lastSyncedAt}
                </p>
                <p className="text-[11px] text-emerald-700">Connected (Demo)</p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-4.5 w-4.5" />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Batch Listing (Default & Only View on Barcode Management page) */}
      {isBarcodePage && (
        <div className="dojo-card overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-navy-900">
                Training Batches Directory
              </h2>
              <p className="text-xs text-slate-500">
                Click Manage Barcodes on any batch to open Barcode Assignment
                for that batch&apos;s trainees.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={batchSearch}
                onChange={(e) => setBatchSearch(e.target.value)}
                placeholder="Search batch, plant, dept..."
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-8.5 pr-3 text-xs text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="whitespace-nowrap px-3.5 py-3">Batch Code</th>
                  <th className="whitespace-nowrap px-3.5 py-3">Batch Name</th>
                  <th className="whitespace-nowrap px-3.5 py-3">Unit / Plant</th>
                  <th className="whitespace-nowrap px-3.5 py-3">Department</th>
                  <th className="whitespace-nowrap px-3.5 py-3">Joining Date</th>
                  <th className="whitespace-nowrap px-3 py-3 text-center">
                    Trainees
                  </th>
                  <th className="whitespace-nowrap px-3 py-3 text-center">
                    Barcodes
                  </th>
                  <th className="whitespace-nowrap px-3 py-3 text-center">
                    Present / Absent
                  </th>
                  <th className="whitespace-nowrap px-3.5 py-3">Status</th>
                  <th className="whitespace-nowrap px-3.5 py-3 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {batchRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-6 py-10 text-center text-slate-500"
                    >
                      No batches match your search query.
                    </td>
                  </tr>
                ) : (
                  batchRows.map((row) => (
                    <tr
                      key={row.batchCode}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="whitespace-nowrap px-3.5 py-3 font-mono font-bold text-navy-900">
                        {row.batchCode}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-3">
                        <span className="font-semibold text-navy-900">
                          {row.batchName}
                        </span>
                        <span className="ml-2 text-[10.5px] text-slate-400">
                          ({row.source})
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-3 text-slate-700">
                        {row.plant}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-3 text-slate-700">
                        {row.department}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-3 text-slate-600">
                        {row.doj}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-center font-bold text-navy-900">
                        {row.totalTrainees}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-center">
                        <span className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                          {row.barcodesGenerated}/{row.totalTrainees}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-center">
                        <span className="font-semibold text-emerald-700">
                          {row.presentToday}
                        </span>
                        <span className="mx-1 text-slate-300">/</span>
                        <span className="font-semibold text-slate-500">
                          {row.absentToday}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-3">
                        <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                          {row.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-3 text-right">
                        <Button
                          variant="navy"
                          size="sm"
                          leftIcon={<QrCode className="h-3.5 w-3.5" />}
                          onClick={() =>
                            navigate(
                              `/lms/barcode/batch/${encodeURIComponent(
                                row.batchCode
                              )}`,
                              {
                                state: {
                                  batch: row,
                                  trainees,
                                },
                              }
                            )
                          }
                        >
                          Manage Barcodes
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Attendance Register (Default view for Trainees Attendance page) */}
      {!isBarcodePage && (
        <AttendanceRegisterTab
          trainees={trainees}
          attendanceRecords={attendanceRecords}
        />
      )}

      {/* Add / Upload Batch Modal */}
      <AddUploadBatchModal
        open={uploadModalOpen}
        onOpenChange={setUploadModalOpen}
        existingTrainees={trainees}
        existingBatches={batches}
        onBatchCreated={handleBatchCreated}
        onIndividualAdded={handleIndividualAdded}
        onOpenBatchBarcodes={(code) => setBarcodeModalBatchCode(code)}
      />

      {/* Batch Barcode Management Modal */}
      <BatchBarcodeModal
        batchCode={barcodeModalBatchCode}
        trainees={trainees}
        open={Boolean(barcodeModalBatchCode)}
        onOpenChange={(open) => {
          if (!open) setBarcodeModalBatchCode(null);
        }}
        onMarkPrinted={handleMarkPrinted}
      />
    </div>
  );
}
