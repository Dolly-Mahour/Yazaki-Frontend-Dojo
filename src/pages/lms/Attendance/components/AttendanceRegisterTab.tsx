import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  Upload,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../../components/ui/Button';
import { FilterPanelCard } from '../../../../components/ui/FilterPanelCard';
import { cn } from '../../../../utils/cn';
import type {
  AttendanceRecord,
  AttendanceStatus,
  TraineeRecord,
} from '../types';

interface AttendanceRegisterTabProps {
  trainees: TraineeRecord[];
  attendanceRecords: AttendanceRecord[];
  onOpenUploadModal?: () => void;
  dateRangeOverride?: { from: string; to: string } | null;
}

const ATTENDANCE_BADGE_CLASS: Record<AttendanceStatus, string> = {
  Present: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Absent: 'border-red-200 bg-red-50 text-red-700',
  Pending: 'border-orange-200 bg-orange-50 text-orange-700',
};

export function AttendanceRegisterTab({
  trainees,
  attendanceRecords,
  onOpenUploadModal,
  dateRangeOverride = null,
}: AttendanceRegisterTabProps) {
  const navigate = useNavigate();
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [batchFilter, setBatchFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AttendanceStatus>(
    'ALL'
  );
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const plantOptions = useMemo(
    () =>
      Array.from(
        new Set(attendanceRecords.map((r) => r.plant).filter((v) => v && v !== '—'))
      ),
    [attendanceRecords]
  );
  const departmentOptions = useMemo(
    () =>
      Array.from(
        new Set(
          attendanceRecords
            .map((r) => r.department)
            .filter((v) => v && v !== '—')
        )
      ),
    [attendanceRecords]
  );
  const batchOptions = useMemo(
    () =>
      Array.from(
        new Set(attendanceRecords.map((r) => r.batch).filter(Boolean))
      ),
    [attendanceRecords]
  );

  useEffect(() => {
    if (!dateRangeOverride) return;
    setFromDate((prev) =>
      !prev || dateRangeOverride.from < prev ? dateRangeOverride.from : prev
    );
    setToDate((prev) =>
      !prev || dateRangeOverride.to > prev ? dateRangeOverride.to : prev
    );
  }, [dateRangeOverride]);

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

  useEffect(() => {
    setCurrentPage(1);
  }, [
    plantFilter,
    departmentFilter,
    batchFilter,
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

  return (
    <div className="space-y-5">
      {/* Unified Filter Panel Card */}
      <FilterPanelCard
        title="Trainee Attendance Register"
        headerRight={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-300">
              <span>FROM</span>
              <input
                type="date"
                aria-label="From Date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-7 rounded-lg border border-white/15 bg-white/10 px-2 text-[11px] font-medium text-white focus:border-white/40 focus:outline-none"
              />
              <span>TO</span>
              <input
                type="date"
                aria-label="To Date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="h-7 rounded-lg border border-white/15 bg-white/10 px-2 text-[11px] font-medium text-white focus:border-white/40 focus:outline-none"
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Upload className="h-3.5 w-3.5 text-emerald-600" />}
              onClick={onOpenUploadModal}
            >
              Upload Excel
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
            placeholder="Search trainee / ID..."
            aria-label="Search trainee"
            className="h-7.5 w-40 rounded-full border border-slate-200 bg-slate-50/80 pl-7 pr-2.5 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by Plant"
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
          aria-label="Filter by Department"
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
          aria-label="Filter by Batch"
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Batches</option>
          {batchOptions.map((b) => (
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
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
          <option value="Pending">Pending</option>
        </select>
      </FilterPanelCard>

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
                paginatedRecords.map((record) => (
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
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                        onClick={() => {
                          const matched = trainees.find(
                            (t) => t.traineeId === record.traineeId
                          );
                          navigate(
                            `/manpower/attendance/trainee/${encodeURIComponent(
                              record.traineeId
                            )}`,
                            {
                              state: {
                                trainee: matched,
                                records: attendanceRecords,
                              },
                            }
                          );
                        }}
                      >
                        View
                      </Button>
                    </td>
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

            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>

              {(() => {
                const items: Array<number | 'left-ellipsis' | 'right-ellipsis'> = [];
                if (totalPages <= 7) {
                  for (let i = 1; i <= totalPages; i++) items.push(i);
                } else {
                  items.push(1);
                  const start = Math.max(2, safePage - 1);
                  const end = Math.min(totalPages - 1, safePage + 1);
                  if (start > 2) items.push('left-ellipsis');
                  for (let i = start; i <= end; i++) items.push(i);
                  if (end < totalPages - 1) items.push('right-ellipsis');
                  items.push(totalPages);
                }
                return items.map((item) =>
                  typeof item === 'string' ? (
                    <span
                      key={item}
                      className="inline-flex h-8 min-w-6 items-center justify-center text-xs font-semibold text-slate-400"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCurrentPage(item)}
                      className={cn(
                        'inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg px-2 text-xs font-semibold transition-colors',
                        item === safePage
                          ? 'bg-navy-900 text-white shadow-2xs'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                      )}
                    >
                      {item}
                    </button>
                  )
                );
              })()}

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
