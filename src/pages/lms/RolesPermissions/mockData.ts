import type { PortalPermissionConfig, RoleConfig } from './types';

export const PORTAL_PERMISSIONS: PortalPermissionConfig[] = [
  {
    id: 'lms',
    name: 'Learning Center',
    tabLabel: 'Learning Center',
    description:
      'Trainee onboarding, barcode batches, 5-day / 6-day OJT training, assignments, regional units, and access control',
    pages: [
      {
        id: 'lms-overview',
        name: 'Overview',
        route: '/lms/overview',
        description:
          'Centralized overview of DOJO training operations, active trainee batches, audits, and compliance reports',
        actions: [
          {
            id: 'lms.overview.view',
            label: 'View Overview & Graphs',
            description:
              'Allow viewing DOJO training overview, batch metrics, audits, and real-time compliance KPIs',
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
        id: 'lms-barcode',
        name: 'Batch and Barcode',
        route: '/lms/barcode',
        description:
          'Upload training batches, generate unique trainee barcodes, and print barcode labels',
        actions: [
          {
            id: 'lms.barcode.view',
            label: 'View Batches & Barcodes',
            description:
              'Allow viewing uploaded trainee batches and assigned trainee barcode details',
            kind: 'view',
          },
          {
            id: 'lms.barcode.create',
            label: 'Upload Batches & Generate',
            description:
              'Allow uploading new hiring batches and generating unique trainee barcodes',
            kind: 'create',
          },
          {
            id: 'lms.barcode.update',
            label: 'Manage Batch Trainees',
            description:
              'Allow editing batch metadata and updating trainee barcode assignments',
            kind: 'update',
          },
          {
            id: 'lms.barcode.export',
            label: 'Print Barcode Labels',
            description:
              'Allow printing and exporting trainee barcode label sheets for badges',
            kind: 'export',
          },
        ],
      },
      {
        id: 'lms-users',
        name: 'User Management',
        route: '/lms/users',
        description:
          'Manage system users, roles, plant scope mapping, and organizational access',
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
              'Allow onboarding new staff accounts and assigning role templates',
            kind: 'create',
          },
          {
            id: 'lms.users.update',
            label: 'Edit Users & Access Scope',
            description:
              'Allow editing user profiles, plant/department scopes, and account status',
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
        id: 'lms-employees',
        name: 'Employee Management',
        route: '/lms/employees',
        description:
          'Manage converted employees, linked trainee records, work assignments, and employment status',
        actions: [
          {
            id: 'lms.employees.view',
            label: 'View Employee Directory',
            description:
              'Allow viewing converted employee profiles, linked trainee history, and skill status',
            kind: 'view',
          },
          {
            id: 'lms.employees.create',
            label: 'Convert Trainees',
            description:
              'Allow converting qualified DOJO trainees into permanent or contract employees',
            kind: 'create',
          },
          {
            id: 'lms.employees.update',
            label: 'Update Employee Profiles',
            description:
              'Allow editing employee assignments, shift details, and active status',
            kind: 'update',
          },
          {
            id: 'lms.employees.export',
            label: 'Export Employee Records',
            description:
              'Allow exporting employee rosters and linked training profiles',
            kind: 'export',
          },
        ],
      },
      {
        id: 'lms-foundation-training',
        name: '5-Days Training',
        route: '/lms/foundation-training',
        description:
          'Day 1 aptitude test (25Q remotes), color blindness & doctor health sheets, Day 2–4 modules, and Day 5 final L0 assessment',
        actions: [
          {
            id: 'lms.foundation.view',
            label: 'View 5-Day Training',
            description:
              'Allow viewing Day 1–5 induction batches, schedules, and trainee assessment status',
            kind: 'view',
          },
          {
            id: 'lms.foundation.aptitude',
            label: 'Conduct Aptitude & Tests',
            description:
              'Allow running Day 1 remote aptitude tests, projector mode, and Day 2–5 assessments',
            kind: 'create',
          },
          {
            id: 'lms.foundation.colorblind',
            label: 'Fill Color Blindness Sheet',
            description:
              'Allow instructors to record batch Ishihara color blindness results and training logs',
            kind: 'update',
          },
          {
            id: 'lms.foundation.health',
            label: 'Fill Doctor Health Sheet',
            description:
              'Allow OHC doctors to complete individual medical checkup sheets and Fit/Unfit status',
            kind: 'update',
          },
          {
            id: 'lms.foundation.approve',
            label: 'Approve Final & L0',
            description:
              'Allow signing off on Day 5 final assessment results and L0 progression',
            kind: 'approve',
          },
        ],
      },
      {
        id: 'lms-ojt-training',
        name: '6 Days OJT Training',
        route: '/lms/ojt-training',
        description:
          'Track 6-day theoretical and practical on-the-job training, daily station evaluations, and L2 progression',
        actions: [
          {
            id: 'lms.ojt.view',
            label: 'View OJT Trainees',
            description:
              'Allow viewing 6-day OJT batches, assigned stations, and daily evaluation progress',
            kind: 'view',
          },
          {
            id: 'lms.ojt.create',
            label: 'Log Station Evaluations',
            description:
              'Allow recording daily practical station checks and theory assessment scores',
            kind: 'create',
          },
          {
            id: 'lms.ojt.update',
            label: 'Update OJT Progress',
            description:
              'Allow modifying OJT attendance days, mentor feedback, and appraisal readiness',
            kind: 'update',
          },
          {
            id: 'lms.ojt.approve',
            label: 'Approve L2 Progression',
            description:
              'Allow signing off on completed 6-day OJT and promoting trainees to L2',
            kind: 'approve',
          },
        ],
      },
      {
        id: 'lms-courses-papers',
        name: 'Courses and Papers',
        route: '/lms/courses-papers',
        description:
          'Create and manage courses, study materials, and question papers for the first 5 days and higher-level categories',
        actions: [
          {
            id: 'lms.courses.view',
            label: 'View Courses & Papers',
            description:
              'Allow browsing courses, training level categories, study materials, and question papers',
            kind: 'view',
          },
          {
            id: 'lms.courses.create',
            label: 'Add Courses, Categories & Papers',
            description:
              'Allow creating new courses, higher-level categories, study materials, and question papers',
            kind: 'create',
          },
          {
            id: 'lms.courses.update',
            label: 'Manage Course Content',
            description:
              'Allow editing course status, question banks, and uploaded materials',
            kind: 'update',
          },
          {
            id: 'lms.courses.delete',
            label: 'Delete Courses & Papers',
            description:
              'Allow removing obsolete courses, question papers, or study materials',
            kind: 'delete',
          },
        ],
      },
      {
        id: 'lms-instructor-assignment',
        name: 'Instructor Assignment',
        route: '/lms/instructor-assignment',
        description:
          'Assign qualified Grade 1 & Grade 2 instructors to training batches, stages, and assessment sessions',
        actions: [
          {
            id: 'lms.instructors.view',
            label: 'View Assignments',
            description:
              'Allow viewing instructor roster, batch allocations, and capacity utilization',
            kind: 'view',
          },
          {
            id: 'lms.instructors.create',
            label: 'Assign Instructors',
            description:
              'Allow assigning Grade 1 and Grade 2 instructors to active DOJO batches',
            kind: 'create',
          },
          {
            id: 'lms.instructors.update',
            label: 'Update Schedules',
            description:
              'Allow reassigning instructors, updating shift schedules, and editing remarks',
            kind: 'update',
          },
          {
            id: 'lms.instructors.delete',
            label: 'End Assignments',
            description:
              'Allow ending or removing completed or cancelled instructor batch assignments',
            kind: 'delete',
          },
        ],
      },
      {
        id: 'lms-operator-assignment',
        name: 'Operator Assignment',
        route: '/lms/operator-assignment',
        description:
          'Manage certified employee deployment across plants, departments, lines, and workstations',
        actions: [
          {
            id: 'lms.operators.view',
            label: 'View Deployments',
            description:
              'Allow viewing operator workstation assignments, shift rosters, and skill qualifications',
            kind: 'view',
          },
          {
            id: 'lms.operators.create',
            label: 'Assign to Workstations',
            description:
              'Allow deploying qualified operators to production lines and processes',
            kind: 'create',
          },
          {
            id: 'lms.operators.update',
            label: 'Transfer & Rebalance',
            description:
              'Allow updating shift allocations and rebalancing operators across stations',
            kind: 'update',
          },
          {
            id: 'lms.operators.approve',
            label: 'Approve Line Transfers',
            description:
              'Allow approving cross-line and inter-department operator transfers',
            kind: 'approve',
          },
        ],
      },
      {
        id: 'lms-regional-hierarchy',
        name: 'Regional Units',
        route: '/lms/regional-hierarchy',
        description:
          'Manage and view the 8-level organizational structure of regions, plants, departments, sub-departments, YC categories, customers, lines, and processes',
        actions: [
          {
            id: 'lms.hierarchy.view',
            label: 'View Regional Hierarchy',
            description:
              'Allow browsing regional units, plants, departments, customers, lines, and processes',
            kind: 'view',
          },
          {
            id: 'lms.hierarchy.create',
            label: 'Add Units & Lines',
            description:
              'Allow creating new regional units, plants, departments, lines, and processes',
            kind: 'create',
          },
          {
            id: 'lms.hierarchy.update',
            label: 'Edit Structure Details',
            description:
              'Allow updating plant codes, department leads, customer mappings, and line configs',
            kind: 'update',
          },
          {
            id: 'lms.hierarchy.delete',
            label: 'Remove Hierarchy Nodes',
            description:
              'Allow archiving or deleting inactive sub-departments, lines, or processes',
            kind: 'delete',
          },
        ],
      },
      {
        id: 'lms-roles-permissions',
        name: 'Roles & Permissions',
        route: '/lms/roles-permissions',
        description:
          'Control system access, role assignments, portal visibility, and granular action policies',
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
    name: 'Manpower Management',
    tabLabel: 'Manpower Management',
    description:
      'Real-time manpower trends, staffing requirements, monthly DOJO L0 intake planning, and CTQ station monitoring',
    pages: [
      {
        id: 'manpower-overview',
        name: 'Overview',
        route: '/manpower/overview',
        description:
          'Real-time manpower trends, absenteeism, weekly attrition, DOJO pipeline, L1–L4 readiness, and skill distribution',
        actions: [
          {
            id: 'mp.overview.view',
            label: 'View Manpower KPIs',
            description:
              'Allow viewing headcount KPIs, L1–L4 availability, absenteeism, attrition, and skill charts',
            kind: 'view',
          },
          {
            id: 'mp.overview.export',
            label: 'Export Manpower Summary',
            description:
              'Allow exporting manpower trends and shift readiness summaries',
            kind: 'export',
          },
        ],
      },
      {
        id: 'manpower-attendance',
        name: 'Attendance Management',
        route: '/manpower/attendance',
        description:
          'View and manage daily trainee and employee attendance registers synced from external scanning software',
        actions: [
          {
            id: 'lms.attendance.view',
            label: 'View Attendance Registers',
            description:
              'Allow viewing daily trainee and employee attendance logs and check-in times',
            kind: 'view',
          },
          {
            id: 'lms.attendance.create',
            label: 'Sync & Record Attendance',
            description:
              'Allow syncing scanner logs and recording daily classroom or shift presence',
            kind: 'create',
          },
          {
            id: 'lms.attendance.update',
            label: 'Edit Attendance Exceptions',
            description:
              'Allow correcting missed check-ins and updating attendance remarks',
            kind: 'update',
          },
          {
            id: 'lms.attendance.export',
            label: 'Export Attendance Logs',
            description:
              'Allow exporting trainee and employee attendance registers to Excel',
            kind: 'export',
          },
        ],
      },
      {
        id: 'manpower-requirements',
        name: 'Manpower Requirements',
        route: '/manpower/requirements',
        description:
          'Define plant, department, line, shift, and skill-level (L0–L4) manpower requirement targets',
        actions: [
          {
            id: 'mp.req.view',
            label: 'View Staffing Targets',
            description:
              'Allow viewing plant, line, shift, and skill-level manpower requirement entries',
            kind: 'view',
          },
          {
            id: 'mp.req.create',
            label: 'Add Requirement Targets',
            description:
              'Allow creating new monthly manpower requirement targets by hierarchy and skill level',
            kind: 'create',
          },
          {
            id: 'mp.req.update',
            label: 'Edit Staffing Targets',
            description:
              'Allow modifying station headcount quotas, shifts, and skill-level targets',
            kind: 'update',
          },
          {
            id: 'mp.req.delete',
            label: 'Delete Requirements',
            description:
              'Allow removing obsolete or duplicate manpower requirement records',
            kind: 'delete',
          },
          {
            id: 'mp.req.export',
            label: 'Export Requirements',
            description:
              'Allow exporting filtered manpower requirement sheets to Excel',
            kind: 'export',
          },
        ],
      },
      {
        id: 'manpower-dojo-requirements',
        name: 'DOJO Requirements',
        route: '/manpower/dojo-requirements',
        description:
          'Plan and track monthly DOJO L0 trainee intake requirements and hiring pipeline targets',
        actions: [
          {
            id: 'mp.dojo.view',
            label: 'View DOJO Targets',
            description:
              'Allow viewing monthly DOJO L0–L2 trainee intake plans and pipeline summaries',
            kind: 'view',
          },
          {
            id: 'mp.dojo.create',
            label: 'Create DOJO Plans',
            description:
              'Allow adding new monthly DOJO trainee intake requirement entries',
            kind: 'create',
          },
          {
            id: 'mp.dojo.update',
            label: 'Update Intake Targets',
            description:
              'Allow editing monthly DOJO planned trainee counts and target months',
            kind: 'update',
          },
          {
            id: 'mp.dojo.delete',
            label: 'Delete DOJO Entries',
            description:
              'Allow deleting cancelled or superseded DOJO intake plan entries',
            kind: 'delete',
          },
        ],
      },
      {
        id: 'manpower-ctq-monitoring',
        name: 'CTQ Monitoring',
        route: '/manpower/critical-station-monitoring',
        description:
          'Monitor daily CTQ operator presence, absenteeism, buffer coverage, and attrition across critical stations',
        actions: [
          {
            id: 'mp.ctq.view',
            label: 'View CTQ Monitoring',
            description:
              'Allow viewing daily CTQ station presence, absenteeism alerts, and attrition status',
            kind: 'view',
          },
          {
            id: 'mp.ctq.update',
            label: 'Update CTQ Coverage',
            description:
              'Allow logging CTQ operator substitutions, buffer coverage, and station remarks',
            kind: 'update',
          },
          {
            id: 'mp.ctq.export',
            label: 'Export CTQ Report',
            description:
              'Allow exporting daily and monthly CTQ station monitoring reports',
            kind: 'export',
          },
        ],
      },
    ],
  },
  {
    id: 'defects',
    name: 'Defect Management',
    tabLabel: 'Defect Management',
    description:
      'Manufacturing defect logging, Pareto root-cause analysis, CAPA tracking, and quality audit reports',
    pages: [
      {
        id: 'defects-dashboard',
        name: 'Defect Dashboard',
        route: '/defects/dashboard',
        description:
          'Executive summary of manufacturing defect rates, critical quality alerts, and line PPM trends',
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
          'Browse, filter, and review logged manufacturing defect entries across lines, shifts, and operators',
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
          'Investigate Pareto distributions, root-cause patterns, and defect correlation with operator skill levels',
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
        id: 'defects-corrective-actions',
        name: 'Corrective Actions',
        route: '/defects/corrective-actions',
        description:
          'Track containment plans, corrective and preventive actions (CAPA), and retraining triggers',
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
            id: 'df.capa.update',
            label: 'Update Containment Plans',
            description:
              'Allow updating CAPA milestones, owners, and retraining completion notes',
            kind: 'update',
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
        name: 'Reports & Analytics',
        route: '/defects/reports',
        description:
          'Export quality performance reports, defect trend summaries, and corrective action closure metrics',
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
    name: 'Super Admin',
    group: 'staff',
    description:
      'Enterprise-wide administrative authority across all regions, plants, portals, users, and RBAC policies.',
    userCount: 1,
    visiblePortals: { lms: true, manpower: true, defects: true },
    enabledPermissions: [...ALL_PERMISSION_IDS],
  },
  {
    id: 'role-plant-head',
    name: 'Plant Head',
    group: 'staff',
    description:
      'Executive oversight across plant training compliance, manpower readiness, CTQ coverage, and quality defect trends.',
    userCount: 1,
    visiblePortals: { lms: true, manpower: true, defects: true },
    enabledPermissions: [
      'lms.overview.view',
      'lms.overview.export',
      'lms.attendance.view',
      'lms.attendance.export',
      'lms.barcode.view',
      'lms.users.view',
      'lms.employees.view',
      'lms.employees.export',
      'lms.foundation.view',
      'lms.ojt.view',
      'lms.instructors.view',
      'lms.operators.view',
      'lms.operators.approve',
      'lms.hierarchy.view',
      'lms.rbac.view',
      'mp.overview.view',
      'mp.overview.export',
      'mp.req.view',
      'mp.req.export',
      'mp.dojo.view',
      'mp.ctq.view',
      'mp.ctq.export',
      'df.dashboard.view',
      'df.dashboard.export',
      'df.records.view',
      'df.records.export',
      'df.analysis.view',
      'df.analysis.export',
      'df.capa.view',
      'df.capa.approve',
      'df.reports.view',
      'df.reports.export',
    ],
  },
  {
    id: 'role-hod',
    name: 'HOD',
    group: 'staff',
    description:
      'Head of Department overseeing departmental manpower targets, operator deployments, OJT sign-offs, and defect CAPA.',
    userCount: 2,
    visiblePortals: { lms: true, manpower: true, defects: true },
    enabledPermissions: [
      'lms.overview.view',
      'lms.attendance.view',
      'lms.employees.view',
      'lms.employees.update',
      'lms.ojt.view',
      'lms.ojt.approve',
      'lms.operators.view',
      'lms.operators.create',
      'lms.operators.update',
      'lms.operators.approve',
      'lms.hierarchy.view',
      'mp.overview.view',
      'mp.req.view',
      'mp.req.create',
      'mp.req.update',
      'mp.dojo.view',
      'mp.dojo.create',
      'mp.ctq.view',
      'mp.ctq.update',
      'df.dashboard.view',
      'df.records.view',
      'df.analysis.view',
      'df.capa.view',
      'df.capa.update',
      'df.capa.approve',
      'df.reports.view',
    ],
  },
  {
    id: 'role-time-office',
    name: 'Time Office',
    group: 'staff',
    description:
      'Manages daily attendance syncing, shift rosters, hiring batch barcode onboarding, and employee attendance registers.',
    userCount: 2,
    visiblePortals: { lms: true, manpower: true, defects: false },
    enabledPermissions: [
      'lms.overview.view',
      'lms.attendance.view',
      'lms.attendance.create',
      'lms.attendance.update',
      'lms.attendance.export',
      'lms.barcode.view',
      'lms.barcode.create',
      'lms.barcode.update',
      'lms.barcode.export',
      'lms.employees.view',
      'lms.employees.create',
      'lms.employees.update',
      'lms.employees.export',
      'lms.hierarchy.view',
      'mp.overview.view',
      'mp.req.view',
      'mp.dojo.view',
      'mp.ctq.view',
    ],
  },
  {
    id: 'role-quality',
    name: 'Quality',
    group: 'staff',
    description:
      'Quality assurance governance covering defect logging, Pareto root-cause analysis, CAPA closure, and CTQ verification.',
    userCount: 2,
    visiblePortals: { lms: true, manpower: true, defects: true },
    enabledPermissions: [
      'lms.overview.view',
      'lms.employees.view',
      'lms.ojt.view',
      'lms.operators.view',
      'lms.hierarchy.view',
      'mp.ctq.view',
      'mp.ctq.update',
      'mp.ctq.export',
      'df.dashboard.view',
      'df.dashboard.export',
      'df.entry.view',
      'df.entry.create',
      'df.records.view',
      'df.records.update',
      'df.records.delete',
      'df.records.export',
      'df.analysis.view',
      'df.analysis.export',
      'df.capa.view',
      'df.capa.create',
      'df.capa.update',
      'df.capa.approve',
      'df.reports.view',
      'df.reports.export',
    ],
  },
  {
    id: 'role-1st-grade-instructor',
    name: '1st Grade Instructor',
    group: 'staff',
    description:
      'Lead DOJO instructor conducting 5-day induction, aptitude tests, color blindness checks, 6-day OJT evaluations, and L0–L2 approvals.',
    userCount: 3,
    visiblePortals: { lms: true, manpower: false, defects: false },
    enabledPermissions: [
      'lms.overview.view',
      'lms.attendance.view',
      'lms.attendance.create',
      'lms.attendance.update',
      'lms.attendance.export',
      'lms.barcode.view',
      'lms.barcode.export',
      'lms.employees.view',
      'lms.foundation.view',
      'lms.foundation.aptitude',
      'lms.foundation.colorblind',
      'lms.foundation.approve',
      'lms.ojt.view',
      'lms.ojt.create',
      'lms.ojt.update',
      'lms.ojt.approve',
      'lms.instructors.view',
      'lms.operators.view',
      'lms.hierarchy.view',
    ],
  },
  {
    id: 'role-2nd-grade-instructor',
    name: '2nd Grade Instructor',
    group: 'staff',
    description:
      'Classroom and shopfloor DOJO instructor handling attendance, daily practical sessions, and trainee assessments.',
    userCount: 3,
    visiblePortals: { lms: true, manpower: false, defects: false },
    enabledPermissions: [
      'lms.overview.view',
      'lms.attendance.view',
      'lms.attendance.create',
      'lms.barcode.view',
      'lms.employees.view',
      'lms.foundation.view',
      'lms.foundation.aptitude',
      'lms.foundation.colorblind',
      'lms.ojt.view',
      'lms.ojt.create',
      'lms.ojt.update',
      'lms.instructors.view',
      'lms.hierarchy.view',
    ],
  },
  {
    id: 'role-lc-trainer',
    name: 'LC Trainer',
    group: 'staff',
    description:
      'Learning Center trainer facilitating classroom modules, practical line demonstrations, and daily trainee progress tracking.',
    userCount: 2,
    visiblePortals: { lms: true, manpower: false, defects: false },
    enabledPermissions: [
      'lms.overview.view',
      'lms.attendance.view',
      'lms.attendance.create',
      'lms.barcode.view',
      'lms.foundation.view',
      'lms.foundation.aptitude',
      'lms.ojt.view',
      'lms.ojt.create',
      'lms.instructors.view',
    ],
  },
  {
    id: 'role-doctor',
    name: 'Doctor',
    group: 'staff',
    description:
      'Occupational Health Centre (OHC) medical screening, individual trainee health checkups, and Fit/Unfit medical clearance.',
    userCount: 1,
    visiblePortals: { lms: true, manpower: false, defects: false },
    enabledPermissions: [
      'lms.attendance.view',
      'lms.foundation.view',
      'lms.foundation.health',
    ],
  },
  {
    id: 'role-lc-incharge',
    name: 'LC Incharge',
    group: 'staff',
    description:
      'Learning Center Incharge overseeing end-to-end DOJO operations, batch schedules, instructor assignments, and certification sign-offs.',
    userCount: 1,
    visiblePortals: { lms: true, manpower: true, defects: false },
    enabledPermissions: [
      'lms.overview.view',
      'lms.overview.export',
      'lms.attendance.view',
      'lms.attendance.create',
      'lms.attendance.update',
      'lms.attendance.export',
      'lms.barcode.view',
      'lms.barcode.create',
      'lms.barcode.update',
      'lms.barcode.export',
      'lms.employees.view',
      'lms.employees.create',
      'lms.employees.update',
      'lms.employees.export',
      'lms.foundation.view',
      'lms.foundation.aptitude',
      'lms.foundation.colorblind',
      'lms.foundation.approve',
      'lms.ojt.view',
      'lms.ojt.create',
      'lms.ojt.update',
      'lms.ojt.approve',
      'lms.instructors.view',
      'lms.instructors.create',
      'lms.instructors.update',
      'lms.instructors.delete',
      'lms.operators.view',
      'lms.operators.create',
      'lms.operators.update',
      'lms.hierarchy.view',
      'mp.overview.view',
      'mp.dojo.view',
      'mp.dojo.create',
      'mp.dojo.update',
    ],
  },
];
