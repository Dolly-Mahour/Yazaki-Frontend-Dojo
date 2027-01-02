import React, { useMemo, useState } from 'react';
import {
  Search,
  Eye,
  X,
} from 'lucide-react';
import { PageHeader } from '../../../components/layout/PageHeader';
import { FilterPanelCard } from '../../../components/ui/FilterPanelCard';
import { INITIAL_HIERARCHY_DATA } from '../RegionalHierarchy/mockData';
import { INITIAL_OJT_TRAINEES } from './mockData';
import { OjtTraineeDetailView } from './components/OjtTraineeDetailView';
import type {
  OjtDayRecord,
  OjtDocumentItem,
  OjtFinalAssessment,
  OjtOverallStatus,
  OjtTraineeRecord,
} from './types';

function getStatusBadgeClass(status: OjtOverallStatus) {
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

export const OjtTrainingPage: React.FC = () => {
  const [trainees, setTrainees] = useState<OjtTraineeRecord[]>(
    () => INITIAL_OJT_TRAINEES
  );
  const [selectedTraineeId, setSelectedTraineeId] = useState<string | null>(
    null
  );

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [customerFilter, setCustomerFilter] = useState('ALL');
  const [lineFilter, setLineFilter] = useState('ALL');
  const [processFilter, setProcessFilter] = useState('ALL');
  const [instructorFilter, setInstructorFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Lookup maps from shared hierarchy master data
  const maps = useMemo(() => {
    const plantRegion = new Map(
      INITIAL_HIERARCHY_DATA.plants.map((p) => [p.id, p.regionalUnitId])
    );
    const plants = new Map(
      INITIAL_HIERARCHY_DATA.plants.map((p) => [p.id, p.name])
    );
    const departments = new Map(
      INITIAL_HIERARCHY_DATA.departments.map((d) => [d.id, d.name])
    );
    const subDepartments = new Map(
      INITIAL_HIERARCHY_DATA.subDepartments.map((s) => [s.id, s.name])
    );
    const customers = new Map(
      INITIAL_HIERARCHY_DATA.customers.map((c) => [c.id, c.name])
    );
    const lines = new Map(
      INITIAL_HIERARCHY_DATA.lines.map((l) => [l.id, l.name])
    );
    const processes = new Map(
      INITIAL_HIERARCHY_DATA.processes.map((p) => [p.id, p.name])
    );
    return { plantRegion, plants, departments, subDepartments, customers, lines, processes };
  }, []);

  const getLookup = (t: OjtTraineeRecord) => ({
    plantName: maps.plants.get(t.plantId) ?? t.plantId,
    departmentName: maps.departments.get(t.departmentId) ?? t.departmentId,
    subDepartmentName:
      maps.subDepartments.get(t.subDepartmentId) ?? t.subDepartmentId,
    customerName: maps.customers.get(t.customerId) ?? t.customerId,
    lineName: maps.lines.get(t.lineId) ?? t.lineId,
    processName: maps.processes.get(t.processId) ?? t.processId,
  });

  // Cascading filter options
  const regionOptions = INITIAL_HIERARCHY_DATA.regionalUnits;
  const plantOptions = useMemo(
    () =>
      regionFilter === 'ALL'
        ? INITIAL_HIERARCHY_DATA.plants
        : INITIAL_HIERARCHY_DATA.plants.filter(
            (p) => p.regionalUnitId === regionFilter
          ),
    [regionFilter]
  );
  const departmentOptions = useMemo(
    () =>
      plantFilter === 'ALL'
        ? INITIAL_HIERARCHY_DATA.departments
        : INITIAL_HIERARCHY_DATA.departments.filter(
          (d) => d.plantId === plantFilter
        ),
    [plantFilter]
  );
  const customerOptions = INITIAL_HIERARCHY_DATA.customers;
  const lineOptions = useMemo(() => {
    let list = INITIAL_HIERARCHY_DATA.lines;
    if (customerFilter !== 'ALL') {
      list = list.filter((l) => l.customerIds.includes(customerFilter));
    }
    return list;
  }, [customerFilter]);
  const processOptions = useMemo(() => {
    let list = INITIAL_HIERARCHY_DATA.processes;
    if (lineFilter !== 'ALL') {
      list = list.filter((p) => p.lineId === lineFilter);
    }
    return list;
  }, [lineFilter]);

  const instructorOptions = useMemo(() => {
    const unique = new Map<string, string>();
    trainees.forEach((t) => unique.set(t.instructorId, t.instructorName));
    return Array.from(unique.entries()).map(([id, name]) => ({ id, name }));
  }, [trainees]);

  // Filtered trainees
  const filteredTrainees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trainees.filter((t) => {
      if (
        regionFilter !== 'ALL' &&
        maps.plantRegion.get(t.plantId) !== regionFilter
      )
        return false;
      if (plantFilter !== 'ALL' && t.plantId !== plantFilter) return false;
      if (departmentFilter !== 'ALL' && t.departmentId !== departmentFilter)
        return false;
      if (customerFilter !== 'ALL' && t.customerId !== customerFilter)
        return false;
      if (lineFilter !== 'ALL' && t.lineId !== lineFilter) return false;
      if (processFilter !== 'ALL' && t.processId !== processFilter)
        return false;
      if (instructorFilter !== 'ALL' && t.instructorId !== instructorFilter)
        return false;
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (q) {
        const hay =
          `${t.traineeId} ${t.employeeId} ${t.traineeName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    trainees,
    maps.plantRegion,
    searchQuery,
    regionFilter,
    plantFilter,
    departmentFilter,
    customerFilter,
    lineFilter,
    processFilter,
    instructorFilter,
    statusFilter,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    regionFilter !== 'ALL' ||
    plantFilter !== 'ALL' ||
    departmentFilter !== 'ALL' ||
    customerFilter !== 'ALL' ||
    lineFilter !== 'ALL' ||
    processFilter !== 'ALL' ||
    instructorFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setRegionFilter('ALL');
    setPlantFilter('ALL');
    setDepartmentFilter('ALL');
    setCustomerFilter('ALL');
    setLineFilter('ALL');
    setProcessFilter('ALL');
    setInstructorFilter('ALL');
    setStatusFilter('ALL');
  };

  // Handlers for detail view updates
  const handleSaveDay = (
    traineeId: string,
    updatedDay: OjtDayRecord,
    mode: 'draft' | 'submit'
  ) => {
    setTrainees((prev) =>
      prev.map((t) => {
        if (t.id !== traineeId) return t;
        const today = new Date().toISOString().slice(0, 10);
        const nextDays = t.days.map((d) => {
          if (d.day !== updatedDay.day) return d;
          return {
            ...updatedDay,
            evaluationDate: updatedDay.evaluationDate || today,
            evaluationStatus:
              mode === 'submit' ? ('Submitted' as const) : ('Draft' as const),
            status:
              mode === 'submit'
                ? ('Completed' as const)
                : d.status === 'Pending Evaluation'
                  ? ('Pending Evaluation' as const)
                  : ('In Progress' as const),
          };
        });

        // If submitted day was before day 6 and next day is Not Started, mark next day In Progress
        if (mode === 'submit' && updatedDay.day < 6) {
          const nextIdx = nextDays.findIndex(
            (d) => d.day === updatedDay.day + 1
          );
          if (nextIdx !== -1 && nextDays[nextIdx].status === 'Not Started') {
            nextDays[nextIdx] = {
              ...nextDays[nextIdx],
              status: 'In Progress',
            };
          }
        }

        const completedCount = nextDays.filter(
          (d) => d.status === 'Completed'
        ).length;
        const hasPendingEval = nextDays.some(
          (d) => d.status === 'Pending Evaluation'
        );
        const nextCurrentDay = Math.min(6, Math.max(1, completedCount + (completedCount < 6 ? 1 : 0)));

        let nextStatus: OjtOverallStatus = t.status;
        let nextFinalStatus = t.finalAssessment.status;

        if (t.finalAssessment.status !== 'Passed' && t.finalAssessment.status !== 'Failed') {
          if (completedCount === 6) {
            nextStatus = 'Pending Evaluation';
            nextFinalStatus = 'Pending Review';
          } else if (hasPendingEval) {
            nextStatus = 'Pending Evaluation';
          } else if (t.status !== 'Failed / On Hold') {
            nextStatus = 'In Progress';
          }
        }

        return {
          ...t,
          days: nextDays,
          currentDay: completedCount === 6 ? 6 : nextCurrentDay,
          status: nextStatus,
          finalAssessment: {
            ...t.finalAssessment,
            status: nextFinalStatus,
          },
        };
      })
    );
  };

  const handleFinalDecision = (
    traineeId: string,
    assessment: OjtFinalAssessment,
    decision: 'Passed' | 'Failed' | 'On Hold'
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    setTrainees((prev) =>
      prev.map((t) => {
        if (t.id !== traineeId) return t;
        const nextOverall: OjtOverallStatus =
          decision === 'Passed' ? 'Completed' : 'Failed / On Hold';
        return {
          ...t,
          status: nextOverall,
          skillLevel: decision === 'Passed' ? 'L2' : 'L1',
          finalAssessment: {
            ...assessment,
            status: decision,
            evaluatedDate: today,
            evaluatedBy: t.instructorName,
          },
        };
      })
    );
  };

  const handleAddDocument = (traineeId: string, doc: OjtDocumentItem) => {
    setTrainees((prev) =>
      prev.map((t) =>
        t.id === traineeId ? { ...t, documents: [doc, ...t.documents] } : t
      )
    );
  };

  const selectedTrainee = useMemo(
    () => trainees.find((t) => t.id === selectedTraineeId) ?? null,
    [trainees, selectedTraineeId]
  );

  if (selectedTrainee) {
    return (
      <OjtTraineeDetailView
        trainee={selectedTrainee}
        lookup={getLookup(selectedTrainee)}
        onBack={() => setSelectedTraineeId(null)}
        onSaveDay={handleSaveDay}
        onFinalDecision={handleFinalDecision}
        onAddDocument={handleAddDocument}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="OJT Training"
        description="Track theoretical and practical on-the-job training, daily station evaluations, and L1 to L2 skill progression."
      />

      {/* Unified Filter Panel Card (Above KPIs so KPIs update dynamically) */}
      <FilterPanelCard title="OJT Training">
        <div className="relative">
          <Search className="h-3 w-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ID / Name..."
            className="h-7.5 w-44 rounded-full border border-slate-200 bg-slate-50/80 pl-7 pr-2.5 text-[11px] text-slate-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by Region"
          value={regionFilter}
          onChange={(e) => {
            setRegionFilter(e.target.value);
            setPlantFilter('ALL');
            setDepartmentFilter('ALL');
            setCustomerFilter('ALL');
            setLineFilter('ALL');
            setProcessFilter('ALL');
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Regions</option>
          {regionOptions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Plant"
          disabled={regionFilter === 'ALL'}
          value={plantFilter}
          onChange={(e) => {
            setPlantFilter(e.target.value);
            setDepartmentFilter('ALL');
            setCustomerFilter('ALL');
            setLineFilter('ALL');
            setProcessFilter('ALL');
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Plants</option>
          {plantOptions.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          disabled={plantFilter === 'ALL'}
          value={departmentFilter}
          onChange={(e) => {
            setDepartmentFilter(e.target.value);
            setCustomerFilter('ALL');
            setLineFilter('ALL');
            setProcessFilter('ALL');
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Depts</option>
          {departmentOptions.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          disabled={departmentFilter === 'ALL'}
          value={customerFilter}
          onChange={(e) => {
            setCustomerFilter(e.target.value);
            setLineFilter('ALL');
            setProcessFilter('ALL');
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Customers</option>
          {customerOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          disabled={departmentFilter === 'ALL'}
          value={lineFilter}
          onChange={(e) => {
            setLineFilter(e.target.value);
            setProcessFilter('ALL');
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Lines</option>
          {lineOptions.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>

        <select
          disabled={lineFilter === 'ALL'}
          value={processFilter}
          onChange={(e) => setProcessFilter(e.target.value)}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Processes</option>
          {processOptions.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          value={instructorFilter}
          onChange={(e) => setInstructorFilter(e.target.value)}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Instructors</option>
          {instructorOptions.map((ins) => (
            <option key={ins.id} value={ins.id}>
              {ins.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Pending Evaluation">Pending Evaluation</option>
          <option value="Failed / On Hold">Failed / On Hold</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-navy-900"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </FilterPanelCard>

      {/* Main OJT Trainee Table */}
      <div className="dojo-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-navy-900">
              OJT Trainee Roster
            </h2>
            <p className="text-xs text-slate-500">
              Click a trainee name or View Details to open their 6-day progress
              tracker and daily evaluation workspace.
            </p>
          </div>
          <span className="text-[11px] font-medium text-slate-400">
            Frontend Demo Data • Temporary Session State
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                <th className="py-3 px-3">Employee ID</th>
                <th className="py-3 px-3">Trainee Name</th>
                <th className="py-3 px-3">Plant</th>
                <th className="py-3 px-3">Department</th>
                <th className="py-3 px-3">Sub-Department</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Line</th>
                <th className="py-3 px-3">Process</th>
                <th className="py-3 px-3">Shift</th>
                <th className="py-3 px-3">Instructor</th>
                <th className="py-3 px-3">OJT Start Date</th>
                <th className="py-3 px-3">Expected End</th>
                <th className="py-3 px-3">Current Day</th>
                <th className="py-3 px-3">OJT Progress</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredTrainees.length === 0 ? (
                <tr>
                  <td
                    colSpan={16}
                    className="py-10 text-center text-sm text-slate-500"
                  >
                    No OJT trainees match the selected search or filter
                    criteria.
                  </td>
                </tr>
              ) : (
                filteredTrainees.map((t) => {
                  const info = getLookup(t);
                  const completedDays = t.days.filter(
                    (d) => d.status === 'Completed'
                  ).length;
                  const pct = Math.round((completedDays / 6) * 100);
                  return (
                    <tr
                      key={t.id}
                      className="hover:bg-slate-50/80 transition-colors whitespace-nowrap"
                    >
                      <td className="py-3 px-3 font-mono text-slate-600">
                        {t.employeeId}
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => setSelectedTraineeId(t.id)}
                          className="font-semibold text-navy-900 hover:text-brand-600 hover:underline text-left cursor-pointer"
                        >
                          {t.traineeName}
                        </button>
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        {info.plantName}
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        {info.departmentName}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {info.subDepartmentName}
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        {info.customerName}
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        {info.lineName}
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        {info.processName}
                      </td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          {t.shift}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        {t.instructorName}
                      </td>
                      <td className="py-3 px-3 text-slate-600">{t.startDate}</td>
                      <td className="py-3 px-3 text-slate-600">
                        {t.expectedEndDate}
                      </td>
                      <td className="py-3 px-3 font-medium text-navy-900">
                        Day {t.currentDay}/6
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2 min-w-[100px]">
                          <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-navy-900"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-medium text-slate-600 w-8 text-right">
                            {pct}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadgeClass(
                            t.status
                          )}`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedTraineeId(t.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
