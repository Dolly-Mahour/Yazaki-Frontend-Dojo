import * as Dialog from '@radix-ui/react-dialog';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  AlertCircle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Download,
  Eye,
  Loader2,
  MoreHorizontal,
  PauseCircle,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { FilterPanelCard } from '../../../components/ui/FilterPanelCard';
import {
  useHierarchyService,
  useRolesService,
  useWorkersService,
  type FullHierarchyData,
  type RoleRecord,
  type WorkerRecord,
} from '../../../services';
import { cn } from '../../../utils/cn';
import { AddEmployeeModal } from '../EmployeeManagement/components/AddEmployeeModal';
import { EmployeeEditModal } from '../EmployeeManagement/components/EmployeeEditModal';
import {
  EmployeeProfileDrawer,
  type HierarchyLookupMaps,
} from '../EmployeeManagement/components/EmployeeProfileDrawer';
import {
  EMPLOYEE_STATUSES,
  getEmployeeInitials,
  SKILL_LEVELS,
} from '../EmployeeManagement/mockData';
import type {
  EmployeeRecord,
  EmployeeStatus,
  SkillLevel,
} from '../EmployeeManagement/types';
import { INITIAL_HIERARCHY_DATA } from '../RegionalHierarchy/mockData';
import { USER_ROLES } from './mockData';

type SortField =
  | 'role'
  | 'employeeId'
  | 'fullName'
  | 'joiningDate'
  | 'skillLevel';

interface RoleOption {
  value: string;
  label: string;
  code?: string;
}

const STATUS_BADGE: Record<EmployeeStatus, string> = {
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Under OJT': 'border-blue-200 bg-blue-50 text-blue-700',
  'On Hold': 'border-amber-200 bg-amber-50 text-amber-700',
  Inactive: 'border-slate-200 bg-slate-100 text-slate-600',
};

const SKILL_BADGE: Record<SkillLevel, string> = {
  L0: 'border-slate-200 bg-slate-100 text-slate-700',
  L1: 'border-blue-200 bg-blue-50 text-blue-700',
  L2: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  L3: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

function resolveRoleValue(
  rawRole: string | undefined,
  options: RoleOption[]
): string {
  const cleaned = (rawRole ?? '').trim();
  if (!cleaned) {
    const operatorOpt = options.find(
      (opt) =>
        opt.value.toUpperCase() === 'OPERATOR' ||
        opt.code?.toUpperCase() === 'OPERATOR'
    );
    return operatorOpt?.value ?? options[0]?.value ?? 'Operator';
  }

  const upper = cleaned.toUpperCase();
  const normalizedUpper = upper.replace(/[\s-]+/g, '_');

  const exact = options.find(
    (opt) =>
      opt.value.toUpperCase() === upper ||
      opt.label.toUpperCase() === upper ||
      opt.code?.toUpperCase() === upper ||
      opt.value.toUpperCase().replace(/[\s-]+/g, '_') === normalizedUpper ||
      opt.code?.toUpperCase() === normalizedUpper
  );
  if (exact) return exact.value;

  if (upper === 'ADMIN') {
    const superAdmin = options.find(
      (opt) =>
        opt.code?.toUpperCase() === 'SUPER_ADMIN' ||
        opt.value.toUpperCase() === 'SUPER ADMIN'
    );
    if (superAdmin) return superAdmin.value;
  }

  return cleaned;
}

export function UserManagementPage() {
  const workersService = useWorkersService();
  const hierarchyService = useHierarchyService();
  const rolesService = useRolesService();

  const [liveWorkers, setLiveWorkers] = useState<WorkerRecord[]>([]);
  const [liveHierarchy, setLiveHierarchy] = useState<FullHierarchyData | null>(
    null
  );
  const [rbacRoles, setRbacRoles] = useState<RoleRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);
  const [deletingEmployee, setDeletingEmployee] =
    useState<EmployeeRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [firstPage, hierarchyRes, rolesRes] = await Promise.all([
        workersService.getAllEmployees({ page: 1, pageSize: 500 }),
        hierarchyService.getFullHierarchy().catch(() => null),
        rolesService
          .getRoles()
          .catch(() => ({
            items: [] as RoleRecord[],
            total: 0,
            totalPermissions: 0,
          })),
      ]);

      let allItems = [...firstPage.items];
      const totalPages =
        firstPage.totalPages ??
        Math.max(1, Math.ceil(firstPage.total / Math.max(1, firstPage.pageSize)));
      if (totalPages > 1) {
        const extraPages = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, idx) =>
            workersService.getAllEmployees({ page: idx + 2, pageSize: 500 })
          )
        );
        for (const res of extraPages) {
          allItems = allItems.concat(res.items);
        }
      }

      setLiveWorkers(allItems);
      setLiveHierarchy(
        hierarchyRes && hierarchyRes.regionalUnits.length > 0
          ? hierarchyRes
          : null
      );
      setRbacRoles(rolesRes.items.filter((r) => r.isActive));
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to load users from the backend.';
      setLoadError(message);
    } finally {
      setIsLoading(false);
    }
  }, [workersService, hierarchyService, rolesService]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const roleOptions: RoleOption[] = useMemo(() => {
    if (rbacRoles.length > 0) {
      return rbacRoles.map((r) => ({
        value: r.name,
        label: r.name,
        code: r.code,
      }));
    }
    return ['Operator', ...USER_ROLES].map((name) => ({
      value: name,
      label: name,
    }));
  }, [rbacRoles]);

  const employees: EmployeeRecord[] = useMemo(() => {
    return liveWorkers.map((w) => {
      const joined = (w.dateOfJoining ?? w.createdAt).slice(0, 10);
      const converted = (w.convertedAt ?? w.createdAt).slice(0, 10);
      const regionVal = w.regionName ?? (w.regionId ? String(w.regionId) : '');
      const plantVal = w.plantName ?? (w.plantId ? String(w.plantId) : '');
      const deptVal =
        w.departmentName ?? (w.departmentId ? String(w.departmentId) : '');
      const subDeptVal =
        w.subDepartmentName ??
        (w.subDepartmentId ? String(w.subDepartmentId) : '');
      const lineVal = w.lineName ?? (w.lineId ? String(w.lineId) : '');
      const processVal =
        w.processName ?? (w.processId ? String(w.processId) : '');

      return {
        id: w.id,
        employeeId: w.employeeCode ?? w.workerCode,
        traineeId: w.workerCode,
        fullName: w.fullName,
        email: w.email ?? '',
        role: resolveRoleValue(w.role, roleOptions),
        mobileNumber: w.primaryContact,
        joiningDate: joined,
        regionalUnitId: w.regionId ? String(w.regionId) : regionVal,
        plantId: w.plantId ? String(w.plantId) : plantVal,
        departmentId: w.departmentId ? String(w.departmentId) : deptVal,
        subDepartmentId: w.subDepartmentId
          ? String(w.subDepartmentId)
          : subDeptVal,
        lineId: w.lineId ? String(w.lineId) : lineVal,
        processId: w.processId ? String(w.processId) : processVal,
        regionName: regionVal || undefined,
        plantName: plantVal || undefined,
        departmentName: deptVal || undefined,
        subDepartmentName: subDeptVal || undefined,
        lineName: lineVal || undefined,
        processName: processVal || undefined,
        shift: (w.shiftId ?? 'Shift A') as EmployeeRecord['shift'],
        skillLevel: 'L1',
        operatorLicenseStatus: 'Pending Evaluation',
        status: w.status === 'INACTIVE' ? 'Inactive' : 'Active',
        supervisorName: w.convertedBy ?? 'DOJO System',
        avatarColor: 'bg-navy-800',
        lastUpdated: w.updatedAt.slice(0, 10),
        traineeHistory: {
          batchCode: w.batchNo ?? 'DOJO-LIVE',
          inductionStartDate: joined,
          inductionCompletionDate: converted,
          conversionDate: converted,
          day1To3Score: 0,
          medicalStatus: 'Fit',
          medicalClearedDate: joined,
          approvedByInstructor: w.convertedBy ?? 'DOJO System',
          ojtHoursCompleted: 0,
          ojtHoursRequired: 48,
          remarks: 'Employee record loaded from DOJO 2.0 backend.',
        },
      };
    });
  }, [liveWorkers, roleOptions]);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [shiftFilter, setShiftFilter] = useState('ALL');
  const [skillFilter, setSkillFilter] = useState<'ALL' | SkillLevel>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | EmployeeStatus>(
    'ALL'
  );

  // Sorting & Pagination
  const [sortField, setSortField] = useState<SortField>('employeeId');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [pageSize, setPageSize] = useState(8);
  const [currentPage, setCurrentPage] = useState(1);

  // Drawer & Modal
  const [viewingEmployeeId, setViewingEmployeeId] = useState<string | null>(
    null
  );
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(
    null
  );

  const regionalUnits = useMemo(() => {
    const base = liveHierarchy
      ? liveHierarchy.regionalUnits.map((r) => ({
          id: String(r.id),
          name: r.name,
        }))
      : INITIAL_HIERARCHY_DATA.regionalUnits.map((r) => ({
          id: r.name,
          name: r.name,
        }));
    const seen = new Set(base.map((r) => r.name.toLowerCase()));
    const extra: Array<{ id: string; name: string }> = [];
    for (const emp of employees) {
      const name = emp.regionName?.trim();
      if (name && !seen.has(name.toLowerCase())) {
        seen.add(name.toLowerCase());
        extra.push({ id: name, name });
      }
    }
    return [...base, ...extra];
  }, [liveHierarchy, employees]);

  const plants = useMemo(() => {
    const base = liveHierarchy
      ? liveHierarchy.units.map((u) => ({
          id: String(u.id),
          regionalUnitId: String(u.regionalUnitId),
          name: u.name,
        }))
      : INITIAL_HIERARCHY_DATA.plants.map((p) => {
          const parent = INITIAL_HIERARCHY_DATA.regionalUnits.find(
            (r) => r.id === p.regionalUnitId
          );
          return {
            id: p.name,
            regionalUnitId: parent?.name ?? '',
            name: p.name,
          };
        });
    const seen = new Set(base.map((p) => p.name.toLowerCase()));
    const extra: Array<{ id: string; regionalUnitId: string; name: string }> =
      [];
    for (const emp of employees) {
      const name = emp.plantName?.trim();
      if (name && !seen.has(name.toLowerCase())) {
        seen.add(name.toLowerCase());
        extra.push({
          id: name,
          regionalUnitId: emp.regionName?.trim() ?? '',
          name,
        });
      }
    }
    return [...base, ...extra];
  }, [liveHierarchy, employees]);

  const departments = useMemo(() => {
    const base = liveHierarchy
      ? liveHierarchy.departments.map((d) => ({
          id: String(d.id),
          plantId: String(d.unitId),
          name: d.name,
        }))
      : INITIAL_HIERARCHY_DATA.departments.map((d) => {
          const parent = INITIAL_HIERARCHY_DATA.plants.find(
            (p) => p.id === d.plantId
          );
          return {
            id: d.name,
            plantId: parent?.name ?? '',
            name: d.name,
          };
        });
    const seen = new Set(base.map((d) => d.name.toLowerCase()));
    const extra: Array<{ id: string; plantId: string; name: string }> = [];
    for (const emp of employees) {
      const name = emp.departmentName?.trim();
      if (name && !seen.has(name.toLowerCase())) {
        seen.add(name.toLowerCase());
        extra.push({
          id: name,
          plantId: emp.plantName?.trim() ?? '',
          name,
        });
      }
    }
    return [...base, ...extra];
  }, [liveHierarchy, employees]);

  const subDepartments = useMemo(
    () =>
      liveHierarchy
        ? liveHierarchy.subDepartments.map((s) => ({
            id: String(s.id),
            departmentId: String(s.departmentId),
            name: s.name,
          }))
        : INITIAL_HIERARCHY_DATA.subDepartments.map((s) => ({
            id: s.name,
            departmentId:
              INITIAL_HIERARCHY_DATA.departments.find(
                (d) => d.id === s.departmentId
              )?.name ?? '',
            name: s.name,
          })),
    [liveHierarchy]
  );

  const lines = useMemo(
    () =>
      liveHierarchy
        ? liveHierarchy.lines.map((l) => ({
            id: String(l.id),
            name: l.name,
          }))
        : INITIAL_HIERARCHY_DATA.lines.map((l) => ({
            id: l.name,
            name: l.name,
          })),
    [liveHierarchy]
  );

  const processes = useMemo(
    () =>
      liveHierarchy
        ? liveHierarchy.processes.map((p) => ({
            id: String(p.id),
            name: p.name,
          }))
        : INITIAL_HIERARCHY_DATA.processes.map((p) => ({
            id: p.name,
            name: p.name,
          })),
    [liveHierarchy]
  );

  const lookups: HierarchyLookupMaps = useMemo(
    () => ({
      regionMap: new Map(regionalUnits.map((r) => [r.id, r.name])),
      plantMap: new Map(plants.map((p) => [p.id, p.name])),
      deptMap: new Map(departments.map((d) => [d.id, d.name])),
      subDeptMap: new Map(subDepartments.map((s) => [s.id, s.name])),
      lineMap: new Map(lines.map((l) => [l.id, l.name])),
      processMap: new Map(processes.map((pr) => [pr.id, pr.name])),
    }),
    [regionalUnits, plants, departments, subDepartments, lines, processes]
  );

  const plantFilterOptions = useMemo(
    () =>
      regionFilter === 'ALL'
        ? plants
        : plants.filter((p) => p.regionalUnitId === regionFilter),
    [plants, regionFilter]
  );

  const departmentFilterOptions = useMemo(() => {
    if (plantFilter !== 'ALL') {
      return departments.filter((d) => d.plantId === plantFilter);
    }
    const allowedPlantIds = new Set(plantFilterOptions.map((p) => p.id));
    return departments.filter((d) => allowedPlantIds.has(d.plantId));
  }, [departments, plantFilter, plantFilterOptions]);

  const filterRoleOptions = useMemo(() => {
    const seen = new Set(roleOptions.map((r) => r.value.toLowerCase()));
    const merged = [...roleOptions];
    for (const emp of employees) {
      const r = emp.role?.trim();
      if (r && !seen.has(r.toLowerCase())) {
        seen.add(r.toLowerCase());
        merged.push({ value: r, label: r });
      }
    }
    return merged;
  }, [roleOptions, employees]);

  const processedEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const normalizeShift = (s: string) => s.replace(/^Shift\s+/i, '');

    const filtered = employees.filter((emp) => {
      if (
        roleFilter !== 'ALL' &&
        (emp.role ?? '').toLowerCase() !== roleFilter.toLowerCase()
      ) {
        return false;
      }
      if (regionFilter !== 'ALL' && emp.regionalUnitId !== regionFilter)
        return false;
      if (plantFilter !== 'ALL' && emp.plantId !== plantFilter) return false;
      if (departmentFilter !== 'ALL' && emp.departmentId !== departmentFilter)
        return false;
      if (shiftFilter !== 'ALL' && normalizeShift(emp.shift) !== shiftFilter)
        return false;
      if (skillFilter !== 'ALL' && emp.skillLevel !== skillFilter) return false;
      if (statusFilter !== 'ALL' && emp.status !== statusFilter) return false;

      if (q) {
        const plantName = (
          lookups.plantMap.get(emp.plantId) ??
          emp.plantName ??
          ''
        ).toLowerCase();
        const deptName = (
          lookups.deptMap.get(emp.departmentId) ??
          emp.departmentName ??
          ''
        ).toLowerCase();
        const lineName = (
          lookups.lineMap.get(emp.lineId) ??
          emp.lineName ??
          ''
        ).toLowerCase();
        const procName = (
          lookups.processMap.get(emp.processId) ??
          emp.processName ??
          ''
        ).toLowerCase();

        const matches =
          emp.fullName.toLowerCase().includes(q) ||
          emp.employeeId.toLowerCase().includes(q) ||
          (emp.role ?? '').toLowerCase().includes(q) ||
          plantName.includes(q) ||
          deptName.includes(q) ||
          lineName.includes(q) ||
          procName.includes(q);
        if (!matches) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      const valA = (a[sortField] ?? '').toLowerCase();
      const valB = (b[sortField] ?? '').toLowerCase();
      const cmp = valA.localeCompare(valB);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    employees,
    searchQuery,
    roleFilter,
    regionFilter,
    plantFilter,
    departmentFilter,
    shiftFilter,
    skillFilter,
    statusFilter,
    sortField,
    sortDir,
    lookups,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(processedEmployees.length / pageSize)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedEmployees = processedEmployees.slice(
    startIdx,
    startIdx + pageSize
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    roleFilter !== 'ALL' ||
    regionFilter !== 'ALL' ||
    plantFilter !== 'ALL' ||
    departmentFilter !== 'ALL' ||
    shiftFilter !== 'ALL' ||
    skillFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setRoleFilter('ALL');
    setRegionFilter('ALL');
    setPlantFilter('ALL');
    setDepartmentFilter('ALL');
    setShiftFilter('ALL');
    setSkillFilter('ALL');
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  const handleRoleChange = async (emp: EmployeeRecord, nextRole: string) => {
    if ((emp.role ?? '') === nextRole) return;
    setUpdatingRoleId(emp.id);
    try {
      const updated = await workersService.updateWorker(emp.id, {
        role: nextRole,
      });
      setLiveWorkers((prev) =>
        prev.map((w) => (w.id === updated.id ? updated : w))
      );
      toast.success(`${emp.fullName} role updated to "${nextRole}".`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update user role.'
      );
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleSaveEmployee = async (updated: EmployeeRecord) => {
    const nameParts = updated.fullName.trim().split(/\s+/).filter(Boolean);
    const regionVal =
      lookups.regionMap.get(updated.regionalUnitId) ??
      (updated.regionName || updated.regionalUnitId || null);
    const plantVal =
      lookups.plantMap.get(updated.plantId) ??
      (updated.plantName || updated.plantId || null);
    const deptVal =
      lookups.deptMap.get(updated.departmentId) ??
      (updated.departmentName || updated.departmentId || null);
    const subDeptVal =
      lookups.subDeptMap.get(updated.subDepartmentId) ??
      (updated.subDepartmentName || updated.subDepartmentId || null);
    const lineVal =
      lookups.lineMap.get(updated.lineId) ??
      (updated.lineName || updated.lineId || null);
    const processVal =
      lookups.processMap.get(updated.processId) ??
      (updated.processName || updated.processId || null);

    await workersService.replaceEmployee(updated.id, {
      firstName: nameParts[0] || updated.fullName,
      middleName:
        nameParts.length > 2 ? nameParts.slice(1, -1).join(' ') : null,
      lastName: nameParts.length > 1 ? nameParts[nameParts.length - 1] : null,
      fullName: updated.fullName,
      email: updated.email.trim() || null,
      role: updated.role ?? null,
      primaryContact: updated.mobileNumber,
      region: regionVal,
      plant: plantVal,
      departmentCode: deptVal,
      subDepartmentCode: subDeptVal,
      line: lineVal,
      process: processVal,
      shiftId: updated.shift,
      status: updated.status === 'Inactive' ? 'INACTIVE' : 'EMPLOYEE',
      isActive: updated.status !== 'Inactive',
    });
    await loadData();
    toast.success(`Updated user record for ${updated.fullName}.`);
  };

  const handleConfirmDelete = async () => {
    if (!deletingEmployee) return;
    setIsDeleting(true);
    try {
      const res = await workersService.removeWorker(deletingEmployee.id);
      if (viewingEmployeeId === deletingEmployee.id) {
        setViewingEmployeeId(null);
      }
      if (editingEmployeeId === deletingEmployee.id) {
        setEditingEmployeeId(null);
      }
      setDeletingEmployee(null);
      await loadData();
      toast.success(
        res.message ||
          `User ${deletingEmployee.fullName} has been deactivated.`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to delete user.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleQuickStatusChange = async (
    emp: EmployeeRecord,
    nextStatus: EmployeeStatus
  ) => {
    if (emp.status === nextStatus) return;
    try {
      await workersService.updateWorker(emp.id, {
        status: nextStatus === 'Inactive' ? 'INACTIVE' : 'EMPLOYEE',
        isActive: nextStatus !== 'Inactive',
      });
      await loadData();
      toast.info(`${emp.fullName} status updated to "${nextStatus}".`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update status.'
      );
    }
  };

  const handleExportUsers = () => {
    if (processedEmployees.length === 0) {
      toast.warning('No users match the current filters.');
      return;
    }

    const headers = [
      'Role',
      'Employee ID',
      'Employee Name',
      'Joining Date',
      'Regional Unit',
      'Plant',
      'Department',
      'Sub-department',
      'Line',
      'Process',
      'Shift',
      'Skill Level',
      'Employee Status',
    ];
    const rows = processedEmployees.map((emp) => [
      emp.role ?? '',
      emp.employeeId,
      emp.fullName,
      emp.joiningDate,
      lookups.regionMap.get(emp.regionalUnitId) ?? emp.regionName ?? '',
      lookups.plantMap.get(emp.plantId) ?? emp.plantName ?? '',
      lookups.deptMap.get(emp.departmentId) ?? emp.departmentName ?? '',
      lookups.subDeptMap.get(emp.subDepartmentId) ??
        emp.subDepartmentName ??
        '',
      lookups.lineMap.get(emp.lineId) ?? emp.lineName ?? '',
      lookups.processMap.get(emp.processId) ?? emp.processName ?? '',
      emp.shift,
      emp.skillLevel,
      emp.status,
    ]);

    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `DOJO-Users-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${processedEmployees.length} user record(s) to CSV.`);
  };

  const viewingEmployee =
    employees.find((e) => e.id === viewingEmployeeId) ?? null;
  const editingEmployee =
    employees.find((e) => e.id === editingEmployeeId) ?? null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="User Management"
        showBreadcrumbs
        breadcrumbs={[
          { label: 'LC', path: '/lc/overview' },
          { label: 'User Management' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={handleExportUsers}
            >
              Export Users
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<UserPlus className="h-3.5 w-3.5" />}
              onClick={() => setAddModalOpen(true)}
            >
              Add User
            </Button>
          </div>
        }
      />

      {/* Unified Filter Panel Card */}
      <FilterPanelCard title="User Management">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search Name, Emp ID, Role..."
            aria-label="Search users"
            className="h-7.5 w-48 rounded-full border border-slate-200 bg-slate-50/80 pl-7 pr-2.5 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by Role"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Roles</option>
          {filterRoleOptions.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Regional Unit"
          value={regionFilter}
          onChange={(e) => {
            setRegionFilter(e.target.value);
            setPlantFilter('ALL');
            setDepartmentFilter('ALL');
            setCurrentPage(1);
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
            setDepartmentFilter('ALL');
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Plants</option>
          {plantFilterOptions.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Department"
          disabled={plantFilter === 'ALL'}
          value={departmentFilter}
          onChange={(e) => {
            setDepartmentFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75"
        >
          <option value="ALL">All Departments</option>
          {departmentFilterOptions.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Shift"
          value={shiftFilter}
          onChange={(e) => {
            setShiftFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Shifts</option>
          <option value="A">A</option>
          <option value="General">General</option>
          <option value="B">B</option>
          <option value="C">C</option>
        </select>

        <select
          aria-label="Filter by Skill Level"
          value={skillFilter}
          onChange={(e) => {
            setSkillFilter(e.target.value as 'ALL' | SkillLevel);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Skills</option>
          {SKILL_LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              Skill {lvl}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Employee Status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'ALL' | EmployeeStatus);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {EMPLOYEE_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            title="Reset filters"
            className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-navy-900"
          >
            <RotateCcw className="h-3 w-3" />
            Clear
          </button>
        )}
      </FilterPanelCard>

      {/* Error Banner */}
      {loadError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{loadError}</span>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void loadData()}
          >
            Retry
          </Button>
        </div>
      )}

      {/* User & Plant Role Directory Table */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-navy-900">
              Plant Users &amp; Role Assignment Directory
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {processedEmployees.length} record
              {processedEmployees.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1480px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('role')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                  >
                    <span>Role</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('employeeId')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                  >
                    <span>Employee ID</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('fullName')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                  >
                    <span>Employee Name</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('joiningDate')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                  >
                    <span>Joining Date</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">Regional Unit</th>
                <th className="px-4 py-3">Plant</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Sub-department</th>
                <th className="px-4 py-3">Line</th>
                <th className="px-4 py-3">Process</th>
                <th className="px-4 py-3">Shift</th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('skillLevel')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                  >
                    <span>Skill Level</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">Employee Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={14}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    <div className="inline-flex items-center gap-2 text-xs font-medium text-navy-900">
                      <Loader2 className="h-4 w-4 animate-spin text-brand-600" />
                      <span>Loading users...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedEmployees.length === 0 ? (
                <tr>
                  <td
                    colSpan={14}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    <p className="text-sm font-semibold text-navy-900">
                      No users found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try clearing or adjusting your search and filter criteria.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedEmployees.map((emp) => {
                  const currentRole = emp.role ?? roleOptions[0]?.value ?? 'Operator';
                  const hasRoleInList = roleOptions.some(
                    (opt) => opt.value === currentRole
                  );
                  const isUpdatingRole = updatingRoleId === emp.id;

                  return (
                    <tr
                      key={emp.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="inline-flex items-center gap-1.5">
                          <select
                            aria-label={`Plant role for ${emp.fullName}`}
                            value={currentRole}
                            disabled={isUpdatingRole}
                            onChange={(e) =>
                              void handleRoleChange(emp, e.target.value)
                            }
                            className="h-8 min-w-[165px] cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-navy-900 shadow-2xs transition-colors hover:border-slate-300 focus:border-navy-700 focus:outline-none disabled:cursor-wait disabled:opacity-60"
                          >
                            {!hasRoleInList && (
                              <option value={currentRole}>{currentRole}</option>
                            )}
                            {roleOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          {isUpdatingRole && (
                            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-brand-600" />
                          )}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold text-navy-900">
                        {emp.employeeId}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={cn(
                              'flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white',
                              emp.avatarColor
                            )}
                          >
                            {getEmployeeInitials(emp.fullName)}
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setViewingEmployeeId(emp.id)}
                              className="cursor-pointer font-semibold text-navy-900 hover:text-brand-600 hover:underline"
                            >
                              {emp.fullName}
                            </button>
                            <p className="text-[11px] text-slate-400">
                              {emp.operatorLicenseStatus === 'Certified'
                                ? 'Licensed Operator'
                                : `License: ${emp.operatorLicenseStatus}`}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-600">
                        {emp.joiningDate}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {lookups.regionMap.get(emp.regionalUnitId) ??
                          emp.regionName ??
                          '—'}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-medium text-navy-900">
                        {lookups.plantMap.get(emp.plantId) ??
                          emp.plantName ??
                          '—'}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {lookups.deptMap.get(emp.departmentId) ??
                          emp.departmentName ??
                          '—'}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {lookups.subDeptMap.get(emp.subDepartmentId) ??
                          emp.subDepartmentName ??
                          '—'}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {lookups.lineMap.get(emp.lineId) ?? emp.lineName ?? '—'}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {lookups.processMap.get(emp.processId) ??
                          emp.processName ??
                          '—'}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                        {emp.shift}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                            SKILL_BADGE[emp.skillLevel]
                          )}
                        >
                          {emp.skillLevel}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                            STATUS_BADGE[emp.status]
                          )}
                        >
                          {emp.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingEmployeeId(emp.id)}
                            title="View user profile"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900"
                          >
                            <Eye className="h-3 w-3" />
                            <span>View</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditingEmployeeId(emp.id)}
                            title="Edit user record"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </button>

                          <DropdownMenu.Root>
                            <DropdownMenu.Trigger asChild>
                              <button
                                type="button"
                                aria-label={`More options for ${emp.fullName}`}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900"
                              >
                                <MoreHorizontal className="h-3.5 w-3.5" />
                              </button>
                            </DropdownMenu.Trigger>

                            <DropdownMenu.Portal>
                              <DropdownMenu.Content
                                align="end"
                                sideOffset={6}
                                className="z-50 min-w-[180px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
                              >
                                <DropdownMenu.Item
                                  onSelect={() => setViewingEmployeeId(emp.id)}
                                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none hover:bg-slate-100 hover:text-navy-900"
                                >
                                  <ClipboardList className="h-3.5 w-3.5 text-slate-400" />
                                  <span>View Training Record</span>
                                </DropdownMenu.Item>

                                <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />

                                <DropdownMenu.Label className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Update Status
                                </DropdownMenu.Label>

                                <DropdownMenu.Item
                                  onSelect={() =>
                                    void handleQuickStatusChange(emp, 'Active')
                                  }
                                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-emerald-700 outline-none hover:bg-emerald-50"
                                >
                                  <UserCheck className="h-3.5 w-3.5" />
                                  <span>Set Active</span>
                                </DropdownMenu.Item>

                                <DropdownMenu.Item
                                  onSelect={() =>
                                    void handleQuickStatusChange(
                                      emp,
                                      'Under OJT'
                                    )
                                  }
                                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-blue-700 outline-none hover:bg-blue-50"
                                >
                                  <ClipboardList className="h-3.5 w-3.5" />
                                  <span>Set Under OJT</span>
                                </DropdownMenu.Item>

                                <DropdownMenu.Item
                                  onSelect={() =>
                                    void handleQuickStatusChange(emp, 'On Hold')
                                  }
                                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-amber-700 outline-none hover:bg-amber-50"
                                >
                                  <PauseCircle className="h-3.5 w-3.5" />
                                  <span>Place On Hold</span>
                                </DropdownMenu.Item>

                                <DropdownMenu.Item
                                  onSelect={() =>
                                    void handleQuickStatusChange(
                                      emp,
                                      'Inactive'
                                    )
                                  }
                                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 outline-none hover:bg-slate-100"
                                >
                                  <UserMinus className="h-3.5 w-3.5" />
                                  <span>Mark Inactive</span>
                                </DropdownMenu.Item>

                                <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />

                                <DropdownMenu.Item
                                  onSelect={() => setDeletingEmployee(emp)}
                                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 outline-none hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Delete User</span>
                                </DropdownMenu.Item>
                              </DropdownMenu.Content>
                            </DropdownMenu.Portal>
                          </DropdownMenu.Root>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>
              Showing{' '}
              <strong className="text-navy-900">
                {processedEmployees.length === 0 ? 0 : startIdx + 1}
              </strong>{' '}
              –{' '}
              <strong className="text-navy-900">
                {Math.min(startIdx + pageSize, processedEmployees.length)}
              </strong>{' '}
              of{' '}
              <strong className="text-navy-900">
                {processedEmployees.length}
              </strong>{' '}
              users
            </span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-navy-700 focus:outline-none"
            >
              {[8, 12, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 font-semibold text-navy-900">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Employee / User Profile Drawer */}
      <EmployeeProfileDrawer
        employee={viewingEmployee}
        open={Boolean(viewingEmployee)}
        onOpenChange={(open) => {
          if (!open) setViewingEmployeeId(null);
        }}
        lookups={lookups}
        onEdit={(emp) => setEditingEmployeeId(emp.id)}
        onDelete={(emp) => setDeletingEmployee(emp)}
      />

      {/* Add User Modal */}
      <AddEmployeeModal
        open={addModalOpen}
        onOpenChange={setAddModalOpen}
        hierarchy={liveHierarchy}
        onCreated={async () => {
          await loadData();
        }}
      />

      {/* Edit User Modal */}
      <EmployeeEditModal
        employee={editingEmployee}
        open={Boolean(editingEmployee)}
        onOpenChange={(open) => {
          if (!open) setEditingEmployeeId(null);
        }}
        hierarchy={liveHierarchy}
        onSave={handleSaveEmployee}
      />

      {/* Delete / Soft-Deactivate Confirmation Modal */}
      <Dialog.Root
        open={Boolean(deletingEmployee)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingEmployee(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/45 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[95vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div>
                  <Dialog.Title className="text-base font-bold text-navy-900">
                    Delete User
                  </Dialog.Title>
                  <Dialog.Description className="text-xs text-slate-500">
                    This will deactivate the user record in the backend
                    directory.
                  </Dialog.Description>
                </div>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  disabled={isDeleting}
                  aria-label="Close modal"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900 disabled:opacity-40"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            {deletingEmployee && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs">
                <p className="font-semibold text-navy-900">
                  {deletingEmployee.fullName}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                  Employee ID: {deletingEmployee.employeeId} • Role:{' '}
                  {deletingEmployee.role}
                </p>
              </div>
            )}

            <div className="mt-5 flex items-center justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={isDeleting}
                onClick={() => setDeletingEmployee(null)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={isDeleting}
                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                onClick={() => void handleConfirmDelete()}
                className="bg-red-600 hover:bg-red-700"
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
