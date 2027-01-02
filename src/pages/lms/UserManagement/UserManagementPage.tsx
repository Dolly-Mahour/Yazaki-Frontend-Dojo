import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { FilterPanelCard } from '../../../components/ui/FilterPanelCard';
import {
  useHierarchyService,
  useRolesService,
  useUsersService,
  type FullHierarchyData,
  type RoleRecord,
  type UserRecord,
} from '../../../services';
import { cn } from '../../../utils/cn';
import { UserDetailsDrawer } from './components/UserDetailsDrawer';
import {
  UserFormModal,
  type UserFormPayload,
} from './components/UserFormModal';
import { AVATAR_COLORS, getInitials, USER_ROLES } from './mockData';
import type { SystemUser, UserAccountStatus, UserRole } from './types';

type SortField = 'fullName' | 'role';

const STATUS_BADGE: Record<UserAccountStatus, string> = {
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Inactive: 'border-slate-200 bg-slate-100 text-slate-600',
  Pending: 'border-orange-200 bg-orange-50 text-orange-700',
};

export function UserManagementPage() {
  const usersService = useUsersService();
  const hierarchyService = useHierarchyService();
  const rolesService = useRolesService();

  const [rawUsers, setRawUsers] = useState<UserRecord[]>([]);
  const [rbacRoles, setRbacRoles] = useState<RoleRecord[]>([]);
  const [hierarchy, setHierarchy] = useState<FullHierarchyData>({
    regionalUnits: [],
    units: [],
    departments: [],
    subDepartments: [],
    ycCategories: [],
    customers: [],
    lines: [],
    processes: [],
  });

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | UserAccountStatus>(
    'ALL'
  );

  // Sorting & Pagination
  const [sortField, setSortField] = useState<SortField>('fullName');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Drawers
  const [detailsUserId, setDetailsUserId] = useState<string | null>(null);
  const [formModal, setFormModal] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    editingUser: SystemUser | null;
  }>({
    open: false,
    mode: 'create',
    editingUser: null,
  });

  const loadUsersAndHierarchy = useCallback(async () => {
    try {
      const [usersData, hierarchyData, rolesData] = await Promise.all([
        usersService.getAll().catch(() => [] as UserRecord[]),
        hierarchyService.getFullHierarchy().catch(() => ({
          regionalUnits: [],
          units: [],
          departments: [],
          subDepartments: [],
          ycCategories: [],
          customers: [],
          lines: [],
          processes: [],
        })),
        rolesService.getRoles().catch(() => ({ items: [] as RoleRecord[], total: 0, totalPermissions: 0 })),
      ]);
      setRawUsers(usersData);
      setHierarchy(hierarchyData);
      setRbacRoles(rolesData.items);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to load users.'
      );
    }
  }, [usersService, hierarchyService, rolesService]);

  const roleFilterOptions = useMemo(() => {
    if (rbacRoles.length > 0) {
      return rbacRoles.map((r) => r.name);
    }
    return [...USER_ROLES];
  }, [rbacRoles]);

  useEffect(() => {
    void loadUsersAndHierarchy();
  }, [loadUsersAndHierarchy]);

  const regionalUnits = useMemo(
    () => hierarchy.regionalUnits.map((r) => ({ id: String(r.id), name: r.name })),
    [hierarchy.regionalUnits]
  );
  const plants = useMemo(
    () =>
      hierarchy.units.map((u) => ({
        id: String(u.id),
        regionalUnitId: String(u.regionalUnitId),
        name: u.name,
      })),
    [hierarchy.units]
  );
  const departments = useMemo(
    () =>
      hierarchy.departments.map((d) => ({
        id: String(d.id),
        plantId: String(d.unitId),
        name: d.name,
      })),
    [hierarchy.departments]
  );

  const users: SystemUser[] = useMemo(() => {
    const regionByName = new Map(regionalUnits.map((r) => [r.name, r.id]));
    const plantByName = new Map(plants.map((p) => [p.name, p.id]));
    const deptByName = new Map(departments.map((d) => [d.name, d.id]));

    return rawUsers.map((u, idx) => {
      const regionalUnitId = u.region ? (regionByName.get(u.region) ?? u.region) : '';
      const plantId = u.plant ? (plantByName.get(u.plant) ?? u.plant) : '';
      const departmentId =
        u.departmentId !== null
          ? String(u.departmentId)
          : u.department
            ? (deptByName.get(u.department) ?? u.department)
            : '';

      return {
        id: String(u.id),
        fullName: u.fullName,
        email: u.email,
        username: u.username,
        mobileNumber: '—',
        employeeId: `USR-${String(u.id).padStart(4, '0')}`,
        role: u.role || rbacRoles[0]?.name || 'Admin',
        roleId: u.roleId,
        regionalUnitId,
        plantId,
        departmentId,
        subDepartmentId: '',
        status: u.status,
        lastLogin: u.lastLoginAt
          ? new Date(u.lastLoginAt).toISOString().slice(0, 16).replace('T', ' ')
          : 'Never',
        createdAt: u.createdAt ? u.createdAt.slice(0, 10) : '',
        avatarColor: AVATAR_COLORS[idx % AVATAR_COLORS.length],
      };
    });
  }, [rawUsers, regionalUnits, plants, departments, rbacRoles]);

  // Lookup helpers
  const regionMap = useMemo(
    () => new Map(regionalUnits.map((r) => [r.id, r.name])),
    [regionalUnits]
  );
  const plantMap = useMemo(
    () => new Map(plants.map((p) => [p.id, p.name])),
    [plants]
  );
  const deptMap = useMemo(
    () => new Map(departments.map((d) => [d.id, d.name])),
    [departments]
  );

  // Cascading Filter Options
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

  // Filtered + Sorted Users
  const processedUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (regionFilter !== 'ALL' && u.regionalUnitId !== regionFilter)
        return false;
      if (plantFilter !== 'ALL' && u.plantId !== plantFilter) return false;
      if (departmentFilter !== 'ALL' && u.departmentId !== departmentFilter)
        return false;
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (
        q &&
        !u.fullName.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !u.employeeId.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const valA = a[sortField].toLowerCase();
      const valB = b[sortField].toLowerCase();
      const cmp = valA.localeCompare(valB);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    users,
    searchQuery,
    roleFilter,
    regionFilter,
    plantFilter,
    departmentFilter,
    statusFilter,
    sortField,
    sortDir,
  ]);

  const totalPages = Math.max(1, Math.ceil(processedUsers.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedUsers = processedUsers.slice(startIdx, startIdx + pageSize);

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
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  const handleExportUsers = () => {
    if (processedUsers.length === 0) {
      toast.warning('No users to export with the current filters.');
      return;
    }

    const headers = [
      'Full Name',
      'Email',
      'Employee ID',
      'Role',
      'Regional Unit',
      'Plant',
      'Department',
      'Status',
      'Last Login',
    ];
    const rows = processedUsers.map((u) => [
      u.fullName,
      u.email,
      u.employeeId,
      u.role,
      regionMap.get(u.regionalUnitId) ?? '',
      plantMap.get(u.plantId) ?? '',
      deptMap.get(u.departmentId) ?? '',
      u.status,
      u.lastLogin,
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
    toast.success(`Exported ${processedUsers.length} user record(s) to CSV.`);
  };

  const handleFormSubmit = async (payload: UserFormPayload) => {
    const regionName = regionMap.get(payload.regionalUnitId) ?? (payload.regionalUnitId || null);
    const plantName = plantMap.get(payload.plantId) ?? (payload.plantId || null);
    const deptName = deptMap.get(payload.departmentId) ?? (payload.departmentId || null);
    const numericDeptId =
      payload.departmentId && !Number.isNaN(Number(payload.departmentId))
        ? Number(payload.departmentId)
        : null;

    try {
      if (payload.mode === 'create') {
        const created = await usersService.create({
          email: payload.email,
          username: payload.username,
          password: payload.password ?? 'Welcome@123',
          fullName: payload.fullName,
          role: payload.role,
          roleId: payload.roleId,
          departmentId: numericDeptId,
          department: deptName,
          region: regionName,
          plant: plantName,
          status: payload.status,
        });
        setRawUsers((prev) => [created, ...prev]);
        toast.success(`User account created for ${payload.fullName}`);
        return;
      }

      if (!payload.id) return;
      const updated = await usersService.update(Number(payload.id), {
        email: payload.email,
        username: payload.username,
        ...(payload.password ? { password: payload.password } : {}),
        fullName: payload.fullName,
        role: payload.role,
        roleId: payload.roleId,
        departmentId: numericDeptId,
        department: deptName,
        region: regionName,
        plant: plantName,
        status: payload.status,
      });
      setRawUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? updated : u))
      );
      toast.success(`Updated user account for ${payload.fullName}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to save user account.'
      );
    }
  };

  const handleToggleUserStatus = async (user: SystemUser) => {
    const raw = rawUsers.find((r) => String(r.id) === user.id);
    if (!raw) return;

    const nextStatus: UserAccountStatus =
      user.status === 'Active' ? 'Inactive' : 'Active';

    try {
      const updated = await usersService.update(raw.id, {
        email: raw.email,
        username: raw.username,
        fullName: raw.fullName,
        role: raw.role,
        roleId: raw.roleId,
        departmentId: raw.departmentId,
        department: raw.department,
        region: raw.region,
        plant: raw.plant,
        status: nextStatus,
      });
      setRawUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? updated : u))
      );
      toast.info(
        `${user.fullName} account ${nextStatus === 'Active' ? 'activated' : 'deactivated'}.`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update user status.'
      );
    }
  };

  const handleDeleteUser = async (user: SystemUser) => {
    try {
      await usersService.remove(Number(user.id));
      setRawUsers((prev) => prev.filter((u) => String(u.id) !== user.id));
      toast.info(`Deleted user ${user.fullName}.`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to delete user.'
      );
    }
  };

  const detailsUser = users.find((u) => u.id === detailsUserId) ?? null;

  return (
    <div className="space-y-6">
      {/* 2. Page Header */}
      <PageHeader
        title="User Management"
        // description="Manage system users, roles and organizational access."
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
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() =>
                setFormModal({
                  open: true,
                  mode: 'create',
                  editingUser: null,
                })
              }
            >
              Add User
            </Button>
          </div>
        }
      />

      {/* Unified Filter Panel Card (Above KPIs so KPIs update dynamically) */}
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
            placeholder="Search name, email, Emp ID..."
            aria-label="Search users"
            className="h-7.5 w-48 rounded-full border border-slate-200 bg-slate-50/80 pl-7 pr-2.5 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by Role"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as 'ALL' | UserRole);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Roles</option>
          {roleFilterOptions.map((r) => (
            <option key={r} value={r}>
              {r}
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
          aria-label="Filter by Status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'ALL' | UserAccountStatus);
            setCurrentPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50/80 px-2.5 text-[11px] font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Pending">Pending</option>
        </select>

        <button
          type="button"
          onClick={handleResetFilters}
          title="Reset Filters"
          aria-label="Reset Filters"
          className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-navy-900"
        >
          <RotateCcw className="h-3 w-3" />
          Clear
        </button>
      </FilterPanelCard>

      {/* 3. User List Table */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1060px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleSort('fullName')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                  >
                    <span>User</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Employee ID</th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleSort('role')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-navy-900"
                  >
                    <span>Role</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3.5">Regional Unit</th>
                <th className="px-4 py-3.5">Plant</th>
                <th className="px-4 py-3.5">Department</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-12 text-center text-xs text-slate-500"
                  >
                    No users match the selected search or filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => setDetailsUserId(u.id)}
                    className="cursor-pointer transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            'flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white',
                            u.avatarColor
                          )}
                        >
                          {getInitials(u.fullName)}
                        </div>
                        <span className="font-bold text-navy-900">
                          {u.fullName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-navy-900">
                      {u.employeeId}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-navy-900">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {regionMap.get(u.regionalUnitId) ?? '—'}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {plantMap.get(u.plantId) ?? '—'}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {deptMap.get(u.departmentId) ?? '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                          STATUS_BADGE[u.status]
                        )}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          title="View Details"
                          aria-label={`View ${u.fullName}`}
                          onClick={() => setDetailsUserId(u.id)}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Edit User"
                          aria-label={`Edit ${u.fullName}`}
                          onClick={() =>
                            setFormModal({
                              open: true,
                              mode: 'edit',
                              editingUser: u,
                            })
                          }
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title={
                            u.status === 'Active' ? 'Deactivate' : 'Activate'
                          }
                          aria-label={`${u.status === 'Active' ? 'Deactivate' : 'Activate'} ${u.fullName}`}
                          onClick={() => void handleToggleUserStatus(u)}
                          className={cn(
                            'inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors',
                            u.status === 'Active'
                              ? 'text-slate-400 hover:bg-red-50 hover:text-red-600'
                              : 'text-slate-400 hover:bg-emerald-50 hover:text-emerald-600'
                          )}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete User"
                          aria-label={`Delete ${u.fullName}`}
                          onClick={() => void handleDeleteUser(u)}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span>
              Showing{' '}
              <strong className="text-navy-900">
                {processedUsers.length === 0 ? 0 : startIdx + 1}
              </strong>{' '}
              to{' '}
              <strong className="text-navy-900">
                {Math.min(startIdx + pageSize, processedUsers.length)}
              </strong>{' '}
              of{' '}
              <strong className="text-navy-900">{processedUsers.length}</strong>{' '}
              users
            </span>

            <select
              aria-label="Users per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-navy-900"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>
            <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#d1151a] px-2.5 text-xs font-bold text-white shadow-xs">
              {safePage}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Create / Edit User Modal */}
      <UserFormModal
        open={formModal.open}
        onOpenChange={(open) => setFormModal((prev) => ({ ...prev, open }))}
        mode={formModal.mode}
        editingUser={formModal.editingUser}
        roles={rbacRoles}
        onSubmit={handleFormSubmit}
      />

      {/* View User Details Right-Side Drawer */}
      <UserDetailsDrawer
        user={detailsUser}
        roles={rbacRoles}
        open={Boolean(detailsUser)}
        onOpenChange={(open) => {
          if (!open) setDetailsUserId(null);
        }}
        onEdit={(u) =>
          setFormModal({ open: true, mode: 'edit', editingUser: u })
        }
        onToggleStatus={handleToggleUserStatus}
      />
    </div>
  );
}
