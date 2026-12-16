export type UserRole =
  | 'Super Admin'
  | 'Plant Admin'
  | 'HR / Manpower'
  | 'Dojo Head'
  | 'Instructor Grade 1'
  | 'Instructor Grade 2'
  | 'Doctor'
  | 'Quality'
  | 'Production'
  | 'Plant Head'
  | 'Regional Head'
  | 'Operator';

export type UserAccountStatus = 'Active' | 'Inactive' | 'Pending';

export interface SystemUser {
  id: string;
  fullName: string;
  email: string;
  username: string;
  mobileNumber: string;
  employeeId: string;
  role: UserRole;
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
