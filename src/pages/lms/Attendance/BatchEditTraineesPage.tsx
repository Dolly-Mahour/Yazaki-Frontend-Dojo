import * as Dialog from '@radix-ui/react-dialog';
import {
  ArrowLeft,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Mail,
  Pencil,
  Phone,
  Plus,
  QrCode,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { useTrainingService } from '../../../services';
import { cn } from '../../../utils/cn';
import { DEPARTMENTS, PLANTS } from './mockData';
import type { BarcodeStatus, BatchMetaRecord, TraineeRecord } from './types';

interface BatchEditLocationState {
  batch?: BatchMetaRecord;
  trainees?: TraineeRecord[];
}

const SHIFTS = ['Shift A', 'General', 'Shift B', 'Shift C'] as const;
const GENDERS = ['Male', 'Female', 'Other'] as const;

const STATUS_BADGE_CLASS: Record<BarcodeStatus, string> = {
  Generated: 'border-blue-200 bg-blue-50 text-blue-700',
  Pending: 'border-orange-200 bg-orange-50 text-orange-700',
  Printed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

interface TraineeFormState {
  traineeId: string;
  name: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  trade: string;
  plant: string;
  department: string;
  shift: string;
  doj: string;
}

export function BatchEditTraineesPage() {
  const { batchCode = '' } = useParams<{ batchCode: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as BatchEditLocationState;
  const trainingService = useTrainingService();

  const [isSavingTrainee, setIsSavingTrainee] = useState(false);
  const [isDeletingTrainee, setIsDeletingTrainee] = useState(false);
  const [generatingTraineeId, setGeneratingTraineeId] = useState<string | null>(
    null
  );

  const [batchTrainees, setBatchTrainees] = useState<TraineeRecord[]>(() => {
    const source = state.trainees ?? [];
    return source.filter((t) => t.batch === batchCode);
  });

  const loadLiveBatchAndTrainees = useCallback(async () => {
    if (!batchCode) return;
    try {
      const allWorkers = await trainingService.getAllBatchTrainees({
        batchNo: batchCode,
      });
      const workers = allWorkers.filter((w) => w.isActive !== false);

      setBatchTrainees(
        workers.map((w) => {
          const traineeId = (w.lcEmplId || w.workerCode).trim();
          const doj = (w.dateOfJoining || w.createdAt).slice(0, 10);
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
            trade: w.processName || 'Wire Harness Assembly',
            batch: w.batchNo?.trim() || batchCode,
            plant: w.plantName?.trim() || state.batch?.plant || PLANTS[0],
            department:
              w.departmentName?.trim() ||
              state.batch?.department ||
              DEPARTMENTS[0],
            shift: w.shiftId || 'Shift A',
            doj,
            barcode: existingBarcode,
            barcodeStatus: existingBarcode ? 'Generated' : 'Pending',
          };
        })
      );
    } catch {
      // Keep navigation state fallback if backend is unreachable
    }
  }, [trainingService, batchCode, state.batch]);

  useEffect(() => {
    void loadLiveBatchAndTrainees();
  }, [loadLiveBatchAndTrainees]);

  const handleGenerateTraineeBarcode = useCallback(
    async (traineeDbId: string) => {
      setGeneratingTraineeId(traineeDbId);
      try {
        const updated = await trainingService.generateTraineeBarcode(
          traineeDbId,
          false
        );
        const generatedBarcode = updated.barcodeValue?.trim() || null;
        setBatchTrainees((prev) =>
          prev.map((t) =>
            t.id === traineeDbId
              ? {
                  ...t,
                  barcode: generatedBarcode,
                  barcodeStatus: generatedBarcode ? 'Generated' : 'Pending',
                }
              : t
          )
        );
        toast.success(
          `Barcode generated for ${updated.fullName}: ${generatedBarcode ?? ''}`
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

  const [searchQuery, setSearchQuery] = useState('');
  const [shiftFilter, setShiftFilter] = useState('ALL');
  const [genderFilter, setGenderFilter] = useState('ALL');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Edit / Add Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TraineeFormState>({
    traineeId: '',
    name: '',
    email: '',
    phone: '',
    gender: 'Male',
    trade: 'Wire Harness Assembly',
    plant: state.batch?.plant ?? PLANTS[0],
    department: state.batch?.department ?? DEPARTMENTS[0],
    shift: 'Shift A',
    doj: state.batch?.doj ?? '2026-12-08',
  });

  // Delete Confirmation Modal state
  const [deletingTrainee, setDeletingTrainee] = useState<TraineeRecord | null>(
    null
  );

  const filteredTrainees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return batchTrainees.filter((t) => {
      if (shiftFilter !== 'ALL' && t.shift !== shiftFilter) return false;
      if (genderFilter !== 'ALL' && (t.gender ?? 'Male') !== genderFilter)
        return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.traineeId.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.phone.toLowerCase().includes(q) ||
        (t.trade?.toLowerCase().includes(q) ?? false) ||
        (t.barcode?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [batchTrainees, searchQuery, shiftFilter, genderFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTrainees.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedTrainees = filteredTrainees.slice(
    startIdx,
    startIdx + pageSize
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      traineeId: '',
      name: '',
      email: '',
      phone: '',
      gender: 'Male',
      trade: 'Wire Harness Assembly',
      plant: state.batch?.plant ?? batchTrainees[0]?.plant ?? PLANTS[0],
      department:
        state.batch?.department ?? batchTrainees[0]?.department ?? DEPARTMENTS[0],
      shift: 'Shift A',
      doj:
        state.batch?.doj ??
        batchTrainees[0]?.doj ??
        new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const openEditModal = (trainee: TraineeRecord) => {
    setEditingId(trainee.id);
    setForm({
      traineeId: trainee.traineeId,
      name: trainee.name,
      email: trainee.email,
      phone: trainee.phone,
      gender: trainee.gender ?? 'Male',
      trade: trainee.trade ?? 'Wire Harness Assembly',
      plant: trainee.plant,
      department: trainee.department,
      shift: trainee.shift,
      doj: trainee.doj,
    });
    setModalOpen(true);
  };

  const handleSaveTrainee = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedId = form.traineeId.trim().toUpperCase();

    if (!trimmedName || !trimmedId) {
      toast.warning('Trainee Name and Trainee ID are required.');
      return;
    }

    const nameParts = trimmedName.split(/\s+/).filter(Boolean);
    const firstName = nameParts[0] || trimmedName;
    const lastName =
      nameParts.length > 1 ? nameParts[nameParts.length - 1] : null;
    const middleName =
      nameParts.length > 2 ? nameParts.slice(1, -1).join(' ') : null;
    setIsSavingTrainee(true);
    try {
      if (editingId) {
        await trainingService.updateBatchTrainee(editingId, {
          LCEmplId: trimmedId,
          EmployeeName: trimmedName,
          FirstName: firstName,
          MiddleName: middleName,
          LastName: lastName,
          Email: form.email.trim() || null,
          ContactNoPrimary: form.phone.trim() || null,
          Gender: form.gender,
          Process: form.trade.trim() || null,
          Plant: form.plant || null,
          DepartmentCode: form.department || null,
          ContractFromDOJ: form.doj || null,
        });
        await loadLiveBatchAndTrainees();
        toast.success(
          `Updated trainee details for ${trimmedName} (${trimmedId}).`
        );
      } else {
        const duplicate = batchTrainees.some(
          (t) => t.traineeId.toUpperCase() === trimmedId
        );
        if (duplicate) {
          toast.error(`Trainee ID "${trimmedId}" already exists in this batch.`);
          return;
        }

        await trainingService.createBatchTrainee({
          LCEmplId: trimmedId,
          EmployeeName: trimmedName,
          BatchNo: batchCode || null,
          FirstName: firstName,
          MiddleName: middleName,
          LastName: lastName,
          Email: form.email.trim() || null,
          ContactNoPrimary: form.phone.trim() || null,
          Gender: form.gender,
          Process: form.trade.trim() || null,
          Plant: form.plant || null,
          DepartmentCode: form.department || null,
          ContractFromDOJ: form.doj || null,
        });
        await loadLiveBatchAndTrainees();
        toast.success(
          `Added ${trimmedName} (${trimmedId}) to batch ${batchCode}.`
        );
      }

      setModalOpen(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to save trainee details.'
      );
    } finally {
      setIsSavingTrainee(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTrainee) return;
    setIsDeletingTrainee(true);
    try {
      await trainingService.deleteBatchTrainee(deletingTrainee.id);
      await loadLiveBatchAndTrainees();
      toast.success(
        `Removed ${deletingTrainee.name} (${deletingTrainee.traineeId}) from ${batchCode}.`
      );
      setDeletingTrainee(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to remove trainee.'
      );
    } finally {
      setIsDeletingTrainee(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={`Edit Batch Trainees — ${batchCode}`}
        description={
          state.batch
            ? `${state.batch.batchName} · Edit or remove trainee details for this batch.`
            : `View, edit, or delete trainee details enrolled in batch ${batchCode}.`
        }
        showBreadcrumbs
        breadcrumbs={[
          { label: 'Learning Center', path: '/lc/overview' },
          { label: 'Batch and Barcode', path: '/lc/barcode' },
          { label: `Edit Batch (${batchCode})` },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={openAddModal}
            >
              Add Trainee
            </Button>
            <Button
              variant="navy"
              size="sm"
              leftIcon={<QrCode className="h-3.5 w-3.5" />}
              onClick={() =>
                navigate(
                  `/lc/barcode/batch/${encodeURIComponent(batchCode)}`,
                  {
                    state: {
                      batch: state.batch,
                      trainees: batchTrainees,
                    },
                  }
                )
              }
            >
              Manage Barcodes
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              onClick={() => navigate('/lc/barcode')}
            >
              Back to Batches
            </Button>
          </div>
        }
      />

      {/* Batch Summary Strip */}
      <div className="dojo-card grid grid-cols-2 gap-3 rounded-2xl p-4 sm:grid-cols-4">
        <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white">
            <Users className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
              Total Trainees
            </p>
            <p className="text-base font-extrabold text-navy-900">
              {batchTrainees.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
            <Building2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
              Plant
            </p>
            <p className="truncate text-xs font-bold text-navy-900">
              {state.batch?.plant ?? batchTrainees[0]?.plant ?? '—'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <Building2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
              Department
            </p>
            <p className="truncate text-xs font-bold text-navy-900">
              {state.batch?.department ?? batchTrainees[0]?.department ?? '—'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <Calendar className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
              Joining Date
            </p>
            <p className="text-xs font-bold text-navy-900">
              {state.batch?.doj ?? batchTrainees[0]?.doj ?? '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Trainees Directory Table */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-bold text-navy-900">
              Batch Trainees / Employees ({filteredTrainees.length})
            </h2>
            <p className="text-xs text-slate-500">
              Admin and instructors can edit or delete any trainee record in{' '}
              <strong>{batchCode}</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search ID, name, phone, trade..."
                className="h-8.5 w-56 rounded-full border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by Shift"
              value={shiftFilter}
              onChange={(e) => {
                setShiftFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-8.5 rounded-full border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Shifts</option>
              {SHIFTS.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/^Shift\s+/i, '')}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Gender"
              value={genderFilter}
              onChange={(e) => {
                setGenderFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-8.5 rounded-full border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Genders</option>
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th className="whitespace-nowrap px-4 py-3">Trainee ID</th>
                <th className="whitespace-nowrap px-4 py-3">Employee / Trainee</th>
                <th className="whitespace-nowrap px-4 py-3">Contact Details</th>
                <th className="whitespace-nowrap px-3.5 py-3">Gender</th>
                <th className="whitespace-nowrap px-4 py-3">Trade</th>
                <th className="whitespace-nowrap px-4 py-3">Plant &amp; Dept</th>
                <th className="whitespace-nowrap px-3.5 py-3">Shift</th>
                <th className="whitespace-nowrap px-3.5 py-3">DOJ</th>
                <th className="whitespace-nowrap px-4 py-3">Barcode</th>
                <th className="whitespace-nowrap px-4 py-3 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedTrainees.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-6 py-12 text-center text-xs text-slate-500"
                  >
                    No trainees found in {batchCode} matching your filters.
                  </td>
                </tr>
              ) : (
                paginatedTrainees.map((t) => (
                  <tr
                    key={t.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-navy-900">
                      {t.traineeId}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-navy-900">
                      {t.name}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-0.5 text-[11px] text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3 w-3 text-slate-400" />
                          {t.email}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3 w-3 text-slate-400" />
                          {t.phone}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 text-slate-700">
                      {t.gender ?? 'Male'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {t.trade ?? 'Wire Harness Assembly'}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-navy-900">{t.plant}</p>
                      <p className="text-[11px] text-slate-500">
                        {t.department}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 font-medium text-slate-700">
                      {t.shift}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 text-slate-600">
                      {t.doj}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-[11px] font-semibold text-navy-900">
                          {t.barcode ?? '—'}
                        </span>
                        <span
                          className={cn(
                            'inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                            STATUS_BADGE_CLASS[t.barcodeStatus]
                          )}
                        >
                          {t.barcodeStatus}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {!t.barcode && (
                          <Button
                            variant="navy"
                            size="sm"
                            disabled={generatingTraineeId === t.id}
                            leftIcon={<QrCode className="h-3.5 w-3.5" />}
                            onClick={() =>
                              void handleGenerateTraineeBarcode(t.id)
                            }
                          >
                            {generatingTraineeId === t.id
                              ? 'Generating...'
                              : 'Generate Barcode'}
                          </Button>
                        )}
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<Pencil className="h-3.5 w-3.5" />}
                          onClick={() => openEditModal(t)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                          onClick={() => setDeletingTrainee(t)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>
              Showing{' '}
              <strong className="text-navy-900">
                {filteredTrainees.length === 0 ? 0 : startIdx + 1}
              </strong>{' '}
              –{' '}
              <strong className="text-navy-900">
                {Math.min(startIdx + pageSize, filteredTrainees.length)}
              </strong>{' '}
              of{' '}
              <strong className="text-navy-900">
                {filteredTrainees.length}
              </strong>{' '}
              trainees
            </span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-navy-700 focus:outline-none"
            >
              {[10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous page"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 font-semibold text-navy-900">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Edit / Add Trainee Modal */}
      <Dialog.Root open={modalOpen} onOpenChange={setModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/45 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[94vw] max-w-xl -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  {editingId ? 'Edit Trainee Details' : 'Add Trainee to Batch'}
                </Dialog.Title>
                <Dialog.Description className="mt-0.5 text-xs text-slate-500">
                  Batch {batchCode} · Update employee/trainee profile details.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close modal"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <form onSubmit={handleSaveTrainee} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Trainee ID <span className="text-brand-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.traineeId}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, traineeId: e.target.value }))
                    }
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Full Name <span className="text-brand-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    placeholder="Enter full name"
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, email: e.target.value }))
                    }
                    placeholder="name@yazaki.com"
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, phone: e.target.value }))
                    }
                    placeholder="+91 98XXXXXXXX"
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Gender
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        gender: e.target.value as 'Male' | 'Female' | 'Other',
                      }))
                    }
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {GENDERS.map((g) => (
                      <option key={g} value={g}>
                        {g}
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
                    value={form.trade}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, trade: e.target.value }))
                    }
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Plant
                  </label>
                  <select
                    value={form.plant}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, plant: e.target.value }))
                    }
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {Array.from(
                      new Set([
                        ...PLANTS,
                        ...(form.plant ? [form.plant] : []),
                      ])
                    ).map((p) => (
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
                    value={form.department}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, department: e.target.value }))
                    }
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {Array.from(
                      new Set([
                        ...DEPARTMENTS,
                        ...(form.department ? [form.department] : []),
                      ])
                    ).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Shift
                  </label>
                  <select
                    value={form.shift}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, shift: e.target.value }))
                    }
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {SHIFTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">
                    Date of Joining
                  </label>
                  <input
                    type="date"
                    value={form.doj}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, doj: e.target.value }))
                    }
                    className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isSavingTrainee}
                >
                  {isSavingTrainee
                    ? 'Saving...'
                    : editingId
                      ? 'Save Changes'
                      : 'Add Trainee'}
                </Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Delete Confirmation Dialog */}
      <Dialog.Root
        open={Boolean(deletingTrainee)}
        onOpenChange={(open) => {
          if (!open && !isDeletingTrainee) setDeletingTrainee(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/45 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
            <Dialog.Title className="text-base font-bold text-navy-900">
              Delete Trainee Record
            </Dialog.Title>
            <Dialog.Description className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Are you sure you want to remove{' '}
              <strong className="text-navy-900">
                {deletingTrainee?.name} ({deletingTrainee?.traineeId})
              </strong>{' '}
              from batch <strong className="text-navy-900">{batchCode}</strong>?
              This action cannot be undone.
            </Dialog.Description>
            <div className="mt-5 flex items-center justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={isDeletingTrainee}
                onClick={() => setDeletingTrainee(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                disabled={isDeletingTrainee}
                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                onClick={() => void handleConfirmDelete()}
              >
                {isDeletingTrainee ? 'Deleting...' : 'Delete Trainee'}
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
