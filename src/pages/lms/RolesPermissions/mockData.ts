import type { PortalPermissionConfig, RoleConfig } from './types';

export const PORTAL_PERMISSIONS: PortalPermissionConfig[] = [
  {
    id: 'lms',
    name: 'LMS Portal',
    tabLabel: 'LMS Portal',
    description:
      'DOJO training operations, barcode attendance, initial training, regional units, and user access control',
    pages: [
      {
        id: 'lms-overview',
        name: 'LMS Overview',
        route: '/lms/overview',
        description:
          'Plant-wide DOJO training status, active trainee batches, audits, and compliance KPIs',
        actions: [
          {
            id: 'lms.overview.view',
            label: 'View Overview & Graphs',
            description:
              'Allow viewing DOJO training overview, batch metrics, and real-time KPI graphs',
            kind: 'view',
          },
          {
            id: 'lms.overview.export',
            label: 'Export Summary Report',
            description:
              'Allow exporting DOJO compliance summaries and executive training snapshots',
            kind: 'export',
          },
        ],
      },
      {
        id: 'lms-attendance',
        name: 'Attendance & Barcode',
        route: '/lms/attendance',
        description:
          'Shift trainee barcode assignments, daily attendance scanning, and presence registers',
        actions: [
          {
            id: 'lms.attendance.view',
            label: 'View Attendance Logs',
            description:
              'Allow viewing trainee shift attendance logs, barcode scans, and check-in times',
            kind: 'view',
          },
          {
            id: 'lms.attendance.create',
            label: 'Mark & Scan Attendance',
            description:
              'Allow scanning trainee barcodes and recording daily classroom presence',
            kind: 'create',
          },
          {
            id: 'lms.attendance.update',
            label: 'Edit Attendance Records',
            description:
              'Allow correcting missed check-ins and updating shift attendance exceptions',
            kind: 'update',
          },
          {
            id: 'lms.attendance.export',
            label: 'Export Attendance Records',
            description:
              'Allow exporting trainee attendance registers to Excel spreadsheets',
            kind: 'export',
          },
        ],
      },
      {
        id: 'lms-initial-training',
        name: 'Initial Dojo Training',
        route: '/lms/initial-training',
        description:
          'Day 1–3 induction training, medical checks, live assessments, and instructor approvals',
        actions: [
          {
            id: 'lms.training.view',
            label: 'View Training Batches',
            description:
              'Allow viewing Day 1–3 training schedules, curriculum, and trainee progress',
            kind: 'view',
          },
          {
            id: 'lms.training.create',
            label: 'Create Training Sessions',
            description:
              'Allow scheduling new DOJO batches and assigning trainees to modules',
            kind: 'create',
          },
          {
            id: 'lms.training.update',
            label: 'Conduct Live Assessments',
            description:
              'Allow launching projector mode, administering tests, and updating scores',
            kind: 'update',
          },
          {
            id: 'lms.training.approve',
            label: 'Approve L0 Certification',
            description:
              'Allow signing off on completed induction training and L0 promotion',
            kind: 'approve',
          },
        ],
      },
      {
        id: 'lms-regional-hierarchy',
        name: 'Regional Units',
        route: '/lms/regional-hierarchy',
        description:
          'Organizational hierarchy of regional units, manufacturing plants, departments, and lines',
        actions: [
          {
            id: 'lms.hierarchy.view',
            label: 'View Regional Hierarchy',
            description:
              'Allow browsing regional units, plant structures, and production line trees',
            kind: 'view',
          },
          {
            id: 'lms.hierarchy.create',
            label: 'Add Units & Plants',
            description:
              'Allow creating new regional units, plants, departments, and stations',
            kind: 'create',
          },
          {
            id: 'lms.hierarchy.update',
            label: 'Edit Structure Details',
            description:
              'Allow updating plant codes, department leads, and line configurations',
            kind: 'update',
          },
          {
            id: 'lms.hierarchy.delete',
            label: 'Remove Hierarchy Nodes',
            description:
              'Allow archiving or deleting inactive sub-departments and lines',
            kind: 'delete',
          },
        ],
      },
      {
        id: 'lms-users',
        name: 'User Management',
        route: '/lms/users',
        description:
          'Enterprise user directory, role assignments, plant scope mapping, and account status',
        actions: [
          {
            id: 'lms.users.view',
            label: 'View User Directory',
            description:
              'Allow viewing system user accounts, assigned roles, and login activity',
            kind: 'view',
          },
          {
            id: 'lms.users.create',
            label: 'Create System Users',
            description:
              'Allow onboarding new staff accounts and assigning initial role templates',
            kind: 'create',
          },
          {
            id: 'lms.users.update',
            label: 'Manage User Access',
            description:
              'Allow editing user profiles, organizational scopes, and account status',
            kind: 'update',
          },
          {
            id: 'lms.users.delete',
            label: 'Deactivate Accounts',
            description:
              'Allow suspending or revoking access for separated or inactive users',
            kind: 'delete',
          },
        ],
      },
      {
        id: 'lms-roles-permissions',
        name: 'Roles & Permissions',
        route: '/lms/roles-permissions',
        description:
          'Role-based access control directory, portal visibility toggles, and granular action policies',
        actions: [
          {
            id: 'lms.rbac.view',
            label: 'View RBAC Matrix',
            description:
              'Allow inspecting configured roles, portal visibility, and active permissions',
            kind: 'view',
          },
          {
            id: 'lms.rbac.create',
            label: 'Create Custom Roles',
            description:
              'Allow defining new staff or operator role templates in the directory',
            kind: 'create',
          },
          {
            id: 'lms.rbac.update',
            label: 'Modify Role Permissions',
            description:
              'Allow toggling portal visibility and granular page permissions for roles',
            kind: 'update',
          },
        ],
      },
    ],
  },
  {
    id: 'manpower',
    name: 'Manpower Portal',
    tabLabel: 'Manpower Portal',
    description:
      'Real-time plant headcount, line manpower requirements, operator allocation, and shift deployment',
    pages: [
      {
        id: 'manpower-dashboard',
        name: 'Manpower Dashboard',
        route: '/manpower/dashboard',
        description:
          'Real-time overview of plant headcount, shift coverage, line readiness, and staffing gaps',
        actions: [
          {
            id: 'mp.dashboard.view',
            label: 'View Manpower KPIs',
            description:
              'Allow viewing real-time headcount, shift fulfillment, and line readiness metrics',
            kind: 'view',
          },
          {
            id: 'mp.dashboard.export',
            label: 'Export Shift Summary',
            description:
              'Allow exporting daily shift coverage and staffing gap summaries',
            kind: 'export',
          },
        ],
      },
      {
        id: 'manpower-requirements',
        name: 'Requirements & Capacity',
        route: '/manpower/requirements',
        description:
          'Line manpower requirement targets, skill-grade demand, and workstation quotas',
        actions: [
          {
            id: 'mp.req.view',
            label: 'View Staffing Targets',
            description:
              'Allow viewing station-wise headcount plans and required skill levels',
            kind: 'view',
          },
          {
            id: 'mp.req.create',
            label: 'Create Requisitions',
            description:
              'Allow raising new manpower requisitions and line quota targets',
            kind: 'create',
          },
          {
            id: 'mp.req.update',
            label: 'Adjust Line Quotas',
            description:
              'Allow modifying station staffing targets and shift capacity thresholds',
            kind: 'update',
          },
          {
            id: 'mp.req.approve',
            label: 'Approve Headcount Plans',
            description:
              'Allow approving department manpower requisitions for hiring',
            kind: 'approve',
          },
        ],
      },
      {
        id: 'manpower-allocation',
        name: 'Employee Allocation',
        route: '/manpower/allocation',
        description:
          'Assign certified operators to production lines and workstations based on skill levels',
        actions: [
          {
            id: 'mp.alloc.view',
            label: 'View Line Allocations',
            description:
              'Allow viewing operator workstation assignments and skill match status',
            kind: 'view',
          },
          {
            id: 'mp.alloc.update',
            label: 'Assign & Rebalance Lines',
            description:
              'Allow allocating certified operators and updating workstation rosters',
            kind: 'update',
          },
          {
            id: 'mp.alloc.approve',
            label: 'Approve Line Transfers',
            description:
              'Allow approving cross-line and inter-department operator transfers',
            kind: 'approve',
          },
        ],
      },
      {
        id: 'manpower-shift-deployment',
        name: 'Shift Deployment',
        route: '/manpower/shift-deployment',
        description:
          'Shift rosters, line balancing, relief operator coverage, and daily deployment sheets',
        actions: [
          {
            id: 'mp.shift.view',
            label: 'View Shift Rosters',
            description:
              'Allow viewing daily shift deployment schedules and relief pools',
            kind: 'view',
          },
          {
            id: 'mp.shift.create',
            label: 'Publish Deployment Sheets',
            description:
              'Allow generating and publishing shift deployment sheets for supervisors',
            kind: 'create',
          },
          {
            id: 'mp.shift.export',
            label: 'Export Shift Rosters',
            description:
              'Allow exporting shift deployment rosters to Excel or PDF',
            kind: 'export',
          },
        ],
      },
      {
        id: 'manpower-workforce',
        name: 'Workforce Availability',
        route: '/manpower/workforce',
        description:
          'Daily operator availability, absenteeism tracking, and standby buffer pools',
        actions: [
          {
            id: 'mp.workforce.view',
            label: 'View Availability Pools',
            description:
              'Allow viewing present operators, absenteeism alerts, and buffer headcount',
            kind: 'view',
          },
          {
            id: 'mp.workforce.update',
            label: 'Update Buffer Assignments',
            description:
              'Allow dispatching standby buffer operators to cover shift absences',
            kind: 'update',
          },
        ],
      },
      {
        id: 'manpower-reports',
        name: 'Manpower Reports',
        route: '/manpower/reports',
        description:
          'Workforce utilization analytics, shift fulfillment rates, and deployment trends',
        actions: [
          {
            id: 'mp.reports.view',
            label: 'View Utilization Analytics',
            description:
              'Allow viewing historical manpower utilization and fulfillment charts',
            kind: 'view',
          },
          {
            id: 'mp.reports.export',
            label: 'Export Analytics Reports',
            description:
              'Allow downloading monthly manpower KPI and shift compliance reports',
            kind: 'export',
          },
        ],
      },
    ],
  },
  {
    id: 'defects',
    name: 'Defect Portal',
    tabLabel: 'Defect Portal',
    description:
      'Manufacturing defect logging, Pareto root-cause analysis, CAPA tracking, and quality reports',
    pages: [
      {
        id: 'defects-dashboard',
        name: 'Defect Dashboard',
        route: '/defects/dashboard',
        description:
          'Executive summary of manufacturing defect rates, CTQ quality alerts, and line PPM trends',
        actions: [
          {
            id: 'df.dashboard.view',
            label: 'View Quality KPIs',
            description:
              'Allow viewing plant PPM rates, CTQ alerts, and defect trend graphs',
            kind: 'view',
          },
          {
            id: 'df.dashboard.export',
            label: 'Export Quality Snapshot',
            description:
              'Allow exporting daily defect summaries and PPM dashboard snapshots',
            kind: 'export',
          },
        ],
      },
      {
        id: 'defects-entry',
        name: 'Defect Entry & Import',
        route: '/defects/entry',
        description:
          'Log production defects by station and shift, or stage structured quality data imports',
        actions: [
          {
            id: 'df.entry.view',
            label: 'View Entry Form',
            description:
              'Allow opening the defect logging interface and import staging templates',
            kind: 'view',
          },
          {
            id: 'df.entry.create',
            label: 'Log & Import Defects',
            description:
              'Allow submitting new station defects and importing bulk inspection sheets',
            kind: 'create',
          },
        ],
      },
      {
        id: 'defects-records',
        name: 'Defect Records',
        route: '/defects/records',
        description:
          'Browse, filter, and review logged manufacturing defect entries across lines and shifts',
        actions: [
          {
            id: 'df.records.view',
            label: 'View Defect Register',
            description:
              'Allow searching and inspecting all logged production defect entries',
            kind: 'view',
          },
          {
            id: 'df.records.update',
            label: 'Update Defect Status',
            description:
              'Allow editing defect severity, root-cause tags, and containment status',
            kind: 'update',
          },
          {
            id: 'df.records.delete',
            label: 'Delete Invalid Entries',
            description:
              'Allow removing duplicate or erroneously logged defect records',
            kind: 'delete',
          },
          {
            id: 'df.records.export',
            label: 'Export Defect Register',
            description:
              'Allow exporting filtered defect logs to Excel for quality audits',
            kind: 'export',
          },
        ],
      },
      {
        id: 'defects-analysis',
        name: 'Defect Analysis',
        route: '/defects/analysis',
        description:
          'Pareto distributions, root-cause patterns, and correlation with operator skill levels',
        actions: [
          {
            id: 'df.analysis.view',
            label: 'View Pareto & RCA',
            description:
              'Allow analyzing defect Pareto charts and operator skill correlations',
            kind: 'view',
          },
          {
            id: 'df.analysis.export',
            label: 'Export RCA Insights',
            description:
              'Allow exporting Pareto charts and root-cause analysis summaries',
            kind: 'export',
          },
        ],
      },
      {
        id: 'defects-capa',
        name: 'Corrective Actions',
        route: '/defects/corrective-actions',
        description:
          'Containment plans, corrective and preventive actions (CAPA), and retraining triggers',
        actions: [
          {
            id: 'df.capa.view',
            label: 'View CAPA Tracker',
            description:
              'Allow viewing active containment plans and corrective action items',
            kind: 'view',
          },
          {
            id: 'df.capa.create',
            label: 'Create CAPA Plans',
            description:
              'Allow opening new corrective actions and triggering DOJO retraining',
            kind: 'create',
          },
          {
            id: 'df.capa.approve',
            label: 'Verify & Close CAPA',
            description:
              'Allow verifying effectiveness and signing off on CAPA closure',
            kind: 'approve',
          },
        ],
      },
      {
        id: 'defects-reports',
        name: 'Quality Reports',
        route: '/defects/reports',
        description:
          'Quality performance reports, defect trend summaries, and CAPA closure metrics',
        actions: [
          {
            id: 'df.reports.view',
            label: 'View Quality Reports',
            description:
              'Allow viewing scheduled quality compliance and CAPA closure reports',
            kind: 'view',
          },
          {
            id: 'df.reports.export',
            label: 'Export Audit Reports',
            description:
              'Allow downloading audit-ready quality reports in Excel and PDF',
            kind: 'export',
          },
        ],
      },
    ],
  },
];

export const ALL_PERMISSION_IDS: string[] = PORTAL_PERMISSIONS.flatMap(
  (portal) => portal.pages.flatMap((page) => page.actions.map((a) => a.id))
);

export const READ_ONLY_PERMISSION_IDS: string[] = PORTAL_PERMISSIONS.flatMap(
  (portal) =>
    portal.pages.flatMap((page) =>
      page.actions.filter((a) => a.kind === 'view').map((a) => a.id)
    )
);

export const TOTAL_PERMISSION_COUNT = ALL_PERMISSION_IDS.length;

export const INITIAL_ROLES: RoleConfig[] = [
  {
    id: 'role-super-admin',
    name: 'SUPER ADMIN',
    group: 'staff',
    description:
      'Complete view and read-only access across all 3 portals and modules with no editing or deleting permissions.',
    userCount: 1,
    visiblePortals: { lms: true, manpower: true, defects: true },
    enabledPermissions: [...READ_ONLY_PERMISSION_IDS],
  },
  {
    id: 'role-admin',
    name: 'ADMIN',
    group: 'staff',
    description:
      'Root access across all 3 portals, regional hierarchies, user management, and security policies.',
    userCount: 3,
    visiblePortals: { lms: true, manpower: true, defects: true },
    enabledPermissions: [...ALL_PERMISSION_IDS],
  },
  {
    id: 'role-manager',
    name: 'MANAGER',
    group: 'staff',
    description:
      'Oversees line quotas, CTQ audits, workforce allocation, and defect analytics across assigned plants.',
    userCount: 1,
    visiblePortals: { lms: true, manpower: true, defects: true },
    enabledPermissions: [
      'lms.overview.view',
      'lms.overview.export',
      'lms.attendance.view',
      'lms.attendance.export',
      'lms.training.view',
      'lms.training.approve',
      'lms.hierarchy.view',
      'lms.users.view',
      'mp.dashboard.view',
      'mp.dashboard.export',
      'mp.req.view',
      'mp.req.create',
      'mp.req.update',
      'mp.req.approve',
      'mp.alloc.view',
      'mp.alloc.update',
      'mp.alloc.approve',
      'mp.shift.view',
      'mp.shift.create',
      'mp.shift.export',
      'mp.workforce.view',
      'mp.workforce.update',
      'mp.reports.view',
      'mp.reports.export',
      'df.dashboard.view',
      'df.dashboard.export',
      'df.records.view',
      'df.analysis.view',
      'df.capa.view',
      'df.capa.approve',
      'df.reports.view',
      'df.reports.export',
    ],
  },
  {
    id: 'role-instructor',
    name: 'INSTRUCTOR',
    group: 'staff',
    description:
      'DOJO training delivery, course curriculum, barcode attendance, live assessments, and evaluations.',
    userCount: 4,
    visiblePortals: { lms: true, manpower: false, defects: false },
    enabledPermissions: [
      'lms.overview.view',
      'lms.attendance.view',
      'lms.attendance.create',
      'lms.attendance.update',
      'lms.attendance.export',
      'lms.training.view',
      'lms.training.create',
      'lms.training.update',
      'lms.training.approve',
      'lms.hierarchy.view',
    ],
  },
  {
    id: 'role-operator',
    name: 'OPERATOR',
    group: 'operator',
    description:
      'Shop-floor operator access to own DOJO training schedules, SOP guides, and shift rosters.',
    userCount: 6,
    visiblePortals: { lms: true, manpower: true, defects: false },
    enabledPermissions: [
      'lms.overview.view',
      'lms.training.view',
      'mp.shift.view',
    ],
  },
  {
    id: 'role-quality-lead',
    name: 'QUALITY LEAD',
    group: 'staff',
    description:
      'Manages defect logging, Pareto root-cause investigations, CAPA workflows, and quality audits.',
    userCount: 2,
    visiblePortals: { lms: false, manpower: false, defects: true },
    enabledPermissions: [
      'df.dashboard.view',
      'df.dashboard.export',
      'df.entry.view',
      'df.entry.create',
      'df.records.view',
      'df.records.update',
      'df.records.export',
      'df.analysis.view',
      'df.analysis.export',
      'df.capa.view',
      'df.capa.create',
      'df.capa.approve',
      'df.reports.view',
      'df.reports.export',
    ],
  },
];
