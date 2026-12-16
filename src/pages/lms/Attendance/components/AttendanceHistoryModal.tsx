import * as Dialog from '@radix-ui/react-dialog';
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Info,
  Mail,
  Phone,
  X,
  XCircle,
} from 'lucide-react';
import { cn } from '../../../../utils/cn';
import type { AttendanceRecord, TraineeRecord } from '../types';

interface AttendanceHistoryModalProps {
  trainee: TraineeRecord | null;
  records: AttendanceRecord[];
  mode: 'history' | 'details';
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AttendanceHistoryModal({
  trainee,
  records,
  mode,
  open,
  onOpenChange,
}: AttendanceHistoryModalProps) {
  if (!trainee) return null;

  const traineeRecords = records
    .filter((r) => r.traineeId === trainee.traineeId)
    .sort((a, b) => b.date.localeCompare(a.date));

  const presentDays = traineeRecords.filter((r) => r.status === 'Present').length;
  const absentDays = traineeRecords.filter((r) => r.status === 'Absent').length;
  const totalMarked = presentDays + absentDays;
  const percentage =
    totalMarked > 0 ? Math.round((presentDays / totalMarked) * 100) : 0;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/50 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[88vh] w-[94vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <Dialog.Title className="text-base font-bold text-navy-900">
                {mode === 'history'
                  ? 'Individual Attendance History'
                  : 'Trainee Profile & Attendance Details'}
              </Dialog.Title>
              <Dialog.Description className="text-xs text-slate-500">
                {trainee.name} ({trainee.traineeId}) · {trainee.batch}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-5 overflow-y-auto p-6">
            {/* Trainee Profile Summary */}
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-sm font-bold text-navy-900">
                  {trainee.name}
                </p>
                <p className="text-xs font-medium text-slate-600">
                  Trainee ID: <span className="font-semibold text-navy-900">{trainee.traineeId}</span> · Batch:{' '}
                  <span className="font-semibold text-navy-900">{trainee.batch}</span>
                </p>
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Building2 className="h-3.5 w-3.5 text-slate-400" />
                  {trainee.plant} · {trainee.department}
                </p>
              </div>

              <div className="space-y-1 text-xs text-slate-600 sm:text-right">
                <p className="inline-flex items-center gap-1.5 sm:justify-end">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {trainee.email}
                </p>
                <p className="flex items-center gap-1.5 sm:justify-end">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {trainee.phone}
                </p>
                <p className="text-[11px] text-slate-500">
                  Shift: {trainee.shift} · DOJ: {trainee.doj} · Barcode:{' '}
                  <span className="font-mono font-semibold text-navy-900">
                    {trainee.barcode ?? 'Not Assigned'}
                  </span>
                </p>
              </div>
            </div>

            {/* KPI Summary Row */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5">
                <p className="text-[11px] font-semibold text-emerald-700">
                  Total Present Days
                </p>
                <p className="mt-1 text-xl font-bold text-emerald-800">
                  {presentDays}
                </p>
              </div>
              <div className="rounded-xl border border-red-200/80 bg-red-50/60 p-3.5">
                <p className="text-[11px] font-semibold text-red-700">
                  Total Absent Days
                </p>
                <p className="mt-1 text-xl font-bold text-red-800">
                  {absentDays}
                </p>
              </div>
              <div className="rounded-xl border border-blue-200/80 bg-blue-50/60 p-3.5">
                <p className="text-[11px] font-semibold text-blue-700">
                  Attendance Percentage
                </p>
                <p className="mt-1 text-xl font-bold text-navy-900">
                  {percentage}%
                </p>
              </div>
            </div>

            {/* Informational DOJO Attendance Policy Note */}
            <div className="flex items-start gap-2.5 rounded-xl border border-blue-200/70 bg-blue-50/50 px-3.5 py-2.5 text-xs text-slate-700">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <p>
                <span className="font-semibold text-navy-900">
                  DOJO Attendance Policy Reference:
                </span>{' '}
                Days 1–3 induction classroom attendance is mandatory prior to
                practical station training, and cumulative attendance is tracked
                through the Day 8 certification assessment.
              </p>
            </div>

            {/* Date-wise Attendance History Table */}
            <div>
              <div className="mb-2.5 flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-navy-900" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Date-wise Attendance History
                </h3>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                      <th className="px-4 py-2.5">Date</th>
                      <th className="px-4 py-2.5">Training Day</th>
                      <th className="px-4 py-2.5">Check-in Time</th>
                      <th className="px-4 py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {traineeRecords.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-8 text-center text-slate-500"
                        >
                          No attendance records logged yet for this trainee.
                        </td>
                      </tr>
                    ) : (
                      traineeRecords.map((rec) => (
                        <tr key={rec.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-2.5 font-semibold text-navy-900">
                            {rec.date}
                          </td>
                          <td className="px-4 py-2.5 text-slate-600">
                            {rec.trainingDayLabel ?? 'Regular Session'}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-slate-700">
                            {rec.checkInTime}
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                                rec.status === 'Present'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                  : rec.status === 'Absent'
                                    ? 'border-red-200 bg-red-50 text-red-700'
                                    : 'border-orange-200 bg-orange-50 text-orange-700'
                              )}
                            >
                              {rec.status === 'Present' ? (
                                <CheckCircle2 className="h-3 w-3" />
                              ) : (
                                <XCircle className="h-3 w-3" />
                              )}
                              {rec.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
