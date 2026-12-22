import {
  Award,
  BarChart3,
  Filter,
  GraduationCap,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardKpiTile } from '../../components/ui/DashboardKpiTile';
import { INITIAL_HIERARCHY_DATA } from '../lms/RegionalHierarchy/mockData';
import { BarChartCard, type ChartDatum } from './components/BarChartCard';

const DAYS_LIST = Array.from({ length: 12 }, (_, i) => {
  const day = String(i + 1).padStart(2, '0');
  return `${day} Dec`;
});

const SHORTAGE_ACTIONS = [
  'Special perks',
  'Salary revision',
  'Buffer manpower planning',
  'Cross-line operator redeployment',
];

export function ManpowerOverviewPage() {
  const navigate = useNavigate();
  const {
    regionalUnits,
    plants,
    departments,
    subDepartments,
    customers,
    lines,
    processes,
  } = INITIAL_HIERARCHY_DATA;

  const [regionFilter, setRegionFilter] = useState('ALL');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [subDeptFilter, setSubDeptFilter] = useState('ALL');
  const [customerFilter, setCustomerFilter] = useState('ALL');
  const [lineFilter, setLineFilter] = useState('ALL');
  const [processFilter, setProcessFilter] = useState('ALL');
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

  const lineOptions = useMemo(() => {
    const allowedSubIds = new Set(subDeptOptions.map((s) => s.id));
    return lines.filter((l) => {
      const matchesSub =
        subDeptFilter !== 'ALL'
          ? l.subDepartmentId === subDeptFilter
          : allowedSubIds.has(l.subDepartmentId);
      const matchesCustomer =
        customerFilter === 'ALL' || l.customerIds.includes(customerFilter);
      return matchesSub && matchesCustomer;
    });
  }, [lines, subDeptFilter, subDeptOptions, customerFilter]);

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
    customerFilter !== 'ALL' ||
    lineFilter !== 'ALL' ||
    processFilter !== 'ALL';

  const handleClear = () => {
    setRegionFilter('ALL');
    setPlantFilter('ALL');
    setDeptFilter('ALL');
    setSubDeptFilter('ALL');
    setCustomerFilter('ALL');
    setLineFilter('ALL');
    setProcessFilter('ALL');
  };

  // Scale factor so hierarchy filters visibly update KPIs, L1-L4 panel, and graphs
  const scaleFactor = useMemo(() => {
    let f = 1;
    if (regionFilter !== 'ALL') f *= 0.8;
    if (plantFilter !== 'ALL') f *= 0.7;
    if (deptFilter !== 'ALL') f *= 0.75;
    if (subDeptFilter !== 'ALL') f *= 0.8;
    if (customerFilter !== 'ALL') f *= 0.8;
    if (lineFilter !== 'ALL') f *= 0.7;
    if (processFilter !== 'ALL') f *= 0.75;
    return f;
  }, [
    regionFilter,
    plantFilter,
    deptFilter,
    subDeptFilter,
    customerFilter,
    lineFilter,
    processFilter,
  ]);

  // 5 Executive KPI tiles matching the reference screenshot
  const kpis = useMemo(() => {
    const totalStations = Math.max(4, Math.round(20 * scaleFactor));
    const operatorsRequired = Math.max(12, Math.round(100 * scaleFactor));
    const operatorsAvailable = Math.max(
      10,
      Math.round(operatorsRequired * 0.92)
    );
    const bufferRequired = Math.max(2, Math.round(10 * scaleFactor));
    const bufferAvailable = Math.max(1, Math.round(bufferRequired * 0.7));
    return {
      totalStations,
      operatorsRequired,
      operatorsAvailable,
      bufferRequired,
      bufferAvailable,
    };
  }, [scaleFactor]);

  // Right-side panel: Operators Required vs Available (L1–L4)
  const levelBreakdown = useMemo(() => {
    const perLevel = Math.max(3, Math.round(25 * scaleFactor));
    return [
      { level: 'L1', required: perLevel, available: Math.max(1, perLevel - 2) },
      { level: 'L2', required: perLevel, available: Math.max(1, perLevel - 1) },
      { level: 'L3', required: perLevel, available: perLevel },
      { level: 'L4', required: perLevel, available: perLevel },
    ];
  }, [scaleFactor]);

  // 1. Daily Manpower Trend (Bar Graph)
  const dailyManpowerData: ChartDatum[] = useMemo(() => {
    const reqBase = Math.max(4, Math.round(8 * scaleFactor));
    const allocBase = Math.max(3, Math.round(5 * scaleFactor));
    return DAYS_LIST.map((label, idx) => ({
      label,
      values: {
        required: reqBase,
        allocation: allocBase,
        actual:
          idx === 6
            ? Math.max(1, Math.round(allocBase * 0.5))
            : idx % 3 === 0
              ? allocBase
              : Math.max(1, allocBase - 1),
      },
    }));
  }, [scaleFactor]);

  // 2. Daily Absenteeism (Bar Graph)
  const dailyAbsenteeismData: ChartDatum[] = useMemo(() => {
    return DAYS_LIST.map((label, idx) => ({
      label,
      values: {
        absent:
          idx === 7
            ? Math.max(1, Math.round(3 * scaleFactor))
            : idx === 3 || idx === 10
              ? 1
              : 0,
      },
    }));
  }, [scaleFactor]);

  const avgAbsenteeism = useMemo(() => {
    const totalAbs = dailyAbsenteeismData.reduce(
      (sum, d) => sum + (d.values.absent ?? 0),
      0
    );
    return (totalAbs / dailyAbsenteeismData.length).toFixed(1);
  }, [dailyAbsenteeismData]);

  // 3. Weekly Attrition (Bar Graph)
  const weeklyAttritionData: ChartDatum[] = useMemo(
    () => [
      { label: 'Wk 1 (1-7)', values: { attrition: scaleFactor > 0.7 ? 1 : 0 } },
      { label: 'Wk 2 (8-14)', values: { attrition: scaleFactor > 0.5 ? 2 : 1 } },
      { label: 'Wk 3 (15-21)', values: { attrition: 0 } },
      { label: 'Wk 4 (22-31)', values: { attrition: scaleFactor > 0.7 ? 1 : 0 } },
    ],
    [scaleFactor]
  );

  const totalAttrition = useMemo(
    () =>
      weeklyAttritionData.reduce((sum, d) => sum + (d.values.attrition ?? 0), 0),
    [weeklyAttritionData]
  );

  // 4. DOJO Manpower Trend (Bar Graph)
  const dojoTrendData: ChartDatum[] = useMemo(() => {
    const planned = Math.max(6, Math.round(12 * scaleFactor));
    const optimal = Math.max(2, Math.round(4 * scaleFactor));
    const deployed = Math.max(1, Math.round(2 * scaleFactor));
    return DAYS_LIST.map((label) => ({
      label,
      values: { planned, optimal, deployed },
    }));
  }, [scaleFactor]);

  // 5. Skill Level Distribution (Bar Graph — kept cleanly on scroll below the cockpit)
  const skillDistributionData: ChartDatum[] = useMemo(() => {
    const s = (n: number) => Math.max(0, Math.round(n * scaleFactor));
    return [
      {
        label: 'L0',
        values: { required: s(2), allocation: s(1), actual: s(1) },
      },
      {
        label: 'L1',
        values: { required: s(3), allocation: s(2), actual: s(2) },
      },
      {
        label: 'L2',
        values: { required: s(5), allocation: s(4), actual: s(3) },
      },
      {
        label: 'L3',
        values: { required: s(3), allocation: s(2), actual: s(2) },
      },
      {
        label: 'L4',
        values: { required: s(1), allocation: s(1), actual: s(1) },
      },
    ];
  }, [scaleFactor]);

  return (
    <div className="space-y-3.5">
      {/* Compact Header Banner + Inline Hierarchy Filters */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-navy-900 px-4 py-2.5 text-white">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />
            <h1 className="text-sm font-extrabold tracking-tight sm:text-base">
              DOJO 2.0 Monitoring Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-2 text-[10.5px] font-semibold text-slate-300">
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
        </div>

        {/* Compact Cascading 7-Level Hierarchy Filter Strip */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 bg-white px-3.5 py-2">
          <span className="inline-flex items-center gap-1 pr-1 text-[11px] font-bold text-navy-900">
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
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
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
            aria-label="Filter by Department"
            disabled={plantFilter === 'ALL'}
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setSubDeptFilter('ALL');
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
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
              setCustomerFilter('ALL');
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Sub-Depts</option>
            {subDeptOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Customer"
            disabled={subDeptFilter === 'ALL'}
            value={customerFilter}
            onChange={(e) => {
              setCustomerFilter(e.target.value);
              setLineFilter('ALL');
              setProcessFilter('ALL');
            }}
            className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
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
            aria-label="Filter by Process"
            disabled={lineFilter === 'ALL'}
            value={processFilter}
            onChange={(e) => setProcessFilter(e.target.value)}
            className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
          >
            <option value="ALL">All Processes</option>
            {processOptions.map((pr) => (
              <option key={pr.id} value={pr.id}>
                {pr.name}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-navy-900"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* SINGLE-SCREEN EXECUTIVE COCKPIT (Left 9 cols: 5 KPIs + 2x2 Bar Graphs | Right 3 cols: L1-L4 + Actions Planned) */}
      <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-12">
        {/* LEFT 9 COLUMNS */}
        <div className="space-y-3.5 xl:col-span-9">
          {/* 5 Compact Clickable KPI Tiles (Navigate to Respective Pages) */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <DashboardKpiTile
              label="Total Stations"
              value={kpis.totalStations}
              tone="slate"
              onClick={() => navigate('/manpower/ctq-monitoring')}
            />
            <DashboardKpiTile
              label="Total Operators Required"
              value={kpis.operatorsRequired}
              tone="indigo"
              onClick={() => navigate('/manpower/requirements')}
            />
            <DashboardKpiTile
              label="Total Operators Available"
              value={kpis.operatorsAvailable}
              tone="blue"
              onClick={() => navigate('/manpower/requirements')}
            />
            <DashboardKpiTile
              label="Buffer Manpower Required"
              value={kpis.bufferRequired}
              tone="navy"
              onClick={() => navigate('/manpower/dojo-requirements')}
            />
            <DashboardKpiTile
              label="Buffer Manpower Available"
              value={kpis.bufferAvailable}
              tone="crimson"
              onClick={() => navigate('/manpower/dojo-requirements')}
            />
          </div>

          {/* 2x2 Compact Bar Graph Grid (All 4 visible above the fold) */}
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {/* Graph 1: Daily Manpower Trend */}
            <BarChartCard
              title="Daily Manpower Trend"
              icon={BarChart3}
              iconClass="bg-slate-100 text-navy-900"
              compact
              scrollable
              barWidth={8}
              height={135}
              series={[
                { key: 'required', label: 'Required', color: '#0e1a35' },
                {
                  key: 'allocation',
                  label: 'Allocation',
                  tooltipLabel: 'Allocation (Absent + Present)',
                  color: '#64748b',
                },
                { key: 'actual', label: 'Actual Present', color: '#10b981' },
              ]}
              data={dailyManpowerData}
            />

            {/* Graph 2: Weekly Attrition */}
            <BarChartCard
              title="Weekly Attrition"
              icon={TrendingUp}
              iconClass="bg-purple-50 text-purple-600"
              badgeText={`Total: ${totalAttrition} left`}
              badgeClass="border-purple-200 bg-purple-50 text-purple-700"
              compact
              barWidth={18}
              height={135}
              maxY={5}
              series={[
                {
                  key: 'attrition',
                  label: 'Weekly Attrition',
                  color: '#7c3aed',
                },
              ]}
              data={weeklyAttritionData}
            />

            {/* Graph 3: DOJO Manpower Trend */}
            <BarChartCard
              title="DOJO Manpower Trend"
              icon={GraduationCap}
              iconClass="bg-purple-50 text-purple-600"
              compact
              scrollable
              barWidth={8}
              height={135}
              series={[
                { key: 'planned', label: 'Planned', color: '#0e1a35' },
                { key: 'optimal', label: 'Optimal', color: '#10b981' },
                { key: 'deployed', label: 'Deployed', color: '#7c3aed' },
              ]}
              data={dojoTrendData}
            />

            {/* Graph 4: Daily Absenteeism */}
            <BarChartCard
              title="Daily Absenteeism"
              icon={TrendingDown}
              iconClass="bg-red-50 text-brand-600"
              badgeText={`Avg ${avgAbsenteeism}/day`}
              badgeClass="border-red-200 bg-red-50 text-brand-600"
              compact
              scrollable
              barWidth={10}
              height={135}
              maxY={5}
              series={[
                {
                  key: 'absent',
                  label: 'Daily Absenteeism',
                  color: '#d1151a',
                },
              ]}
              data={dailyAbsenteeismData}
            />
          </div>
        </div>

        {/* RIGHT 3 COLUMNS: Operators Required vs Available (L1-L4) + Actions Planned */}
        <div className="flex flex-col gap-3.5 xl:col-span-3">
          {/* Operators Required Vs Available Panel */}
          <div className="dojo-card flex flex-col rounded-2xl p-3.5">
            <div className="mb-2.5 border-b border-slate-100 pb-2 text-center">
              <h2 className="text-xs font-extrabold uppercase tracking-wide text-navy-900">
                Operators Required Vs Available
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {levelBreakdown.map((item) => {
                const hasGap = item.available < item.required;
                return (
                  <div key={item.level} className="contents">
                    <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-2.5 py-2.5 text-center">
                      <p className="text-xl font-extrabold leading-none text-navy-900">
                        {item.required}
                      </p>
                      <p className="mt-1 text-[10.5px] font-semibold text-slate-600">
                        {item.level} Required
                      </p>
                    </div>
                    <div
                      className={
                        hasGap
                          ? 'rounded-xl border border-red-200/80 bg-red-50/60 px-2.5 py-2.5 text-center'
                          : 'rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-2.5 py-2.5 text-center'
                      }
                    >
                      <p
                        className={
                          hasGap
                            ? 'text-xl font-extrabold leading-none text-brand-700'
                            : 'text-xl font-extrabold leading-none text-emerald-700'
                        }
                      >
                        {item.available}
                      </p>
                      <p className="mt-1 text-[10.5px] font-semibold text-slate-600">
                        {item.level} Available
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions Planned for Manpower Shortage */}
          <div className="dojo-card flex flex-1 flex-col overflow-hidden rounded-2xl">
            <div className="bg-navy-900 px-3.5 py-2.5 text-white">
              <h2 className="text-xs font-bold leading-snug">
                Actions Planned for Manpower Shortage
              </h2>
            </div>
            <ul className="divide-y divide-slate-100 bg-white">
              {SHORTAGE_ACTIONS.map((action, idx) => (
                <li
                  key={action}
                  className={
                    idx % 2 === 0
                      ? 'bg-slate-50/70 px-3.5 py-2.5 text-xs font-semibold text-navy-900'
                      : 'bg-white px-3.5 py-2.5 text-xs font-semibold text-navy-900'
                  }
                >
                  {action}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 5TH GRAPH ON SCROLL: Skill Level Distribution (Bar Graph) */}
      <BarChartCard
        title="Skill Level Distribution"
        icon={Award}
        iconClass="bg-slate-100 text-navy-900"
        barWidth={18}
        height={180}
        series={[
          { key: 'required', label: 'Required', color: '#0e1a35' },
          { key: 'allocation', label: 'Allocation', color: '#64748b' },
          { key: 'actual', label: 'Actual Present', color: '#10b981' },
        ]}
        data={skillDistributionData}
      />
    </div>
  );
}
