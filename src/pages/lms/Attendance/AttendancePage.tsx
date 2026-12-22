import {
  Briefcase,
  CheckCircle2,
  Clock,
  GraduationCap,
  Lock,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  UserCheck,
} from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../utils/cn';
import { useLmsDemo } from '../shared/LmsDemoContext';
import { AddUploadBatchModal } from './components/AddUploadBatchModal';
import { AttendanceRegisterTab } from './components/AttendanceRegisterTab';
import { BatchBarcodeModal } from './components/BatchBarcodeModal';
import { EmployeeAttendanceTab } from './components/EmployeeAttendanceTab';
import { INITIAL_EMPLOYEE_ATTENDANCE_RECORDS } from './employeeMockData';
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
  EmployeeAttendanceRecord,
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
  {
    batchCode: 'DOJO-B26-04',
    batchName: 'Bhiwadi Crimping Operators Batch 04',
    plant: PLANTS[2] ?? PLANTS[0],
    department: DEPARTMENTS[0],
    doj: '2026-12-16',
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
  const { instructorAssignments, instructors } = useLmsDemo();
  const isBarcodePage = mode === 'barcode';
  const [batches, setBatches] = useState<BatchMetaRecord[]>(INITIAL_BATCHES);
  const [trainees, setTrainees] = useState<TraineeRecord[]>(INITIAL_TRAINEES);
  const [attendanceRecords, setAttendanceRecords] = useState<
    AttendanceRecord[]
  >(INITIAL_ATTENDANCE_RECORDS);
  const [employeeAttendanceRecords] = useState<EmployeeAttendanceRecord[]>(
    INITIAL_EMPLOYEE_ATTENDANCE_RECORDS
  );
  const [activeAttendanceTab, setActiveAttendanceTab] = useState<
    'trainee' | 'employee'
  >('trainee');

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
      // Keep barcodes Pending until an instructor is assigned to this batch
      const hasInstructor = instructorAssignments.some(
        (a) => a.batchCode === batchMeta.batchCode && a.status === 'Active'
      );
      const preparedTrainees = hasInstructor
        ? newTrainees
        : newTrainees.map((t) => ({
            ...t,
            barcode: null,
            barcodeStatus: 'Pending' as const,
            generatedAt: undefined,
          }));
      setTrainees((prev) => [...preparedTrainees, ...prev]);
      toast.success(
        hasInstructor
          ? `Batch ${batchMeta.batchCode} created with ${preparedTrainees.length} trainees.`
          : `Batch ${batchMeta.batchCode} created with ${preparedTrainees.length} trainees. Assign an instructor to enable barcode generation.`
      );
    },
    [instructorAssignments]
  );

  const handleIndividualAdded = useCallback(
    (trainee: TraineeRecord, newBatchMeta?: BatchMetaRecord) => {
      if (newBatchMeta) {
        setBatches((prev) => [newBatchMeta, ...prev]);
      }
      const hasInstructor = instructorAssignments.some(
        (a) => a.batchCode === trainee.batch && a.status === 'Active'
      );
      const preparedTrainee = hasInstructor
        ? trainee
        : {
            ...trainee,
            barcode: null,
            barcodeStatus: 'Pending' as const,
            generatedAt: undefined,
          };
      setTrainees((prev) => [preparedTrainee, ...prev]);
      toast.success(
        hasInstructor
          ? `${preparedTrainee.name} (${preparedTrainee.traineeId}) added to ${preparedTrainee.batch} with barcode ${preparedTrainee.barcode}.`
          : `${preparedTrainee.name} (${preparedTrainee.traineeId}) added to ${preparedTrainee.batch}. Assign an instructor to generate barcode.`
      );
    },
    [instructorAssignments]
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
        const activeAssignment = instructorAssignments.find(
          (a) => a.batchCode === b.batchCode && a.status === 'Active'
        );
        const assignedInstructor = activeAssignment
          ? (instructors.find(
              (i) => i.instructorId === activeAssignment.instructorId
            ) ?? null)
          : null;

        return {
          ...b,
          totalTrainees: members.length,
          barcodesGenerated,
          presentToday,
          absentToday,
          assignedInstructor,
        };
      })
      .filter((b) => {
        if (!q) return true;
        return (
          b.batchCode.toLowerCase().includes(q) ||
          b.batchName.toLowerCase().includes(q) ||
          b.plant.toLowerCase().includes(q) ||
          b.department.toLowerCase().includes(q) ||
          (b.assignedInstructor?.name.toLowerCase().includes(q) ?? false)
        );
      });
  }, [
    batches,
    trainees,
    attendanceRecords,
    batchSearch,
    instructorAssignments,
    instructors,
  ]);

  // Used only for Sync ACsent / CLMS toast feedback
  void lastSyncedAt;

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title={isBarcodePage ? 'Batch and Barcode' : 'Attendance Management'}
        // description={
        //   isBarcodePage
        //     ? 'Upload training batches, generate unique trainee barcodes, and download or print barcode sheets.'
        //     : 'View and export daily trainee and employee attendance registers synced from external attendance & barcode scanning software.'
        // }
        showBreadcrumbs
        breadcrumbs={[
          { label: 'Learning Center', path: '/lms/overview' },
          {
            label: isBarcodePage
              ? 'Batch and Barcode'
              : 'Attendance Management',
          },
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

      {/* Batch Listing (Default & Only View on Barcode Management page) */}
      {isBarcodePage && (
        <div className="dojo-card overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-navy-900">
                Training Batches Directory
              </h2>
              <p className="text-xs text-slate-500">
                Barcodes can only be generated once an instructor is assigned to
                the batch.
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
                  <th className="whitespace-nowrap px-3.5 py-3">
                    Assigned Instructor
                  </th>
                  <th className="whitespace-nowrap px-3 py-3 text-center">
                    Trainees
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
                      <td className="whitespace-nowrap px-3.5 py-3">
                        {row.assignedInstructor ? (
                          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3 shrink-0" />
                            <span>{row.assignedInstructor.name}</span>
                            <span className="text-[10px] font-medium text-emerald-600/80">
                              ({row.assignedInstructor.grade})
                            </span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                            <Clock className="h-3 w-3 shrink-0" />
                            <span>Not Assigned</span>
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-center font-bold text-navy-900">
                        {row.totalTrainees}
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
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<Pencil className="h-3.5 w-3.5" />}
                            onClick={() =>
                              navigate(
                                `/lms/barcode/batch/${encodeURIComponent(
                                  row.batchCode
                                )}/edit`,
                                {
                                  state: {
                                    batch: row,
                                    trainees,
                                  },
                                }
                              )
                            }
                          >
                            Edit
                          </Button>
                          <Button
                            variant={
                              row.assignedInstructor ? 'secondary' : 'primary'
                            }
                            size="sm"
                            leftIcon={<UserCheck className="h-3.5 w-3.5" />}
                            onClick={() =>
                              navigate('/lms/instructor-assignment')
                            }
                          >
                            {row.assignedInstructor
                              ? 'Reassign Instructor'
                              : 'Assign Instructor'}
                          </Button>
                          <Button
                            variant="navy"
                            size="sm"
                            disabled={!row.assignedInstructor}
                            title={
                              row.assignedInstructor
                                ? `Manage barcodes as ${row.assignedInstructor.name}`
                                : 'Assign an instructor first to generate barcodes'
                            }
                            leftIcon={
                              row.assignedInstructor ? (
                                <QrCode className="h-3.5 w-3.5" />
                              ) : (
                                <Lock className="h-3.5 w-3.5" />
                              )
                            }
                            onClick={() => {
                              if (!row.assignedInstructor) {
                                toast.warning(
                                  `Assign an instructor to ${row.batchCode} before generating barcodes.`
                                );
                                return;
                              }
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
                              );
                            }}
                          >
                            Manage Barcodes
                          </Button>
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

      {/* Attendance Management: Two Large Tabs (Trainee Attendance & Employee Attendance) */}
      {!isBarcodePage && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/90 pb-3">
            <div
              role="tablist"
              aria-label="Attendance registers"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200/90 bg-slate-100/80 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeAttendanceTab === 'trainee'}
                onClick={() => setActiveAttendanceTab('trainee')}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150',
                  activeAttendanceTab === 'trainee'
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                )}
              >
                <GraduationCap
                  className={cn(
                    'h-4 w-4 shrink-0',
                    activeAttendanceTab === 'trainee'
                      ? 'text-brand-600'
                      : 'text-slate-400'
                  )}
                />
                <span>Trainee Attendance</span>
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[10.5px] font-bold',
                    activeAttendanceTab === 'trainee'
                      ? 'bg-slate-100 text-navy-900'
                      : 'bg-slate-200/70 text-slate-500'
                  )}
                >
                  {attendanceRecords.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeAttendanceTab === 'employee'}
                onClick={() => setActiveAttendanceTab('employee')}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150',
                  activeAttendanceTab === 'employee'
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                )}
              >
                <Briefcase
                  className={cn(
                    'h-4 w-4 shrink-0',
                    activeAttendanceTab === 'employee'
                      ? 'text-brand-600'
                      : 'text-slate-400'
                  )}
                />
                <span>Employee Attendance</span>
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[10.5px] font-bold',
                    activeAttendanceTab === 'employee'
                      ? 'bg-slate-100 text-navy-900'
                      : 'bg-slate-200/70 text-slate-500'
                  )}
                >
                  {employeeAttendanceRecords.length}
                </span>
              </button>
            </div>


          </div>

          {activeAttendanceTab === 'trainee' ? (
            <AttendanceRegisterTab
              trainees={trainees}
              attendanceRecords={attendanceRecords}
            />
          ) : (
            <EmployeeAttendanceTab records={employeeAttendanceRecords} />
          )}
        </div>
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
