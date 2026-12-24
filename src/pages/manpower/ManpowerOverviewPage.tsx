import {
  Award,
  BarChart3,
  Download,
  Filter,
  GraduationCap,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { DashboardKpiTile } from '../../components/ui/DashboardKpiTile';
import { INITIAL_EMPLOYEES } from '../lms/EmployeeManagement/mockData';
import { INITIAL_HIERARCHY_DATA } from '../lms/RegionalHierarchy/mockData';
import { BarChartCard, type ChartDatum } from './components/BarChartCard';

const DAYS_LIST = Array.from({ length: 30 }, (_, i) => {
  const day = String(i + 1).padStart(2, '0');
  return `${day} Dec`;
});

const SKILL_LEVEL_DETAILS = [
  {
    level: 'L0',
    title: 'Initial / Basic Level',
    description: 'Initial onboarding & basic DOJO classroom orientation',
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-700',
  },
  {
    level: 'L1',
    title: 'Basic Training Completed',
    description: 'Classroom training completed; eligible for supervised OJT',
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-700',
  },
  {
    level: 'L2',
    title: 'OJT & Practical Completed',
    description: '15-day OJT & station practical competency completed',
    badgeClass: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  },
  {
    level: 'L3',
    title: 'Certified Operator',
    description: 'Licensed operator qualified for independent operation',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  {
    level: 'L4',
    title: 'Multi-Skilled / Trainer',
    description: 'Multi-process expert qualified to train & evaluate',
    badgeClass: 'border-purple-200 bg-purple-50 text-purple-700',
  },
];

const SAMPLE_OPERATOR_NAMES = [
  'Aarav Patel',
  'Priya Deshmukh',
  'Rohan Kulkarni',
  'Sneha Nair',
  'Vikram Rathore',
  'Anjali Verma',
  'Karthik Subramanian',
  'Neha Joshi',
  'Suresh Yadav',
  'Pooja Sharma',
  'Deepak Tiwari',
  'Kavita Pawar',
  'Manish Chauhan',
  'Divya Menon',
  'Nikhil Gaikwad',
  'Sunita Kumari',
  'Rajendra Solanki',
  'Meera Iyer',
  'Arjun Reddy',
  'Swati Mishra',
  'Gaurav Bansal',
  'Ritika Sinha',
  'Harish Gowda',
  'Shruti Patil',
  'Amitabh Thakur',
];

const SHIFT_CYCLE = ['Shift A', 'General', 'Shift B', 'Shift C'] as const;

const SKILL_LEVEL_TITLE_MAP: Record<string, string> = Object.fromEntries(
  SKILL_LEVEL_DETAILS.map((item) => [item.level, item.title])
);

export function ManpowerOverviewPage() {
  const navigate = useNavigate();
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

  // Scale factor so hierarchy filters visibly update KPIs, L1-L4 panel, and graphs
  const scaleFactor = useMemo(() => {
    let f = 1;
    if (regionFilter !== 'ALL') f *= 0.8;
    if (plantFilter !== 'ALL') f *= 0.7;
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

  const handleDownloadAvailableEmployees = (
    level: string,
    availableCount: number
  ) => {
    const regionMap = new Map(regionalUnits.map((r) => [r.id, r.name]));
    const plantMap = new Map(plants.map((p) => [p.id, p.name]));
    const deptMap = new Map(departments.map((d) => [d.id, d.name]));
    const subDeptMap = new Map(subDepartments.map((s) => [s.id, s.name]));
    const lineMap = new Map(lines.map((l) => [l.id, l.name]));
    const processMap = new Map(processes.map((pr) => [pr.id, pr.name]));

    const matchingEmployees = INITIAL_EMPLOYEES.filter((emp) => {
      if (emp.status === 'Inactive' || emp.status === 'On Hold') return false;
      if (emp.skillLevel !== level) return false;
      if (regionFilter !== 'ALL' && emp.regionalUnitId !== regionFilter)
        return false;
      if (plantFilter !== 'ALL' && emp.plantId !== plantFilter) return false;
      if (deptFilter !== 'ALL' && emp.departmentId !== deptFilter) return false;
      if (subDeptFilter !== 'ALL' && emp.subDepartmentId !== subDeptFilter)
        return false;
      if (lineFilter !== 'ALL' && emp.lineId !== lineFilter) return false;
      if (processFilter !== 'ALL' && emp.processId !== processFilter)
        return false;
      return true;
    });

    const activeRegion =
      regionFilter !== 'ALL'
        ? (regionMap.get(regionFilter) ?? 'All Regions')
        : (regionalUnits[0]?.name ?? 'North Region');
    const activePlant =
      plantFilter !== 'ALL'
        ? (plantMap.get(plantFilter) ?? 'All Plants')
        : (plantOptions[0]?.name ?? 'Gujarat Plant');
    const activeDept =
      deptFilter !== 'ALL'
        ? (deptMap.get(deptFilter) ?? 'All Departments')
        : (deptOptions[0]?.name ?? 'Production');
    const activeSubDept =
      subDeptFilter !== 'ALL'
        ? (subDeptMap.get(subDeptFilter) ?? 'All Sub-Departments')
        : (subDeptOptions[0]?.name ?? 'Assembly');
    const activeLine =
      lineFilter !== 'ALL'
        ? (lineMap.get(lineFilter) ?? 'All Lines')
        : (lineOptions[0]?.name ?? 'Line 1');
    const activeProcess =
      processFilter !== 'ALL'
        ? (processMap.get(processFilter) ?? 'All Processes')
        : (processOptions[0]?.name ?? 'Crimp & Assembly');

    const headers = [
      'Sr. No.',
      'Employee ID',
      'Employee Name',
      'Skill Level',
      'Skill Description',
      'Regional Unit',
      'Plant',
      'Department',
      'Sub-Department',
      'Line',
      'Process',
      'Shift',
      'License Status',
      'Availability Status',
      'Period',
    ];

    const levelNum = Number(level.replace('L', '')) || 1;
    const rows: (string | number)[][] = [];

    for (let i = 0; i < availableCount; i++) {
      const emp = matchingEmployees[i];
      if (emp) {
        rows.push([
          i + 1,
          emp.employeeId,
          emp.fullName,
          level,
          SKILL_LEVEL_TITLE_MAP[level] ?? level,
          regionMap.get(emp.regionalUnitId) ?? activeRegion,
          plantMap.get(emp.plantId) ?? activePlant,
          deptMap.get(emp.departmentId) ?? activeDept,
          subDeptMap.get(emp.subDepartmentId) ?? activeSubDept,
          lineMap.get(emp.lineId) ?? activeLine,
          processMap.get(emp.processId) ?? activeProcess,
          emp.shift,
          emp.operatorLicenseStatus,
          'Available',
          `${fromDate} to ${toDate}`,
        ]);
      } else {
        const proc = processOptions[i % Math.max(1, processOptions.length)];
        const lineObj =
          lines.find((l) => l.id === proc?.lineId) ??
          lineOptions[i % Math.max(1, lineOptions.length)];
        const subObj =
          subDepartments.find((s) => s.id === lineObj?.subDepartmentId) ??
          subDeptOptions[i % Math.max(1, subDeptOptions.length)];
        const deptObj =
          departments.find((d) => d.id === subObj?.departmentId) ??
          deptOptions[i % Math.max(1, deptOptions.length)];
        const plantObj =
          plants.find((p) => p.id === deptObj?.plantId) ??
          plantOptions[i % Math.max(1, plantOptions.length)];
        const regObj = regionalUnits.find(
          (r) => r.id === plantObj?.regionalUnitId
        );

        const empIdNum = 2500 + levelNum * 100 + i + 1;
        const operatorName =
          SAMPLE_OPERATOR_NAMES[(i + levelNum * 3) % SAMPLE_OPERATOR_NAMES.length];

        rows.push([
          i + 1,
          `YZ-EMP-${empIdNum}`,
          operatorName,
          level,
          SKILL_LEVEL_TITLE_MAP[level] ?? level,
          regObj?.name ?? activeRegion,
          plantObj?.name ?? activePlant,
          deptObj?.name ?? activeDept,
          subObj?.name ?? activeSubDept,
          lineObj?.name ?? activeLine,
          proc?.name ?? activeProcess,
          SHIFT_CYCLE[i % SHIFT_CYCLE.length],
          level === 'L3' || level === 'L4'
            ? 'Certified'
            : level === 'L2'
              ? 'Pending Evaluation'
              : 'Not Issued',
          'Available',
          `${fromDate} to ${toDate}`,
        ]);
      }
    }

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Available_${level}_Employees_${toDate}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(
      `Downloaded Excel sheet for ${availableCount} available ${level} employees.`
    );
  };

  // 1. Daily Manpower Trend (30-Day Bar Graph)
  const dailyManpowerData: ChartDatum[] = useMemo(() => {
    const reqBase = Math.max(4, Math.round(8 * scaleFactor));
    const allocBase = Math.max(3, Math.round(5 * scaleFactor));
    return DAYS_LIST.map((label, idx) => ({
      label,
      values: {
        required: reqBase,
        allocation: allocBase,
        actual:
          idx % 7 === 6
            ? Math.max(1, Math.round(allocBase * 0.6))
            : idx % 3 === 0
              ? allocBase
              : Math.max(1, allocBase - 1),
      },
    }));
  }, [scaleFactor]);

  // 2. Daily Absenteeism (30-Day Bar Graph)
  const dailyAbsenteeismData: ChartDatum[] = useMemo(() => {
    return DAYS_LIST.map((label, idx) => ({
      label,
      values: {
        absent:
          idx === 7 || idx === 18 || idx === 25
            ? Math.max(1, Math.round(3 * scaleFactor))
            : idx % 5 === 3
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
      { label: 'Wk 1', values: { attrition: scaleFactor > 0.7 ? 1 : 0 } },
      { label: 'Wk 2', values: { attrition: scaleFactor > 0.5 ? 2 : 1 } },
      { label: 'Wk 3', values: { attrition: 0 } },
      { label: 'Wk 4', values: { attrition: scaleFactor > 0.7 ? 1 : 0 } },
    ],
    [scaleFactor]
  );

  const totalAttrition = useMemo(
    () =>
      weeklyAttritionData.reduce((sum, d) => sum + (d.values.attrition ?? 0), 0),
    [weeklyAttritionData]
  );

  // 4. DOJO Manpower Trend (30-Day Bar Graph)
  const dojoTrendData: ChartDatum[] = useMemo(() => {
    const planned = Math.max(6, Math.round(12 * scaleFactor));
    const optimal = Math.max(2, Math.round(4 * scaleFactor));
    const deployed = Math.max(1, Math.round(2 * scaleFactor));
    return DAYS_LIST.map((label, idx) => ({
      label,
      values: {
        planned,
        optimal: idx % 6 === 4 ? Math.max(1, optimal - 1) : optimal,
        deployed:
          idx % 5 === 0
            ? Math.min(optimal, deployed + 1)
            : deployed,
      },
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
    <div className="flex flex-1 flex-col gap-3">
      {/* Compact Header Banner + Inline Hierarchy Filters */}
      <div className="dojo-card shrink-0 overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-navy-900 px-3.5 py-1.5 text-white">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand-600" />
            <h1 className="text-sm font-extrabold tracking-tight">
              DOJO 2.0 Monitoring Dashboard
            </h1>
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

      {/* SINGLE-SCREEN EXECUTIVE COCKPIT (All 5 KPIs, All 5 Graphs, L1-L4 & Skill Level Details above the fold) */}
      <div className="grid flex-1 grid-cols-1 gap-3 xl:grid-cols-12">
        {/* LEFT 9 COLUMNS */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 xl:col-span-9">
          {/* 5 Compact Clickable KPI Tiles (Navigate to Respective Pages) */}
          <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:grid-cols-5">
            <DashboardKpiTile
              compact
              label="Total Stations"
              value={kpis.totalStations}
              tone="slate"
              onClick={() => navigate('/manpower/critical-station-monitoring')}
            />
            <DashboardKpiTile
              compact
              label="Total Operators Required"
              value={kpis.operatorsRequired}
              tone="indigo"
              onClick={() => navigate('/manpower/requirements')}
            />
            <DashboardKpiTile
              compact
              label="Total Operators Available"
              value={kpis.operatorsAvailable}
              tone="blue"
              onClick={() => navigate('/manpower/requirements')}
            />
            <DashboardKpiTile
              compact
              label="Buffer Manpower Required"
              value={kpis.bufferRequired}
              tone="navy"
              onClick={() => navigate('/manpower/dojo-requirements')}
            />
            <DashboardKpiTile
              compact
              label="Buffer Manpower Available"
              value={kpis.bufferAvailable}
              tone="crimson"
              onClick={() => navigate('/manpower/dojo-requirements')}
            />
          </div>

          {/* Row 1 Graphs: Daily Manpower Trend + DOJO Manpower Trend */}
          <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-2">
            <BarChartCard
              title="Daily Manpower Trend"
              icon={BarChart3}
              iconClass="bg-slate-100 text-navy-900"
              compact
              scrollable
              barWidth={10}
              height={120}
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

            <BarChartCard
              title="DOJO Manpower Trend"
              icon={GraduationCap}
              iconClass="bg-purple-50 text-purple-600"
              compact
              scrollable
              barWidth={10}
              height={120}
              series={[
                { key: 'planned', label: 'Planned', color: '#0e1a35' },
                { key: 'optimal', label: 'Optimal', color: '#10b981' },
                { key: 'deployed', label: 'Deployed', color: '#7c3aed' },
              ]}
              data={dojoTrendData}
            />
          </div>

          {/* Row 2 Graphs: Weekly Attrition + Daily Absenteeism + Skill Level Distribution */}
          <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-3">
            <BarChartCard
              title="Weekly Attrition"
              icon={TrendingUp}
              iconClass="bg-purple-50 text-purple-600"
              badgeText={`Total: ${totalAttrition} left`}
              badgeClass="border-purple-200 bg-purple-50 text-purple-700"
              compact
              barWidth={24}
              height={120}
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

            <BarChartCard
              title="Daily Absenteeism"
              icon={TrendingDown}
              iconClass="bg-red-50 text-brand-600"
              badgeText={`Avg ${avgAbsenteeism}/day`}
              badgeClass="border-red-200 bg-red-50 text-brand-600"
              compact
              scrollable
              barWidth={14}
              height={120}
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

            <BarChartCard
              title="Skill Level Distribution"
              icon={Award}
              iconClass="bg-slate-100 text-navy-900"
              compact
              barWidth={11}
              height={120}
              series={[
                { key: 'required', label: 'Required', color: '#0e1a35' },
                { key: 'allocation', label: 'Allocation', color: '#64748b' },
                { key: 'actual', label: 'Actual', tooltipLabel: 'Actual Present', color: '#10b981' },
              ]}
              data={skillDistributionData}
            />
          </div>
        </div>

        {/* RIGHT 3 COLUMNS: Operators Required vs Available (L1-L4) + Skill Level Details */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 xl:col-span-3">
          {/* Operators Required Vs Available Panel */}
          <div className="dojo-card flex flex-1 flex-col justify-between rounded-2xl p-3">
            <div className="mb-2 border-b border-slate-100 pb-1.5 text-center">
              <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-navy-900">
                Operators Required Vs Available
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {levelBreakdown.map((item) => {
                const hasGap = item.available < item.required;
                return (
                  <div key={item.level} className="contents">
                    <div className="rounded-lg border border-slate-200 bg-slate-50/90 px-2 py-1.5 text-center">
                      <p className="text-base font-extrabold leading-none text-navy-900">
                        {item.required}
                      </p>
                      <p className="mt-0.5 text-[10px] font-semibold text-slate-600">
                        {item.level} Required
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleDownloadAvailableEmployees(
                          item.level,
                          item.available
                        )
                      }
                      title={`Download Excel of ${item.available} available ${item.level} employees`}
                      className={
                        hasGap
                          ? 'group cursor-pointer rounded-lg border border-red-200/80 bg-red-50/60 px-2 py-1.5 text-center transition-all hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-brand-500/30'
                          : 'group cursor-pointer rounded-lg border border-emerald-200/80 bg-emerald-50/60 px-2 py-1.5 text-center transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50 hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30'
                      }
                    >
                      <p
                        className={
                          hasGap
                            ? 'text-base font-extrabold leading-none text-brand-700'
                            : 'text-base font-extrabold leading-none text-emerald-700'
                        }
                      >
                        {item.available}
                      </p>
                      <p className="mt-0.5 inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-slate-600">
                        <span>{item.level} Available</span>
                        <Download className="h-2.5 w-2.5 opacity-60 transition-opacity group-hover:opacity-100" />
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Skill Level Details */}
          <div className="dojo-card flex flex-1 flex-col overflow-hidden rounded-2xl">
            <div className="bg-navy-900 px-3 py-1.5 text-white">
              <h2 className="text-[11px] font-bold leading-snug">
                Skill Level Details
              </h2>
            </div>
            <ul className="flex flex-1 flex-col justify-between divide-y divide-slate-100 bg-white">
              {SKILL_LEVEL_DETAILS.map((item, idx) => (
                <li
                  key={item.level}
                  className={
                    idx % 2 === 0
                      ? 'flex items-start gap-2 bg-slate-50/70 px-3 py-1.5'
                      : 'flex items-start gap-2 bg-white px-3 py-1.5'
                  }
                >
                  <span
                    className={`mt-0.5 inline-flex shrink-0 items-center justify-center rounded-md border px-1.5 py-0.5 text-[9.5px] font-extrabold leading-none ${item.badgeClass}`}
                  >
                    {item.level}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold leading-tight text-navy-900">
                      {item.title}
                    </p>
                    <p className="truncate text-[10px] leading-snug text-slate-500">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
