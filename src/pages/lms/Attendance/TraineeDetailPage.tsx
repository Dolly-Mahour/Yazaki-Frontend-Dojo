import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  Percent,
  Phone,
  QrCode,
  UserCheck,
  UserMinus,
} from 'lucide-react';
import { useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../utils/cn';
import { BarcodeGraphic } from './components/BarcodeGraphic';
import { INITIAL_ATTENDANCE_RECORDS, INITIAL_TRAINEES } from './mockData';
import type {
  AttendanceRecord,
  AttendanceStatus,
  TraineeRecord,
} from './types';

interface TraineeDetailLocationState {
  trainee?: TraineeRecord;
  records?: AttendanceRecord[];
}

const ATTENDANCE_BADGE: Record<AttendanceStatus, string> = {
  Present: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Absent: 'border-red-200 bg-red-50 text-brand-700',
  Pending: 'border-amber-200 bg-amber-50 text-amber-700',
};

export function TraineeDetailPage() {
  const { traineeId } = useParams<{ traineeId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as TraineeDetailLocationState;

  const trainee = useMemo(() => {
    if (state.trainee && state.trainee.traineeId === traineeId) {
      return state.trainee;
    }
    return (
      INITIAL_TRAINEES.find((t) => t.traineeId === traineeId) ?? null
    );
  }, [state.trainee, traineeId]);

  const traineeRecords = useMemo(() => {
    const source = state.records ?? INITIAL_ATTENDANCE_RECORDS;
    return source
      .filter((r) => r.traineeId === traineeId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.records, traineeId]);

  const summary = useMemo(() => {
    const presentDays = traineeRecords.filter(
      (r) => r.status === 'Present'
    ).length;
    const absentDays = traineeRecords.filter(
      (r) => r.status === 'Absent'
    ).length;
    const totalMarked = presentDays + absentDays;
    const attendancePct =
      totalMarked > 0 ? Math.round((presentDays / totalMarked) * 100) : 0;
    return { presentDays, absentDays, attendancePct };
  }, [traineeRecords]);

  if (!trainee) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Trainee Not Found"
          description={`No trainee record found for ID "${traineeId ?? ''}".`}
          actions={
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              onClick={() => navigate('/manpower/attendance')}
            >
              Back to Trainees Attendance
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title={`${trainee.name} (${trainee.traineeId})`}
        description="Complete trainee profile, barcode assignment, and full attendance history."
        showBreadcrumbs
        breadcrumbs={[
          { label: 'Manpower Portal', path: '/manpower/overview' },
          { label: 'Attendance Management', path: '/manpower/attendance' },
          { label: trainee.traineeId },
        ]}
        actions={
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
            onClick={() => navigate('/manpower/attendance')}
          >
            Back to Trainees Attendance
          </Button>
        }
      />

      {/* Profile + Barcode Card */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="dojo-card rounded-2xl p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-white">
                {trainee.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <h2 className="text-base font-bold text-navy-900">
                  {trainee.name}
                </h2>
                <p className="font-mono text-xs text-slate-500">
                  {trainee.traineeId} · Batch {trainee.batch}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {trainee.barcodeStatus}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Building2 className="mt-0.5 h-4 w-4 text-slate-400" />
              <div>
                <p className="text-[11px] text-slate-400">Unit / Plant</p>
                <p className="mt-0.5 font-semibold text-navy-900">
                  {trainee.plant}
                </p>
              </div>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Department</p>
              <p className="mt-0.5 font-semibold text-navy-900">
                {trainee.department}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Shift &amp; Trade</p>
              <p className="mt-0.5 font-semibold text-navy-900">
                {trainee.shift}
                {trainee.trade ? ` · ${trainee.trade}` : ''}
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 text-slate-400" />
              <div>
                <p className="text-[11px] text-slate-400">Date of Joining</p>
                <p className="mt-0.5 font-semibold text-navy-900">
                  {trainee.doj}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 text-slate-400" />
              <div className="min-w-0">
                <p className="text-[11px] text-slate-400">Email</p>
                <p className="mt-0.5 truncate font-medium text-slate-700">
                  {trainee.email}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 text-slate-400" />
              <div>
                <p className="text-[11px] text-slate-400">Mobile Number</p>
                <p className="mt-0.5 font-medium text-slate-700">
                  {trainee.phone}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Assigned Barcode Card */}
        <section className="dojo-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <QrCode className="h-4 w-4 text-brand-600" />
            <h3 className="text-sm font-bold text-navy-900">
              Assigned Trainee Barcode
            </h3>
          </div>

          <div className="my-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4">
            {trainee.barcode ? (
              <BarcodeGraphic code={trainee.barcode} height={58} />
            ) : (
              <p className="text-xs text-slate-500">Barcode pending generation</p>
            )}
          </div>

          <p className="text-[11px] text-slate-400">
            {trainee.generatedAt
              ? `Generated: ${trainee.generatedAt}`
              : 'Not generated yet'}
          </p>
        </section>
      </div>

      {/* Attendance KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="dojo-card flex items-center justify-between rounded-2xl border-t-[3px] border-t-emerald-500 px-5 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Present Days
            </p>
            <p className="mt-1 text-2xl font-extrabold text-navy-900">
              {summary.presentDays}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <UserCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="dojo-card flex items-center justify-between rounded-2xl border-t-[3px] border-t-brand-600 px-5 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Absent Days
            </p>
            <p className="mt-1 text-2xl font-extrabold text-navy-900">
              {summary.absentDays}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-brand-600">
            <UserMinus className="h-5 w-5" />
          </div>
        </div>

        <div className="dojo-card flex items-center justify-between rounded-2xl border-t-[3px] border-t-navy-900 px-5 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Attendance Percentage
            </p>
            <p className="mt-1 text-2xl font-extrabold text-navy-900">
              {summary.attendancePct}%
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-navy-900">
            <Percent className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Full Attendance History Table */}
      <section className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-navy-900" />
            <h3 className="text-sm font-bold text-navy-900">
              Complete Attendance History
            </h3>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
            {traineeRecords.length} record
            {traineeRecords.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Training Day</th>
                <th className="px-5 py-3">Check-in Time</th>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {traineeRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    No attendance records synced yet for this trainee.
                  </td>
                </tr>
              ) : (
                traineeRecords.map((rec) => (
                  <tr
                    key={rec.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="whitespace-nowrap px-5 py-3 font-semibold text-navy-900">
                      {rec.date}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-700">
                      {rec.trainingDayLabel ?? 'DOJO Session'}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-slate-600">
                      {rec.checkInTime}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">
                      {rec.source ?? 'ACsent / CLMS Sync'}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                          ATTENDANCE_BADGE[rec.status]
                        )}
                      >
                        {rec.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
