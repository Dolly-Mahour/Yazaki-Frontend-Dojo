import type { IHttpClient } from './httpClient';

export type RbacRoleGroup = 'staff' | 'operator';
export type RbacPortalId = 'lms' | 'manpower' | 'defects';
export type RbacPermissionActionKind =
  | 'view'
  | 'create'
  | 'update'
  | 'delete'
  | 'approve'
  | 'export';

export interface PortalVisibilityMap {
  lms: boolean;
  manpower: boolean;
  defects: boolean;
}

export interface PermissionActionItemDto {
  id: string;
  label: string;
  description: string;
  kind: RbacPermissionActionKind;
}

export interface PagePermissionSectionDto {
  id: string;
  name: string;
  route: string;
  description: string;
  actions: PermissionActionItemDto[];
}

export interface PortalPermissionConfigDto {
  id: RbacPortalId;
  name: string;
  tabLabel: string;
  description: string;
  pages: PagePermissionSectionDto[];
}

export interface PermissionsCatalogData {
  portals: PortalPermissionConfigDto[];
  totalPermissions: number;
}

export interface RoleRecord {
  id: number;
  code: string;
  name: string;
  group: RbacRoleGroup;
  description: string;
  isSystem: boolean;
  isActive: boolean;
  userCount: number;
  visiblePortals: PortalVisibilityMap;
  enabledPermissions: string[];
}

export interface RoleListData {
  items: RoleRecord[];
  total: number;
  totalPermissions: number;
}

export interface RoleListFilters {
  group?: 'all' | RbacRoleGroup;
  search?: string;
  includeInactive?: boolean;
}

export interface CreateRolePayload {
  name: string;
  code?: string | null;
  group?: RbacRoleGroup;
  description?: string | null;
  cloneFromRoleId?: number | null;
  visiblePortals?: PortalVisibilityMap | null;
  enabledPermissions?: string[] | null;
}

export interface UpdateRolePayload {
  name?: string;
  group?: RbacRoleGroup;
  description?: string | null;
  isActive?: boolean;
}

export interface UpdateRolePermissionsPayload {
  visiblePortals: PortalVisibilityMap;
  enabledPermissions: string[];
}

export class RolesService {
  private readonly http: IHttpClient;
  private readonly basePath = '/api/v1/roles';

  constructor(http: IHttpClient) {
    this.http = http;
  }

  getPermissionsCatalog(): Promise<PermissionsCatalogData> {
    return this.http.get<PermissionsCatalogData>(
      `${this.basePath}/permissions-catalog`,
      { fallbackErrorMessage: 'Failed to load permissions catalog.' }
    );
  }

  getRoles(filters?: RoleListFilters): Promise<RoleListData> {
    return this.http.get<RoleListData>(this.basePath, {
      params: filters
        ? {
            group: filters.group,
            search: filters.search,
            includeInactive: filters.includeInactive,
          }
        : undefined,
      fallbackErrorMessage: 'Failed to load roles.',
    });
  }

  getRoleById(roleId: number | string): Promise<RoleRecord> {
    return this.http.get<RoleRecord>(
      `${this.basePath}/${encodeURIComponent(String(roleId))}`,
      { fallbackErrorMessage: 'Failed to load role details.' }
    );
  }

  createRole(payload: CreateRolePayload): Promise<RoleRecord> {
    return this.http.post<RoleRecord>(this.basePath, payload, {
      fallbackErrorMessage: 'Failed to create role.',
    });
  }

  updateRole(
    roleId: number | string,
    payload: UpdateRolePayload
  ): Promise<RoleRecord> {
    return this.http.patch<RoleRecord>(
      `${this.basePath}/${encodeURIComponent(String(roleId))}`,
      payload,
      { fallbackErrorMessage: 'Failed to update role.' }
    );
  }

  replaceRole(
    roleId: number | string,
    payload: UpdateRolePayload
  ): Promise<RoleRecord> {
    return this.http.put<RoleRecord>(
      `${this.basePath}/${encodeURIComponent(String(roleId))}`,
      payload,
      { fallbackErrorMessage: 'Failed to update role.' }
    );
  }

  deleteRole(roleId: number | string): Promise<{ id: number }> {
    return this.http.delete<{ id: number }>(
      `${this.basePath}/${encodeURIComponent(String(roleId))}`,
      { fallbackErrorMessage: 'Failed to delete role.' }
    );
  }

  updateRolePermissions(
    roleId: number | string,
    payload: UpdateRolePermissionsPayload
  ): Promise<RoleRecord> {
    return this.http.put<RoleRecord>(
      `${this.basePath}/${encodeURIComponent(String(roleId))}/permissions`,
      payload,
      { fallbackErrorMessage: 'Failed to save role permissions.' }
    );
  }
}
