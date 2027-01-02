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

  const [attendanceUploadModalOpen, setAttendanceUploadModalOpen] =
    useState(false);
  const [uploadedDateRange, setUploadedDateRange] = useState<{
    from: string;
    to: string;
  } | null>(null);

  const loadLiveAttendanceData = useCallback(async () => {
    try {
      const [attRows, rawTraineeWorkers, workersRes] = await Promise.all([
        attendanceService.getAll(),
        trainingService.getAllBatchTrainees(),
        isBarcodePage
          ? Promise.resolve({ items: [] as WorkerRecord[] })
          : workersService.getAllWorkers({ page: 1, pageSize: 500 }),
      ]);
      const traineeWorkers = rawTraineeWorkers.filter(
        (w) => w.isActive !== false
      );

      setLiveAttendance(attRows);
      setLiveWorkers(isBarcodePage ? traineeWorkers : workersRes.items);

      const batchMap = new Map<string, BatchMetaRecord>();
      const derivedTrainees: TraineeRecord[] = traineeWorkers.map((w) => {
        const batchCode = w.batchNo?.trim() || 'UNASSIGNED';
        const traineeId = (w.lcEmplId || w.workerCode).trim();
        const doj = (w.dateOfJoining || w.createdAt).slice(0, 10);
        const plantName = w.plantName?.trim() || PLANTS[0];
        const deptName = w.departmentName?.trim() || DEPARTMENTS[0];

        const existingBatch = batchMap.get(batchCode);
        if (existingBatch) {
          existingBatch.traineeCount = (existingBatch.traineeCount ?? 0) + 1;
        } else {
          const endDateObj = new Date(`${doj}T00:00:00.000Z`);
          endDateObj.setUTCDate(endDateObj.getUTCDate() + 5);
          batchMap.set(batchCode, {
            id: batchCode,
            batchCode,
            batchName: `${batchCode} Batch`,
            plant: plantName,
            department: deptName,
            doj,
            endDate: Number.isNaN(endDateObj.getTime())
              ? doj
              : endDateObj.toISOString().slice(0, 10),
            traineeCount: 1,
            source: 'Excel Upload',
            status: 'Active',
          });
        }

        const genderUpper = (w.gender ?? '').toUpperCase();
        const gender: TraineeRecord['gender'] =
          genderUpper === 'FEMALE' || genderUpper === 'F'
            ? 'Female'
            : genderUpper === 'OTHER'
              ? 'Other'
              : 'Male';

        const existingBarcode = w.barcodeValue?.trim() || null;

        return {
          id: w.id,
          traineeId,
          lcEmplId: traineeId,
          employeeCode: w.employeeCode ?? '',
          name: w.fullName,
          email:
            w.email ||
            `${w.fullName.toLowerCase().replace(/\s+/g, '.')}@yazaki.com`,
          phone: w.primaryContact || '—',
          gender,
          trade: w.processName || 'Wire Harness',
          batch: batchCode,
          plant: plantName,
          department: deptName,
          shift: w.shiftId || 'Shift A',
          doj,
          barcode: existingBarcode,
          barcodeStatus: existingBarcode ? 'Generated' : 'Pending',
        };
      });

      setBatches(Array.from(batchMap.values()));
      setTrainees(derivedTrainees);
    } catch {
      // Keep empty live state if backend is unreachable
    }
  }, [attendanceService, workersService, trainingService, isBarcodePage]);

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
  const [generatingTraineeId, setGeneratingTraineeId] = useState<string | null>(
    null
  );
  const [isGeneratingBatchBarcodes, setIsGeneratingBatchBarcodes] =
    useState(false);

  const handleGenerateTraineeBarcode = useCallback(
    async (traineeDbId: string, regenerate = false) => {
      setGeneratingTraineeId(traineeDbId);
      try {
        const updated = await trainingService.generateTraineeBarcode(
          traineeDbId,
          regenerate
        );
        const generatedBarcode = updated.barcodeValue?.trim() || null;
        const timestamp = formatCurrentDateTime();
        setTrainees((prev) =>
          prev.map((t) =>
            t.id === traineeDbId
              ? {
                  ...t,
                  barcode: generatedBarcode,
                  barcodeStatus: generatedBarcode ? 'Generated' : 'Pending',
                  generatedAt: generatedBarcode ? timestamp : t.generatedAt,
                }
              : t
          )
        );
        toast.success(
          regenerate
            ? `Barcode regenerated for ${updated.fullName}: ${generatedBarcode ?? ''}`
            : `Barcode generated for ${updated.fullName}: ${generatedBarcode ?? ''}`
        );
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : 'Failed to generate trainee barcode.'
        );
      } finally {
        setGeneratingTraineeId(null);
      }
    },
    [trainingService]
  );

  const handleGenerateBatchBarcodes = useCallback(
    async (batchCode: string, regenerate = false) => {
      setIsGeneratingBatchBarcodes(true);
      try {
        const result = await trainingService.generateBatchBarcodes(
          batchCode,
          regenerate
        );
        const barcodeById = new Map(
          result.items.map((item) => [
            item.id,
            item.barcodeValue?.trim() || null,
          ])
        );
        const timestamp = formatCurrentDateTime();
        setTrainees((prev) =>
          prev.map((t) => {
            if (!barcodeById.has(t.id)) return t;
            const nextBarcode = barcodeById.get(t.id) ?? null;
            return {
              ...t,
              barcode: nextBarcode,
              barcodeStatus: nextBarcode
                ? t.barcodeStatus === 'Printed' && !regenerate
                  ? 'Printed'
                  : 'Generated'
                : 'Pending',
              generatedAt: nextBarcode ? timestamp : t.generatedAt,
            };
          })
        );

        if (result.generatedCount > 0) {
          toast.success(
            `Batch ${result.batchNo}: ${result.generatedCount} barcode(s) generated` +
              (result.alreadyGeneratedCount > 0
                ? `, ${result.alreadyGeneratedCount} already existed`
                : '') +
              (result.skippedCount > 0
                ? `, ${result.skippedCount} skipped`
                : '') +
              '.'
          );
        } else if (result.alreadyGeneratedCount > 0 && result.skippedCount === 0) {
          toast.info(
            `All ${result.alreadyGeneratedCount} active trainee(s) in ${result.batchNo} already have barcodes.`
          );
        } else if (result.skippedCount > 0) {
          toast.warning(
            `Batch ${result.batchNo}: ${result.skippedCount} trainee(s) skipped (missing required BatchNo, DOJ, or LCEmplId).`
          );
        }
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : 'Failed to generate batch barcodes.'
        );
      } finally {
        setIsGeneratingBatchBarcodes(false);
      }
    },
    [trainingService]
  );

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
      const addedCount = batchMeta.traineeCount ?? newTrainees.length;
      toast.success(
        `Batch ${batchMeta.batchCode} saved with ${addedCount} trainee(s).`
      );
    },
    [loadLiveAttendanceData]
  );

  const handleIndividualAdded = useCallback(
    (trainee: TraineeRecord, newBatchMeta?: BatchMetaRecord) => {
      if (newBatchMeta) {
        setBatches((prev) => [newBatchMeta, ...prev]);
      }
      setTrainees((prev) => [trainee, ...prev]);
      void loadLiveAttendanceData();
      toast.success(
        trainee.barcode
          ? `${trainee.name} (${trainee.traineeId}) added to ${trainee.batch} with barcode ${trainee.barcode}.`
          : `${trainee.name} (${trainee.traineeId}) added to ${trainee.batch}. You can generate their barcode from Manage Barcodes.`
      );
    },
    [loadLiveAttendanceData]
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
            ? { label: 'Learning Center', path: '/lc/overview' }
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
                                `/lc/barcode/batch/${encodeURIComponent(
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
                                `/lc/barcode/batch/${encodeURIComponent(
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
          <div className="flex flex-wrap items-center justify-between gap-3">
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
        onGenerateTraineeBarcode={handleGenerateTraineeBarcode}
        onGenerateBatchBarcodes={handleGenerateBatchBarcodes}
        generatingTraineeId={generatingTraineeId}
        isGeneratingBatchBarcodes={isGeneratingBatchBarcodes}
      />
    </div>
  );
}
