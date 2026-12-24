export type UserRole =
  | 'Super Admin'
  | 'Plant Head'
  | 'HOD'
  | 'Time Office'
  | 'Quality'
  | '1st Grade Instructor'
  | '2nd Grade Instructor'
  | 'LC Trainer'
  | 'Doctor'
  | 'LC Incharge';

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
