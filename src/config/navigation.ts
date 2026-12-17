import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  Network,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserCog,
  Users,
  Wrench,
} from 'lucide-react';
import type { NavItem, PortalConfig, PortalId } from '../types';

export const PORTALS: Record<PortalId, PortalConfig> = {
  lms: {
    id: 'lms',
    name: 'Learning Management System',
    shortName: 'LMS Portal',
    cardTitle: 'Learning Management System',
    description:
      'Manage trainee registration, training, assessments, employee skills and certifications.',
    buttonLabel: 'Open LMS',
    basePath: '/lms',
    defaultPath: '/lms/overview',
    icon: GraduationCap,
    navItems: [
      {
        id: 'lms-overview',
        label: 'Overview',
        path: '/lms/overview',
        icon: LayoutDashboard,
        description:
          'Centralized overview of DOJO training operations, active trainee batches, audits, and compliance reports.',
      },
      {
        id: 'lms-attendance',
        label: 'Trainee Attendance',
        path: '/lms/attendance',
        icon: ClipboardList,
        description:
          'View synced daily trainee attendance registers from external scanning software .',
      },
      {
        id: 'lms-barcode',
        label: 'Barcode Management',
        path: '/lms/barcode',
        icon: QrCode,
        description:
          'Upload training batches, generate unique trainee barcodes, and print barcode labels.',
      },
      {
        id: 'lms-foundation-training',
        label: '3-Day Foundation Training',
        path: '/lms/foundation-training',
        icon: BookOpen,
        description:
          'Manage initial trainee induction, medical clearance, aptitude and foundation assessments.',
      },
      {
        id: 'lms-safety-quality-training',
        label: '8-Day Safety & Quality Training',
        path: '/lms/safety-quality-training',
        icon: ClipboardCheck,
        description:
          'Manage the 8-day safety & quality learning stage, daily assessments and L1 eligibility.',
      },
      {
        id: 'lms-ojt-training',
        label: '15 Days OJT Training',
        path: '/lms/ojt-training',
        icon: CalendarClock,
        description:
          'Track 15-day theoretical and practical on-the-job training, daily station evaluations, and L2 progression.',
      },
      {
        id: 'lms-regional-hierarchy',
        label: 'Regional Units',
        path: '/lms/regional-hierarchy',
        icon: Network,
        description:
          'Manage and view the organizational structure of all manufacturing units.',
      },
      {
        id: 'lms-users',
        label: 'User Management',
        path: '/lms/users',
        icon: UserCog,
        description:
          'Manage system users, roles and organizational access.',
      },
      {
        id: 'lms-roles-permissions',
        label: 'Roles & Permissions',
        path: '/lms/roles-permissions',
        icon: ShieldCheck,
        description:
          'Control system access, role assignments and permissions across the organization.',
      },
      {
        id: 'lms-instructor-assignment',
        label: 'Instructor Assignment',
        path: '/lms/instructor-assignment',
        icon: GraduationCap,
        description:
          'Assign qualified instructors to training batches, stages and assessment sessions.',
      },
      {
        id: 'lms-employees',
        label: 'Employee Management',
        path: '/lms/employees',
        icon: UserCheck,
        description:
          'Manage converted employees, linked trainee records, work assignments, and status.',
      },
      {
        id: 'lms-skill-management',
        label: 'Skill Management',
        path: '/lms/skill-management',
        icon: Award,
        description:
          'Track employee competencies, process-wise skill levels, evaluations and skill development.',
      },
      {
        id: 'lms-operator-assignment',
        label: 'Operator Assignment',
        path: '/lms/operator-assignment',
        icon: Wrench,
        description:
          'Manage employee deployment across plants, departments, lines and workstations.',
      },
    ],
  },
  manpower: {
    id: 'manpower',
    name: 'Manpower Management',
    shortName: 'Manpower Portal',
    cardTitle: 'Manpower Management',
    description:
      'Monitor manpower requirements, workforce availability and shift deployment.',
    buttonLabel: 'Open Manpower',
    basePath: '/manpower',
    defaultPath: '/manpower/dashboard',
    icon: Users,
    navItems: [
      {
        id: 'manpower-dashboard',
        label: 'Manpower Dashboard',
        path: '/manpower/dashboard',
        icon: LayoutDashboard,
        description:
          'Real-time overview of plant headcount, shift coverage, line readiness, and staffing gaps.',
      },
      {
        id: 'manpower-requirements',
        label: 'Manpower Requirements',
        path: '/manpower/requirements',
        icon: ClipboardList,
        description:
          'Define station-wise headcount plans, skill-grade requirements, and production line staffing targets.',
      },
      {
        id: 'manpower-allocation',
        label: 'Employee Allocation',
        path: '/manpower/allocation',
        icon: UserCog,
        description:
          'Assign certified operators to production lines and workstations based on validated skill levels.',
      },
      {
        id: 'manpower-shift-deployment',
        label: 'Shift Deployment',
        path: '/manpower/shift-deployment',
        icon: CalendarClock,
        description:
          'Coordinate shift rosters, line balancing, relief operator coverage, and daily deployment sheets.',
      },
      {
        id: 'manpower-workforce',
        label: 'Workforce Availability',
        path: '/manpower/workforce',
        icon: UserCheck,
        description:
          'Monitor daily operator availability, absenteeism impact, and standby buffer workforce pools.',
      },
      {
        id: 'manpower-reports',
        label: 'Reports & Analytics',
        path: '/manpower/reports',
        icon: BarChart3,
        description:
          'Analyze manpower utilization, shift fulfillment rates, and historical workforce deployment trends.',
      },
    ],
  },
  defects: {
    id: 'defects',
    name: 'Defect Management',
    shortName: 'Defect Portal',
    cardTitle: 'Defect Management',
    description:
      'Monitor manufacturing defects, defect trends and corrective actions.',
    buttonLabel: 'Open Defect Management',
    basePath: '/defects',
    defaultPath: '/defects/dashboard',
    icon: Activity,
    navItems: [
      {
        id: 'defects-dashboard',
        label: 'Defect Dashboard',
        path: '/defects/dashboard',
        icon: LayoutDashboard,
        description:
          'Executive summary of manufacturing defect rates, critical quality alerts, and line PPM trends.',
      },
      {
        id: 'defects-entry',
        label: 'Defect Entry & Import',
        path: '/defects/entry',
        icon: FileSpreadsheet,
        description:
          'Log production defects by station and shift, or stage structured quality data imports.',
      },
      {
        id: 'defects-records',
        label: 'Defect Records',
        path: '/defects/records',
        icon: ShieldAlert,
        description:
          'Browse, filter, and review logged manufacturing defect entries across lines, shifts, and operators.',
      },
      {
        id: 'defects-analysis',
        label: 'Defect Analysis',
        path: '/defects/analysis',
        icon: Activity,
        description:
          'Investigate Pareto distributions, root-cause patterns, and defect correlation with operator skill levels.',
      },
      {
        id: 'defects-corrective-actions',
        label: 'Corrective Actions',
        path: '/defects/corrective-actions',
        icon: Wrench,
        description:
          'Track containment plans, corrective and preventive actions (CAPA), and retraining triggers.',
      },
      {
        id: 'defects-reports',
        label: 'Reports & Analytics',
        path: '/defects/reports',
        icon: ClipboardCheck,
        description:
          'Export quality performance reports, defect trend summaries, and corrective action closure metrics.',
      },
    ],
  },
};

export const PORTAL_LIST: PortalConfig[] = [
  PORTALS.lms,
  PORTALS.manpower,
  PORTALS.defects,
];

export function findNavItemByPath(
  portalId: PortalId,
  pathname: string
): NavItem | undefined {
  return PORTALS[portalId].navItems.find((item) => item.path === pathname);
}
