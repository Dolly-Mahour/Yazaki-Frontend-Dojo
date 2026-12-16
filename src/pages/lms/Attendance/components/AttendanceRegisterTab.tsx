import {
  FileDown,
  FileSpreadsheet,
  History,
  Percent,
  Search,
  UserCheck,
  UserMinus,
  UserRound,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import { BATCHES, DEPARTMENTS, PLANTS } from '../mockData';
import type {
  AttendanceRecord,
  AttendanceStatus,
  TraineeRecord,
} from '../types';
import {
  exportAttendanceCsv,
  openPrintableAttendanceRegister,
} from '../utils/printBarcodes';
import { AttendanceHistoryModal } from './AttendanceHistoryModal';

interface AttendanceRegisterTabProps {
  trainees: TraineeRecord[];
  attendanceRecords: AttendanceRecord[];
}

const ATTENDANCE_BADGE_CLASS: Record<AttendanceStatus, string> = {
  Present: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Absent: 'border-red-200 bg-red-50 text-red-700',
  Pending: 'border-orange-200 bg-orange-50 text-orange-700',
};

export function AttendanceRegisterTab({
  trainees,
  attendanceRecords,
}: AttendanceRegisterTabProps) {
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [batchFilter, setBatchFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AttendanceStatus>(
    'ALL'
  );
  const [fromDate, setFromDate] = useState('2026-12-08');
  const [toDate, setToDate] = useState('2026-12-15');
  const [searchQuery, setSearchQuery] = useState('');

  const [modalState, setModalState] = useState<{
    traineeId: string | null;
    mode: 'history' | 'details';
  }>({ traineeId: null, mode: 'history' });

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return attendanceRecords
      .filter((r) => {
        if (plantFilter !== 'ALL' && r.plant !== plantFilter) return false;
        if (departmentFilter !== 'ALL' && r.department !== departmentFilter)
          return false;
        if (batchFilter !== 'ALL' && r.batch !== batchFilter) return false;
        if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
        if (fromDate && r.date < fromDate) return false;
        if (toDate && r.date > toDate) return false;
        if (
          q &&
          !r.traineeName.toLowerCase().includes(q) &&
          !r.traineeId.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [
    attendanceRecords,
    plantFilter,
    departmentFilter,
    batchFilter,
    statusFilter,
    fromDate,
    toDate,
    searchQuery,
  ]);

  const summary = useMemo(() => {
    const uniqueTrainees = new Set(filteredRecords.map((r) => r.traineeId)).size;
    const present = filteredRecords.filter((r) => r.status === 'Present').length;
    const absent = filteredRecords.filter((r) => r.status === 'Absent').length;
    const totalMarked = present + absent;
    const percentage =
      totalMarked > 0 ? Math.round((present / totalMarked) * 100) : 0;

    return {
      totalTrainees: uniqueTrainees,
      present,
      absent,
      percentage,
    };
  }, [filteredRecords]);

  const activeModalTrainee = useMemo(
    () => trainees.find((t) => t.traineeId === modalState.traineeId) ?? null,
    [trainees, modalState.traineeId]
  );

  const handleExportExcel = () => {
    if (filteredRecords.length === 0) {
      toast.warning('No attendance records available to export.');
      return;
    }
    exportAttendanceCsv(filteredRecords);
    toast.success(
      `Exported ${filteredRecords.length} attendance record(s) to CSV (Excel compatible).`
    );
  };

  const handleExportPdf = () => {
    if (filteredRecords.length === 0) {
      toast.warning('No attendance records available to export.');
      return;
    }
    const opened = openPrintableAttendanceRegister(filteredRecords);
    if (opened) {
      toast.info('Use "Save as PDF" in the print dialog to download the PDF.');
    } else {
      toast.error('Please allow popups to open the printable PDF report.');
    }
  };

  return (
    <div className="space-y-5">
      {/* A. Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="dojo-card flex items-center gap-4 rounded-2xl p-4.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-navy-900">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Total Trainees
            </p>
            <p className="text-2xl font-bold text-navy-900">
              {summary.totalTrainees}
            </p>
          </div>
        </div>

        <div className="dojo-card flex items-center gap-4 rounded-2xl p-4.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Present</p>
            <p className="text-2xl font-bold text-emerald-700">
              {summary.present}
            </p>
          </div>
        </div>

        <div className="dojo-card flex items-center gap-4 rounded-2xl p-4.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <UserMinus className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Absent</p>
            <p className="text-2xl font-bold text-red-700">{summary.absent}</p>
          </div>
        </div>

        <div className="dojo-card flex items-center gap-4 rounded-2xl p-4.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Percent className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Attendance Percentage
            </p>
            <p className="text-2xl font-bold text-navy-900">
              {summary.percentage}%
            </p>
          </div>
        </div>
      </div>

      {/* B. Filters & Export Actions */}
      <div className="dojo-card space-y-4 rounded-2xl p-4.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <select
            aria-label="Filter by Plant"
            value={plantFilter}
            onChange={(e) => setPlantFilter(e.target.value)}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Plants</option>
            {PLANTS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Batch"
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Batches</option>
            {BATCHES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Attendance Status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | AttendanceStatus)
            }
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Pending">Pending</option>
          </select>

          <input
            type="date"
            aria-label="From Date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          />

          <input
            type="date"
            aria-label="To Date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search trainee by name or ID..."
              aria-label="Search trainee"
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-8.5 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />}
              onClick={handleExportExcel}
            >
              Export Excel
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileDown className="h-3.5 w-3.5 text-brand-600" />}
              onClick={handleExportPdf}
            >
              Export PDF
            </Button>
          </div>
        </div>
      </div>

      {/* C. Attendance Register Table */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Trainee ID</th>
                <th className="px-4 py-3">Trainee Name</th>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Check-in Time</th>
                <th className="px-4 py-3">Attendance Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-xs text-slate-500"
                  >
                    No attendance records found for the selected filters.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3.5 font-semibold text-navy-900">
                      {record.traineeId}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-navy-900">
                      {record.traineeName}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700">
                      {record.batch}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {record.department}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700">
                      {record.date}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-600">
                      {record.checkInTime}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                          ATTENDANCE_BADGE_CLASS[record.status]
                        )}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<History className="h-3.5 w-3.5" />}
                          onClick={() =>
                            setModalState({
                              traineeId: record.traineeId,
                              mode: 'history',
                            })
                          }
                        >
                          History
                        </Button>
                        <button
                          type="button"
                          title="View Trainee Details"
                          aria-label={`View details for ${record.traineeName}`}
                          onClick={() =>
                            setModalState({
                              traineeId: record.traineeId,
                              mode: 'details',
                            })
                          }
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-navy-900"
                        >
                          <UserRound className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* E. Individual Attendance History / Trainee Details Modal */}
      <AttendanceHistoryModal
        trainee={activeModalTrainee}
        records={attendanceRecords}
        mode={modalState.mode}
        open={Boolean(activeModalTrainee)}
        onOpenChange={(open) => {
          if (!open) setModalState((prev) => ({ ...prev, traineeId: null }));
        }}
      />
    </div>
  );
}
