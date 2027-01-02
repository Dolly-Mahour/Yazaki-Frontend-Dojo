import {
  Activity,
  // Award,
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  LayoutDashboard,
  MessageSquareText,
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
    name: 'Learning Center',
    shortName: 'Learning Center',
    cardTitle: 'Learning Center',
    description:
      'Manage trainee registration, training, assessments, employee skills and certifications.',
    buttonLabel: 'Open Learning Center',
    basePath: '/lc',
    defaultPath: '/lc/overview',
    icon: GraduationCap,
    navItems: [
      {
        id: 'lms-overview',
        label: 'Overview',
        path: '/lc/overview',
        icon: LayoutDashboard,
        description:
          'Centralized overview of DOJO training operations, active trainee batches, audits, and compliance reports.',
      },
      {
        id: 'lms-barcode',
        label: 'Batch and Barcode',
        path: '/lc/barcode',
        icon: QrCode,
        description:
          'Upload training batches, generate unique trainee barcodes, and print barcode labels.',
      },
      {
        id: 'lms-users',
        label: 'User Management',
        path: '/lc/users',
        icon: UserCog,
        description:
          'Manage system users, roles and organizational access.',
      },
      {
        id: 'lms-employees',
        label: 'Employee Management',
        path: '/lc/employees',
        icon: UserCheck,
        description:
          'Manage converted employees, linked trainee records, work assignments, and status.',
      },
      {
        id: 'lms-foundation-training',
        label: '5-Days Training',
        path: '/lc/foundation-training',
        icon: BookOpen,
        description:
          'Manage 5-day initial trainee induction, medical clearance, aptitude and foundation assessments.',
        children: [
          {
            id: 'lms-foundation-day-1',
            label: 'Day 1 — Aptitude & Medical',
            path: '/lc/foundation-training/day-1',
            description:
              'Aptitude test (25Q remotes), batch color blindness sheet, and doctor health checkup.',
            children: [
              {
                id: 'lms-foundation-day-1-aptitude',
                label: 'Aptitude Test',
                path: '/lc/foundation-training/day-1/aptitude-questions',
                description:
                  '25-question shuffled aptitude test conducted via classroom remotes.',
              },
              {
                id: 'lms-foundation-day-1-health',
                label: 'Health Checkups',
                path: '/lc/foundation-training/day-1/health-sheet',
                description:
                  'Combined Medical Examination Checksheet (IA-HS-xx-F-069) and Color Blindness screening filled by Doctor.',
              },
            ],
          },
          {
            id: 'lms-foundation-day-2',
            label: 'Day 2 — Training & Test',
            path: '/lc/foundation-training/day-2',
            description: 'Day 2 foundation training modules and assessment.',
          },
          {
            id: 'lms-foundation-day-3',
            label: 'Day 3 — Training & Test',
            path: '/lc/foundation-training/day-3',
            description: 'Day 3 foundation training modules and assessment.',
          },
          {
            id: 'lms-foundation-day-4',
            label: 'Day 4 — Training & Test',
            path: '/lc/foundation-training/day-4',
            description: 'Day 4 foundation training modules and assessment.',
          },
          {
            id: 'lms-foundation-day-5',
            label: 'Day 5 — Final & L0',
            path: '/lc/foundation-training/day-5',
            description: 'Day 5 final assessment and L0 progression.',
          },
        ],
      },
      {
        id: 'lms-ojt-training',
        label: 'OJT Training',
        path: '/lc/ojt-training',
        icon: CalendarClock,
        description:
          'Track theoretical and practical on-the-job training, daily station evaluations, and L2 progression.',
      },
      {
        id: 'lms-courses-papers',
        label: 'Courses and Papers',
        path: '/lc/courses-papers',
        icon: FileText,
        description:
          'Create and manage courses, study materials, and question papers for the first 5 days and higher-level categories.',
      },
      {
        id: 'lms-instructor-assignment',
        label: 'Instructor Assignment',
        path: '/lc/instructor-assignment',
        icon: GraduationCap,
        description:
          'Assign qualified instructors to training batches, stages and assessment sessions.',
      },

      {
        id: 'lms-operator-assignment',
        label: 'Operator Assignment',
        path: '/lc/operator-assignment',
        icon: Wrench,
        description:
          'Manage employee deployment across plants, departments, lines and workstations.',
      },
      {
        id: 'lms-regional-hierarchy',
        label: 'Regional Units',
        path: '/lc/regional-hierarchy',
        icon: Network,
        description:
          'Manage and view the organizational structure of all manufacturing units.',
      },

      {
        id: 'lms-roles-permissions',
        label: 'Roles & Permissions',
        path: '/lc/roles-permissions',
        icon: ShieldCheck,
        description:
          'Control system access, role assignments and permissions across the organization.',
      },
      {
        id: 'lms-feedback',
        label: 'Plant Feedback',
        path: '/lc/feedback',
        icon: MessageSquareText,
        description:
          'View feedback submitted by plant personnel via QR code scans and generate printable plant QR codes.',
      },

      // {
      //   id: 'lms-skill-management',
      //   label: 'Skill Management',
      //   path: '/lc/skill-management',
      //   icon: Award,
      //   description:
      //     'Track employee competencies, process-wise skill levels, evaluations and skill development.',
      // },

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
    defaultPath: '/manpower/overview',
    icon: Users,
    navItems: [
      {
        id: 'manpower-overview',
        label: 'Overview',
        path: '/manpower/overview',
        icon: LayoutDashboard,
        description:
          'Real-time manpower trends, absenteeism, weekly attrition, DOJO pipeline, and skill distribution.',
      },
      {
        id: 'manpower-attendance',
        label: 'Attendance Management',
        path: '/manpower/attendance',
        icon: ClipboardList,
        description:
          'View and manage daily trainee and employee attendance registers synced from external scanning software.',
      },
      {
        id: 'manpower-requirements',
        label: 'Manpower Requirements',
        path: '/manpower/requirements',
        icon: ClipboardList,
        description:
          'Define plant, department, line, shift, and skill-level manpower requirement targets.',
      },
      {
        id: 'manpower-dojo-requirements',
        label: 'DOJO Requirements',
        path: '/manpower/dojo-requirements',
        icon: GraduationCap,
        description:
          'Plan and track monthly DOJO L0 trainee intake requirements and targets.',
      },
      {
        id: 'manpower-ctq-monitoring',
        label: 'Crititical Station Monitoring',
        path: '/manpower/critical-station-monitoring',
        icon: Activity,
        description:
          'Monitor daily CTQ operator presence, absenteeism, and attrition across critical stations.',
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
  PORTALS.manpower,
  PORTALS.lms,
  PORTALS.defects,
];

export function findNavItemByPath(
  portalId: PortalId,
  pathname: string
): NavItem | undefined {
  return PORTALS[portalId].navItems.find((item) => item.path === pathname);
}
