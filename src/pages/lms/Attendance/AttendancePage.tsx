import {
  CheckCircle2,
  ClipboardList,
  Layers,
  Plus,
  QrCode,
  RefreshCw,
  ScanLine,
  Search,
  Users,
} from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../utils/cn';
import { AddUploadBatchModal } from './components/AddUploadBatchModal';
import { AttendanceRegisterTab } from './components/AttendanceRegisterTab';
import { AttendanceScanTab } from './components/AttendanceScanTab';
import { BarcodeAssignmentTab } from './components/BarcodeAssignmentTab';
import { BatchBarcodeModal } from './components/BatchBarcodeModal';
import {
  buildUniqueBarcode,
  DEFAULT_ATTENDANCE_DATE,
  DEPARTMENTS,
  INITIAL_ATTENDANCE_RECORDS,
  INITIAL_RECENT_SCANS,
  INITIAL_TRAINEES,
  PLANTS,
} from './mockData';
import type {
  AttendanceRecord,
  AttendanceTabId,
  BatchMetaRecord,
  RecentScanRecord,
  ScanFeedback,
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

const TABS: Array<{
  id: AttendanceTabId;
  label: string;
  icon: typeof QrCode;
}> = [
  {
    id: 'batches',
    label: 'Batch Listing & Barcodes',
    icon: Layers,
  },
  {
    id: 'barcode-assignment',
    label: 'Barcode Assignment',
    icon: QrCode,
  },
  {
    id: 'attendance-scan',
    label: 'Attendance Scan',
    icon: ScanLine,
  },
  {
    id: 'attendance-register',
    label: 'Attendance Register',
    icon: ClipboardList,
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

export function AttendancePage() {
  const [activeTab, setActiveTab] = useState<AttendanceTabId>('batches');
  const [batches, setBatches] = useState<BatchMetaRecord[]>(INITIAL_BATCHES);
  const [trainees, setTrainees] = useState<TraineeRecord[]>(INITIAL_TRAINEES);
  const [attendanceRecords, setAttendanceRecords] = useState<
    AttendanceRecord[]
  >(INITIAL_ATTENDANCE_RECORDS);
  const [recentScans, setRecentScans] =
    useState<RecentScanRecord[]>(INITIAL_RECENT_SCANS);

  // Batch Listing filter & modals
  const [batchSearch, setBatchSearch] = useState('');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [barcodeModalBatchCode, setBarcodeModalBatchCode] = useState<
    string | null
  >(null);
  const [isSyncingExternal, setIsSyncingExternal] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState('Today, 09:15 AM');

  // Rule: Every trainee gets a permanent unique barcode; never overwrite/duplicate.
  const handleGenerateBarcode = useCallback((traineeId: string) => {
    const timestamp = formatCurrentDateTime();
    setTrainees((prev) =>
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
    const timestamp = formatCurrentDateTime();
    setTrainees((prev) =>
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

  // Simulated barcode scan with full business-rule validation
  const handleProcessScan = useCallback(
    ({
      barcode,
      batch,
      date,
    }: {
      barcode: string;
      plant: string;
      department: string;
      batch: string;
      date: string;
    }): ScanFeedback => {
      const scanTime = formatCurrentTime();
      const normalized = barcode.trim().toUpperCase();

      if (!normalized || !/^YZK-[A-Z0-9-]+$/.test(normalized)) {
        toast.error('Invalid Barcode format');
        return {
          type: 'invalid',
          title: 'Invalid Barcode',
          message:
            'The scanned value does not match the DOJO barcode format (e.g. YZK-DOJO-YZ1809).',
          scanTime,
        };
      }

      const matchedTrainee = trainees.find(
        (t) => t.barcode?.toUpperCase() === normalized
      );

      if (!matchedTrainee) {
        toast.error('Trainee Not Found');
        return {
          type: 'not-found',
          title: 'Trainee Not Found',
          message: `No registered trainee is linked to barcode "${normalized}".`,
          scanTime,
        };
      }

      if (matchedTrainee.batch !== batch) {
        toast.error(
          `Wrong Batch: ${matchedTrainee.name} belongs to ${matchedTrainee.batch}`
        );
        return {
          type: 'wrong-batch',
          title: 'Wrong Batch',
          message: `${matchedTrainee.name} (${matchedTrainee.traineeId}) is assigned to ${matchedTrainee.batch}, not ${batch}.`,
          trainee: matchedTrainee,
          scanTime,
        };
      }

      const alreadyMarked = attendanceRecords.find(
        (r) =>
          r.traineeId === matchedTrainee.traineeId &&
          r.date === date &&
          r.status === 'Present'
      );

      if (alreadyMarked) {
        toast.warning(
          `${matchedTrainee.name} is already marked Present for ${date}`
        );
        return {
          type: 'duplicate',
          title: 'Already Marked Present',
          message: `Attendance was already recorded at ${alreadyMarked.checkInTime} on ${date}. Duplicate entry prevented.`,
          trainee: matchedTrainee,
          scanTime: alreadyMarked.checkInTime,
          attendanceStatus: 'Present',
        };
      }

      const newRecord: AttendanceRecord = {
        id: `att-${Date.now()}`,
        traineeId: matchedTrainee.traineeId,
        traineeName: matchedTrainee.name,
        batch: matchedTrainee.batch,
        plant: matchedTrainee.plant,
        department: matchedTrainee.department,
        date,
        checkInTime: scanTime,
        status: 'Present',
        trainingDayLabel: 'DOJO Session',
        source: 'Barcode Scan',
      };

      setAttendanceRecords((prev) => {
        const withoutSameDay = prev.filter(
          (r) => !(r.traineeId === matchedTrainee.traineeId && r.date === date)
        );
        return [newRecord, ...withoutSameDay];
      });

      const newRecentScan: RecentScanRecord = {
        id: `scan-${Date.now()}`,
        traineeId: matchedTrainee.traineeId,
        traineeName: matchedTrainee.name,
        batch: matchedTrainee.batch,
        department: matchedTrainee.department,
        barcode: normalized,
        scanTime,
        status: 'Present',
      };

      setRecentScans((prev) => [newRecentScan, ...prev]);

      toast.success(`Attendance marked Present for ${matchedTrainee.name}`);
      return {
        type: 'success',
        title: 'Attendance Marked Successfully',
        message: `${matchedTrainee.name} (${matchedTrainee.traineeId}) checked in for ${batch} on ${date}.`,
        trainee: matchedTrainee,
        scanTime,
        attendanceStatus: 'Present',
      };
    },
    [trainees, attendanceRecords]
  );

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

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Attendance & Barcode"
        description="Manage trainee registrations, barcode assignments and daily attendance records."
        showBreadcrumbs
        breadcrumbs={[
          { label: 'LMS', path: '/lms/overview' },
          { label: 'Attendance & Barcode' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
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
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setUploadModalOpen(true)}
            >
              Add / Upload Batch
            </Button>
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
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xs">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all',
                isActive
                  ? 'bg-navy-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Batch Listing & Barcodes */}
      {activeTab === 'batches' && (
        <div className="dojo-card overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-navy-900">
                Training Batches Directory
              </h2>
              <p className="text-xs text-slate-500">
                Each uploaded or created batch is listed below with barcode
                generation and attendance status.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={batchSearch}
                onChange={(e) => setBatchSearch(e.target.value)}
                placeholder="Search batch code, plant, dept..."
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-8.5 pr-3 text-xs text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1060px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Batch Code</th>
                  <th className="px-4 py-3">Batch Name</th>
                  <th className="px-4 py-3">Unit / Plant</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Joining Date</th>
                  <th className="px-4 py-3 text-center">Total Trainees</th>
                  <th className="px-4 py-3 text-center">Barcodes</th>
                  <th className="px-4 py-3 text-center">Present / Absent</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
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
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-navy-900">
                        {row.batchCode}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-navy-900">
                          {row.batchName}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Source: {row.source}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {row.plant}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {row.department}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {row.doj}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center font-bold text-navy-900">
                        {row.totalTrainees}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center">
                        <span className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                          {row.barcodesGenerated}/{row.totalTrainees}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center">
                        <span className="font-semibold text-emerald-700">
                          {row.presentToday}
                        </span>
                        <span className="mx-1 text-slate-300">/</span>
                        <span className="font-semibold text-slate-500">
                          {row.absentToday}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                          {row.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setBarcodeModalBatchCode(row.batchCode)
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-navy-900 hover:border-slate-300 hover:bg-slate-50"
                          >
                            <QrCode className="h-3.5 w-3.5 text-brand-600" />
                            <span>Manage Barcodes</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('attendance-scan')}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 hover:text-navy-900"
                          >
                            <ScanLine className="h-3.5 w-3.5" />
                            <span>Scan</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Barcode Assignment */}
      {activeTab === 'barcode-assignment' && (
        <BarcodeAssignmentTab
          trainees={trainees}
          onGenerateBarcode={handleGenerateBarcode}
          onGenerateAllPending={handleGenerateAllPending}
          onMarkPrinted={handleMarkPrinted}
        />
      )}

      {/* TAB 3: Attendance Scan */}
      {activeTab === 'attendance-scan' && (
        <AttendanceScanTab
          trainees={trainees}
          attendanceRecords={attendanceRecords}
          recentScans={recentScans}
          onProcessScan={handleProcessScan}
        />
      )}

      {/* TAB 4: Attendance Register */}
      {activeTab === 'attendance-register' && (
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
