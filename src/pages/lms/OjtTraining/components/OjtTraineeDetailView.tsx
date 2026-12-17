import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Upload,
  Eye,
  AlertCircle,
  PauseCircle,
  X,
  Save,
  Send,
  Award,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import type {
  OjtDayRecord,
  OjtDayStatus,
  OjtDocumentCategory,
  OjtDocumentItem,
  OjtFinalAssessment,
  OjtPerformanceRating,
  OjtTraineeRecord,
} from '../types';

interface HierarchyLookup {
  plantName: string;
  departmentName: string;
  subDepartmentName: string;
  customerName: string;
  lineName: string;
  processName: string;
}

interface OjtTraineeDetailViewProps {
  trainee: OjtTraineeRecord;
  lookup: HierarchyLookup;
  onBack: () => void;
  onSaveDay: (
    traineeId: string,
    updatedDay: OjtDayRecord,
    mode: 'draft' | 'submit'
  ) => void;
  onFinalDecision: (
    traineeId: string,
    assessment: OjtFinalAssessment,
    decision: 'Passed' | 'Failed' | 'On Hold'
  ) => void;
  onAddDocument: (traineeId: string, doc: OjtDocumentItem) => void;
}

const RATINGS: OjtPerformanceRating[] = [
  'Excellent',
  'Good',
  'Average',
  'Needs Improvement',
];

const DOC_CATEGORIES: OjtDocumentCategory[] = [
  'SOP Document',
  'Work Instruction',
  'Safety Guideline',
  'Process Training Material',
  'Practical Training Checklist',
];

function getDayStatusStyles(status: OjtDayStatus) {
  switch (status) {
    case 'Completed':
      return {
        pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        tile: 'border-emerald-200 bg-emerald-50/40 hover:border-emerald-300',
        dot: 'bg-emerald-500',
      };
    case 'In Progress':
      return {
        pill: 'bg-blue-50 text-blue-700 border-blue-200',
        tile: 'border-blue-200 bg-blue-50/40 hover:border-blue-300',
        dot: 'bg-blue-500',
      };
    case 'Pending Evaluation':
      return {
        pill: 'bg-amber-50 text-amber-700 border-amber-200',
        tile: 'border-amber-200 bg-amber-50/40 hover:border-amber-300',
        dot: 'bg-amber-500',
      };
    default:
      return {
        pill: 'bg-slate-100 text-slate-600 border-slate-200',
        tile: 'border-slate-200 bg-white hover:border-slate-300',
        dot: 'bg-slate-300',
      };
  }
}

function getOverallStatusBadge(status: OjtTraineeRecord['status']) {
  switch (status) {
    case 'Completed':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'In Progress':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Pending Evaluation':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Failed / On Hold':
      return 'bg-rose-50 text-rose-700 border-rose-200';
  }
}

export const OjtTraineeDetailView: React.FC<OjtTraineeDetailViewProps> = ({
  trainee,
  lookup,
  onBack,
  onSaveDay,
  onFinalDecision,
  onAddDocument,
}) => {
  const [selectedDayNum, setSelectedDayNum] = useState<number>(
    trainee.currentDay
  );
  const [activeTab, setActiveTab] = useState<
    'daily' | 'final' | 'documents'
  >('daily');

  // Local editable copy of selected day's evaluation
  const selectedDaySource = useMemo(
    () =>
      trainee.days.find((d) => d.day === selectedDayNum) ?? trainee.days[0],
    [trainee.days, selectedDayNum]
  );

  const [dayForm, setDayForm] = useState<OjtDayRecord>(selectedDaySource);

  useEffect(() => {
    setDayForm(selectedDaySource);
  }, [selectedDaySource]);

  // Local editable copy of final assessment
  const [finalForm, setFinalForm] = useState<OjtFinalAssessment>(
    trainee.finalAssessment
  );

  useEffect(() => {
    setFinalForm(trainee.finalAssessment);
  }, [trainee.finalAssessment]);

  // Appraisal status preview modal
  const [appraisalModalOpen, setAppraisalModalOpen] = useState(false);

  // Document preview & upload state
  const [previewDoc, setPreviewDoc] = useState<OjtDocumentItem | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocCategory, setNewDocCategory] =
    useState<OjtDocumentCategory>('SOP Document');
  const [newDocFileName, setNewDocFileName] = useState('');
  const [newDocSizeLabel, setNewDocSizeLabel] = useState('420 KB');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const completedDaysCount = useMemo(
    () => trainee.days.filter((d) => d.status === 'Completed').length,
    [trainee.days]
  );
  const progressPct = Math.round((completedDaysCount / 15) * 100);
  const allDaysCompleted = completedDaysCount === 15;

  const handleDayField = <K extends keyof OjtDayRecord>(
    field: K,
    value: OjtDayRecord[K]
  ) => {
    setDayForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveDraft = () => {
    onSaveDay(trainee.id, dayForm, 'draft');
    toast.success(`Day ${dayForm.day} evaluation saved as draft (demo state).`);
  };

  const handleSubmitEvaluation = () => {
    if (!dayForm.topicCovered.trim() || !dayForm.practicalTask.trim()) {
      toast.error(
        'Please enter both Topic Covered and Practical Task before submitting.'
      );
      return;
    }
    onSaveDay(trainee.id, dayForm, 'submit');
    toast.success(`Day ${dayForm.day} evaluation submitted and marked Completed.`);
  };

  const handleFinalAction = (decision: 'Passed' | 'Failed' | 'On Hold') => {
    if (!allDaysCompleted) {
      toast.error(
        'Complete all 15 OJT days before recording the Final OJT Assessment.'
      );
      return;
    }
    if (!finalForm.instructorFinalRemarks.trim()) {
      toast.error('Please enter Instructor Final Remarks before submitting.');
      return;
    }
    onFinalDecision(trainee.id, finalForm, decision);
    if (decision === 'Passed') {
      toast.success(
        `${trainee.traineeName} passed 15 Days OJT. Station skill level progressed from L1 to L2.`
      );
    } else if (decision === 'Failed') {
      toast.warning(
        `${trainee.traineeName} marked Failed — Training Ended / Pending Client Decision.`
      );
    } else {
      toast.info(`${trainee.traineeName} placed on Hold / Pending Review.`);
    }
  };

  const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewDocFileName(file.name);
    if (!newDocTitle.trim()) {
      setNewDocTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
    const kb = Math.max(1, Math.round(file.size / 1024));
    setNewDocSizeLabel(
      kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`
    );
  };

  const handleConfirmUpload = () => {
    if (!newDocTitle.trim()) {
      toast.error('Please enter a document title.');
      return;
    }
    const safeName =
      newDocFileName.trim() ||
      `${newDocTitle.trim().replace(/\s+/g, '_')}.pdf`;
    const newDoc: OjtDocumentItem = {
      id: `doc-${Date.now()}`,
      title: newDocTitle.trim(),
      category: newDocCategory,
      fileName: safeName,
      uploadedBy: trainee.instructorName,
      uploadedAt: new Date().toISOString().slice(0, 10),
      sizeLabel: newDocSizeLabel,
    };
    onAddDocument(trainee.id, newDoc);
    setNewDocTitle('');
    setNewDocFileName('');
    setNewDocCategory('SOP Document');
    setUploadModalOpen(false);
    toast.success(`Attached "${newDoc.title}" to trainee OJT documents (demo).`);
  };

  return (
    <div className="space-y-6">
      {/* Top navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to OJT Overview
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-navy-900">
                {trainee.traineeName}
              </h1>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-mono font-medium text-slate-700">
                {trainee.traineeId}
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-mono font-medium text-slate-700">
                {trainee.employeeId}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getOverallStatusBadge(
                  trainee.status
                )}`}
              >
                {trainee.status}
              </span>
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-navy-900">
                Skill Level: {trainee.skillLevel}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              15 Days On-the-Job Training Record • Demo session state (changes
              are temporary)
            </p>
          </div>
        </div>
      </div>

      {/* Section A: Trainee Information */}
      <div className="dojo-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-navy-900 uppercase tracking-wide">
            A. Trainee & Assignment Information
          </h2>
          <span className="text-xs text-slate-500">
            OJT Period: <strong className="text-slate-700">{trainee.startDate}</strong> to{' '}
            <strong className="text-slate-700">{trainee.expectedEndDate}</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-sm">
          <div>
            <div className="text-xs text-slate-500">Trainee Name</div>
            <div className="font-medium text-slate-900 mt-0.5">
              {trainee.traineeName}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Trainee ID</div>
            <div className="font-mono font-medium text-slate-900 mt-0.5">
              {trainee.traineeId}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Employee ID</div>
            <div className="font-mono font-medium text-slate-900 mt-0.5">
              {trainee.employeeId}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Batch</div>
            <div className="font-medium text-slate-900 mt-0.5">
              {trainee.batchCode}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Plant</div>
            <div className="font-medium text-slate-900 mt-0.5">
              {lookup.plantName}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Department</div>
            <div className="font-medium text-slate-900 mt-0.5">
              {lookup.departmentName}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Sub-Department</div>
            <div className="font-medium text-slate-900 mt-0.5">
              {lookup.subDepartmentName}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Customer</div>
            <div className="font-medium text-slate-900 mt-0.5">
              {lookup.customerName}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Assigned Line</div>
            <div className="font-medium text-slate-900 mt-0.5">
              {lookup.lineName}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Assigned Process</div>
            <div className="font-medium text-slate-900 mt-0.5">
              {lookup.processName}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Shift</div>
            <div className="font-medium text-slate-900 mt-0.5">
              Shift {trainee.shift}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Assigned Instructor</div>
            <div className="font-medium text-slate-900 mt-0.5">
              {trainee.instructorName}
            </div>
          </div>
        </div>
      </div>

      {/* Section B: 15-Day OJT Progress Tracker */}
      <div className="dojo-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-navy-900 uppercase tracking-wide">
              B. 15-Day OJT Progress Tracker
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any day (Day 1 – Day 15) to view or update theory and
              practical evaluation records.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-slate-500">Overall Completion</div>
              <div className="text-sm font-semibold text-navy-900">
                {completedDaysCount} / 15 Days ({progressPct}%)
              </div>
            </div>
            <div className="w-32 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-navy-900 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Status Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 mb-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-500" /> In Progress
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> Pending
            Evaluation
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-300" /> Not Started
          </span>
        </div>

        {/* 15 Days Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-5 gap-2.5">
          {trainee.days.map((dayRec) => {
            const styles = getDayStatusStyles(dayRec.status);
            const isSelected =
              dayRec.day === selectedDayNum && activeTab === 'daily';
            return (
              <button
                key={dayRec.day}
                type="button"
                onClick={() => {
                  setSelectedDayNum(dayRec.day);
                  setActiveTab('daily');
                }}
                className={`text-left rounded-xl border p-2.5 transition-all cursor-pointer ${
                  styles.tile
                } ${
                  isSelected
                    ? 'ring-2 ring-navy-900 border-navy-900 bg-white'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-navy-900">
                    Day {dayRec.day}
                  </span>
                  <span className={`h-2 w-2 rounded-full ${styles.dot}`} />
                </div>
                <div className="text-[11px] text-slate-600 mt-1 truncate">
                  {dayRec.status}
                </div>
                {dayRec.evaluationDate ? (
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {dayRec.evaluationDate}
                  </div>
                ) : (
                  <div className="text-[10px] text-slate-400 mt-0.5">—</div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Next Stage Indicator Banner (when Passed) */}
      {trainee.finalAssessment.status === 'Passed' && (
        <div className="dojo-card p-5 border-emerald-200 bg-emerald-50/40">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                <Award className="h-4 w-4" />
                Next Stage — 6 Days OJT Appraisal
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-700">
                <span className="rounded-md bg-emerald-100 text-emerald-800 px-2 py-0.5">
                  15 Days OJT Completed
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                <span className="rounded-md bg-emerald-100 text-emerald-800 px-2 py-0.5">
                  L2 Skill Level
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                <span className="rounded-md bg-white border border-slate-200 text-navy-900 px-2 py-0.5">
                  6 Days OJT Appraisal
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                <span className="rounded-md bg-white border border-slate-200 text-slate-600 px-2 py-0.5">
                  Certification
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                <span className="rounded-md bg-white border border-slate-200 text-slate-600 px-2 py-0.5">
                  Operator Licence (L3)
                </span>
              </div>
              <p className="text-xs text-slate-600">
                6 Days OJT Appraisal is managed in its dedicated LMS module.
              </p>
            </div>

            {trainee.hasAppraisalRecord && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setAppraisalModalOpen(true)}
              >
                View Appraisal Status
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Workspace Tabs: Daily Evaluation | Final Assessment | Training Documents */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('daily')}
          className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'daily'
              ? 'bg-navy-900 text-white'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Daily OJT Evaluation (Day {selectedDayNum})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('final')}
          className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-2 ${
            activeTab === 'final'
              ? 'bg-navy-900 text-white'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Final OJT Assessment
          {allDaysCompleted && (
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                activeTab === 'final'
                  ? 'bg-white/20 text-white'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              Ready
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('documents')}
          className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-2 ${
            activeTab === 'documents'
              ? 'bg-navy-900 text-white'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Training Documents ({trainee.documents.length})
        </button>
      </div>

      {/* TAB 1: Daily OJT Training & Evaluation */}
      {activeTab === 'daily' && (
        <div className="dojo-card p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-base font-bold text-navy-900">
                  Day {dayForm.day} — Theory & Practical OJT Evaluation
                </h3>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                    getDayStatusStyles(dayForm.status).pill
                  }`}
                >
                  {dayForm.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Record both theoretical instruction and practical station
                performance for Day {dayForm.day}.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={selectedDayNum <= 1}
                onClick={() => setSelectedDayNum((d) => Math.max(1, d - 1))}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                ← Prev Day
              </button>
              <button
                type="button"
                disabled={selectedDayNum >= 15}
                onClick={() => setSelectedDayNum((d) => Math.min(15, d + 1))}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                Next Day →
              </button>
            </div>
          </div>

          {/* 1. Theory Evaluation */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              1. Theory Evaluation
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Topic Covered
                </label>
                <input
                  type="text"
                  value={dayForm.topicCovered}
                  onChange={(e) =>
                    handleDayField('topicCovered', e.target.value)
                  }
                  placeholder="Enter theoretical topic covered"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  SOP / Training Document
                </label>
                <input
                  type="text"
                  value={dayForm.sopDocument}
                  onChange={(e) =>
                    handleDayField('sopDocument', e.target.value)
                  }
                  placeholder="e.g. SOP-WH-01 — Standard Work Sheet"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Theory Notes
                </label>
                <textarea
                  rows={2}
                  value={dayForm.theoryNotes}
                  onChange={(e) =>
                    handleDayField('theoryNotes', e.target.value)
                  }
                  placeholder="Key points taught during theory briefing..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Instructor Remarks (Theory)
                </label>
                <textarea
                  rows={2}
                  value={dayForm.theoryInstructorRemarks}
                  onChange={(e) =>
                    handleDayField('theoryInstructorRemarks', e.target.value)
                  }
                  placeholder="Instructor remarks on theoretical comprehension..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 2. Practical Evaluation */}
          <div className="space-y-3 border-t border-slate-100 pt-5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              2. Practical Evaluation (Assigned Station)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Assigned Station / Process
                </label>
                <input
                  type="text"
                  value={dayForm.assignedStation}
                  onChange={(e) =>
                    handleDayField('assignedStation', e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Practical Task
                </label>
                <input
                  type="text"
                  value={dayForm.practicalTask}
                  onChange={(e) =>
                    handleDayField('practicalTask', e.target.value)
                  }
                  placeholder="Station practical activity assigned"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Work Performed
              </label>
              <textarea
                rows={2}
                value={dayForm.workPerformed}
                onChange={(e) =>
                  handleDayField('workPerformed', e.target.value)
                }
                placeholder="Describe hands-on work performed at the station..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Safety Compliance
                </label>
                <select
                  value={dayForm.safetyCompliance}
                  onChange={(e) =>
                    handleDayField(
                      'safetyCompliance',
                      e.target.value as OjtDayRecord['safetyCompliance']
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                >
                  <option value="Pending">Pending</option>
                  <option value="Compliant">Compliant</option>
                  <option value="Needs Coaching">Needs Coaching</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Quality Awareness
                </label>
                <select
                  value={dayForm.qualityAwareness}
                  onChange={(e) =>
                    handleDayField(
                      'qualityAwareness',
                      e.target.value as OjtDayRecord['qualityAwareness']
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                >
                  <option value="Pending">Pending</option>
                  <option value="Strong">Strong</option>
                  <option value="Satisfactory">Satisfactory</option>
                  <option value="Needs Coaching">Needs Coaching</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Process Understanding
                </label>
                <select
                  value={dayForm.processUnderstanding}
                  onChange={(e) =>
                    handleDayField(
                      'processUnderstanding',
                      e.target.value as OjtDayRecord['processUnderstanding']
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                >
                  <option value="Pending">Pending</option>
                  <option value="Strong">Strong</option>
                  <option value="Satisfactory">Satisfactory</option>
                  <option value="Needs Coaching">Needs Coaching</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Instructor Observation
              </label>
              <textarea
                rows={2}
                value={dayForm.practicalObservation}
                onChange={(e) =>
                  handleDayField('practicalObservation', e.target.value)
                }
                placeholder="Station observation notes..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>

          {/* 3. Daily Evaluation */}
          <div className="space-y-3 border-t border-slate-100 pt-5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              3. Daily Evaluation Summary
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Evaluation Date
                </label>
                <input
                  type="date"
                  value={dayForm.evaluationDate}
                  onChange={(e) =>
                    handleDayField('evaluationDate', e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Instructor Name
                </label>
                <input
                  type="text"
                  value={dayForm.instructorName}
                  onChange={(e) =>
                    handleDayField('instructorName', e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Performance Rating
                </label>
                <select
                  value={dayForm.performanceRating}
                  onChange={(e) =>
                    handleDayField(
                      'performanceRating',
                      e.target.value as OjtPerformanceRating
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                >
                  {RATINGS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Evaluation Status
                </label>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">
                  {dayForm.evaluationStatus}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Strengths
                </label>
                <textarea
                  rows={2}
                  value={dayForm.strengths}
                  onChange={(e) => handleDayField('strengths', e.target.value)}
                  placeholder="Observed strengths..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Areas of Improvement
                </label>
                <textarea
                  rows={2}
                  value={dayForm.areasOfImprovement}
                  onChange={(e) =>
                    handleDayField('areasOfImprovement', e.target.value)
                  }
                  placeholder="Coaching focus areas..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Overall Day Remarks
              </label>
              <textarea
                rows={2}
                value={dayForm.remarks}
                onChange={(e) => handleDayField('remarks', e.target.value)}
                placeholder="Additional remarks for Day evaluation..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">
              Qualitative daily rating is recorded by the assigned instructor
              (no fixed daily numerical pass cutoff).
            </p>
            <div className="flex items-center gap-2.5">
              <Button variant="secondary" size="sm" onClick={handleSaveDraft}>
                <Save className="h-4 w-4 mr-1.5" />
                Save Draft
              </Button>
              <Button size="sm" onClick={handleSubmitEvaluation}>
                <Send className="h-4 w-4 mr-1.5" />
                Submit Evaluation
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Final OJT Assessment */}
      {activeTab === 'final' && (
        <div className="dojo-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-navy-900">
                Final OJT Assessment (Post Day 15)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Authorised instructor sign-off after completion of all 15 days
                of theory and practical OJT.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Status:</span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  trainee.finalAssessment.status === 'Passed'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : trainee.finalAssessment.status === 'Failed'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : trainee.finalAssessment.status === 'On Hold'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {trainee.finalAssessment.status}
              </span>
            </div>
          </div>

          {!allDaysCompleted && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 flex items-start gap-3 text-sm text-amber-900">
              <Clock className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" />
              <div>
                <div className="font-semibold">
                  {completedDaysCount} of 15 OJT days completed
                </div>
                <p className="text-xs text-amber-800 mt-0.5">
                  Final assessment actions (Pass / Fail / Hold) become available
                  once all 15 daily evaluations are submitted.
                </p>
              </div>
            </div>
          )}

          {trainee.finalAssessment.status === 'Failed' && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 flex items-start gap-3 text-sm text-rose-900">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-700" />
              <div>
                <div className="font-semibold">
                  Training Ended / Pending Client Decision
                </div>
                <p className="text-xs text-rose-800 mt-0.5">
                  Trainee did not clear the Final OJT Assessment. OJT is not
                  automatically extended pending client policy confirmation.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
              <div className="text-xs text-slate-500">
                Total OJT Days Completed
              </div>
              <div className="text-lg font-bold text-navy-900 mt-1">
                {completedDaysCount} / 15 Days
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
              <div className="text-xs text-slate-500">Overall Performance</div>
              <select
                value={finalForm.overallPerformance}
                onChange={(e) =>
                  setFinalForm((prev) => ({
                    ...prev,
                    overallPerformance: e.target
                      .value as OjtPerformanceRating,
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-900 focus:border-navy-900 focus:outline-none"
              >
                {RATINGS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
              <div className="text-xs text-slate-500">
                Station Skill Progression
              </div>
              <div className="text-sm font-semibold text-navy-900 mt-1.5">
                {trainee.skillLevel === 'L2'
                  ? 'L1 → L2 (Progressed)'
                  : 'Current: L1 (Pass progresses to L2)'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Theory Training Summary
              </label>
              <textarea
                rows={3}
                value={finalForm.theorySummary}
                onChange={(e) =>
                  setFinalForm((prev) => ({
                    ...prev,
                    theorySummary: e.target.value,
                  }))
                }
                placeholder="Summarize theoretical training completion and SOP comprehension..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Practical Training Summary
              </label>
              <textarea
                rows={3}
                value={finalForm.practicalSummary}
                onChange={(e) =>
                  setFinalForm((prev) => ({
                    ...prev,
                    practicalSummary: e.target.value,
                  }))
                }
                placeholder="Summarize hands-on station proficiency, safety, and quality adherence..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Instructor Final Remarks
            </label>
            <textarea
              rows={3}
              value={finalForm.instructorFinalRemarks}
              onChange={(e) =>
                setFinalForm((prev) => ({
                  ...prev,
                  instructorFinalRemarks: e.target.value,
                }))
              }
              placeholder="Final evaluation remarks and recommendation by the authorised instructor..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="text-xs text-slate-500">
              {trainee.finalAssessment.evaluatedDate
                ? `Last updated on ${trainee.finalAssessment.evaluatedDate} by ${
                    trainee.finalAssessment.evaluatedBy ?? trainee.instructorName
                  }`
                : `Assigned Instructor: ${trainee.instructorName}`}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="secondary"
                size="sm"
                disabled={!allDaysCompleted}
                onClick={() => handleFinalAction('On Hold')}
              >
                <PauseCircle className="h-4 w-4 mr-1.5" />
                Hold / Pending Review
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={!allDaysCompleted}
                onClick={() => handleFinalAction('Failed')}
                className="border-rose-200 text-rose-700 hover:bg-rose-50"
              >
                <AlertCircle className="h-4 w-4 mr-1.5" />
                Fail
              </Button>
              <Button
                size="sm"
                disabled={!allDaysCompleted}
                onClick={() => handleFinalAction('Passed')}
              >
                <CheckCircle2 className="h-4 w-4 mr-1.5" />
                Pass (Progress to L2)
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Training Documents */}
      {activeTab === 'documents' && (
        <div className="dojo-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-navy-900">
                OJT Training Documents
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                SOP documents, work instructions, safety guidelines, process
                training materials, and practical checklists.
              </p>
            </div>
            <Button size="sm" onClick={() => setUploadModalOpen(true)}>
              <Upload className="h-4 w-4 mr-1.5" />
              Attach Document
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3">Document Title</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">File Name</th>
                  <th className="py-2.5 px-3">Uploaded By</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Size</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {trainee.documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-3 font-medium text-slate-900">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                        <span>{doc.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {doc.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-slate-600">
                      {doc.fileName}
                    </td>
                    <td className="py-3 px-3 text-slate-700">
                      {doc.uploadedBy}
                    </td>
                    <td className="py-3 px-3 text-slate-600">
                      {doc.uploadedAt}
                    </td>
                    <td className="py-3 px-3 text-slate-500 text-xs">
                      {doc.sizeLabel}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Appraisal Status Preview Modal */}
      <Dialog.Root
        open={appraisalModalOpen}
        onOpenChange={setAppraisalModalOpen}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  6 Days OJT Appraisal Status
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500 mt-0.5">
                  {trainee.traineeName} ({trainee.traineeId} /{' '}
                  {trainee.employeeId})
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Current Skill Level</span>
                <span className="font-semibold text-emerald-700">
                  {trainee.skillLevel}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Assigned Process</span>
                <span className="font-medium text-slate-900">
                  {lookup.processName}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <div className="text-xs text-slate-500 mb-1">
                  Appraisal Stage Summary
                </div>
                <p className="text-sm font-medium text-navy-900">
                  {trainee.appraisalStatusSummary ??
                    'Queued for 6 Days OJT Appraisal.'}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3">
              Full 6-day appraisal evaluations, certification, and L3 Operator
              Licence issuance are handled in the separate 6 Days OJT Appraisal
              module.
            </p>
            <div className="mt-5 flex justify-end">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setAppraisalModalOpen(false)}
              >
                Close
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Document Preview Modal */}
      <Dialog.Root
        open={Boolean(previewDoc)}
        onOpenChange={(open) => !open && setPreviewDoc(null)}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  {previewDoc?.title}
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500 mt-0.5">
                  {previewDoc?.category} • {previewDoc?.fileName}
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-2">
              <FileText className="h-8 w-8 text-slate-400 mx-auto" />
              <div className="text-sm font-medium text-slate-800">
                Sample Document Preview (Frontend Demo)
              </div>
              <p className="text-xs text-slate-500">
                Uploaded by {previewDoc?.uploadedBy} on {previewDoc?.uploadedAt}{' '}
                ({previewDoc?.sizeLabel}). Backend document storage will stream
                the actual file in production.
              </p>
            </div>
            <div className="mt-5 flex justify-end">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPreviewDoc(null)}
              >
                Close
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Attach Document Modal */}
      <Dialog.Root open={uploadModalOpen} onOpenChange={setUploadModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Attach OJT Training Document
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500 mt-0.5">
                  Frontend-only demo attachment for {trainee.traineeName}.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Document Category
                </label>
                <select
                  value={newDocCategory}
                  onChange={(e) =>
                    setNewDocCategory(e.target.value as OjtDocumentCategory)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                >
                  {DOC_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Document Title
                </label>
                <input
                  type="text"
                  value={newDocTitle}
                  onChange={(e) => setNewDocTitle(e.target.value)}
                  placeholder="e.g. Station Crimping Work Instruction"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Select File (Demo)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFilePicked}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-3.5 w-3.5 mr-1.5" />
                    Choose File
                  </Button>
                  <span className="text-xs text-slate-500 truncate">
                    {newDocFileName || 'No file selected (optional in demo)'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setUploadModalOpen(false)}
              >
                Cancel
              </Button>
              <Button size="sm" onClick={handleConfirmUpload}>
                Attach Document
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
};
