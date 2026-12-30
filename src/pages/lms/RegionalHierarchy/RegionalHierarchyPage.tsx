import {
  Activity,
  Briefcase,
  Building2,
  Cog,
  GitBranch,
  Globe,
  Layers,
  Tag,
} from 'lucide-react';
import { useState } from 'react';
import { Route, Routes, useParams } from 'react-router-dom';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { HierarchyFormModal } from './components/HierarchyFormModal';
import {
  HierarchyLevelView,
  type LevelKpiCard,
  type LevelTableRow,
} from './components/HierarchyLevelView';
import { NodeDetailsDrawer } from './components/NodeDetailsDrawer';
import { HierarchyProvider, useHierarchy } from './HierarchyContext';
import { LEVEL_META } from './mockData';
import type { HierarchyLevel, TreeNodeView } from './types';

function HierarchyDrilldownContent({ level }: { level: HierarchyLevel }) {
  const {
    regionId,
    plantId,
    deptId,
    subDeptId,
    ycCategoryId,
    customerId,
    lineId,
  } = useParams();
  const { dataset, submitRecord, deleteRecord, countChildren } = useHierarchy();

  const [detailsNode, setDetailsNode] = useState<TreeNodeView | null>(null);
  const [deleteNode, setDeleteNode] = useState<TreeNodeView | null>(null);
  const [formModal, setFormModal] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    initialLevel: HierarchyLevel;
    editingNode: TreeNodeView | null;
    presetContext?: TreeNodeView['contextIds'];
  }>({
    open: false,
    mode: 'create',
    initialLevel: level,
    editingNode: null,
  });

  const base = '/lms/regional-hierarchy';

  const currentRegion = dataset.regionalUnits.find((r) => r.id === regionId);
  const currentPlant = dataset.plants.find((p) => p.id === plantId);
  const currentDept = dataset.departments.find((d) => d.id === deptId);
  const currentSub = dataset.subDepartments.find((s) => s.id === subDeptId);
  const currentYcCategory = dataset.ycCategories.find(
    (yc) => yc.id === ycCategoryId
  );
  const currentCustomer = dataset.customers.find((c) => c.id === customerId);
  const currentLine = dataset.lines.find((l) => l.id === lineId);

  const openCreateModal = (
    targetLevel: HierarchyLevel,
    presetContext?: TreeNodeView['contextIds']
  ) => {
    setFormModal({
      open: true,
      mode: 'create',
      initialLevel: targetLevel,
      editingNode: null,
      presetContext,
    });
  };

  const openEditModal = (node: TreeNodeView) => {
    setFormModal({
      open: true,
      mode: 'edit',
      initialLevel: node.level,
      editingNode: node,
    });
  };

  // Build level-specific page config, KPIs, breadcrumbs, and rows
  let title = '';
  let subtitle = '';
  let addButtonLabel = '';
  let registryTitle = '';
  let registrySubtitle = '';
  let searchPlaceholder = '';
  let nameColumnLabel = '';
  let childColumnLabel = '';
  let itemPluralLabel = '';
  let backPath: string | undefined;
  let breadcrumbs: Array<{ label: string; path?: string }> = [];
  let kpis: LevelKpiCard[] = [];
  let rows: LevelTableRow[] = [];
  let createPreset: TreeNodeView['contextIds'] = {
    regionalUnitId: regionId,
    plantId,
    departmentId: deptId,
    subDepartmentId: subDeptId,
    ycCategoryId,
    customerId,
    lineId,
  };

  if (level === 'regional-unit') {
    title = 'Regional Units';
    subtitle =
      'Manage top-level Regional Units and drill down into manufacturing units, departments, sub-departments, customers, lines, and processes.';
    addButtonLabel = 'Add Regional Unit';
    registryTitle = 'Regional Unit Hierarchy Registry';
    registrySubtitle =
      'Click any regional unit row to view its details, or click "Units →" to drill down into plants, departments, sub-departments, customers, lines, and processes.';
    searchPlaceholder = 'Search by ID or region...';
    nameColumnLabel = 'REGIONAL UNIT NAME';
    childColumnLabel = 'UNITS / PLANTS';
    itemPluralLabel = 'regional units';
    breadcrumbs = [{ label: 'Regional Units' }];
    kpis = [
      {
        label: 'TOTAL REGIONAL UNITS',
        value: dataset.regionalUnits.length,
        subtitle: `Default: ${dataset.regionalUnits[0]?.name ?? 'North Region'}`,
        subtitleColor: 'text-slate-500',
        topBarClass: 'border-t-brand-600',
        icon: Globe,
        iconBgClass: 'bg-red-50 text-brand-600',
      },
      {
        label: 'TOTAL UNITS',
        value: dataset.plants.length,
        subtitle: 'Manufacturing plants',
        subtitleColor: 'text-emerald-600',
        topBarClass: 'border-t-emerald-500',
        icon: Building2,
        iconBgClass: 'bg-emerald-50 text-emerald-600',
      },
      {
        label: 'TOTAL DEPARTMENTS',
        value: dataset.departments.length,
        subtitle: 'Plant divisions',
        subtitleColor: 'text-brand-600',
        topBarClass: 'border-t-rose-500',
        icon: Layers,
        iconBgClass: 'bg-rose-50 text-rose-600',
      },
      {
        label: 'ACTIVE LINES',
        value: dataset.lines.filter((l) => l.status === 'Active').length,
        subtitle: 'Production lines',
        subtitleColor: 'text-purple-600',
        topBarClass: 'border-t-purple-500',
        icon: Activity,
        iconBgClass: 'bg-purple-50 text-purple-600',
      },
    ];
    rows = dataset.regionalUnits.map((r, idx) => {
      const plantCount = dataset.plants.filter(
        (p) => p.regionalUnitId === r.id
      ).length;
      const node: TreeNodeView = {
        key: r.id,
        entityId: r.id,
        level: 'regional-unit',
        name: r.name,
        code: r.code,
        status: r.status,
        description: r.description,
        childCount: plantCount,
        childUnitLabel: plantCount === 1 ? 'Unit' : 'Units',
        parentChain: [],
        children: [],
        contextIds: { regionalUnitId: r.id },
      };
      return {
        indexNumber: idx + 1,
        node,
        name: r.name,
        subText: `${r.code} · ${r.description}`,
        badgeIcon: Building2,
        badgeText: `${plantCount} ${plantCount === 1 ? 'Unit' : 'Units'}`,
        status: r.status,
        drillButtonLabel: 'Units',
        drillTo: `${base}/${r.id}/units`,
      };
    });
  } else if (level === 'plant') {
    const regionPlants = dataset.plants.filter(
      (p) => p.regionalUnitId === regionId
    );
    const plantIds = new Set(regionPlants.map((p) => p.id));
    const regionDepts = dataset.departments.filter((d) =>
      plantIds.has(d.plantId)
    );
    const regionSubs = dataset.subDepartments.filter((s) =>
      plantIds.has(s.plantId)
    );
    const regionLines = dataset.lines.filter((l) => plantIds.has(l.plantId));

    title = 'Units';
    subtitle = `Manage manufacturing Units under ${currentRegion?.name ?? 'Selected Region'} and drill down into departments, sub-departments, customers, lines, and processes.`;
    addButtonLabel = 'Add Unit';
    registryTitle = 'Unit Hierarchy Registry';
    registrySubtitle =
      'Click any unit row to view its details, or click "Departments →" to drill down into departments, sub-departments, customers, lines, and processes.';
    searchPlaceholder = 'Search by ID or unit...';
    nameColumnLabel = 'UNIT NAME';
    childColumnLabel = 'DEPARTMENTS';
    itemPluralLabel = 'units';
    backPath = base;
    breadcrumbs = [
      { label: 'Regional Units', path: base },
      { label: currentRegion?.name ?? 'Region' },
      { label: 'Units' },
    ];
    kpis = [
      {
        label: 'TOTAL UNITS',
        value: regionPlants.length,
        subtitle: `Region: ${currentRegion?.name ?? 'All'}`,
        subtitleColor: 'text-slate-500',
        topBarClass: 'border-t-brand-600',
        icon: Building2,
        iconBgClass: 'bg-red-50 text-brand-600',
      },
      {
        label: 'TOTAL DEPARTMENTS',
        value: regionDepts.length,
        subtitle: 'Plant divisions',
        subtitleColor: 'text-emerald-600',
        topBarClass: 'border-t-emerald-500',
        icon: Layers,
        iconBgClass: 'bg-emerald-50 text-emerald-600',
      },
      {
        label: 'ACTIVE LINES',
        value: regionLines.filter((l) => l.status === 'Active').length,
        subtitle: 'Production lines',
        subtitleColor: 'text-brand-600',
        topBarClass: 'border-t-rose-500',
        icon: Activity,
        iconBgClass: 'bg-rose-50 text-rose-600',
      },
      {
        label: 'SUB-DEPARTMENTS',
        value: regionSubs.length,
        subtitle: 'Functional sub-units',
        subtitleColor: 'text-purple-600',
        topBarClass: 'border-t-purple-500',
        icon: GitBranch,
        iconBgClass: 'bg-purple-50 text-purple-600',
      },
    ];
    rows = regionPlants.map((p, idx) => {
      const deptCount = dataset.departments.filter(
        (d) => d.plantId === p.id
      ).length;
      const node: TreeNodeView = {
        key: p.id,
        entityId: p.id,
        level: 'plant',
        name: p.name,
        code: p.code,
        location: p.location,
        status: p.status,
        childCount: deptCount,
        childUnitLabel: deptCount === 1 ? 'Department' : 'Departments',
        parentChain: currentRegion
          ? [{ level: 'regional-unit', name: currentRegion.name }]
          : [],
        children: [],
        contextIds: { regionalUnitId: regionId, plantId: p.id },
      };
      return {
        indexNumber: idx + 1,
        node,
        name: p.name,
        subText: `${p.code} · ${p.location}`,
        badgeIcon: Building2,
        badgeText: `${deptCount} ${deptCount === 1 ? 'Department' : 'Departments'}`,
        status: p.status,
        drillButtonLabel: 'Departments',
        drillTo: `${base}/${regionId}/units/${p.id}/departments`,
      };
    });
  } else if (level === 'department') {
    const plantDepts = dataset.departments.filter((d) => d.plantId === plantId);
    const plantSubs = dataset.subDepartments.filter(
      (s) => s.plantId === plantId
    );
    const plantLines = dataset.lines.filter((l) => l.plantId === plantId);
    const plantCustCount = new Set(plantLines.flatMap((l) => l.customerIds))
      .size;

    title = 'Departments';
    subtitle = `Departments operating inside ${currentPlant?.name ?? 'Selected Unit'}. Drill down to Sub-departments.`;
    addButtonLabel = 'Add Department';
    registryTitle = 'Department Registry';
    registrySubtitle =
      'Click any department row to view details, or click "Sub-departments →" to drill down.';
    searchPlaceholder = 'Search by ID or department...';
    nameColumnLabel = 'DEPARTMENT NAME';
    childColumnLabel = 'SUB-DEPARTMENTS';
    itemPluralLabel = 'departments';
    backPath = `${base}/${regionId}/units`;
    breadcrumbs = [
      { label: 'Regional Units', path: base },
      { label: currentRegion?.name ?? 'Region', path: `${base}/${regionId}/units` },
      { label: currentPlant?.name ?? 'Unit' },
      { label: 'Departments' },
    ];
    kpis = [
      {
        label: 'TOTAL DEPARTMENTS',
        value: plantDepts.length,
        subtitle: currentPlant?.name ?? 'Plant divisions',
        subtitleColor: 'text-slate-500',
        topBarClass: 'border-t-brand-600',
        icon: Layers,
        iconBgClass: 'bg-red-50 text-brand-600',
      },
      {
        label: 'SUB-DEPARTMENTS',
        value: plantSubs.length,
        subtitle: 'Functional sub-units',
        subtitleColor: 'text-emerald-600',
        topBarClass: 'border-t-emerald-500',
        icon: GitBranch,
        iconBgClass: 'bg-emerald-50 text-emerald-600',
      },
      {
        label: 'CUSTOMERS',
        value: plantCustCount,
        subtitle: 'Mapped OEMs',
        subtitleColor: 'text-brand-600',
        topBarClass: 'border-t-rose-500',
        icon: Briefcase,
        iconBgClass: 'bg-rose-50 text-rose-600',
      },
      {
        label: 'ACTIVE LINES',
        value: plantLines.filter((l) => l.status === 'Active').length,
        subtitle: 'Production lines',
        subtitleColor: 'text-purple-600',
        topBarClass: 'border-t-purple-500',
        icon: Activity,
        iconBgClass: 'bg-purple-50 text-purple-600',
      },
    ];
    rows = plantDepts.map((d, idx) => {
      const subCount = dataset.subDepartments.filter(
        (s) => s.departmentId === d.id
      ).length;
      const node: TreeNodeView = {
        key: d.id,
        entityId: d.id,
        level: 'department',
        name: d.name,
        description: d.description,
        status: d.status,
        childCount: subCount,
        childUnitLabel: subCount === 1 ? 'Sub-department' : 'Sub-departments',
        parentChain: [
          ...(currentRegion
            ? [{ level: 'regional-unit' as const, name: currentRegion.name }]
            : []),
          ...(currentPlant
            ? [{ level: 'plant' as const, name: currentPlant.name }]
            : []),
        ],
        children: [],
        contextIds: {
          regionalUnitId: regionId,
          plantId,
          departmentId: d.id,
        },
      };
      return {
        indexNumber: idx + 1,
        node,
        name: d.name,
        subText: d.description,
        badgeIcon: GitBranch,
        badgeText: `${subCount} ${subCount === 1 ? 'Sub-department' : 'Sub-departments'}`,
        status: d.status,
        drillButtonLabel: 'Sub-departments',
        drillTo: `${base}/${regionId}/units/${plantId}/departments/${d.id}/sub-departments`,
      };
    });
  } else if (level === 'sub-department') {
    const deptSubs = dataset.subDepartments.filter(
      (s) => s.departmentId === deptId
    );
    const deptLines = dataset.lines.filter((l) => l.departmentId === deptId);
    const deptProcesses = dataset.processes.filter(
      (pr) => pr.departmentId === deptId
    );
    const deptCustCount = new Set(deptLines.flatMap((l) => l.customerIds)).size;

    title = 'Sub-departments';
    subtitle = `Sub-departments under ${currentDept?.name ?? 'Department'} (${currentPlant?.name ?? ''}). Drill down to YC Categories (Yazaki Corporation).`;
    addButtonLabel = 'Add Sub-department';
    registryTitle = 'Sub-department Registry';
    registrySubtitle =
      'Click any sub-department row to view details, or click "YC Categories →" to drill down into Yazaki Corporation categories.';
    searchPlaceholder = 'Search by ID or sub-department...';
    nameColumnLabel = 'SUB-DEPARTMENT NAME';
    childColumnLabel = 'YC CATEGORIES';
    itemPluralLabel = 'sub-departments';
    backPath = `${base}/${regionId}/units/${plantId}/departments`;
    breadcrumbs = [
      { label: 'Regional Units', path: base },
      { label: currentRegion?.name ?? 'Region', path: `${base}/${regionId}/units` },
      {
        label: currentPlant?.name ?? 'Unit',
        path: `${base}/${regionId}/units/${plantId}/departments`,
      },
      { label: currentDept?.name ?? 'Department' },
      { label: 'Sub-departments' },
    ];
    kpis = [
      {
        label: 'SUB-DEPARTMENTS',
        value: deptSubs.length,
        subtitle: currentDept?.name ?? 'Functional units',
        subtitleColor: 'text-slate-500',
        topBarClass: 'border-t-brand-600',
        icon: GitBranch,
        iconBgClass: 'bg-red-50 text-brand-600',
      },
      {
        label: 'CUSTOMERS',
        value: deptCustCount,
        subtitle: 'Mapped OEMs',
        subtitleColor: 'text-emerald-600',
        topBarClass: 'border-t-emerald-500',
        icon: Briefcase,
        iconBgClass: 'bg-emerald-50 text-emerald-600',
      },
      {
        label: 'PRODUCTION LINES',
        value: deptLines.length,
        subtitle: 'Assigned lines',
        subtitleColor: 'text-brand-600',
        topBarClass: 'border-t-rose-500',
        icon: Activity,
        iconBgClass: 'bg-rose-50 text-rose-600',
      },
      {
        label: 'TOTAL PROCESSES',
        value: deptProcesses.length,
        subtitle: 'Station processes',
        subtitleColor: 'text-purple-600',
        topBarClass: 'border-t-purple-500',
        icon: Cog,
        iconBgClass: 'bg-purple-50 text-purple-600',
      },
    ];
    rows = deptSubs.map((s, idx) => {
      const ycCount = dataset.ycCategories.filter(
        (yc) => yc.subDepartmentId === s.id
      ).length;
      const node: TreeNodeView = {
        key: s.id,
        entityId: s.id,
        level: 'sub-department',
        name: s.name,
        status: s.status,
        childCount: ycCount,
        childUnitLabel: ycCount === 1 ? 'YC Category' : 'YC Categories',
        parentChain: [
          ...(currentRegion
            ? [{ level: 'regional-unit' as const, name: currentRegion.name }]
            : []),
          ...(currentPlant
            ? [{ level: 'plant' as const, name: currentPlant.name }]
            : []),
          ...(currentDept
            ? [{ level: 'department' as const, name: currentDept.name }]
            : []),
        ],
        children: [],
        contextIds: {
          regionalUnitId: regionId,
          plantId,
          departmentId: deptId,
          subDepartmentId: s.id,
        },
      };
      return {
        indexNumber: idx + 1,
        node,
        name: s.name,
        badgeIcon: Tag,
        badgeText: `${ycCount} ${ycCount === 1 ? 'YC Category' : 'YC Categories'}`,
        status: s.status,
        drillButtonLabel: 'YC Categories',
        drillTo: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments/${s.id}/yc-categories`,
      };
    });
  } else if (level === 'yc-category') {
    const subYcCategories = dataset.ycCategories.filter(
      (yc) => yc.subDepartmentId === subDeptId
    );
    const subLines = dataset.lines.filter(
      (l) => l.subDepartmentId === subDeptId
    );
    const subProcesses = dataset.processes.filter(
      (pr) => pr.subDepartmentId === subDeptId
    );
    const subCustCount = dataset.customers.filter((c) =>
      subYcCategories.some((yc) => yc.id === c.ycCategoryId)
    ).length;

    title = 'YC Categories';
    subtitle = `Yazaki Corporation (YC) Categories under ${currentSub?.name ?? 'Sub-department'} (${currentDept?.name ?? ''}). Drill down to Customers.`;
    addButtonLabel = 'Add YC Category';
    registryTitle = 'YC Category Registry';
    registrySubtitle =
      'Click any YC Category row to view details, or click "Customers →" to drill down into mapped OEM customers.';
    searchPlaceholder = 'Search by ID or YC category...';
    nameColumnLabel = 'YC CATEGORY NAME';
    childColumnLabel = 'CUSTOMERS';
    itemPluralLabel = 'YC categories';
    backPath = `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments`;
    breadcrumbs = [
      { label: 'Regional Units', path: base },
      { label: currentRegion?.name ?? 'Region', path: `${base}/${regionId}/units` },
      {
        label: currentPlant?.name ?? 'Unit',
        path: `${base}/${regionId}/units/${plantId}/departments`,
      },
      {
        label: currentDept?.name ?? 'Department',
        path: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments`,
      },
      { label: currentSub?.name ?? 'Sub-department' },
      { label: 'YC Categories' },
    ];
    kpis = [
      {
        label: 'YC CATEGORIES',
        value: subYcCategories.length,
        subtitle: 'Yazaki Corporation',
        subtitleColor: 'text-slate-500',
        topBarClass: 'border-t-brand-600',
        icon: Tag,
        iconBgClass: 'bg-red-50 text-brand-600',
      },
      {
        label: 'CUSTOMERS',
        value: subCustCount,
        subtitle: 'Mapped OEMs',
        subtitleColor: 'text-emerald-600',
        topBarClass: 'border-t-emerald-500',
        icon: Briefcase,
        iconBgClass: 'bg-emerald-50 text-emerald-600',
      },
      {
        label: 'PRODUCTION LINES',
        value: subLines.length,
        subtitle: 'Assigned lines',
        subtitleColor: 'text-brand-600',
        topBarClass: 'border-t-rose-500',
        icon: Activity,
        iconBgClass: 'bg-rose-50 text-rose-600',
      },
      {
        label: 'TOTAL PROCESSES',
        value: subProcesses.length,
        subtitle: 'Station processes',
        subtitleColor: 'text-purple-600',
        topBarClass: 'border-t-purple-500',
        icon: Cog,
        iconBgClass: 'bg-purple-50 text-purple-600',
      },
    ];
    rows = subYcCategories.map((yc, idx) => {
      const custCount = dataset.customers.filter(
        (c) => c.ycCategoryId === yc.id
      ).length;
      const node: TreeNodeView = {
        key: yc.id,
        entityId: yc.id,
        level: 'yc-category',
        name: yc.name,
        code: yc.code,
        description: yc.description,
        status: yc.status,
        childCount: custCount,
        childUnitLabel: custCount === 1 ? 'Customer' : 'Customers',
        parentChain: [
          ...(currentRegion
            ? [{ level: 'regional-unit' as const, name: currentRegion.name }]
            : []),
          ...(currentPlant
            ? [{ level: 'plant' as const, name: currentPlant.name }]
            : []),
          ...(currentDept
            ? [{ level: 'department' as const, name: currentDept.name }]
            : []),
          ...(currentSub
            ? [{ level: 'sub-department' as const, name: currentSub.name }]
            : []),
        ],
        children: [],
        contextIds: {
          regionalUnitId: regionId,
          plantId,
          departmentId: deptId,
          subDepartmentId: subDeptId,
          ycCategoryId: yc.id,
        },
      };
      return {
        indexNumber: idx + 1,
        node,
        name: yc.name,
        subText: `${yc.code} · ${yc.description}`,
        badgeIcon: Briefcase,
        badgeText: `${custCount} ${custCount === 1 ? 'Customer' : 'Customers'}`,
        status: yc.status,
        drillButtonLabel: 'Customers',
        drillTo: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments/${subDeptId}/yc-categories/${yc.id}/customers`,
      };
    });
  } else if (level === 'customer') {
    const ycLines = dataset.lines.filter(
      (l) =>
        l.subDepartmentId === subDeptId &&
        (!ycCategoryId || l.ycCategoryId === ycCategoryId)
    );
    const mappedCustomerIds = Array.from(
      new Set(ycLines.flatMap((l) => l.customerIds))
    );
    const subCustomers = dataset.customers.filter(
      (c) =>
        (ycCategoryId && c.ycCategoryId === ycCategoryId) ||
        mappedCustomerIds.includes(c.id)
    );
    const ycLineIdSet = new Set(ycLines.map((l) => l.id));
    const subProcesses = dataset.processes.filter((pr) =>
      ycLineIdSet.has(pr.lineId)
    );

    title = 'Customers';
    subtitle = `OEM Customers associated with lines in ${currentYcCategory?.name ?? 'YC Category'} (flexible many-to-many mapping).`;
    addButtonLabel = 'Add Customer';
    registryTitle = 'Customer Mapping Registry';
    registrySubtitle =
      'Click any customer row to view details, or click "Lines →" to drill down into mapped production lines.';
    searchPlaceholder = 'Search by ID or customer...';
    nameColumnLabel = 'CUSTOMER NAME';
    childColumnLabel = 'MAPPED LINES';
    itemPluralLabel = 'customers';
    backPath = `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments/${subDeptId}/yc-categories`;
    breadcrumbs = [
      { label: 'Regional Units', path: base },
      { label: currentRegion?.name ?? 'Region', path: `${base}/${regionId}/units` },
      {
        label: currentPlant?.name ?? 'Unit',
        path: `${base}/${regionId}/units/${plantId}/departments`,
      },
      {
        label: currentDept?.name ?? 'Department',
        path: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments`,
      },
      {
        label: currentSub?.name ?? 'Sub-department',
        path: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments/${subDeptId}/yc-categories`,
      },
      { label: currentYcCategory?.name ?? 'YC Category' },
      { label: 'Customers' },
    ];
    kpis = [
      {
        label: 'MAPPED CUSTOMERS',
        value: subCustomers.length,
        subtitle: currentYcCategory?.name ?? 'YC Category',
        subtitleColor: 'text-slate-500',
        topBarClass: 'border-t-brand-600',
        icon: Briefcase,
        iconBgClass: 'bg-red-50 text-brand-600',
      },
      {
        label: 'ALL MASTER CUSTOMERS',
        value: dataset.customers.length,
        subtitle: 'Flexible OEM master',
        subtitleColor: 'text-emerald-600',
        topBarClass: 'border-t-emerald-500',
        icon: Globe,
        iconBgClass: 'bg-emerald-50 text-emerald-600',
      },
      {
        label: 'LINES IN YC CATEGORY',
        value: ycLines.length,
        subtitle: 'Production lines',
        subtitleColor: 'text-brand-600',
        topBarClass: 'border-t-rose-500',
        icon: Activity,
        iconBgClass: 'bg-rose-50 text-rose-600',
      },
      {
        label: 'PROCESSES',
        value: subProcesses.length,
        subtitle: 'Station processes',
        subtitleColor: 'text-purple-600',
        topBarClass: 'border-t-purple-500',
        icon: Cog,
        iconBgClass: 'bg-purple-50 text-purple-600',
      },
    ];
    rows = subCustomers.map((c, idx) => {
      const custLines = ycLines.filter((l) => l.customerIds.includes(c.id));
      const node: TreeNodeView = {
        key: `${subDeptId}::${ycCategoryId}::${c.id}`,
        entityId: c.id,
        level: 'customer',
        name: c.name,
        code: c.code,
        description: c.description,
        status: c.status,
        childCount: custLines.length,
        childUnitLabel: custLines.length === 1 ? 'Line' : 'Lines',
        parentChain: [
          ...(currentRegion
            ? [{ level: 'regional-unit' as const, name: currentRegion.name }]
            : []),
          ...(currentPlant
            ? [{ level: 'plant' as const, name: currentPlant.name }]
            : []),
          ...(currentDept
            ? [{ level: 'department' as const, name: currentDept.name }]
            : []),
          ...(currentSub
            ? [{ level: 'sub-department' as const, name: currentSub.name }]
            : []),
          ...(currentYcCategory
            ? [{ level: 'yc-category' as const, name: currentYcCategory.name }]
            : []),
        ],
        children: [],
        contextIds: {
          regionalUnitId: regionId,
          plantId,
          departmentId: deptId,
          subDepartmentId: subDeptId,
          ycCategoryId,
          customerId: c.id,
        },
      };
      return {
        indexNumber: idx + 1,
        node,
        name: c.name,
        subText: `${c.code} · ${c.description}`,
        badgeIcon: Activity,
        badgeText: `${custLines.length} ${custLines.length === 1 ? 'Line' : 'Lines'}`,
        status: c.status,
        drillButtonLabel: 'Lines',
        drillTo: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments/${subDeptId}/yc-categories/${ycCategoryId}/customers/${c.id}/lines`,
      };
    });
  } else if (level === 'line') {
    const custLines = dataset.lines.filter(
      (l) =>
        l.subDepartmentId === subDeptId &&
        (!ycCategoryId || l.ycCategoryId === ycCategoryId) &&
        (!customerId || l.customerIds.includes(customerId))
    );
    const lineIds = new Set(custLines.map((l) => l.id));
    const lineProcesses = dataset.processes.filter((pr) =>
      lineIds.has(pr.lineId)
    );

    title = 'Lines';
    subtitle = `Production lines mapped to ${currentCustomer?.name ?? 'Customer'} under ${currentYcCategory?.name ?? 'YC Category'}.`;
    addButtonLabel = 'Add Line';
    registryTitle = 'Production Line Registry';
    registrySubtitle =
      'Click any line row to view details and mapped customers, or click "Processes →" to drill down.';
    searchPlaceholder = 'Search by ID or line...';
    nameColumnLabel = 'LINE NAME';
    childColumnLabel = 'PROCESSES';
    itemPluralLabel = 'lines';
    backPath = `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments/${subDeptId}/yc-categories/${ycCategoryId}/customers`;
    breadcrumbs = [
      { label: 'Regional Units', path: base },
      { label: currentRegion?.name ?? 'Region', path: `${base}/${regionId}/units` },
      {
        label: currentPlant?.name ?? 'Unit',
        path: `${base}/${regionId}/units/${plantId}/departments`,
      },
      {
        label: currentDept?.name ?? 'Department',
        path: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments`,
      },
      {
        label: currentSub?.name ?? 'Sub-department',
        path: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments/${subDeptId}/yc-categories`,
      },
      {
        label: currentYcCategory?.name ?? 'YC Category',
        path: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments/${subDeptId}/yc-categories/${ycCategoryId}/customers`,
      },
      { label: currentCustomer?.name ?? 'Customer' },
      { label: 'Lines' },
    ];
    kpis = [
      {
        label: 'TOTAL LINES',
        value: custLines.length,
        subtitle: currentCustomer?.name ?? 'Customer lines',
        subtitleColor: 'text-slate-500',
        topBarClass: 'border-t-brand-600',
        icon: Activity,
        iconBgClass: 'bg-red-50 text-brand-600',
      },
      {
        label: 'ACTIVE LINES',
        value: custLines.filter((l) => l.status === 'Active').length,
        subtitle: 'Running lines',
        subtitleColor: 'text-emerald-600',
        topBarClass: 'border-t-emerald-500',
        icon: Activity,
        iconBgClass: 'bg-emerald-50 text-emerald-600',
      },
      {
        label: 'TOTAL PROCESSES',
        value: lineProcesses.length,
        subtitle: 'Workstation processes',
        subtitleColor: 'text-brand-600',
        topBarClass: 'border-t-rose-500',
        icon: Cog,
        iconBgClass: 'bg-rose-50 text-rose-600',
      },
      {
        label: 'SHARED LINES',
        value: custLines.filter((l) => l.customerIds.length > 1).length,
        subtitle: 'Multi-customer lines',
        subtitleColor: 'text-purple-600',
        topBarClass: 'border-t-purple-500',
        icon: Briefcase,
        iconBgClass: 'bg-purple-50 text-purple-600',
      },
    ];
    rows = custLines.map((l, idx) => {
      const procCount = dataset.processes.filter(
        (pr) => pr.lineId === l.id
      ).length;
      const mappedCustomers = dataset.customers.filter((c) =>
        l.customerIds.includes(c.id)
      );
      const node: TreeNodeView = {
        key: l.id,
        entityId: l.id,
        level: 'line',
        name: l.name,
        code: l.code,
        status: l.status,
        childCount: procCount,
        childUnitLabel: procCount === 1 ? 'Process' : 'Processes',
        mappedCustomers,
        parentChain: [
          ...(currentRegion
            ? [{ level: 'regional-unit' as const, name: currentRegion.name }]
            : []),
          ...(currentPlant
            ? [{ level: 'plant' as const, name: currentPlant.name }]
            : []),
          ...(currentDept
            ? [{ level: 'department' as const, name: currentDept.name }]
            : []),
          ...(currentSub
            ? [{ level: 'sub-department' as const, name: currentSub.name }]
            : []),
          ...(currentYcCategory
            ? [{ level: 'yc-category' as const, name: currentYcCategory.name }]
            : []),
          ...(currentCustomer
            ? [{ level: 'customer' as const, name: currentCustomer.name }]
            : []),
        ],
        children: [],
        contextIds: {
          regionalUnitId: regionId,
          plantId,
          departmentId: deptId,
          subDepartmentId: subDeptId,
          ycCategoryId,
          customerId,
          lineId: l.id,
        },
      };
      return {
        indexNumber: idx + 1,
        node,
        name: l.name,
        subText:
          mappedCustomers.length > 1
            ? `${l.code} · Shared (${mappedCustomers.map((c) => c.name).join(', ')})`
            : l.code,
        badgeIcon: Cog,
        badgeText: `${procCount} ${procCount === 1 ? 'Process' : 'Processes'}`,
        status: l.status,
        drillButtonLabel: 'Processes',
        drillTo: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments/${subDeptId}/yc-categories/${ycCategoryId}/customers/${customerId}/lines/${l.id}/processes`,
      };
    });
  } else {
    // Process (Level 8 - Leaf)
    const lineProcesses = dataset.processes.filter(
      (pr) => pr.lineId === lineId
    );
    title = 'Processes';
    subtitle = `Workstation processes configured on ${currentLine?.name ?? 'Line'}.`;
    addButtonLabel = 'Add Process';
    registryTitle = 'Process Registry';
    registrySubtitle =
      'Click any process row to view full specifications, or use Edit / Delete actions.';
    searchPlaceholder = 'Search by ID or process...';
    nameColumnLabel = 'PROCESS NAME';
    childColumnLabel = 'STATUS';
    itemPluralLabel = 'processes';
    backPath = `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments/${subDeptId}/yc-categories/${ycCategoryId}/customers/${customerId}/lines`;
    breadcrumbs = [
      { label: 'Regional Units', path: base },
      { label: currentRegion?.name ?? 'Region', path: `${base}/${regionId}/units` },
      {
        label: currentPlant?.name ?? 'Unit',
        path: `${base}/${regionId}/units/${plantId}/departments`,
      },
      {
        label: currentDept?.name ?? 'Department',
        path: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments`,
      },
      {
        label: currentSub?.name ?? 'Sub-department',
        path: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments/${subDeptId}/yc-categories`,
      },
      {
        label: currentYcCategory?.name ?? 'YC Category',
        path: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments/${subDeptId}/yc-categories/${ycCategoryId}/customers`,
      },
      {
        label: currentCustomer?.name ?? 'Customer',
        path: `${base}/${regionId}/units/${plantId}/departments/${deptId}/sub-departments/${subDeptId}/yc-categories/${ycCategoryId}/customers/${customerId}/lines`,
      },
      { label: currentLine?.name ?? 'Line' },
      { label: 'Processes' },
    ];
    kpis = [
      {
        label: 'TOTAL PROCESSES',
        value: lineProcesses.length,
        subtitle: currentLine?.name ?? 'Selected line',
        subtitleColor: 'text-slate-500',
        topBarClass: 'border-t-brand-600',
        icon: Cog,
        iconBgClass: 'bg-red-50 text-brand-600',
      },
      {
        label: 'ACTIVE PROCESSES',
        value: lineProcesses.filter((p) => p.status === 'Active').length,
        subtitle: 'Operational stations',
        subtitleColor: 'text-emerald-600',
        topBarClass: 'border-t-emerald-500',
        icon: Cog,
        iconBgClass: 'bg-emerald-50 text-emerald-600',
      },
      {
        label: 'LINE CODE',
        value: currentLine?.code ?? '—',
        subtitle: currentCustomer?.name ?? 'Customer',
        subtitleColor: 'text-brand-600',
        topBarClass: 'border-t-rose-500',
        icon: Activity,
        iconBgClass: 'bg-rose-50 text-rose-600',
      },
      {
        label: 'PLANT',
        value: currentPlant?.code ?? '—',
        subtitle: currentPlant?.name ?? '',
        subtitleColor: 'text-purple-600',
        topBarClass: 'border-t-purple-500',
        icon: Building2,
        iconBgClass: 'bg-purple-50 text-purple-600',
      },
    ];
    rows = lineProcesses.map((pr, idx) => {
      const node: TreeNodeView = {
        key: pr.id,
        entityId: pr.id,
        level: 'process',
        name: pr.name,
        code: pr.code,
        description: pr.description,
        isCritical: pr.isCritical,
        status: pr.status,
        childCount: 0,
        childUnitLabel: '',
        parentChain: [
          ...(currentRegion
            ? [{ level: 'regional-unit' as const, name: currentRegion.name }]
            : []),
          ...(currentPlant
            ? [{ level: 'plant' as const, name: currentPlant.name }]
            : []),
          ...(currentDept
            ? [{ level: 'department' as const, name: currentDept.name }]
            : []),
          ...(currentSub
            ? [{ level: 'sub-department' as const, name: currentSub.name }]
            : []),
          ...(currentYcCategory
            ? [{ level: 'yc-category' as const, name: currentYcCategory.name }]
            : []),
          ...(currentCustomer
            ? [{ level: 'customer' as const, name: currentCustomer.name }]
            : []),
          ...(currentLine
            ? [{ level: 'line' as const, name: currentLine.name }]
            : []),
        ],
        children: [],
        contextIds: {
          regionalUnitId: regionId,
          plantId,
          departmentId: deptId,
          subDepartmentId: subDeptId,
          ycCategoryId,
          customerId,
          lineId,
        },
      };
      return {
        indexNumber: idx + 1,
        node,
        name: pr.name,
        subText: `${pr.code} · ${pr.description}`,
        badgeIcon: Cog,
        badgeText: pr.status,
        status: pr.status,
      };
    });
  }

  return (
    <>
      <HierarchyLevelView
        title={title}
        subtitle={subtitle}
        addButtonLabel={addButtonLabel}
        breadcrumbs={breadcrumbs}
        backPath={backPath}
        kpis={kpis}
        registryTitle={registryTitle}
        registrySubtitle={registrySubtitle}
        searchPlaceholder={searchPlaceholder}
        nameColumnLabel={nameColumnLabel}
        childColumnLabel={childColumnLabel}
        itemPluralLabel={itemPluralLabel}
        rows={rows}
        onAddClick={() => openCreateModal(level, createPreset)}
        onRowClick={(node) => setDetailsNode(node)}
        onEditClick={(node) => openEditModal(node)}
        onDeleteClick={(node) => setDeleteNode(node)}
      />

      <HierarchyFormModal
        open={formModal.open}
        onOpenChange={(open) => setFormModal((prev) => ({ ...prev, open }))}
        mode={formModal.mode}
        initialLevel={formModal.initialLevel}
        editingNode={formModal.editingNode}
        presetContext={formModal.presetContext}
        dataset={dataset}
        onSubmit={submitRecord}
      />

      <NodeDetailsDrawer
        node={detailsNode}
        open={Boolean(detailsNode)}
        onOpenChange={(open) => {
          if (!open) setDetailsNode(null);
        }}
        onEdit={(node) => openEditModal(node)}
        onDelete={(node) => setDeleteNode(node)}
        onAddChild={(node) => {
          const nextLevel = LEVEL_META[node.level].nextLevel ?? 'process';
          openCreateModal(nextLevel, node.contextIds);
        }}
      />

      <DeleteConfirmModal
        node={deleteNode}
        childCount={
          deleteNode ? countChildren(deleteNode.level, deleteNode.entityId) : 0
        }
        open={Boolean(deleteNode)}
        onOpenChange={(open) => {
          if (!open) setDeleteNode(null);
        }}
        onConfirmDelete={(node) =>
          deleteRecord(node.level, node.entityId, node.name)
        }
      />
    </>
  );
}

/**
 * Hosts the 8-level drill-down Regional Hierarchy routes with shared frontend state.
 */
export function RegionalHierarchyPage() {
  return (
    <HierarchyProvider>
      <Routes>
        <Route
          index
          element={<HierarchyDrilldownContent level="regional-unit" />}
        />
        <Route
          path=":regionId/units"
          element={<HierarchyDrilldownContent level="plant" />}
        />
        <Route
          path=":regionId/units/:plantId/departments"
          element={<HierarchyDrilldownContent level="department" />}
        />
        <Route
          path=":regionId/units/:plantId/departments/:deptId/sub-departments"
          element={<HierarchyDrilldownContent level="sub-department" />}
        />
        <Route
          path=":regionId/units/:plantId/departments/:deptId/sub-departments/:subDeptId/yc-categories"
          element={<HierarchyDrilldownContent level="yc-category" />}
        />
        <Route
          path=":regionId/units/:plantId/departments/:deptId/sub-departments/:subDeptId/yc-categories/:ycCategoryId/customers"
          element={<HierarchyDrilldownContent level="customer" />}
        />
        <Route
          path=":regionId/units/:plantId/departments/:deptId/sub-departments/:subDeptId/yc-categories/:ycCategoryId/customers/:customerId/lines"
          element={<HierarchyDrilldownContent level="line" />}
        />
        <Route
          path=":regionId/units/:plantId/departments/:deptId/sub-departments/:subDeptId/yc-categories/:ycCategoryId/customers/:customerId/lines/:lineId/processes"
          element={<HierarchyDrilldownContent level="process" />}
        />
      </Routes>
    </HierarchyProvider>
  );
}
