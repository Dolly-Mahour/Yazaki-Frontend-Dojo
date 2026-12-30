import {
  Briefcase,
  GraduationCap,
  Pencil,
  Plus,
  QrCode,
  Search,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import {
  useAttendanceService,
  useTrainingService,
  useWorkersService,
  type AttendanceRecord as ApiAttendanceRecord,
  type AttendanceStatus as ApiAttendanceStatus,
  type BulkAttendanceUploadResult,
  type WorkerRecord,
} from '../../../services';
import { cn } from '../../../utils/cn';
import { useLmsDemo } from '../shared/LmsDemoContext';
import { AddUploadBatchModal } from './components/AddUploadBatchModal';
import { AttendanceRegisterTab } from './components/AttendanceRegisterTab';
import { BatchBarcodeModal } from './components/BatchBarcodeModal';
import { EmployeeAttendanceTab } from './components/EmployeeAttendanceTab';
import { UploadAttendanceExcelModal } from './components/UploadAttendanceExcelModal';
import { DEFAULT_ATTENDANCE_DATE, DEPARTMENTS, PLANTS } from './mockData';
import type {
  AttendanceRecord,
  BatchMetaRecord,
  EmployeeAttendanceRecord,
  TraineeRecord,
} from './types';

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
  const attendanceService = useAttendanceService();
  const workersService = useWorkersService();
  const trainingService = useTrainingService();

  const isBarcodePage = mode === 'barcode';
  const [batches, setBatches] = useState<BatchMetaRecord[]>([]);
  const [trainees, setTrainees] = useState<TraineeRecord[]>([]);
  const [liveAttendance, setLiveAttendance] = useState<ApiAttendanceRecord[]>(
    []
  );
  const [liveWorkers, setLiveWorkers] = useState<WorkerRecord[]>([]);
  const [markWorkerId, setMarkWorkerId] = useState('');
  const [markDate, setMarkDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [markStatus, setMarkStatus] = useState<ApiAttendanceStatus>('PRESENT');
  const [isMarking, setIsMarking] = useState(false);
  const [attendanceUploadModalOpen, setAttendanceUploadModalOpen] =
    useState(false);
  const [uploadedDateRange, setUploadedDateRange] = useState<{
    from: string;
    to: string;
  } | null>(null);

  const loadLiveAttendanceData = useCallback(async () => {
    try {
      const [attRows, workersRes, batchRows, enrollmentRows] = await Promise.all([
        attendanceService.getAll(),
        workersService.getAllWorkers({ pageSize: 200 }),
        trainingService.getBatches(),
        trainingService.getEnrollments(),
      ]);
      setLiveAttendance(attRows);
      setLiveWorkers(workersRes.items);
      setBatches(
        batchRows.map((b) => ({
          id: b.id,
          batchCode: b.batchNumber,
          batchName: b.batchName ?? b.batchNumber,
          plant: PLANTS[0],
          department: DEPARTMENTS[0],
          doj: b.startDate.slice(0, 10),
          endDate: b.endDate.slice(0, 10),
          traineeCount: b.traineeCount,
          source: 'Excel Upload',
          status: b.isActive ? 'Active' : 'Completed',
        }))
      );
      const workerMap = new Map(workersRes.items.map((w) => [w.id, w]));
      setTrainees(
        enrollmentRows.map((e) => {
          const w = workerMap.get(e.workerId);
          return {
            id: e.workerId,
            traineeId: e.workerCode,
            lcEmplId: e.workerCode,
            employeeCode: e.employeeCode ?? '',
            name: e.workerFullName,
            email: `${e.workerFullName.toLowerCase().replace(/\s+/g, '.')}@yazaki.com`,
            phone: w?.primaryContact ?? '—',
            gender:
              w?.gender === 'FEMALE'
                ? 'Female'
                : w?.gender === 'OTHER'
                  ? 'Other'
                  : 'Male',
            trade: w?.processName ?? 'Wire Harness',
            batch: e.batchNumber,
            plant: w?.plantName ?? PLANTS[0],
            department: w?.departmentName ?? DEPARTMENTS[0],
            shift: w?.shiftId ?? 'Shift A',
            doj: (w?.dateOfJoining ?? e.trainingStartDate ?? e.createdAt).slice(
              0,
              10
            ),
            barcode: e.temporaryBarcode ?? null,
            barcodeStatus: e.temporaryBarcode ? 'Generated' : 'Pending',
          };
        })
      );
    } catch {
      // Keep empty live state if backend is unreachable
    }
  }, [attendanceService, workersService, trainingService]);

  useEffect(() => {
    void loadLiveAttendanceData();
  }, [loadLiveAttendanceData]);

  const attendanceRecords: AttendanceRecord[] = useMemo(() => {
    const dojoRows = liveAttendance.filter((a) => a.type === 'DOJO_TRAINING');
    const workerMap = new Map(liveWorkers.map((w) => [w.id, w]));
    return dojoRows.map((a) => {
      const w = workerMap.get(a.workerId);
      const mappedStatus: AttendanceRecord['status'] =
        a.status === 'PRESENT'
          ? 'Present'
          : a.status === 'ABSENT'
            ? 'Absent'
            : 'Pending';
      return {
        id: a.id,
        traineeId: a.workerCode,
        traineeName: a.workerFullName,
        batch: a.enrollmentId ? a.enrollmentId.slice(0, 8) : 'DOJO',
        plant: w?.plantName ?? '—',
        department: w?.departmentName ?? '—',
        date: a.date.slice(0, 10),
        checkInTime: a.checkIn
          ? new Date(a.checkIn).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
            })
          : '—',
        status: mappedStatus,
        source:
          a.source === 'EXCEL'
            ? 'Excel Upload'
            : a.source === 'BARCODE' || a.source === 'BARCODE_PUNCH'
              ? 'Barcode Scan'
              : 'ACsent / CLMS Sync',
      };
    });
  }, [liveAttendance, liveWorkers]);

  const employeeAttendanceRecords: EmployeeAttendanceRecord[] = useMemo(() => {
    const empRows = liveAttendance.filter((a) => a.type === 'REGULAR_EMPLOYEE');
    const workerMap = new Map(liveWorkers.map((w) => [w.id, w]));
    return empRows.map((a) => {
      const w = workerMap.get(a.workerId);
      const mappedStatus: EmployeeAttendanceRecord['status'] =
        a.status === 'PRESENT'
          ? 'Present'
          : a.status === 'ABSENT'
            ? 'Absent'
            : a.status === 'APPROVED_LEAVE'
              ? 'On Leave'
              : 'Present';
      return {
        id: a.id,
        employeeId: a.employeeCode ?? a.workerCode,
        traineeId: a.workerCode,
        employeeName: a.workerFullName,
        plant: w?.plantName ?? '—',
        department: w?.departmentName ?? '—',
        line: w?.lineName ?? '—',
        shift: w?.shiftId ?? 'Shift A',
        skillLevel: 'L1',
        date: a.date.slice(0, 10),
        checkInTime: a.checkIn
          ? new Date(a.checkIn).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            })
          : '—',
        checkOutTime: a.checkOut
          ? new Date(a.checkOut).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            })
          : '—',
        status: mappedStatus,
        source:
          a.source === 'EXCEL' ? 'Excel Upload' : 'Biometric / ACsent Sync',
      };
    });
  }, [liveAttendance, liveWorkers]);

  const handleMarkLiveAttendance = async () => {
    if (!markWorkerId) {
      toast.error('Please select a worker.');
      return;
    }
    setIsMarking(true);
    try {
      const res = await attendanceService.mark({
        workerId: markWorkerId,
        date: markDate,
        type:
          activeAttendanceTab === 'trainee'
            ? 'DOJO_TRAINING'
            : 'REGULAR_EMPLOYEE',
        status: markStatus,
        checkIn: markStatus === 'PRESENT' ? new Date().toISOString() : null,
        source: 'MANUAL',
      });
      await loadLiveAttendanceData();
      const elig = res.eligibility as
        | { employeeCode?: string | null; conversion?: { converted?: boolean } | null }
        | null
        | undefined;
      if (elig?.conversion?.converted && elig.employeeCode) {
        toast.success(
          `Attendance marked! Early eligibility achieved — Employee ID generated: ${elig.employeeCode}`
        );
      } else {
        toast.success(`Attendance marked as ${markStatus} for ${markDate}.`);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to mark attendance.'
      );
    } finally {
      setIsMarking(false);
    }
  };

  const handleAttendanceExcelUploaded = useCallback(
    async (result: BulkAttendanceUploadResult) => {
      await loadLiveAttendanceData();

      if (result.marked.length > 0) {
        const dates = result.marked
          .map((r) => r.date.slice(0, 10))
          .sort();
        const minDate = dates[0];
        const maxDate = dates[dates.length - 1];
        if (minDate && maxDate) {
          setUploadedDateRange({ from: minDate, to: maxDate });
        }

        const hasEmployeeRecords = result.marked.some(
          (r) => r.type === 'REGULAR_EMPLOYEE'
        );
        const hasTraineeRecords = result.marked.some(
          (r) => r.type === 'DOJO_TRAINING'
        );
        if (hasEmployeeRecords && !hasTraineeRecords) {
          setActiveAttendanceTab('employee');
        } else if (hasTraineeRecords && !hasEmployeeRecords) {
          setActiveAttendanceTab('trainee');
        } else if (hasEmployeeRecords) {
          setActiveAttendanceTab('employee');
        }
      }
    },
    [loadLiveAttendanceData]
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
        const idx = prev.findIndex((b) => b.batchCode === batchMeta.batchCode);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...prev[idx]!, ...batchMeta };
          return next;
        }
        return [batchMeta, ...prev];
      });
      setTrainees((prev) => [...newTrainees, ...prev]);
      void loadLiveAttendanceData();
      toast.success(
        `Batch ${batchMeta.batchCode} saved with ${newTrainees.length} trainee(s) and unique temporary barcodes.`
      );
    },
    [loadLiveAttendanceData]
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
          totalTrainees: Math.max(members.length, b.traineeCount ?? 0),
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
          isBarcodePage
            ? { label: 'Learning Center', path: '/lms/overview' }
            : { label: 'Manpower Portal', path: '/manpower/overview' },
          {
            label: isBarcodePage
              ? 'Batch and Barcode'
              : 'Attendance Management',
          },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {/* {!isBarcodePage && (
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
            )} */}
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
                Manage training batches, edit trainee details, and generate or
                print unique trainee barcodes.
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
                      colSpan={9}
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
                            variant="navy"
                            size="sm"
                            title={`Manage barcodes for ${row.batchCode}`}
                            leftIcon={<QrCode className="h-3.5 w-3.5" />}
                            onClick={() => {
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
              </button>
            </div>


          </div>

          {liveWorkers.length > 0 && (
            <div className="dojo-card flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <span className="text-xs font-bold text-navy-900">
                Mark Live Attendance:
              </span>
              <select
                value={markWorkerId}
                onChange={(e) => setMarkWorkerId(e.target.value)}
                className="h-8 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-navy-900"
              >
                <option value="">Select Worker</option>
                {liveWorkers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.fullName} ({w.employeeCode ?? w.workerCode} · {w.status})
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={markDate}
                onChange={(e) => setMarkDate(e.target.value)}
                className="h-8 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-navy-900"
              />
              <select
                value={markStatus}
                onChange={(e) =>
                  setMarkStatus(e.target.value as ApiAttendanceStatus)
                }
                className="h-8 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-navy-900"
              >
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
                <option value="APPROVED_LEAVE">Approved Leave</option>
                <option value="HOLIDAY">Holiday</option>
              </select>
              <Button
                variant="primary"
                size="sm"
                disabled={isMarking}
                onClick={() => void handleMarkLiveAttendance()}
              >
                {isMarking ? 'Saving...' : 'Mark Attendance'}
              </Button>
            </div>
          )}

          {activeAttendanceTab === 'trainee' ? (
            <AttendanceRegisterTab
              trainees={trainees}
              attendanceRecords={attendanceRecords}
              onOpenUploadModal={() => setAttendanceUploadModalOpen(true)}
              dateRangeOverride={uploadedDateRange}
            />
          ) : (
            <EmployeeAttendanceTab
              records={employeeAttendanceRecords}
              onOpenUploadModal={() => setAttendanceUploadModalOpen(true)}
              dateRangeOverride={uploadedDateRange}
            />
          )}
        </div>
      )}

      {/* Upload Attendance Excel Modal (displays inline Excel & row-wise issues) */}
      <UploadAttendanceExcelModal
        open={attendanceUploadModalOpen}
        onOpenChange={setAttendanceUploadModalOpen}
        onUploaded={handleAttendanceExcelUploaded}
      />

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
