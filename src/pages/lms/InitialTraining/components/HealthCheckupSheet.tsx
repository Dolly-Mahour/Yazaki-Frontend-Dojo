import {
  Check,
  Eye,
  Printer,
  Save,
  Search,
  Stethoscope,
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
import { ColorBlindnessSheet } from './ColorBlindnessSheet';

interface HealthCheckupSheetProps {
  batches: TrainingBatch[];
  trainees: InitialTrainee[];
  selectedBatchId: string;
  onSelectBatchId: (batchId: string) => void;
  assignedTrainerName?: string;
  onUpdateTrainee: (
    traineeId: string,
    updater: (t: InitialTrainee) => InitialTrainee
  ) => void;
}

type YesNoVal = 'Yes' | 'No' | '';
type CandidateFitStatus = 'FIT' | 'UNFIT' | 'PROVISIONALLY FIT' | '';

interface MedicalExamFormState {
  dateOfExamination: string;
  gender: 'M' | 'F' | '';
  ageDob: string;
  address: string;
  employerName: string;
  department: string;
  mobileNo: string;
  identificationMark: string;
  maritalStatus: string;
  pregnancy: 'Yes' | 'No' | 'NA';
  previousIllness: string;
  familyHistory: string;
  alcohol: string;
  smoking: string;
  tobacco: string;
  otherHabits: string;
  heightCm: string;
  weightKg: string;
  bp: string;
  pulse: string;
  bloodGroup: string;
  // General Examination Left (Yes/No)
  hernia: YesNoVal;
  fistula: YesNoVal;
  piles: YesNoVal;
  skinDisease: YesNoVal;
  lymphNodes: YesNoVal;
  nails: YesNoVal;
  // General Examination Right (Remarks)
  earsRemark: string;
  noseRemark: string;
  throatRemark: string;
  teethRemark: string;
  eyesRemark: string;
  // Vision (Right / Left)
  nearVisionRight: string;
  nearVisionLeft: string;
  distanceVisionRight: string;
  distanceVisionLeft: string;
  colourVisionRight: string;
  colourVisionLeft: string;
  // Systemic Examination
  respiratorySystem: string;
  cardioVascularSystem: string;
  cns: string;
  alimentarySystem: string;
  genitoUrinary: string;
  musculoSkeletal: string;
  injectionTT: YesNoVal;
  // Status & Remarks
  candidateStatus: CandidateFitStatus;
  remark: string;
  provisionalCareNote: string;
  healthExaminer: string;
}

function createDefaultForm(trainee: InitialTrainee): MedicalExamFormState {
  return {
    dateOfExamination:
      trainee.day1.medicalExamDate || new Date().toISOString().slice(0, 10),
    gender: 'M',
    ageDob: '',
    address: '',
    employerName: 'Yazaki India Pvt. Ltd.',
    department: trainee.department,
    mobileNo: '',
    identificationMark: '',
    maritalStatus: 'Unmarried',
    pregnancy: 'NA',
    previousIllness: 'Nil',
    familyHistory: 'Nil',
    alcohol: 'No',
    smoking: 'No',
    tobacco: 'No',
    otherHabits: 'Nil',
    heightCm: '',
    weightKg: '',
    bp: '120/80',
    pulse: '72',
    bloodGroup: '',
    hernia: 'No',
    fistula: 'No',
    piles: 'No',
    skinDisease: 'No',
    lymphNodes: 'No',
    nails: 'No',
    earsRemark: 'Normal',
    noseRemark: 'Normal',
    throatRemark: 'Normal',
    teethRemark: 'Normal',
    eyesRemark: 'Normal',
    nearVisionRight: 'N6',
    nearVisionLeft: 'N6',
    distanceVisionRight: '6/6',
    distanceVisionLeft: '6/6',
    colourVisionRight:
      trainee.day1.colourVisionResult === 'Fail' ? 'Fail' : 'Normal',
    colourVisionLeft:
      trainee.day1.colourVisionResult === 'Fail' ? 'Fail' : 'Normal',
    respiratorySystem: 'Normal',
    cardioVascularSystem: 'Normal',
    cns: 'Normal',
    alimentarySystem: 'Normal',
    genitoUrinary: 'Normal',
    musculoSkeletal: 'Normal',
    injectionTT: 'NO' === 'NO' ? 'No' : 'Yes',
    candidateStatus:
      trainee.day1.medicalStatus === 'Fit'
        ? 'FIT'
        : trainee.day1.medicalStatus === 'Unfit'
          ? 'UNFIT'
          : '',
    remark: 'Fit for Work',
    provisionalCareNote: '',
    healthExaminer: trainee.day1.doctorName || 'Dr. Arvind Kulkarni (OHC)',
  };
}

const GENERAL_LEFT_ITEMS: Array<{
  key: 'hernia' | 'fistula' | 'piles' | 'skinDisease' | 'lymphNodes' | 'nails';
  label: string;
}> = [
    { key: 'hernia', label: 'Hernia' },
    { key: 'fistula', label: 'Fistula' },
    { key: 'piles', label: 'Piles' },
    { key: 'skinDisease', label: 'Skin Disease' },
    { key: 'lymphNodes', label: 'Lymph Nodes' },
    { key: 'nails', label: 'Nails' },
  ];

const GENERAL_RIGHT_ITEMS: Array<{
  key: 'earsRemark' | 'noseRemark' | 'throatRemark' | 'teethRemark' | 'eyesRemark';
  label: string;
}> = [
    { key: 'earsRemark', label: 'Ears' },
    { key: 'noseRemark', label: 'Nose' },
    { key: 'throatRemark', label: 'Throat' },
    { key: 'teethRemark', label: 'Teeth' },
    { key: 'eyesRemark', label: 'Eyes' },
  ];

export function HealthCheckupSheet({
  batches,
  trainees,
  selectedBatchId,
  onSelectBatchId,
  assignedTrainerName,
  onUpdateTrainee,
}: HealthCheckupSheetProps) {
  const [activeSubTab, setActiveSubTab] = useState<'medical' | 'color'>(
    'medical'
  );
  const [selectedBatch, setSelectedBatch] = useState<string>(
    selectedBatchId || batches[0]?.batchId || ''
  );
  const [selectedTraineeId, setSelectedTraineeId] = useState<string>(() => {
    const first = trainees.find(
      (t) => t.batchId === (selectedBatchId || batches[0]?.batchId)
    );
    return first?.traineeId ?? '';
  });
  const [traineeLookup, setTraineeLookup] = useState('');
  const [formsByTrainee, setFormsByTrainee] = useState<
    Record<string, MedicalExamFormState>
  >({});

  const batchTrainees = useMemo(() => {
    if (!selectedBatch) return [];
    return trainees.filter((t) => t.batchId === selectedBatch);
  }, [trainees, selectedBatch]);

  const activeTrainee = useMemo(
    () => trainees.find((t) => t.traineeId === selectedTraineeId) ?? null,
    [trainees, selectedTraineeId]
  );

  const form: MedicalExamFormState | null = useMemo(() => {
    if (!activeTrainee) return null;
    return (
      formsByTrainee[activeTrainee.traineeId] ?? createDefaultForm(activeTrainee)
    );
  }, [activeTrainee, formsByTrainee]);

  const updateField = <K extends keyof MedicalExamFormState>(
    key: K,
    value: MedicalExamFormState[K]
  ) => {
    if (!activeTrainee) return;
    setFormsByTrainee((prev) => ({
      ...prev,
      [activeTrainee.traineeId]: {
        ...(prev[activeTrainee.traineeId] ?? createDefaultForm(activeTrainee)),
        [key]: value,
      },
    }));
  };

  const handleBatchChange = (batchId: string) => {
    setSelectedBatch(batchId);
    onSelectBatchId(batchId);
    const first = trainees.find((t) => t.batchId === batchId);
    setSelectedTraineeId(first?.traineeId ?? '');
  };

  const handleQuickLookup = (query: string) => {
    setTraineeLookup(query);
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return;
    const match = trainees.find(
      (t) =>
        t.traineeId.toLowerCase() === trimmed ||
        t.barcode.toLowerCase() === trimmed ||
        t.name.toLowerCase().includes(trimmed)
    );
    if (match) {
      setSelectedBatch(match.batchId);
      setSelectedTraineeId(match.traineeId);
      onSelectBatchId(match.batchId);
    }
  };

  const handleSaveChecksheet = () => {
    if (!activeTrainee || !form) return;

    const medicalStatus: MedicalFitnessStatus =
      form.candidateStatus === 'UNFIT'
        ? 'Unfit'
        : form.candidateStatus === 'FIT' ||
          form.candidateStatus === 'PROVISIONALLY FIT'
          ? 'Fit'
          : 'Pending';

    const colourFailed =
      form.colourVisionRight.toLowerCase().includes('fail') ||
      form.colourVisionLeft.toLowerCase().includes('fail');

    onUpdateTrainee(activeTrainee.traineeId, (t) => ({
      ...t,
      overallStatus: medicalStatus === 'Unfit' ? 'Terminated' : t.overallStatus,
      day1: {
        ...t.day1,
        medicalStatus,
        medicalExamDate: form.dateOfExamination,
        doctorName: form.healthExaminer,
        medicalRemarks: form.remark,
        colourVisionResult: colourFailed ? 'Fail' : 'Pass',
        colourVisionScore: colourFailed ? 0 : 100,
      },
    }));

    toast.success(
      `Saved Medical Examination Form for ${activeTrainee.name} (${activeTrainee.traineeId}) — Status: ${form.candidateStatus || 'Pending'}.`
    );
  };

  return (
    <div className="space-y-5">
      {/* Combined Health Checkups Sub-Tab Switcher */}
      <div
        role="tablist"
        aria-label="Health Checkups workspace"
        className="dojo-card inline-flex w-full flex-wrap gap-1.5 rounded-2xl p-1.5 sm:w-auto"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'medical'}
          onClick={() => setActiveSubTab('medical')}
          className={cn(
            'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all sm:flex-initial sm:text-[13px]',
            activeSubTab === 'medical'
              ? 'bg-gradient-to-r from-[#344052] via-[#151d28] to-[#020408] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
          )}
        >
          <Stethoscope className="h-4 w-4 shrink-0" />
          <span>Medical Examination Checksheet (Doctor)</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'color'}
          onClick={() => setActiveSubTab('color')}
          className={cn(
            'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all sm:flex-initial sm:text-[13px]',
            activeSubTab === 'color'
              ? 'bg-gradient-to-r from-[#344052] via-[#151d28] to-[#020408] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
          )}
        >
          <Eye className="h-4 w-4 shrink-0" />
          <span>Batch Color Blindness Sheet</span>
        </button>
      </div>

      {activeSubTab === 'color' ? (
        <ColorBlindnessSheet
          batches={batches}
          selectedBatchId={selectedBatch || selectedBatchId}
          onSelectBatchId={handleBatchChange}
          trainees={trainees}
          assignedTrainerName={assignedTrainerName}
          onUpdateTrainee={onUpdateTrainee}
        />
      ) : (
        <div className="space-y-5">
          {/* Top Batch & Trainee Selector Bar */}
          <div className="dojo-card flex flex-wrap items-end justify-between gap-3 rounded-2xl p-4 print:hidden">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  1. Select Batch
                </label>
                <select
                  value={selectedBatch}
                  onChange={(e) => handleBatchChange(e.target.value)}
                  className="h-9.5 min-w-[200px] rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs font-bold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                >
                  <option value="">-- Choose Batch --</option>
                  {batches.map((b) => (
                    <option key={b.batchId} value={b.batchId}>
                      {b.batchId} — {b.department}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  2. Select Trainee ({batchTrainees.length})
                </label>
                <select
                  value={selectedTraineeId}
                  onChange={(e) => setSelectedTraineeId(e.target.value)}
                  disabled={batchTrainees.length === 0}
                  className="h-9.5 min-w-[240px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none disabled:opacity-50"
                >
                  <option value="">-- Select Trainee --</option>
                  {batchTrainees.map((t) => (
                    <option key={t.traineeId} value={t.traineeId}>
                      {t.traineeId} — {t.name} ({t.day1.medicalStatus})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Quick Scan / Lookup
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={traineeLookup}
                    onChange={(e) => handleQuickLookup(e.target.value)}
                    placeholder="Trainee ID / Name..."
                    className="h-9.5 w-48 rounded-xl border border-slate-200 bg-slate-50 pl-8.5 pr-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {activeTrainee && (
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Printer className="h-3.5 w-3.5" />}
                  onClick={() => window.print()}
                >
                  Print Form
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Save className="h-3.5 w-3.5" />}
                  onClick={handleSaveChecksheet}
                >
                  Save Medical Checksheet
                </Button>
              </div>
            )}
          </div>

          {/* EXACT YAZAKI MEDICAL EXAMINATION FORM (IA-HS-xx-F-069) */}
          {activeTrainee && form ? (
            <div className="w-full overflow-x-auto rounded-2xl border border-slate-300 bg-white p-5 shadow-sm">
              <div className="min-w-[740px] border-2 border-slate-900 text-xs text-slate-900">
                {/* Official Form Header Grid */}
                <div className="grid grid-cols-12 border-b-2 border-slate-900 text-[11px]">
                  <div className="col-span-2 flex items-center justify-center border-r border-slate-900 p-2">
                    <img
                      src={yazakiLogo}
                      alt="Yazaki"
                      className="h-5 w-auto object-contain"
                    />
                  </div>
                  <div className="col-span-1 flex items-center justify-center border-r border-slate-900 bg-red-50/60 px-1 py-2 text-center font-semibold text-slate-700">
                    Confidential
                  </div>
                  <div className="col-span-2 flex items-center justify-center border-r border-slate-900 px-1.5 py-2 text-center font-mono text-[10.5px] font-bold">
                    IA-HS-xx-F-069
                  </div>
                  <div className="col-span-1 flex items-center justify-center border-r border-slate-900 px-1 py-2 text-center font-semibold">
                    Form
                  </div>
                  <div className="col-span-3 border-r border-slate-900 text-center">
                    <div className="border-b border-slate-900 bg-slate-100/80 px-2 py-1 text-[10px] font-semibold">
                      India Business Management Systems
                    </div>
                    <div className="px-2 py-1.5 text-[11px] font-extrabold tracking-wide">
                      MEDICAL EXAMINATION FORM
                    </div>
                  </div>
                  <div className="col-span-2 grid grid-cols-2 border-r border-slate-900 text-center text-[10px]">
                    <div className="flex items-center justify-center border-r border-slate-900 bg-slate-50 px-1 font-semibold">
                      Revision Date:
                    </div>
                    <div className="flex items-center justify-center px-1 font-bold">
                      16-Feb-2025
                    </div>
                  </div>
                  <div className="col-span-1 grid grid-cols-2 text-center text-[10px]">
                    <div className="flex items-center justify-center border-r border-slate-900 bg-slate-50 px-0.5 font-semibold leading-tight">
                      Rev.
                    </div>
                    <div className="flex items-center justify-center font-bold">
                      0
                    </div>
                  </div>
                </div>

                {/* Candidate Details Rows */}
                <div className="divide-y divide-slate-900">
                  {/* Name & Date of Examination */}
                  <div className="grid grid-cols-12">
                    <div className="col-span-7 flex items-center gap-2 border-r border-slate-900 px-2.5 py-1.5">
                      <span className="shrink-0 font-bold text-emerald-700">
                        Name:-
                      </span>
                      <span className="font-bold text-slate-900">
                        {activeTrainee.name}{' '}
                        <span className="font-mono text-[11px] font-normal text-slate-500">
                          ({activeTrainee.traineeId})
                        </span>
                      </span>
                    </div>
                    <div className="col-span-5 flex items-center gap-2 px-2.5 py-1.5">
                      <span className="shrink-0 font-bold text-emerald-700">
                        Date of Examination:-
                      </span>
                      <input
                        type="date"
                        value={form.dateOfExamination}
                        onChange={(e) =>
                          updateField('dateOfExamination', e.target.value)
                        }
                        className="w-full bg-transparent text-xs font-semibold focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Gender (M / F) & Age/DOB */}
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 flex items-center border-r border-slate-900 px-2.5 py-1.5 font-bold text-emerald-700">
                      Gender
                    </div>
                    <button
                      type="button"
                      onClick={() => updateField('gender', 'M')}
                      className={cn(
                        'col-span-1 cursor-pointer border-r border-slate-900 py-1.5 text-center font-bold transition-colors',
                        form.gender === 'M'
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'hover:bg-slate-50'
                      )}
                    >
                      M {form.gender === 'M' && '✓'}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateField('gender', 'F')}
                      className={cn(
                        'col-span-1 cursor-pointer border-r border-slate-900 py-1.5 text-center font-bold transition-colors',
                        form.gender === 'F'
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'hover:bg-slate-50'
                      )}
                    >
                      F {form.gender === 'F' && '✓'}
                    </button>
                    <div className="col-span-3 border-r border-slate-900" />
                    <div className="col-span-5 flex items-center gap-2 px-2.5 py-1.5">
                      <span className="shrink-0 font-bold text-emerald-700">
                        Age/DOB:-
                      </span>
                      <input
                        type="text"
                        value={form.ageDob}
                        onChange={(e) => updateField('ageDob', e.target.value)}
                        placeholder="e.g. 23 / 15-05-2003"
                        className="w-full bg-transparent text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Address */}
                  <div className="flex items-center gap-2 px-2.5 py-1.5">
                    <span className="shrink-0 font-bold text-emerald-700">
                      Address:-
                    </span>
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => updateField('address', e.target.value)}
                      placeholder="Enter candidate residential address..."
                      className="w-full bg-transparent text-xs focus:outline-none"
                    />
                  </div>

                  {/* Name of Employer */}
                  <div className="flex items-center gap-2 px-2.5 py-1.5">
                    <span className="shrink-0 font-bold text-emerald-700">
                      Name of Employer:-
                    </span>
                    <input
                      type="text"
                      value={form.employerName}
                      onChange={(e) =>
                        updateField('employerName', e.target.value)
                      }
                      className="w-full bg-transparent text-xs font-medium focus:outline-none"
                    />
                  </div>

                  {/* Department */}
                  <div className="flex items-center gap-2 px-2.5 py-1.5">
                    <span className="shrink-0 font-bold text-emerald-700">
                      Department :-
                    </span>
                    <input
                      type="text"
                      value={form.department}
                      onChange={(e) =>
                        updateField('department', e.target.value)
                      }
                      className="w-full bg-transparent text-xs font-medium focus:outline-none"
                    />
                  </div>

                  {/* Mobile No */}
                  <div className="flex items-center gap-2 px-2.5 py-1.5">
                    <span className="shrink-0 font-bold text-emerald-700">
                      Mobile No:-
                    </span>
                    <input
                      type="text"
                      value={form.mobileNo}
                      onChange={(e) => updateField('mobileNo', e.target.value)}
                      placeholder="+91 XXXXX XXXXX"
                      className="w-full bg-transparent text-xs focus:outline-none"
                    />
                  </div>

                  {/* Identification Mark */}
                  <div className="flex items-center gap-2 px-2.5 py-1.5">
                    <span className="shrink-0 font-bold">
                      Identification Mark :-
                    </span>
                    <input
                      type="text"
                      value={form.identificationMark}
                      onChange={(e) =>
                        updateField('identificationMark', e.target.value)
                      }
                      placeholder="e.g. Mole on right cheek / Nil"
                      className="w-full bg-transparent text-xs focus:outline-none"
                    />
                  </div>

                  {/* Married / Unmarried & Pregnancy */}
                  <div className="grid grid-cols-12">
                    <div className="col-span-7 flex items-center gap-2 border-r border-slate-900 px-2.5 py-1.5">
                      <span className="shrink-0 font-bold text-emerald-700">
                        Married / Unmarried :-
                      </span>
                      <select
                        value={form.maritalStatus}
                        onChange={(e) =>
                          updateField('maritalStatus', e.target.value)
                        }
                        className="bg-transparent text-xs font-semibold focus:outline-none"
                      >
                        <option value="Unmarried">Unmarried</option>
                        <option value="Married">Married</option>
                      </select>
                    </div>
                    <div className="col-span-5 flex items-center gap-2 px-2.5 py-1.5">
                      <span className="shrink-0 font-bold">Pregnancy:</span>
                      <div className="inline-flex items-center gap-1">
                        {(['Yes', 'No', 'NA'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => updateField('pregnancy', opt)}
                            className={cn(
                              'cursor-pointer rounded border px-2 py-0.5 text-[11px] font-bold',
                              form.pregnancy === opt
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                            )}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Previous Illness */}
                  <div className="flex items-center gap-2 px-2.5 py-1.5">
                    <span className="shrink-0 font-bold">
                      Previous illness:- Epilepsy / Any Operation
                    </span>
                    <input
                      type="text"
                      value={form.previousIllness}
                      onChange={(e) =>
                        updateField('previousIllness', e.target.value)
                      }
                      className="w-full bg-transparent text-xs focus:outline-none"
                    />
                  </div>

                  {/* Family History */}
                  <div className="flex items-center gap-2 px-2.5 py-1.5">
                    <span className="shrink-0 font-bold">Family History</span>
                    <input
                      type="text"
                      value={form.familyHistory}
                      onChange={(e) =>
                        updateField('familyHistory', e.target.value)
                      }
                      className="w-full bg-transparent text-xs focus:outline-none"
                    />
                  </div>

                  {/* Habits Header + 2x2 Grid */}
                  <div>
                    <div className="border-b border-slate-900 bg-slate-50 px-2.5 py-1 font-bold">
                      Habits
                    </div>
                    <div className="grid grid-cols-2 border-b border-slate-900">
                      <div className="flex items-center gap-2 border-r border-slate-900 px-2.5 py-1.5">
                        <span className="shrink-0 font-bold">Alcohol:-</span>
                        <input
                          type="text"
                          value={form.alcohol}
                          onChange={(e) =>
                            updateField('alcohol', e.target.value)
                          }
                          className="w-full bg-transparent text-xs focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2 px-2.5 py-1.5">
                        <span className="shrink-0 font-bold">Smoking:-</span>
                        <input
                          type="text"
                          value={form.smoking}
                          onChange={(e) =>
                            updateField('smoking', e.target.value)
                          }
                          className="w-full bg-transparent text-xs focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2">
                      <div className="flex items-center gap-2 border-r border-slate-900 px-2.5 py-1.5">
                        <span className="shrink-0 font-bold">Tobacco:-</span>
                        <input
                          type="text"
                          value={form.tobacco}
                          onChange={(e) =>
                            updateField('tobacco', e.target.value)
                          }
                          className="w-full bg-transparent text-xs focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2 px-2.5 py-1.5">
                        <span className="shrink-0 font-bold">
                          Other Habits:-
                        </span>
                        <input
                          type="text"
                          value={form.otherHabits}
                          onChange={(e) =>
                            updateField('otherHabits', e.target.value)
                          }
                          className="w-full bg-transparent text-xs focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Medical Report (Height, Wt, B.P., Pulse, Blood Gr) */}
                  <div className="space-y-3 px-3 py-3">
                    <p className="font-bold">Medical Report :</p>
                    <div className="flex flex-wrap items-center gap-5 pl-6">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold">Height :-</span>
                        <input
                          type="text"
                          value={form.heightCm}
                          onChange={(e) =>
                            updateField('heightCm', e.target.value)
                          }
                          placeholder="168"
                          className="h-7 w-20 border-2 border-slate-900 px-2 text-center font-mono text-xs font-bold focus:outline-none"
                        />
                        <span className="font-bold">Cm</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="font-bold">Wt:-</span>
                        <input
                          type="text"
                          value={form.weightKg}
                          onChange={(e) =>
                            updateField('weightKg', e.target.value)
                          }
                          placeholder="64"
                          className="h-7 w-20 border-2 border-slate-900 px-2 text-center font-mono text-xs font-bold focus:outline-none"
                        />
                        <span className="font-bold">Kg</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="font-bold">B.P. :-</span>
                        <input
                          type="text"
                          value={form.bp}
                          onChange={(e) => updateField('bp', e.target.value)}
                          placeholder="120/80"
                          className="h-7 w-24 border-2 border-slate-900 px-2 text-center font-mono text-xs font-bold focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-8 pl-6">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold">Pulse :-</span>
                        <input
                          type="text"
                          value={form.pulse}
                          onChange={(e) => updateField('pulse', e.target.value)}
                          placeholder="72"
                          className="h-7 w-20 border-2 border-slate-900 px-2 text-center font-mono text-xs font-bold focus:outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="font-bold">Blood Gr :-</span>
                        <input
                          type="text"
                          value={form.bloodGroup}
                          onChange={(e) =>
                            updateField('bloodGroup', e.target.value)
                          }
                          placeholder="O+"
                          className="h-7 w-20 border-2 border-slate-900 px-2 text-center font-mono text-xs font-bold uppercase focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* GENERAL EXAMINATION */}
                  <div>
                    <div className="border-b border-slate-900 bg-slate-50 px-2.5 py-2 text-sm font-extrabold">
                      General Examination :-
                    </div>

                    <div className="grid grid-cols-12">
                      {/* Left Table: Hernia, Fistula, Piles, Skin Disease, Lymph Nodes, Nails */}
                      <div className="col-span-5 border-r border-slate-900">
                        <div className="grid grid-cols-12 border-b border-slate-900 bg-slate-50/70 font-bold">
                          <div className="col-span-6 border-r border-slate-900 px-2 py-1" />
                          <div className="col-span-3 border-r border-slate-900 py-1 text-center">
                            Yes
                          </div>
                          <div className="col-span-3 py-1 text-center">No</div>
                        </div>

                        {GENERAL_LEFT_ITEMS.map((item) => {
                          const val = form[item.key];
                          return (
                            <div
                              key={item.key}
                              className="grid grid-cols-12 border-b border-slate-900"
                            >
                              <div className="col-span-6 border-r border-slate-900 px-2 py-1.5 font-bold">
                                {item.label}
                              </div>
                              <button
                                type="button"
                                onClick={() => updateField(item.key, 'Yes')}
                                className={cn(
                                  'col-span-3 flex cursor-pointer items-center justify-center border-r border-slate-900 py-1.5 font-bold',
                                  val === 'Yes'
                                    ? 'bg-red-100 text-red-700'
                                    : 'hover:bg-slate-50'
                                )}
                              >
                                {val === 'Yes' && <Check className="h-3.5 w-3.5" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => updateField(item.key, 'No')}
                                className={cn(
                                  'col-span-3 flex cursor-pointer items-center justify-center py-1.5 font-bold',
                                  val === 'No'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'hover:bg-slate-50'
                                )}
                              >
                                {val === 'No' && <Check className="h-3.5 w-3.5" />}
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* Right Table: Ears, Nose, Throat, Teeth, Eyes + Vision (Near, Distance, Colour) */}
                      <div className="col-span-7">
                        <div className="grid grid-cols-12 border-b border-slate-900 bg-slate-50/70 font-bold">
                          <div className="col-span-5 border-r border-slate-900 px-2 py-1" />
                          <div className="col-span-7 py-1 text-center">
                            Remark
                          </div>
                        </div>

                        {GENERAL_RIGHT_ITEMS.map((item) => (
                          <div
                            key={item.key}
                            className="grid grid-cols-12 border-b border-slate-900"
                          >
                            <div className="col-span-5 border-r border-slate-900 px-2 py-1.5 font-bold">
                              {item.label}
                            </div>
                            <div className="col-span-7 px-2 py-1">
                              <input
                                type="text"
                                value={form[item.key]}
                                onChange={(e) =>
                                  updateField(item.key, e.target.value)
                                }
                                className="w-full bg-transparent text-center text-xs font-semibold focus:outline-none"
                              />
                            </div>
                          </div>
                        ))}

                        {/* Vision Sub-table: Right / Left */}
                        <div className="grid grid-cols-12 border-b border-slate-900 bg-slate-50/70 font-bold">
                          <div className="col-span-4 border-r border-slate-900 px-2 py-1" />
                          <div className="col-span-4 border-r border-slate-900 py-1 text-center">
                            Right
                          </div>
                          <div className="col-span-4 py-1 text-center">Left</div>
                        </div>

                        <div className="grid grid-cols-12 border-b border-slate-900">
                          <div className="col-span-4 border-r border-slate-900 px-2 py-1.5 font-bold">
                            Near Vision
                          </div>
                          <div className="col-span-4 border-r border-slate-900 px-2 py-1">
                            <input
                              type="text"
                              value={form.nearVisionRight}
                              onChange={(e) =>
                                updateField('nearVisionRight', e.target.value)
                              }
                              className="w-full bg-transparent text-center text-xs font-semibold focus:outline-none"
                            />
                          </div>
                          <div className="col-span-4 px-2 py-1">
                            <input
                              type="text"
                              value={form.nearVisionLeft}
                              onChange={(e) =>
                                updateField('nearVisionLeft', e.target.value)
                              }
                              className="w-full bg-transparent text-center text-xs font-semibold focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-12 border-b border-slate-900">
                          <div className="col-span-4 border-r border-slate-900 px-2 py-1.5 font-bold">
                            Distance Vision
                          </div>
                          <div className="col-span-4 border-r border-slate-900 px-2 py-1">
                            <input
                              type="text"
                              value={form.distanceVisionRight}
                              onChange={(e) =>
                                updateField(
                                  'distanceVisionRight',
                                  e.target.value
                                )
                              }
                              className="w-full bg-transparent text-center text-xs font-semibold focus:outline-none"
                            />
                          </div>
                          <div className="col-span-4 px-2 py-1">
                            <input
                              type="text"
                              value={form.distanceVisionLeft}
                              onChange={(e) =>
                                updateField(
                                  'distanceVisionLeft',
                                  e.target.value
                                )
                              }
                              className="w-full bg-transparent text-center text-xs font-semibold focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-12">
                          <div className="col-span-4 border-r border-slate-900 px-2 py-1.5 font-bold">
                            Colour Vision
                          </div>
                          <div className="col-span-4 border-r border-slate-900 px-2 py-1">
                            <select
                              value={form.colourVisionRight}
                              onChange={(e) =>
                                updateField('colourVisionRight', e.target.value)
                              }
                              className="w-full bg-transparent text-center text-xs font-semibold focus:outline-none"
                            >
                              <option value="Normal">Normal (Pass)</option>
                              <option value="Fail">Defective (Fail)</option>
                            </select>
                          </div>
                          <div className="col-span-4 px-2 py-1">
                            <select
                              value={form.colourVisionLeft}
                              onChange={(e) =>
                                updateField('colourVisionLeft', e.target.value)
                              }
                              className="w-full bg-transparent text-center text-xs font-semibold focus:outline-none"
                            >
                              <option value="Normal">Normal (Pass)</option>
                              <option value="Fail">Defective (Fail)</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SYSTEMIC EXAMINATION */}
                  <div>
                    <div className="border-b border-slate-900 bg-slate-50 px-2.5 py-2 text-sm font-extrabold">
                      SYSTEMIC EXAMINATION:-
                    </div>

                    <div className="grid grid-cols-2 border-b border-slate-900">
                      <div className="flex items-center gap-2 border-r border-slate-900 px-2.5 py-1.5">
                        <span className="shrink-0 font-bold">
                          Respiratory System:
                        </span>
                        <input
                          type="text"
                          value={form.respiratorySystem}
                          onChange={(e) =>
                            updateField('respiratorySystem', e.target.value)
                          }
                          className="w-full bg-transparent text-xs focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2 px-2.5 py-1.5">
                        <span className="shrink-0 font-bold">
                          Cardio Vascular System:
                        </span>
                        <input
                          type="text"
                          value={form.cardioVascularSystem}
                          onChange={(e) =>
                            updateField('cardioVascularSystem', e.target.value)
                          }
                          className="w-full bg-transparent text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 border-b border-slate-900">
                      <div className="flex items-center gap-2 border-r border-slate-900 px-2.5 py-1.5">
                        <span className="shrink-0 font-bold">C.N.S:</span>
                        <input
                          type="text"
                          value={form.cns}
                          onChange={(e) => updateField('cns', e.target.value)}
                          className="w-full bg-transparent text-xs focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2 px-2.5 py-1.5">
                        <span className="shrink-0 font-bold">
                          Alimentary System:
                        </span>
                        <input
                          type="text"
                          value={form.alimentarySystem}
                          onChange={(e) =>
                            updateField('alimentarySystem', e.target.value)
                          }
                          className="w-full bg-transparent text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 border-b border-slate-900">
                      <div className="flex items-center gap-2 border-r border-slate-900 px-2.5 py-1.5">
                        <span className="shrink-0 font-bold">
                          Genito - Urinary:
                        </span>
                        <input
                          type="text"
                          value={form.genitoUrinary}
                          onChange={(e) =>
                            updateField('genitoUrinary', e.target.value)
                          }
                          className="w-full bg-transparent text-xs focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2 px-2.5 py-1.5">
                        <span className="shrink-0 font-bold">
                          Musculo - Skeletal:
                        </span>
                        <input
                          type="text"
                          value={form.musculoSkeletal}
                          onChange={(e) =>
                            updateField('musculoSkeletal', e.target.value)
                          }
                          className="w-full bg-transparent text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Injection T T */}
                    <div className="grid grid-cols-12">
                      <div className="col-span-3 flex items-center border-r border-slate-900 px-2.5 py-2 font-bold">
                        Injection T T :-
                      </div>
                      <button
                        type="button"
                        onClick={() => updateField('injectionTT', 'Yes')}
                        className={cn(
                          'col-span-2 cursor-pointer border-r border-slate-900 py-2 text-center font-bold',
                          form.injectionTT === 'Yes'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'hover:bg-slate-50'
                        )}
                      >
                        YES {form.injectionTT === 'Yes' && '✓'}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateField('injectionTT', 'No')}
                        className={cn(
                          'col-span-2 cursor-pointer border-r border-slate-900 py-2 text-center font-bold',
                          form.injectionTT === 'No'
                            ? 'bg-slate-200 text-slate-900'
                            : 'hover:bg-slate-50'
                        )}
                      >
                        NO {form.injectionTT === 'No' && '✓'}
                      </button>
                      <div className="col-span-5" />
                    </div>
                  </div>

                  {/* STATUS OF CANDIDATE */}
                  <div className="grid grid-cols-12">
                    <div className="col-span-4 flex items-center border-r border-slate-900 bg-slate-50 px-2.5 py-2.5 font-extrabold uppercase">
                      STATUS OF CANDIDATE
                    </div>
                    <button
                      type="button"
                      onClick={() => updateField('candidateStatus', 'FIT')}
                      className={cn(
                        'col-span-2 cursor-pointer border-r border-slate-900 py-2.5 text-center font-extrabold transition-colors',
                        form.candidateStatus === 'FIT'
                          ? 'bg-emerald-600 text-white'
                          : 'hover:bg-emerald-50'
                      )}
                    >
                      FIT
                    </button>
                    <button
                      type="button"
                      onClick={() => updateField('candidateStatus', 'UNFIT')}
                      className={cn(
                        'col-span-2 cursor-pointer border-r border-slate-900 py-2.5 text-center font-extrabold transition-colors',
                        form.candidateStatus === 'UNFIT'
                          ? 'bg-red-600 text-white'
                          : 'hover:bg-red-50'
                      )}
                    >
                      UNFIT
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateField('candidateStatus', 'PROVISIONALLY FIT')
                      }
                      className={cn(
                        'col-span-4 cursor-pointer py-2.5 text-center font-extrabold transition-colors',
                        form.candidateStatus === 'PROVISIONALLY FIT'
                          ? 'bg-amber-500 text-white'
                          : 'hover:bg-amber-50'
                      )}
                    >
                      PROVISIONALLY FIT
                    </button>
                  </div>

                  {/* Remark & Health Examiner Footer */}
                  <div className="space-y-2.5 px-3 py-3">
                    <div className="flex items-center gap-2">
                      <span className="shrink-0 font-bold">Remark:-</span>
                      <input
                        type="text"
                        value={form.remark}
                        onChange={(e) => updateField('remark', e.target.value)}
                        className="w-full border-b border-slate-300 bg-transparent pb-0.5 text-xs font-semibold focus:border-slate-900 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-2 pl-14">
                      <span className="shrink-0 font-semibold">
                        If Provisionally fit then need to be taking care of
                      </span>
                      <input
                        type="text"
                        value={form.provisionalCareNote}
                        onChange={(e) =>
                          updateField('provisionalCareNote', e.target.value)
                        }
                        placeholder="Specify follow-up care..."
                        className="w-full border-b border-slate-900 bg-transparent pb-0.5 text-xs focus:outline-none"
                      />
                    </div>

                    <div className="pt-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <span className="font-bold">Health Examiner:</span>
                        <input
                          type="text"
                          value={form.healthExaminer}
                          onChange={(e) =>
                            updateField('healthExaminer', e.target.value)
                          }
                          className="w-56 border-b border-slate-400 bg-transparent text-right text-xs font-semibold focus:border-slate-900 focus:outline-none"
                        />
                      </div>
                      {/* <p className="mt-1.5 text-[11px] text-slate-600">
                        This is computer generated, no signature required
                      </p> */}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="dojo-card flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 px-6 py-14 text-center">
              <Stethoscope className="h-8 w-8 text-slate-400" />
              <p className="mt-2.5 text-sm font-bold text-navy-900">
                Select a Batch and Trainee to open the Medical Examination Form
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Choose a batch and trainee above to fill out the official Yazaki
                Medical Examination Form (IA-HS-xx-F-069).
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
