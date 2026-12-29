import type { LucideIcon } from 'lucide-react';

export type PortalId = 'lms' | 'manpower' | 'defects';

export interface User {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  role: string;
  department: string;
  plant: string;
  avatarInitials: string;
}

export interface AuthSession {
  user: User;
  accessToken: string;
  rememberMe: boolean;
  loggedInAt: string;
}

export interface NavSubItem {
  id: string;
  label: string;
  path: string;
  description?: string;
  children?: NavSubItem[];
}

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  description: string;
  children?: NavSubItem[];
}

export interface PortalConfig {
  id: PortalId;
  name: string;
  shortName: string;
  cardTitle: string;
  description: string;
  buttonLabel: string;
  basePath: string;
  defaultPath: string;
  icon: LucideIcon;
  navItems: NavItem[];
}

export interface BreadcrumbItem {
  label: string;
  path?: string;
}
