export type RoleGroup = 'staff' | 'operator';

export type RbacPortalId = 'lms' | 'manpower' | 'defects';

export type PermissionActionKind =
  | 'view'
  | 'create'
  | 'export'
  | 'update'
  | 'approve'
  | 'delete';

export interface PermissionActionItem {
  id: string;
  label: string;
  description: string;
  kind: PermissionActionKind;
}

export interface PagePermissionSection {
  id: string;
  name: string;
  route: string;
  description: string;
  actions: PermissionActionItem[];
}

export interface PortalPermissionConfig {
  id: RbacPortalId;
  name: string;
  tabLabel: string;
  description: string;
  pages: PagePermissionSection[];
}

export interface RoleConfig {
  id: string;
  code?: string;
  name: string;
  group: RoleGroup;
  description: string;
  isSystem?: boolean;
  isActive?: boolean;
  userCount: number;
  visiblePortals: Record<RbacPortalId, boolean>;
  enabledPermissions: string[];
}
