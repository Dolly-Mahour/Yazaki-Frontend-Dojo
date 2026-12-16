import { ClipboardList, QrCode, ScanLine } from 'lucide-react';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { cn } from '../../../utils/cn';
import { AttendanceRegisterTab } from './components/AttendanceRegisterTab';
import { AttendanceScanTab } from './components/AttendanceScanTab';
import { BarcodeAssignmentTab } from './components/BarcodeAssignmentTab';
import {
  buildUniqueBarcode,
  INITIAL_ATTENDANCE_RECORDS,
  INITIAL_RECENT_SCANS,
  INITIAL_TRAINEES,
} from './mockData';
import type {
  AttendanceRecord,
  AttendanceTabId,
  RecentScanRecord,
  ScanFeedback,
  TraineeRecord,
} from './types';

const TABS: Array<{
  id: AttendanceTabId;
  label: string;
  icon: typeof QrCode;
}> = [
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
  const [activeTab, setActiveTab] =
    useState<AttendanceTabId>('barcode-assignment');
  const [trainees, setTrainees] = useState<TraineeRecord[]>(INITIAL_TRAINEES);
  const [attendanceRecords, setAttendanceRecords] = useState<
    AttendanceRecord[]
  >(INITIAL_ATTENDANCE_RECORDS);
  const [recentScans, setRecentScans] =
    useState<RecentScanRecord[]>(INITIAL_RECENT_SCANS);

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

      // 1. Empty or malformed format check
      if (!normalized || !/^YZK-DOJO-[A-Z0-9]+$/.test(normalized)) {
        toast.error('Invalid Barcode format');
        return {
          type: 'invalid',
          title: 'Invalid Barcode',
          message:
            'The scanned value does not match the DOJO barcode format (e.g. YZK-DOJO-YZ1809).',
          scanTime,
        };
      }

      // 2. Lookup trainee by permanent barcode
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

      // 3. Batch validation — only trainees registered in selected batch accepted
      if (matchedTrainee.batch !== batch) {
        toast.error(`Wrong Batch: ${matchedTrainee.name} belongs to ${matchedTrainee.batch}`);
        return {
          type: 'wrong-batch',
          title: 'Wrong Batch',
          message: `${matchedTrainee.name} (${matchedTrainee.traineeId}) is assigned to ${matchedTrainee.batch}, not ${batch}.`,
          trainee: matchedTrainee,
          scanTime,
        };
      }

      // 4. Duplicate attendance check for same date
      const alreadyMarked = attendanceRecords.find(
        (r) =>
          r.traineeId === matchedTrainee.traineeId &&
          r.date === date &&
          r.status === 'Present'
      );

      if (alreadyMarked) {
        toast.warning(`${matchedTrainee.name} is already marked Present for ${date}`);
        return {
          type: 'duplicate',
          title: 'Already Marked Present',
          message: `Attendance was already recorded at ${alreadyMarked.checkInTime} on ${date}. Duplicate entry prevented.`,
          trainee: matchedTrainee,
          scanTime: alreadyMarked.checkInTime,
          attendanceStatus: 'Present',
        };
      }

      // 5. Mark attendance Present and update Register + Recent Scans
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
      };

      setAttendanceRecords((prev) => {
        // Replace any non-present entry for the same trainee+date if present, otherwise prepend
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Attendance & Barcode"
        description="Manage trainee barcode assignments and daily attendance."
      />

      {/* Three Page Tabs */}
      <div
        role="tablist"
        aria-label="Attendance and Barcode sections"
        className="dojo-card inline-flex w-full flex-wrap gap-1.5 rounded-2xl p-1.5 sm:w-auto"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-150 sm:flex-initial sm:text-[13px]',
                isActive
                  ? 'bg-gradient-to-r from-[#344052] via-[#151d28] to-[#020408] text-white shadow-[0_6px_14px_-4px_rgba(2,4,8,0.4)]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      <div>
        {activeTab === 'barcode-assignment' && (
          <BarcodeAssignmentTab
            trainees={trainees}
            onGenerateBarcode={handleGenerateBarcode}
            onGenerateAllPending={handleGenerateAllPending}
            onMarkPrinted={handleMarkPrinted}
          />
        )}

        {activeTab === 'attendance-scan' && (
          <AttendanceScanTab
            trainees={trainees}
            attendanceRecords={attendanceRecords}
            recentScans={recentScans}
            onProcessScan={handleProcessScan}
          />
        )}

        {activeTab === 'attendance-register' && (
          <AttendanceRegisterTab
            trainees={trainees}
            attendanceRecords={attendanceRecords}
          />
        )}
      </div>
    </div>
  );
}
