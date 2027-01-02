import * as Dialog from '@radix-ui/react-dialog';
import {
  Activity,
  Check,
  CheckCircle2,
  Download,
  Eye,
  GraduationCap,
  Pencil,
  Plus,
  Save,
  Search,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { useRolesService, type RoleRecord } from '../../../services';
import { cn } from '../../../utils/cn';
import {
  AddRoleModal,
  type RoleFormPayload,
} from './components/AddRoleModal';
import type {
  PermissionActionKind,
  PortalPermissionConfig,
  RbacPortalId,
  RoleConfig,
  RoleGroup,
} from './types';

const EXCLUDED_ROLE_IDENTIFIERS = new Set(['OPERATOR', 'TRAINEE']);

function isExcludedRole(role: RoleRecord): boolean {
  const code = (role.code ?? '').trim().toUpperCase();
  const name = (role.name ?? '').trim().toUpperCase();
  return (
    EXCLUDED_ROLE_IDENTIFIERS.has(code) || EXCLUDED_ROLE_IDENTIFIERS.has(name)
  );
}

function mapRoleRecord(r: RoleRecord): RoleConfig {
  return {
    id: String(r.id),
    code: r.code,
    name: r.name,
    group: r.group,
    description: r.description,
    isSystem: r.isSystem,
    isActive: r.isActive,
    userCount: r.userCount,
    visiblePortals: {
      lms: Boolean(r.visiblePortals.lms),
      manpower: Boolean(r.visiblePortals.manpower),
      defects: Boolean(r.visiblePortals.defects),
    },
    enabledPermissions: [...r.enabledPermissions],
  };
}

type RoleFilterTab = 'all' | RoleGroup;
type PortalFilterTab = 'all' | RbacPortalId;

const PORTAL_ICON_MAP: Record<RbacPortalId, typeof GraduationCap> = {
  lms: GraduationCap,
  manpower: Users,
  defects: Activity,
};

function getActionIcon(kind: PermissionActionKind) {
  switch (kind) {
    case 'view':
      return Eye;
    case 'create':
      return Plus;
    case 'export':
      return Download;
    case 'update':
      return Pencil;
    case 'approve':
      return CheckCircle2;
    case 'delete':
      return Trash2;
  }
}

function getActionActiveClasses(kind: PermissionActionKind): {
  card: string;
  label: string;
} {
  switch (kind) {
    case 'view':
      return {
        card: 'border-brand-200/85 bg-brand-50/45 hover:bg-brand-50/70',
        label: 'text-brand-700',
      };
    case 'create':
    case 'export':
      return {
        card: 'border-emerald-200/90 bg-emerald-50/55 hover:bg-emerald-50/80',
        label: 'text-emerald-700',
      };
    case 'update':
      return {
        card: 'border-amber-200/90 bg-amber-50/55 hover:bg-amber-50/80',
        label: 'text-amber-800',
      };
    case 'approve':
      return {
        card: 'border-indigo-200/90 bg-indigo-50/55 hover:bg-indigo-50/80',
        label: 'text-indigo-700',
      };
    case 'delete':
      return {
        card: 'border-rose-200/90 bg-rose-50/60 hover:bg-rose-50/85',
        label: 'text-rose-700',
      };
  }
}

export function RolesPermissionsPage() {
  const rolesService = useRolesService();

  const [catalogPortals, setCatalogPortals] = useState<
    PortalPermissionConfig[]
  >([]);
  const [savedRoles, setSavedRoles] = useState<RoleConfig[]>([]);
  const [roles, setRoles] = useState<RoleConfig[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<RoleFilterTab>('all');
  const [portalFilter, setPortalFilter] = useState<PortalFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleConfig | null>(null);
  const [deletingRole, setDeletingRole] = useState<RoleConfig | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadRbacData = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const [catalogRes, rolesRes] = await Promise.all([
        rolesService.getPermissionsCatalog(),
        rolesService.getRoles(),
      ]);

      setCatalogPortals(catalogRes.portals);

      const mappedRoles = rolesRes.items
        .filter((r) => !isExcludedRole(r))
        .map(mapRoleRecord);
      setSavedRoles(mappedRoles);
      setRoles(mappedRoles);
      setSelectedRoleId((prev) =>
        mappedRoles.some((r) => r.id === prev)
          ? prev
          : (mappedRoles[0]?.id ?? '')
      );
      setHasUnsavedChanges(false);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to load roles and permissions.';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }, [rolesService]);

  useEffect(() => {
    void loadRbacData();
  }, [loadRbacData]);

  const handleSelectRole = useCallback(
    async (roleId: string) => {
      if (roleId === selectedRoleId) return;
      // Revert any unsaved local edits from the previously selected role
      if (hasUnsavedChanges) {
        setRoles(savedRoles);
        setHasUnsavedChanges(false);
      }
      setSelectedRoleId(roleId);

      try {
        const fresh = mapRoleRecord(await rolesService.getRoleById(roleId));
        setSavedRoles((prev) =>
          prev.map((r) => (r.id === fresh.id ? fresh : r))
        );
        setRoles((prev) => prev.map((r) => (r.id === fresh.id ? fresh : r)));
      } catch {
        // Keep already-loaded role data if single-role refresh fails
      }
    },
    [selectedRoleId, hasUnsavedChanges, savedRoles, rolesService]
  );

  const allPermissionIds = useMemo(
    () =>
      catalogPortals.flatMap((portal) =>
        portal.pages.flatMap((page) => page.actions.map((a) => a.id))
      ),
    [catalogPortals]
  );

  const totalPermissionCount = allPermissionIds.length;

  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) ?? roles[0] ?? null,
    [roles, selectedRoleId]
  );

  const enabledSet = useMemo(
    () => new Set(selectedRole?.enabledPermissions ?? []),
    [selectedRole?.enabledPermissions]
  );

  const filteredRoles = useMemo(() => {
    if (roleFilter === 'all') return roles;
    return roles.filter((r) => r.group === roleFilter);
  }, [roles, roleFilter]);

  const filteredPortals = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return catalogPortals
      .filter((portal) => {
        if (portalFilter !== 'all' && portal.id !== portalFilter) return false;
        return true;
      })
      .map((portal) => {
        if (!query) return portal;
        const portalMatches =
          portal.name.toLowerCase().includes(query) ||
          portal.description.toLowerCase().includes(query);
        if (portalMatches) return portal;

        const matchingPages = portal.pages
          .map((page) => {
            const pageMatches =
              page.name.toLowerCase().includes(query) ||
              page.route.toLowerCase().includes(query) ||
              page.description.toLowerCase().includes(query);
            if (pageMatches) return page;

            const matchingActions = page.actions.filter(
              (a) =>
                a.label.toLowerCase().includes(query) ||
                a.description.toLowerCase().includes(query)
            );
            if (matchingActions.length > 0) {
              return { ...page, actions: matchingActions };
            }
            return null;
          })
          .filter((p): p is NonNullable<typeof p> => p !== null);

        return { ...portal, pages: matchingPages };
      })
      .filter((portal) => portal.pages.length > 0);
  }, [catalogPortals, portalFilter, searchQuery]);

  const updateSelectedRole = (updater: (role: RoleConfig) => RoleConfig) => {
    if (!selectedRole) return;
    setRoles((prev) =>
      prev.map((r) => (r.id === selectedRole.id ? updater(r) : r))
    );
    setHasUnsavedChanges(true);
  };

  const handleTogglePermission = (permissionId: string) => {
    updateSelectedRole((role) => {
      const next = new Set(role.enabledPermissions);
      if (next.has(permissionId)) {
        next.delete(permissionId);
      } else {
        next.add(permissionId);
      }
      return { ...role, enabledPermissions: Array.from(next) };
    });
  };

  const handleSetPagePermissions = (actionIds: string[], enable: boolean) => {
    updateSelectedRole((role) => {
      const next = new Set(role.enabledPermissions);
      for (const id of actionIds) {
        if (enable) next.add(id);
        else next.delete(id);
      }
      return { ...role, enabledPermissions: Array.from(next) };
    });
  };

  const handleSetPortalPermissions = (
    portalId: RbacPortalId,
    enable: boolean
  ) => {
    const portal = catalogPortals.find((p) => p.id === portalId);
    if (!portal) return;
    const portalActionIds = portal.pages.flatMap((page) =>
      page.actions.map((a) => a.id)
    );
    updateSelectedRole((role) => {
      const next = new Set(role.enabledPermissions);
      for (const id of portalActionIds) {
        if (enable) next.add(id);
        else next.delete(id);
      }
      return { ...role, enabledPermissions: Array.from(next) };
    });
  };

  const handleTogglePortalVisibility = (portalId: RbacPortalId) => {
    updateSelectedRole((role) => ({
      ...role,
      visiblePortals: {
        ...role.visiblePortals,
        [portalId]: !role.visiblePortals[portalId],
      },
    }));
  };

  const handleSelectAllForRole = () => {
    const targetIds =
      portalFilter === 'all'
        ? allPermissionIds
        : (catalogPortals
            .find((p) => p.id === portalFilter)
            ?.pages.flatMap((page) => page.actions.map((a) => a.id)) ?? []);

    updateSelectedRole((role) => {
      const next = new Set(role.enabledPermissions);
      for (const id of targetIds) next.add(id);
      return { ...role, enabledPermissions: Array.from(next) };
    });
  };

  const handleClearAllForRole = () => {
    const targetIds =
      portalFilter === 'all'
        ? allPermissionIds
        : (catalogPortals
            .find((p) => p.id === portalFilter)
            ?.pages.flatMap((page) => page.actions.map((a) => a.id)) ?? []);

    updateSelectedRole((role) => {
      const next = new Set(role.enabledPermissions);
      for (const id of targetIds) next.delete(id);
      return { ...role, enabledPermissions: Array.from(next) };
    });
  };

  const handleSubmitRole = async (
    payload: RoleFormPayload,
    editingRoleId?: string
  ) => {
    if (editingRoleId) {
      const updated = await rolesService.updateRole(editingRoleId, {
        name: payload.name,
        group: payload.group,
      });
      const mapped = mapRoleRecord(updated);
      setSavedRoles((prev) =>
        prev.map((r) => (r.id === mapped.id ? mapped : r))
      );
      setRoles((prev) => prev.map((r) => (r.id === mapped.id ? mapped : r)));
      toast.success(`Role "${mapped.name}" updated successfully.`);
      return;
    }

    const created = await rolesService.createRole({
      name: payload.name,
      group: payload.group,
    });
    const mapped = mapRoleRecord(created);
    setSavedRoles((prev) => [...prev, mapped]);
    setRoles((prev) => [...prev, mapped]);
    setSelectedRoleId(mapped.id);
    setHasUnsavedChanges(false);
    toast.success(`Role "${mapped.name}" created successfully.`);
  };

  const handleConfirmDeleteRole = async () => {
    if (!deletingRole) return;
    setIsDeleting(true);
    try {
      await rolesService.deleteRole(deletingRole.id);
      setSavedRoles((prev) => prev.filter((r) => r.id !== deletingRole.id));
      setRoles((prev) => {
        const remaining = prev.filter((r) => r.id !== deletingRole.id);
        if (selectedRoleId === deletingRole.id) {
          setSelectedRoleId(remaining[0]?.id ?? '');
          setHasUnsavedChanges(false);
        }
        return remaining;
      });
      toast.success(`Role "${deletingRole.name}" deleted.`);
      setDeletingRole(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to delete role.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;
    setIsSaving(true);
    try {
      const updated = await rolesService.updateRolePermissions(
        selectedRole.id,
        {
          visiblePortals: selectedRole.visiblePortals,
          enabledPermissions: selectedRole.enabledPermissions,
        }
      );
      const mapped = mapRoleRecord(updated);
      setSavedRoles((prev) =>
        prev.map((r) => (r.id === mapped.id ? mapped : r))
      );
      setRoles((prev) => prev.map((r) => (r.id === mapped.id ? mapped : r)));
      setHasUnsavedChanges(false);
      toast.success(
        `Permissions saved for ${mapped.name} (${mapped.enabledPermissions.length}/${totalPermissionCount} active).`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to save permissions.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Top Page Header */}
      <PageHeader
        title="Roles & Permissions"
        description="Configure role-based access control (RBAC), portal visibility, and granular permissions across Learning Center, Manpower Management, and Defect Management."
        actions={
          <button
            type="button"
            disabled={isSaving || !selectedRole}
            onClick={() => void handleSavePermissions()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-brand-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{isSaving ? 'Saving...' : 'Save Permissions'}</span>
            {hasUnsavedChanges && !isSaving && (
              <span
                aria-label="Unsaved changes"
                className="h-2 w-2 rounded-full bg-white/90"
              />
            )}
          </button>
        }
      />

      {/* Roles Directory Card */}
      <section className="dojo-card rounded-2xl p-6">
        {/* Directory Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-100 bg-brand-50/70 text-brand-600">
              <Shield className="h-4.5 w-4.5" />
            </div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-bold text-navy-900">
                Roles Directory
              </h2>
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-600">
                {roles.length} {roles.length === 1 ? 'Role' : 'Roles'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Role Filter Segmented Control */}
            <div className="inline-flex items-center rounded-full border border-slate-200/80 bg-slate-100/80 p-1">
              {(
                [
                  { id: 'all', label: 'All Roles' },
                  { id: 'staff', label: 'Staffs' },
                  { id: 'operator', label: 'Operators' },
                ] as const
              ).map((tab) => {
                const active = roleFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRoleFilter(tab.id)}
                    className={cn(
                      'cursor-pointer rounded-full px-3.5 py-1.5 text-xs transition-all',
                      active
                        ? 'bg-white font-semibold text-navy-900 shadow-xs'
                        : 'font-medium text-slate-600 hover:text-navy-900'
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* + Add Role Button */}
            <button
              type="button"
              onClick={() => {
                setEditingRole(null);
                setRoleModalOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-brand-200/80 bg-brand-50/70 px-4 py-2 text-xs font-semibold text-brand-600 transition-colors hover:bg-brand-100/80"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Role</span>
            </button>
          </div>
        </div>

        {/* Horizontal Scrollable Role Cards */}
        <div className="mt-4 flex gap-4 overflow-x-auto pb-3 pt-2.5">
          {isLoading ? (
            <div className="py-8 text-xs text-slate-500">Loading roles...</div>
          ) : loadError ? (
            <div className="flex w-full items-center justify-between gap-3 rounded-xl border border-brand-200 bg-brand-50/50 px-4 py-3 text-xs text-brand-700">
              <span>{loadError}</span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void loadRbacData()}
              >
                Retry
              </Button>
            </div>
          ) : filteredRoles.length === 0 ? (
            <div className="py-8 text-xs text-slate-500">
              No roles found for the selected filter.
            </div>
          ) : (
            filteredRoles.map((role) => {
              const isSelected = role.id === selectedRole?.id;
              const activeCount = role.enabledPermissions.length;
              const pct =
                totalPermissionCount > 0
                  ? Math.round((activeCount / totalPermissionCount) * 100)
                  : 0;

              return (
                <div
                  key={role.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => void handleSelectRole(role.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      void handleSelectRole(role.id);
                    }
                  }}
                  className={cn(
                    'relative flex w-[274px] shrink-0 cursor-pointer flex-col justify-between rounded-2xl p-5 text-left transition-all focus:outline-none',
                    isSelected
                      ? 'border-2 border-brand-600 bg-brand-50/30 shadow-sm'
                      : 'border border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-xs'
                  )}
                >
                  {/* Floating Selected Checkmark */}
                  {isSelected && (
                    <span className="absolute -right-2.5 -top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-white shadow-sm ring-2 ring-white">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                          role.group === 'staff'
                            ? 'bg-brand-50 text-brand-600'
                            : 'bg-amber-50 text-amber-700'
                        )}
                      >
                        {role.group === 'staff'
                          ? 'STAFF ROLE'
                          : 'OPERATOR ROLE'}
                      </span>

                      {role.isSystem === false && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title={`Edit role ${role.name}`}
                            aria-label={`Edit role ${role.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingRole(role);
                              setRoleModalOpen(true);
                            }}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            title={`Delete role ${role.name}`}
                            aria-label={`Delete role ${role.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeletingRole(role);
                            }}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <h3
                      className={cn(
                        'mt-3 text-sm font-extrabold uppercase tracking-tight',
                        isSelected ? 'text-brand-600' : 'text-navy-900'
                      )}
                    >
                      {role.name}
                    </h3>

                    <p className="mt-1.5 line-clamp-2 min-h-[2.4rem] text-xs leading-relaxed text-slate-500">
                      {role.description}
                    </p>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        <span>
                          {role.userCount}{' '}
                          {role.userCount === 1 ? 'User' : 'Users'}
                        </span>
                      </span>
                      <span className="font-bold text-brand-600">
                        {activeCount}/{totalPermissionCount} active
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-600 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Active Role Filter & Bulk Actions Bar */}
      {selectedRole && (
      <section className="dojo-card rounded-2xl px-6 py-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Selected Role Indicator */}
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-base font-bold text-white shadow-xs">
              {selectedRole.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wide text-brand-600">
                {selectedRole.name}
              </p>
              <p className="text-xs font-bold text-navy-900">
                Configuring access for
              </p>
            </div>
          </div>

          {/* Search, Portal Tabs & Bulk Actions */}
          <div className="flex flex-1 flex-wrap items-center gap-3 lg:justify-end">
            {/* Search Filter Input */}
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter pages or permissions..."
                className="w-full rounded-full border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-4 text-xs text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Portal Filter Tabs */}
            <div className="inline-flex flex-wrap items-center rounded-full border border-slate-200/80 bg-slate-100/80 p-1">
              <button
                type="button"
                onClick={() => setPortalFilter('all')}
                className={cn(
                  'cursor-pointer rounded-full px-3.5 py-1.5 text-xs transition-all',
                  portalFilter === 'all'
                    ? 'bg-white font-semibold text-brand-600 shadow-xs'
                    : 'font-medium text-slate-600 hover:text-navy-900'
                )}
              >
                All Portals
              </button>
              {catalogPortals.map((portal) => {
                const active = portalFilter === portal.id;
                return (
                  <button
                    key={portal.id}
                    type="button"
                    onClick={() => setPortalFilter(portal.id)}
                    className={cn(
                      'cursor-pointer rounded-full px-3.5 py-1.5 text-xs transition-all',
                      active
                        ? 'bg-white font-semibold text-brand-600 shadow-xs'
                        : 'font-medium text-slate-600 hover:text-navy-900'
                    )}
                  >
                    {portal.tabLabel}
                  </button>
                );
              })}
            </div>

            {/* Select All / Clear All Pills */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSelectAllForRole}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={handleClearAllForRole}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Portal Permission Panels */}
      {!selectedRole ? null : filteredPortals.length === 0 ? (
        <div className="dojo-card flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Search className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-bold text-navy-900">
            No matching pages or permissions
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try adjusting your search query or switching the portal filter tab.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredPortals.map((portal) => {
            const PortalIcon = PORTAL_ICON_MAP[portal.id];
            const isPanelVisible = selectedRole.visiblePortals[portal.id];
            const portalAllActionIds =
              catalogPortals
                .find((p) => p.id === portal.id)
                ?.pages.flatMap((pg) => pg.actions.map((a) => a.id)) ?? [];
            const activeInPortal = portalAllActionIds.filter((id) =>
              enabledSet.has(id)
            ).length;
            const hasAnyInPortal = activeInPortal > 0;

            return (
              <section
                key={portal.id}
                className="dojo-card rounded-2xl p-6 transition-opacity"
              >
                {/* Portal Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brand-100 bg-brand-50/70 text-brand-600">
                      <PortalIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-bold text-navy-900">
                          {portal.name}
                        </h3>
                        <span
                          className={cn(
                            'rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                            isPanelVisible
                              ? 'border-emerald-200/80 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-slate-100 text-slate-500'
                          )}
                        >
                          {isPanelVisible ? 'PANEL ACTIVE' : 'PANEL HIDDEN'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {portal.description}
                      </p>
                    </div>
                  </div>

                  {/* Right Controls: Deselect/Select All Actions + Category Panel Visibility Toggle */}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        handleSetPortalPermissions(portal.id, !hasAnyInPortal)
                      }
                      className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 transition-colors hover:border-slate-300 hover:bg-slate-50"
                    >
                      {hasAnyInPortal
                        ? 'Deselect All Actions'
                        : 'Select All Actions'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTogglePortalVisibility(portal.id)}
                      className="inline-flex cursor-pointer items-center gap-3 rounded-full border border-slate-200/90 bg-slate-50/70 py-1.5 pl-4 pr-2 transition-colors hover:border-slate-300"
                    >
                      <div className="text-left">
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          CATEGORY PANEL
                        </p>
                        <p className="text-xs font-bold text-navy-900">
                          {isPanelVisible
                            ? 'Visible to Role'
                            : 'Hidden from Role'}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-full text-white transition-colors',
                          isPanelVisible ? 'bg-emerald-600' : 'bg-slate-300'
                        )}
                      >
                        {isPanelVisible ? (
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        ) : (
                          <X className="h-3.5 w-3.5 stroke-[2.5]" />
                        )}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Pages List */}
                <div
                  className={cn(
                    'mt-5 space-y-4 transition-opacity',
                    !isPanelVisible && 'opacity-60'
                  )}
                >
                  {portal.pages.map((page) => {
                    const pageActionIds = page.actions.map((a) => a.id);
                    const activeCount = pageActionIds.filter((id) =>
                      enabledSet.has(id)
                    ).length;
                    const totalCount = pageActionIds.length;
                    const hasAnyActive = activeCount > 0;

                    return (
                      <div
                        key={page.id}
                        className="rounded-2xl border border-slate-200/85 bg-white p-5"
                      >
                        {/* Page Row Header */}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-bold text-navy-900">
                                {page.name}
                              </h4>
                              <span className="rounded-full bg-slate-100/90 px-2.5 py-0.5 font-mono text-[11px] font-medium text-brand-600">
                                {page.route}
                              </span>
                              <span
                                className={cn(
                                  'rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                                  hasAnyActive
                                    ? 'bg-brand-50 text-brand-600'
                                    : 'bg-slate-100 text-slate-500'
                                )}
                              >
                                {activeCount}/{totalCount} Active
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              {page.description}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleSetPagePermissions(
                                pageActionIds,
                                !hasAnyActive
                              )
                            }
                            className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:border-slate-300 hover:bg-slate-50"
                          >
                            {hasAnyActive ? 'Disable' : 'Enable'}
                          </button>
                        </div>

                        {/* Granular Permission Cards Grid */}
                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {page.actions.map((action) => {
                            const isChecked = enabledSet.has(action.id);
                            const ActionIcon = getActionIcon(action.kind);
                            const activeStyles = getActionActiveClasses(
                              action.kind
                            );

                            return (
                              <button
                                key={action.id}
                                type="button"
                                onClick={() =>
                                  handleTogglePermission(action.id)
                                }
                                className={cn(
                                  'flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 text-left transition-all',
                                  isChecked
                                    ? activeStyles.card
                                    : 'border-slate-200/85 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                                )}
                              >
                                <div className="flex w-full items-center justify-between gap-2">
                                  <div
                                    className={cn(
                                      'flex min-w-0 items-center gap-1.5',
                                      isChecked
                                        ? activeStyles.label
                                        : 'text-slate-600'
                                    )}
                                  >
                                    <ActionIcon className="h-3.5 w-3.5 shrink-0" />
                                    <span className="truncate text-xs font-bold">
                                      {action.label}
                                    </span>
                                  </div>

                                  <span
                                    className={cn(
                                      'flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors',
                                      isChecked
                                        ? 'bg-brand-600 text-white'
                                        : 'border-2 border-slate-300 bg-white'
                                    )}
                                  >
                                    {isChecked && (
                                      <Check className="h-3 w-3 stroke-[3]" />
                                    )}
                                  </span>
                                </div>

                                <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                                  {action.description}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Add / Edit Role Modal */}
      <AddRoleModal
        open={roleModalOpen}
        onOpenChange={(open) => {
          setRoleModalOpen(open);
          if (!open) setEditingRole(null);
        }}
        existingRoles={roles}
        editingRole={editingRole}
        onSubmitRole={handleSubmitRole}
      />

      {/* Delete Custom Role Confirmation Dialog */}
      <Dialog.Root
        open={Boolean(deletingRole)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingRole(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/45 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
            <Dialog.Title className="text-base font-bold text-navy-900">
              Delete Custom Role
            </Dialog.Title>
            <Dialog.Description className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Are you sure you want to delete the role{' '}
              <strong className="text-navy-900">{deletingRole?.name}</strong>?
              This action cannot be undone.
            </Dialog.Description>
            <div className="mt-5 flex items-center justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={isDeleting}
                onClick={() => setDeletingRole(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                disabled={isDeleting}
                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                onClick={() => void handleConfirmDeleteRole()}
              >
                {isDeleting ? 'Deleting...' : 'Delete Role'}
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
