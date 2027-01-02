export type UserRole = string;

export type UserAccountStatus = 'Active' | 'Inactive' | 'Pending';

export interface SystemUser {
  id: string;
  fullName: string;
  email: string;
  username: string;
  mobileNumber: string;
  employeeId: string;
  role: UserRole;
  roleId?: number;
  regionalUnitId: string;
  plantId: string;
  departmentId: string;
  subDepartmentId: string;
  status: UserAccountStatus;
  lastLogin: string; // ISO-like string 'YYYY-MM-DD HH:mm' or 'Never'
  createdAt: string;
  avatarColor: string;
}

export interface RolePermissionSummary {
  scope: string;
  permissions: string[];
}
