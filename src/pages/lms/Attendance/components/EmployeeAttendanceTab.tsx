import {
  ChevronLeft,
  ChevronRight,
  Clock,
  FileSpreadsheet,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import { FilterPanelCard } from '../../../../components/ui/FilterPanelCard';
import { cn } from '../../../../utils/cn';
import type {
  EmployeeAttendanceRecord,
  EmployeeAttendanceStatus,
} from '../types';

interface EmployeeAttendanceTabProps {
  records: EmployeeAttendanceRecord[];
}

const EMP_STATUS_BADGE: Record<EmployeeAttendanceStatus, string> = {
  Present: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Late: 'border-amber-200 bg-amber-50 text-amber-700',
  Absent: 'border-red-200 bg-red-50 text-red-700',
  'On Leave': 'border-slate-200 bg-slate-100 text-slate-600',
};

export function EmployeeAttendanceTab({ records }: EmployeeAttendanceTabProps) {
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [shiftFilter, setShiftFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | EmployeeAttendanceStatus
  >('ALL');
  const [fromDate, setFromDate] = useState('2026-12-12');
  const [toDate, setToDate] = useState('2026-12-15');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const plantOptions = useMemo(
    () => Array.from(new Set(records.map((r) => r.plant))),
    [records]
  );
  const departmentOptions = useMemo(
    () => Array.from(new Set(records.map((r) => r.department))),
    [records]
  );

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const normalizeShift = (s: string) => s.replace(/^Shift\s+/i, '');
    return records
      .filter((r) => {
        if (plantFilter !== 'ALL' && r.plant !== plantFilter) return false;
        if (departmentFilter !== 'ALL' && r.department !== departmentFilter)
          return false;
        if (shiftFilter !== 'ALL' && normalizeShift(r.shift) !== shiftFilter)
          return false;
        if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
        if (fromDate && r.date < fromDate) return false;
        if (toDate && r.date > toDate) return false;
        if (
          q &&
          !r.employeeName.toLowerCase().includes(q) &&
          !r.employeeId.toLowerCase().includes(q) &&
          !r.traineeId.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [
    records,
    plantFilter,
    departmentFilter,
    shiftFilter,
    statusFilter,
    fromDate,
    toDate,
    searchQuery,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    plantFilter,
    departmentFilter,
    shiftFilter,
    statusFilter,
    fromDate,
    toDate,
    searchQuery,
    pageSize,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginatedRecords = filteredRecords.slice(
    startIndex,
    startIndex + pageSize
  );

  const handleExportCsv = () => {
    if (filteredRecords.length === 0) {
      toast.warning('No employee attendance records available to export.');
      return;
    }
    const headers = [
      'Employee ID',
      'Trainee ID',
      'Employee Name',
      'Plant',
      'Department',
      'Line',
      'Shift',
      'Skill Level',
      'Date',
      'Check-In',
      'Check-Out',
      'Status',
      'Source',
    ];
    const rows = filteredRecords.map((r) => [
      r.employeeId,
      r.traineeId,
      r.employeeName,
      r.plant,
      r.department,
      r.line,
      r.shift,
      r.skillLevel,
      r.date,
      r.checkInTime,
      r.checkOutTime,
      r.status,
      r.source,
    ]);
    const csv = [headers, ...rows]
      .map((line) =>
        line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `employee_attendance_${toDate || 'register'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(
      `Exported ${filteredRecords.length} employee attendance record(s) to CSV.`
    );
  };

  return (
    <div className="space-y-5">
      {/* Unified Filter Panel Card */}
      <FilterPanelCard
        title="Employee Attendance Register"
        headerRight={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-300">
              <span>FROM</span>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-7 rounded-lg border border-white/15 bg-white/10 px-2 text-[11px] font-medium text-white focus:border-white/40 focus:outline-none"
              />
              <span>TO</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="h-7 rounded-lg border border-white/15 bg-white/10 px-2 text-[11px] font-medium text-white focus:border-white/40 focus:outline-none"
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileSpreadsheet className="h-3.5 w-3.5" />}
              onClick={handleExportCsv}
            >
              Export CSV
            </Button>
          </div>
        }
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Emp ID / Name..."
            className="h-7.5 w-44 rounded-full border border-slate-200 bg-slate-50/80 pl-7 pr-2.5 text-[11px] text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={plantFilter}
          onChange={(e) => {
            setPlantFilter(e.target.value);
            setDepartmentFilter('ALL');
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Plants</option>
          {plantOptions.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          disabled={plantFilter === 'ALL'}
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Depts</option>
          {departmentOptions.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Shift"
          value={shiftFilter}
          onChange={(e) => setShiftFilter(e.target.value)}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Shifts</option>
          <option value="A">A</option>
          <option value="General">General</option>
          <option value="B">B</option>
          <option value="C">C</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value as 'ALL' | EmployeeAttendanceStatus
            )
          }
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="Present">Present</option>
          <option value="Late">Late</option>
          <option value="Absent">Absent</option>
          <option value="On Leave">On Leave</option>
        </select>
      </FilterPanelCard>

      {/* Employee Attendance Table */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-bold text-navy-900">
              Employee Attendance Register
            </h2>
            <p className="text-xs text-slate-500">
              Daily shop-floor employee attendance synced from Biometric /
              ACsent / CLMS systems.
            </p>
          </div>
          <span className="text-xs text-slate-500">
            Showing <strong className="text-navy-900">{filteredRecords.length}</strong>{' '}
            record(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[10.5px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                <th className="px-3.5 py-3">Employee ID</th>
                <th className="px-3.5 py-3">Employee Name</th>
                <th className="px-3.5 py-3">Trainee ID</th>
                <th className="px-3.5 py-3">Plant</th>
                <th className="px-3.5 py-3">Department</th>
                <th className="px-3.5 py-3">Line</th>
                <th className="px-3.5 py-3">Shift</th>
                <th className="px-3.5 py-3">Skill</th>
                <th className="px-3.5 py-3">Date</th>
                <th className="px-3.5 py-3">Check-In / Out</th>
                <th className="px-3.5 py-3">Status</th>
                <th className="px-3.5 py-3">Sync Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={12}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No employee attendance records match the selected filters.
                  </td>
                </tr>
              ) : (
                paginatedRecords.map((row) => (
                  <tr
                    key={row.id}
                    className="whitespace-nowrap transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-3.5 py-3 font-mono font-bold text-navy-900">
                      {row.employeeId}
                    </td>
                    <td className="px-3.5 py-3 font-semibold text-navy-900">
                      {row.employeeName}
                    </td>
                    <td className="px-3.5 py-3 font-mono text-slate-500">
                      {row.traineeId}
                    </td>
                    <td className="px-3.5 py-3 text-slate-700">{row.plant}</td>
                    <td className="px-3.5 py-3 text-slate-700">
                      {row.department}
                    </td>
                    <td className="px-3.5 py-3 text-slate-600">{row.line}</td>
                    <td className="px-3.5 py-3">
                      <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {row.shift}
                      </span>
                    </td>
                    <td className="px-3.5 py-3">
                      <span className="inline-flex rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-navy-900">
                        {row.skillLevel}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 text-slate-600">{row.date}</td>
                    <td className="px-3.5 py-3 text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-400" />
                        {row.checkInTime}
                        <span className="text-slate-300">/</span>
                        {row.checkOutTime}
                      </span>
                    </td>
                    <td className="px-3.5 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold',
                          EMP_STATUS_BADGE[row.status]
                        )}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 text-slate-500">{row.source}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {filteredRecords.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs">
            <div className="flex items-center gap-3 text-slate-600">
              <span>
                Showing{' '}
                <strong className="text-navy-900">
                  {startIndex + 1}–
                  {Math.min(startIndex + pageSize, filteredRecords.length)}
                </strong>{' '}
                of <strong className="text-navy-900">{filteredRecords.length}</strong>{' '}
                records
              </span>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <span>Rows:</span>
                <select
                  aria-label="Rows per page"
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="h-7 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:outline-none"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                </select>
              </label>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={cn(
                      'inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg px-2 text-xs font-semibold transition-colors',
                      pageNum === safePage
                        ? 'bg-navy-900 text-white shadow-2xs'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    )}
                  >
                    {pageNum}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
