import {
  Activity,
  BarChart3,
  ChevronRight,
  Filter,
  TrendingDown,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { INITIAL_HIERARCHY_DATA } from '../lms/RegionalHierarchy/mockData';
import { BarChartCard, type ChartDatum } from './components/BarChartCard';

const CTQ_DAYS = Array.from({ length: 30 }, (_, i) => {
  const day = String(i + 1).padStart(2, '0');
  return `${day} Dec`;
});

export function CtqMonitoringPage() {
  const {
    regionalUnits,
    plants,
    departments,
    subDepartments,
    ycCategories,
    customers,
    lines,
    processes,
  } = INITIAL_HIERARCHY_DATA;

  const [regionFilter, setRegionFilter] = useState('ALL');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [subDeptFilter, setSubDeptFilter] = useState('ALL');
  const [ycCategoryFilter, setYcCategoryFilter] = useState('ALL');
  const [customerFilter, setCustomerFilter] = useState('ALL');
  const [lineFilter, setLineFilter] = useState('ALL');
  const [processFilter, setProcessFilter] = useState('ALL');
  const [shiftFilter, setShiftFilter] = useState('ALL');
  const [fromDate, setFromDate] = useState('2026-12-01');
  const [toDate, setToDate] = useState('2026-12-31');

  const plantOptions = useMemo(
    () =>
      regionFilter === 'ALL'
        ? plants
        : plants.filter((p) => p.regionalUnitId === regionFilter),
    [plants, regionFilter]
  );

  const deptOptions = useMemo(() => {
    const allowedPlantIds = new Set(plantOptions.map((p) => p.id));
    return departments.filter((d) =>
      plantFilter !== 'ALL'
        ? d.plantId === plantFilter
        : allowedPlantIds.has(d.plantId)
    );
  }, [departments, plantFilter, plantOptions]);

  const subDeptOptions = useMemo(() => {
    const allowedDeptIds = new Set(deptOptions.map((d) => d.id));
    return subDepartments.filter((s) =>
      deptFilter !== 'ALL'
        ? s.departmentId === deptFilter
        : allowedDeptIds.has(s.departmentId)
    );
  }, [subDepartments, deptFilter, deptOptions]);

  const ycCategoryOptions = useMemo(() => {
    const allowedSubIds = new Set(subDeptOptions.map((s) => s.id));
    return ycCategories.filter((yc) =>
      subDeptFilter !== 'ALL'
        ? yc.subDepartmentId === subDeptFilter
        : allowedSubIds.has(yc.subDepartmentId)
    );
  }, [ycCategories, subDeptFilter, subDeptOptions]);

  const lineOptions = useMemo(() => {
    const allowedSubIds = new Set(subDeptOptions.map((s) => s.id));
    return lines.filter((l) => {
      const matchesSub =
        subDeptFilter !== 'ALL'
          ? l.subDepartmentId === subDeptFilter
          : allowedSubIds.has(l.subDepartmentId);
      const matchesYc =
        ycCategoryFilter === 'ALL' || l.ycCategoryId === ycCategoryFilter;
      const matchesCustomer =
        customerFilter === 'ALL' || l.customerIds.includes(customerFilter);
      return matchesSub && matchesYc && matchesCustomer;
    });
  }, [lines, subDeptFilter, subDeptOptions, ycCategoryFilter, customerFilter]);

  const processOptions = useMemo(() => {
    const allowedLineIds = new Set(lineOptions.map((l) => l.id));
    return processes.filter((p) =>
      lineFilter !== 'ALL'
        ? p.lineId === lineFilter
        : allowedLineIds.has(p.lineId)
    );
  }, [processes, lineFilter, lineOptions]);

  const hasFilters =
    regionFilter !== 'ALL' ||
    plantFilter !== 'ALL' ||
    deptFilter !== 'ALL' ||
    subDeptFilter !== 'ALL' ||
    ycCategoryFilter !== 'ALL' ||
    customerFilter !== 'ALL' ||
    lineFilter !== 'ALL' ||
    processFilter !== 'ALL' ||
    shiftFilter !== 'ALL';

  const handleClear = () => {
    setRegionFilter('ALL');
    setPlantFilter('ALL');
    setDeptFilter('ALL');
    setSubDeptFilter('ALL');
    setYcCategoryFilter('ALL');
    setCustomerFilter('ALL');
    setLineFilter('ALL');
    setProcessFilter('ALL');
    setShiftFilter('ALL');
  };

  const scaleFactor = useMemo(() => {
    let f = 1;
    if (regionFilter !== 'ALL') f *= 0.85;
    if (plantFilter !== 'ALL') f *= 0.75;
    if (deptFilter !== 'ALL') f *= 0.75;
    if (subDeptFilter !== 'ALL') f *= 0.8;
    if (ycCategoryFilter !== 'ALL') f *= 0.85;
    if (customerFilter !== 'ALL') f *= 0.8;
    if (lineFilter !== 'ALL') f *= 0.7;
    if (processFilter !== 'ALL') f *= 0.75;
    if (shiftFilter !== 'ALL') f *= 0.75;
    return f;
  }, [
    regionFilter,
    plantFilter,
    deptFilter,
    subDeptFilter,
    ycCategoryFilter,
    customerFilter,
    lineFilter,
    processFilter,
    shiftFilter,
  ]);

  const kpis = useMemo(() => {
    const total = Math.max(2, Math.round(3 * scaleFactor));
    const absent = scaleFactor > 0.5 ? 1 : 0;
    const present = Math.max(1, total - absent);
    const pct = Math.round((present / total) * 100);
    return { total, present, absent, pct };
  }, [scaleFactor]);

  // 1. Daily CTQ Monitoring Trend (Total CTQ Employees vs Present CTQ Employees)
  const ctqTrendData: ChartDatum[] = useMemo(() => {
    return CTQ_DAYS.map((label, idx) => ({
      label,
      values: {
        total: kpis.total,
        present:
          idx === 7
            ? Math.max(1, kpis.present)
            : idx % 4 === 0
              ? kpis.present
              : Math.max(0, kpis.present - (idx % 3 === 0 ? 1 : 0)),
      },
    }));
  }, [kpis]);

  // 2. Daily Absenteeism
  const dailyAbsenteeismData: ChartDatum[] = useMemo(
    () =>
      CTQ_DAYS.map((label, idx) => ({
        label,
        values: { absent: idx === 7 ? 1 : 0 },
      })),
    []
  );

  const avgAbsenteeism = useMemo(() => {
    const sum = dailyAbsenteeismData.reduce(
      (acc, d) => acc + (d.values.absent ?? 0),
      0
    );
    return (sum / dailyAbsenteeismData.length).toFixed(1);
  }, [dailyAbsenteeismData]);

  // 3. Weekly Attrition
  const weeklyAttritionData: ChartDatum[] = useMemo(
    () => [
      { label: 'Wk 1', values: { attrition: 0 } },
      { label: 'Wk 2', values: { attrition: 0 } },
      { label: 'Wk 3', values: { attrition: 0 } },
      { label: 'Wk 4', values: { attrition: 0 } },
    ],
    []
  );

  return (
    <div className="flex flex-1 flex-col gap-3">
      {/* Compact Header Banner + Inline Hierarchy Filters */}
      <div className="dojo-card shrink-0 overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-navy-900 px-3.5 py-1.5 text-white">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand-600" />
            <h1 className="text-sm font-extrabold tracking-tight">
              Critical Station Monitoring
            </h1>
            <nav
              aria-label="Breadcrumb"
              className="hidden items-center gap-1 pl-2 text-[10.5px] text-slate-300 sm:flex"
            >
              <Link
                to="/manpower/overview"
                className="font-medium hover:text-white"
              >
                Overview
              </Link>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <span className="font-semibold text-white">CTQ Monitoring</span>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-300">
            <span>FROM</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-6 rounded-md border border-white/15 bg-white/10 px-2 text-[10.5px] font-medium text-white focus:border-white/40 focus:outline-none"
            />
            <span>TO</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-6 rounded-md border border-white/15 bg-white/10 px-2 text-[10.5px] font-medium text-white focus:border-white/40 focus:outline-none"
            />
          </div>
        </div>

        {/* Compact Cascading 7-Level Hierarchy Filter Strip */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 bg-white px-3 py-1.5">
          <span className="inline-flex items-center gap-1 pr-0.5 text-[10.5px] font-bold text-navy-900">
            <Filter className="h-3 w-3 text-brand-600" />
            Filters
          </span>

          <select
            aria-label="Filter by Regional Unit"
            value={regionFilter}
            onChange={(e) => {
              setRegionFilter(e.target.value);
              setPlantFilter('ALL');
              setDeptFilter('ALL');
              setSubDeptFilter('ALL');
              setYcCategoryFilter('ALL');
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Regions</option>
            {regionalUnits.map((r) => (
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
              setDeptFilter('ALL');
              setSubDeptFilter('ALL');
              setYcCategoryFilter('ALL');
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Plants</option>
            {plantOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Department"
            disabled={plantFilter === 'ALL'}
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setSubDeptFilter('ALL');
              setYcCategoryFilter('ALL');
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Depts</option>
            {deptOptions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Sub-Department"
            disabled={deptFilter === 'ALL'}
            value={subDeptFilter}
            onChange={(e) => {
              setSubDeptFilter(e.target.value);
              setYcCategoryFilter('ALL');
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Sub-Depts</option>
            {subDeptOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by YC Category"
            disabled={subDeptFilter === 'ALL'}
            value={ycCategoryFilter}
            onChange={(e) => {
              setYcCategoryFilter(e.target.value);
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All YC Categories</option>
            {ycCategoryOptions.map((yc) => (
              <option key={yc.id} value={yc.id}>
                {yc.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Customer"
            disabled={ycCategoryFilter === 'ALL'}
            value={customerFilter}
            onChange={(e) => {
              setCustomerFilter(e.target.value);
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Customers</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Line"
            disabled={subDeptFilter === 'ALL'}
            value={lineFilter}
            onChange={(e) => {
              setLineFilter(e.target.value);
              setProcessFilter('ALL');
            }}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Lines</option>
            {lineOptions.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Process"
            disabled={lineFilter === 'ALL'}
            value={processFilter}
            onChange={(e) => setProcessFilter(e.target.value)}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Processes</option>
            {processOptions.map((pr) => (
              <option key={pr.id} value={pr.id}>
                {pr.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Shift"
            value={shiftFilter}
            onChange={(e) => setShiftFilter(e.target.value)}
            className="h-6.5 rounded-full border border-slate-200 bg-slate-50/80 px-2 text-[10.5px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Shifts</option>
            <option value="A">A</option>
            <option value="General">General</option>
            <option value="B">B</option>
            <option value="C">C</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2 text-[10.5px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-navy-900"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Main Chart: Daily CTQ Monitoring Trend */}
      <div className="flex flex-1 flex-col">
        <BarChartCard
          title="Daily Critical Station Monitoring Trend"
          icon={Activity}
          iconClass="bg-slate-100 text-navy-900"
          compact
          scrollable
          barWidth={12}
          height={145}
          maxY={5}
          series={[
            {
              key: 'total',
              label: 'Total CTQ Employees',
              color: '#0e1a35',
            },
            {
              key: 'present',
              label: 'Present CTQ Employees',
              color: '#10b981',
            },
          ]}
          data={ctqTrendData}
        />
      </div>

      {/* Bottom 2-Column Charts: Daily Absenteeism + Weekly Attrition */}
      <div className="grid flex-1 grid-cols-1 gap-3 lg:grid-cols-2">
        <BarChartCard
          title="Daily Absenteeism"
          icon={TrendingDown}
          iconClass="bg-red-50 text-brand-600"
          badgeText={`Avg ${avgAbsenteeism}/day`}
          badgeClass="border-red-200 bg-red-50 text-brand-600"
          compact
          scrollable
          barWidth={14}
          height={135}
          maxY={5}
          series={[
            { key: 'absent', label: 'Daily Absenteeism', color: '#d1151a' },
          ]}
          data={dailyAbsenteeismData}
        />

        <BarChartCard
          title="Weekly Attrition"
          icon={BarChart3}
          iconClass="bg-purple-50 text-purple-600"
          badgeText="Total: 0 left"
          badgeClass="border-purple-200 bg-purple-50 text-purple-700"
          compact
          barWidth={26}
          height={135}
          maxY={5}
          series={[
            { key: 'attrition', label: 'Weekly Attrition', color: '#7c3aed' },
          ]}
          data={weeklyAttritionData}
        />
      </div>
    </div>
  );
}
