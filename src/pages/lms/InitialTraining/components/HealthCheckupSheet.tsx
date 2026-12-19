import {
  ArrowRight,
  Check,
  EyeOff,
  Lock,
  Printer,
  Search,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import yazakiLogo from '../../../../assets/yazaki-logo.png';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import type {
  InitialTrainee,
  MedicalFitnessStatus,
  TrainingBatch,
} from '../types';

interface HealthCheckupSheetProps {
  batches: TrainingBatch[];
  trainees: InitialTrainee[];
  selectedBatchId: string;
  onSelectBatchId: (batchId: string) => void;
  onUpdateTrainee: (
    traineeId: string,
    updater: (t: InitialTrainee) => InitialTrainee
  ) => void;
}

interface HealthReportDetails {
  heightCm: string;
  weightKg: string;
  bloodPressure: string;
  pulseBpm: string;
  bloodGroup: string;
  visionLeftRight: string;
  generalHealth: 'Normal' | 'Abnormal' | 'Pending';
  hearing: 'Normal' | 'Abnormal' | 'Pending';
  respiratory: 'Normal' | 'Abnormal' | 'Pending';
  musculoskeletal: 'Normal' | 'Abnormal' | 'Pending';
}

const DEFAULT_REPORT: HealthReportDetails = {
  heightCm: '',
  weightKg: '',
  bloodPressure: '120/80',
  pulseBpm: '72',
  bloodGroup: '',
  visionLeftRight: '6/6 · 6/6',
  generalHealth: 'Normal',
  hearing: 'Normal',
  respiratory: 'Normal',
  musculoskeletal: 'Normal',
};

export function HealthCheckupSheet({
  batches,
  trainees,
  onSelectBatchId,
  onUpdateTrainee,
}: HealthCheckupSheetProps) {
  // Start unselected so the cascading Batch -> Trainee flow is immediately clear
  const [selectedBatch, setSelectedBatch] = useState<string>('');
  const [selectedTraineeId, setSelectedTraineeId] = useState<string>('');
  const [traineeIdLookup, setTraineeIdLookup] = useState<string>('');
  const [doctorViewUnlocked, setDoctorViewUnlocked] = useState<boolean>(true);
  const [reportsByTrainee, setReportsByTrainee] = useState<
    Record<string, HealthReportDetails>
  >({});

  const batchTrainees = useMemo(() => {
    if (!selectedBatch) return [];
    return trainees.filter((t) => t.batchId === selectedBatch);
  }, [trainees, selectedBatch]);

  const activeTrainee = useMemo(
    () => trainees.find((t) => t.traineeId === selectedTraineeId) ?? null,
    [trainees, selectedTraineeId]
  );

  const activeReport: HealthReportDetails = activeTrainee
    ? (reportsByTrainee[activeTrainee.traineeId] ?? DEFAULT_REPORT)
    : DEFAULT_REPORT;

  const updateReportField = <K extends keyof HealthReportDetails>(
    field: K,
    value: HealthReportDetails[K]
  ) => {
    if (!activeTrainee) return;
    setReportsByTrainee((prev) => ({
      ...prev,
      [activeTrainee.traineeId]: {
        ...(prev[activeTrainee.traineeId] ?? DEFAULT_REPORT),
        [field]: value,
      },
    }));
  };

  const handleBatchChange = (batchId: string) => {
    setSelectedBatch(batchId);
    setSelectedTraineeId('');
    if (batchId) {
      onSelectBatchId(batchId);
    }
  };

  const handleQuickLookup = (query: string) => {
    setTraineeIdLookup(query);
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return;
    const exactMatch = trainees.find(
      (t) =>
        t.traineeId.toLowerCase() === trimmed ||
        t.barcode.toLowerCase() === trimmed
    );
    if (exactMatch) {
      setSelectedBatch(exactMatch.batchId);
      setSelectedTraineeId(exactMatch.traineeId);
      onSelectBatchId(exactMatch.batchId);
    }
  };

  const handleMedicalStatusChange = (
    traineeId: string,
    status: MedicalFitnessStatus
  ) => {
    onUpdateTrainee(traineeId, (t) => ({
      ...t,
      overallStatus: status === 'Unfit' ? 'Terminated' : t.overallStatus,
      day1: {
        ...t.day1,
        medicalStatus: status,
        medicalExamDate:
          t.day1.medicalExamDate || new Date().toISOString().slice(0, 10),
      },
    }));
    toast.success(`Updated medical fitness status to ${status}.`);
  };

  const handleSaveReport = () => {
    if (!activeTrainee) return;
    toast.success(
      `Health Checkup Sheet saved for ${activeTrainee.name} (${activeTrainee.traineeId}).`
    );
  };

  const handleSaveAndNext = () => {
    if (!activeTrainee) return;
    handleSaveReport();
    const idx = batchTrainees.findIndex(
      (t) => t.traineeId === activeTrainee.traineeId
    );
    if (idx >= 0 && idx < batchTrainees.length - 1) {
      setSelectedTraineeId(batchTrainees[idx + 1].traineeId);
    }
  };

  return (
    <div className="space-y-5">
      {/* 1. Cascading Batch & Trainee Selector Bar (Hidden when printing) */}
      <div className="dojo-card rounded-2xl p-5 print:hidden">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-navy-900">
              Select Batch &amp; Trainee for Health Checkup
            </h2>
            <p className="text-xs text-slate-500">
              Choose a batch first to enable the trainee list, then select a
              trainee to open their pre-filled health checkup sheet.
            </p>
          </div>

          {/* Optional direct Trainee ID quick lookup */}
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={traineeIdLookup}
              onChange={(e) => handleQuickLookup(e.target.value)}
              placeholder="Quick jump by Trainee ID (e.g. TRN-2601)"
              aria-label="Quick jump by Trainee ID"
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-8.5 pr-3 text-xs text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Left Select: Batch Dropdown */}
          <div>
            <label
              htmlFor="health-batch-select"
              className="mb-1.5 block text-xs font-bold text-navy-900"
            >
              1. Select Batch
            </label>
            <select
              id="health-batch-select"
              value={selectedBatch}
              onChange={(e) => handleBatchChange(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:outline-none"
            >
              <option value="">-- Select a Batch --</option>
              {batches.map((b) => {
                const count = trainees.filter(
                  (t) => t.batchId === b.batchId
                ).length;
                return (
                  <option key={b.batchId} value={b.batchId}>
                    {b.batchId} — {b.batchName} ({count} trainees)
                  </option>
                );
              })}
            </select>
          </div>

          {/* Right Select: Trainee Dropdown (Enabled only after a batch is selected) */}
          <div>
            <label
              htmlFor="health-trainee-select"
              className="mb-1.5 block text-xs font-bold text-navy-900"
            >
              2. Select Trainee
            </label>
            <select
              id="health-trainee-select"
              value={selectedTraineeId}
              disabled={!selectedBatch}
              onChange={(e) => setSelectedTraineeId(e.target.value)}
              className={cn(
                'h-10 w-full rounded-xl border px-3 text-xs font-semibold focus:outline-none',
                selectedBatch
                  ? 'cursor-pointer border-slate-200 bg-white text-navy-900 focus:border-navy-700'
                  : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
              )}
            >
              <option value="">
                {selectedBatch
                  ? `-- Select a Trainee from ${selectedBatch} --`
                  : 'Select a batch first to enable trainees...'}
              </option>
              {batchTrainees.map((t) => (
                <option key={t.traineeId} value={t.traineeId}>
                  {t.traineeId} — {t.name} ({t.day1.medicalStatus})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Trainee Health Checkup Sheet (Shown once a trainee is selected) */}
      {!activeTrainee ? (
        <div className="dojo-card flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/90 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-emerald-600">
            <Stethoscope className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-sm font-bold text-navy-900">
            {!selectedBatch
              ? 'Select a Batch to Begin'
              : `Select a Trainee from ${selectedBatch}`}
          </h3>
          <p className="mt-1 max-w-md text-xs text-slate-500">
            {!selectedBatch
              ? 'Choose a training batch from the dropdown above to enable the trainee list.'
              : 'Pick a trainee from the right dropdown to load their pre-filled details and medical health checkup report.'}
          </p>
        </div>
      ) : (
        <div className="dojo-card overflow-hidden rounded-2xl bg-white">
          {/* Official Sheet Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-6 py-4">
            <div className="flex items-center gap-3.5">
              <img
                src={yazakiLogo}
                alt="YAZAKI"
                className="h-5 w-auto object-contain select-none"
              />
              <div className="h-6 w-px bg-slate-300" />
              <div>
                <h2 className="text-sm font-extrabold tracking-wide text-navy-900 uppercase">
                  Pre-Joining Health Checkup Sheet
                </h2>
                <p className="text-[11px] text-slate-500">
                  Day 1 Medical Fitness Examination · Plant OHC Doctor Report
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold',
                  activeTrainee.day1.medicalStatus === 'Fit'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : activeTrainee.day1.medicalStatus === 'Unfit'
                      ? 'border-red-200 bg-red-50 text-red-700'
                      : 'border-amber-200 bg-amber-50 text-amber-700'
                )}
              >
                <UserCheck className="h-3.5 w-3.5" />
                {activeTrainee.day1.medicalStatus}
              </span>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Printer className="h-3.5 w-3.5" />}
                onClick={() => window.print()}
              >
                Print Sheet
              </Button>
            </div>
          </div>

          <div className="space-y-6 p-6">
            {/* Section A: Trainee Details (Pre-filled) */}
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                1. Trainee Details (Pre-filled)
              </h3>
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase text-slate-400">
                    Trainee ID
                  </p>
                  <p className="mt-0.5 font-mono font-bold text-navy-900">
                    {activeTrainee.traineeId}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] font-semibold uppercase text-slate-400">
                    Trainee Name
                  </p>
                  <p className="mt-0.5 font-bold text-navy-900">
                    {activeTrainee.name}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] font-semibold uppercase text-slate-400">
                    Batch Code
                  </p>
                  <p className="mt-0.5 font-mono font-bold text-navy-900">
                    {activeTrainee.batchId}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] font-semibold uppercase text-slate-400">
                    Plant / Unit
                  </p>
                  <p className="mt-0.5 font-medium text-slate-700">
                    {activeTrainee.plant}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] font-semibold uppercase text-slate-400">
                    Department
                  </p>
                  <p className="mt-0.5 font-medium text-slate-700">
                    {activeTrainee.department}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] font-semibold uppercase text-slate-400">
                    Barcode ID
                  </p>
                  <p className="mt-0.5 font-mono font-medium text-slate-700">
                    {activeTrainee.barcode}
                  </p>
                </div>
              </div>
            </div>

            {/* Section B: Doctor Examination & Vitals Report */}
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                2. Medical Examination Report (Filled by Doctor)
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Examining Doctor Name
                  </label>
                  <input
                    type="text"
                    value={activeTrainee.day1.doctorName}
                    placeholder="Dr. Name (Plant OHC)"
                    onChange={(e) =>
                      onUpdateTrainee(activeTrainee.traineeId, (tr) => ({
                        ...tr,
                        day1: {
                          ...tr.day1,
                          doctorName: e.target.value,
                        },
                      }))
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 focus:border-navy-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Examination Date
                  </label>
                  <input
                    type="date"
                    value={activeTrainee.day1.medicalExamDate}
                    onChange={(e) =>
                      onUpdateTrainee(activeTrainee.traineeId, (tr) => ({
                        ...tr,
                        day1: {
                          ...tr.day1,
                          medicalExamDate: e.target.value,
                        },
                      }))
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 focus:border-navy-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Blood Pressure (mmHg)
                  </label>
                  <input
                    type="text"
                    value={activeReport.bloodPressure}
                    placeholder="e.g. 120/80"
                    onChange={(e) =>
                      updateReportField('bloodPressure', e.target.value)
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 focus:border-navy-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Pulse Rate (bpm)
                  </label>
                  <input
                    type="text"
                    value={activeReport.pulseBpm}
                    placeholder="e.g. 72"
                    onChange={(e) =>
                      updateReportField('pulseBpm', e.target.value)
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 focus:border-navy-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Height (cm)
                  </label>
                  <input
                    type="text"
                    value={activeReport.heightCm}
                    placeholder="e.g. 170"
                    onChange={(e) =>
                      updateReportField('heightCm', e.target.value)
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 focus:border-navy-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Weight (kg)
                  </label>
                  <input
                    type="text"
                    value={activeReport.weightKg}
                    placeholder="e.g. 65"
                    onChange={(e) =>
                      updateReportField('weightKg', e.target.value)
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 focus:border-navy-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Blood Group
                  </label>
                  <select
                    value={activeReport.bloodGroup}
                    onChange={(e) =>
                      updateReportField('bloodGroup', e.target.value)
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 focus:border-navy-700 focus:outline-none"
                  >
                    <option value="">Select...</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Vision (L / R)
                  </label>
                  <input
                    type="text"
                    value={activeReport.visionLeftRight}
                    placeholder="e.g. 6/6 · 6/6"
                    onChange={(e) =>
                      updateReportField('visionLeftRight', e.target.value)
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy-900 focus:border-navy-700 focus:outline-none"
                  />
                </div>
              </div>

              {/* Systemic Screening Table */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {(
                  [
                    { key: 'generalHealth', label: 'General Physical Health' },
                    { key: 'hearing', label: 'Hearing / Audiometry' },
                    { key: 'respiratory', label: 'Respiratory System' },
                    { key: 'musculoskeletal', label: 'Musculoskeletal / Grip' },
                  ] as const
                ).map((item) => (
                  <div
                    key={item.key}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-3"
                  >
                    <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
                      {item.label}
                    </label>
                    <select
                      value={activeReport[item.key]}
                      onChange={(e) =>
                        updateReportField(
                          item.key,
                          e.target.value as 'Normal' | 'Abnormal' | 'Pending'
                        )
                      }
                      className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:outline-none"
                    >
                      <option value="Normal">Normal</option>
                      <option value="Abnormal">Abnormal</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Section C: Clinical Remarks & Final Fitness Decision */}
            <div className="grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold text-navy-900">
                    Clinical Remarks (Doctor Only)
                  </label>
                  <button
                    type="button"
                    onClick={() => setDoctorViewUnlocked((prev) => !prev)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-navy-900 print:hidden"
                  >
                    {doctorViewUnlocked ? (
                      <>
                        <EyeOff className="h-3 w-3" />
                        <span>Lock Remarks</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3 text-brand-600" />
                        <span>Unlock Remarks</span>
                      </>
                    )}
                  </button>
                </div>

                {doctorViewUnlocked ? (
                  <textarea
                    rows={3}
                    value={activeTrainee.day1.medicalRemarks}
                    placeholder="Enter clinical findings, restrictions, or fitness certification notes..."
                    onChange={(e) =>
                      onUpdateTrainee(activeTrainee.traineeId, (tr) => ({
                        ...tr,
                        day1: {
                          ...tr.day1,
                          medicalRemarks: e.target.value,
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-navy-900 focus:border-navy-700 focus:outline-none"
                  />
                ) : (
                  <div className="flex items-center justify-between rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 text-xs italic text-slate-500">
                      <Lock className="h-3.5 w-3.5 text-slate-400" />
                      Clinical remarks are locked for privacy.
                    </span>
                    <button
                      type="button"
                      onClick={() => setDoctorViewUnlocked(true)}
                      className="cursor-pointer text-xs font-semibold text-brand-600 hover:underline"
                    >
                      Unlock
                    </button>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5">
                <label className="mb-2 block text-xs font-bold text-navy-900">
                  Final Medical Fitness Clearance
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Fit', 'Pending', 'Unfit'] as const).map(
                    (statusOption) => {
                      const isSelected =
                        activeTrainee.day1.medicalStatus === statusOption;
                      return (
                        <button
                          key={statusOption}
                          type="button"
                          onClick={() =>
                            handleMedicalStatusChange(
                              activeTrainee.traineeId,
                              statusOption
                            )
                          }
                          className={cn(
                            'cursor-pointer rounded-xl border-2 px-3 py-3 text-xs font-bold transition-all',
                            isSelected
                              ? statusOption === 'Fit'
                                ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                                : statusOption === 'Unfit'
                                  ? 'border-red-600 bg-red-600 text-white shadow-xs'
                                  : 'border-amber-500 bg-amber-500 text-white shadow-xs'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                          )}
                        >
                          {statusOption}
                        </button>
                      );
                    }
                  )}
                </div>
                <p className="mt-2 text-[11px] text-slate-500">
                  Medically unfit trainees are automatically blocked from
                  proceeding to Day 2 training.
                </p>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4 print:hidden">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Check className="h-3.5 w-3.5" />}
                onClick={handleSaveReport}
              >
                Save Health Sheet
              </Button>
              <Button
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                onClick={handleSaveAndNext}
              >
                Save &amp; Next Trainee
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
