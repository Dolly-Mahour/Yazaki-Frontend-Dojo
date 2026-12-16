import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  FileText,
  GraduationCap,
  Monitor,
  Search,
  ShieldCheck,
  UserCog,
  Users,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/layout/PageHeader';
import { cn } from '../../../utils/cn';

interface KpiCardItem {
  id: string;
  label: string;
  value: number;
  trend: string;
  icon: typeof Users;
  iconBg: string;
  iconColor: string;
  glowBg: string;
  targetPath: string;
}

interface TraineeRow {
  id: string;
  initials: string;
  avatarBg: string;
  name: string;
  email: string;
  empId: string;
  designation: string;
  grade: string;
  department: string;
  placement: string;
  shift: string;
  doj: string;
  skillLevel: string;
  skillBadgeClass: string;
}

const KPI_CARDS: KpiCardItem[] = [
  {
    id: 'total-users',
    label: 'Total Users',
    value: 6,
    trend: '+0%',
    icon: Users,
    iconBg: 'bg-red-50',
    iconColor: 'text-brand-600',
    glowBg: 'from-red-100/70',
    targetPath: '/lms/organisation',
  },
  {
    id: 'total-employees',
    label: 'Total Employees',
    value: 15,
    trend: '+0%',
    icon: Briefcase,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    glowBg: 'from-blue-100/70',
    targetPath: '/lms/employee-skills',
  },
  {
    id: 'dojo-trainees',
    label: 'Total DOJO Trainees',
    value: 6,
    trend: '+0%',
    icon: GraduationCap,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    glowBg: 'from-emerald-100/70',
    targetPath: '/lms/batches',
  },
  {
    id: 'active-courses',
    label: 'Active Courses',
    value: 5,
    trend: '+0%',
    icon: BookOpen,
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    glowBg: 'from-purple-100/70',
    targetPath: '/lms/training-tests',
  },
  {
    id: 'in-training',
    label: 'Trainees in Training',
    value: 3,
    trend: '+0%',
    icon: Monitor,
    iconBg: 'bg-orange-50',
    iconColor: 'text-orange-500',
    glowBg: 'from-orange-100/70',
    targetPath: '/lms/attendance',
  },
  {
    id: 'question-papers',
    label: 'Question Papers',
    value: 3,
    trend: '+0%',
    icon: FilePlus2,
    iconBg: 'bg-teal-50',
    iconColor: 'text-teal-600',
    glowBg: 'from-teal-100/70',
    targetPath: '/lms/training-tests',
  },
];

const DEMO_TRAINEES: TraineeRow[] = [
  {
    id: 'tr-1',
    initials: 'NK',
    avatarBg: 'bg-blue-500',
    name: 'Nikhil Gaikwad',
    email: 'nikhil.gaikwad@yazaki.com',
    empId: 'YZ-1809',
    designation: 'DOJO Trainee',
    grade: 'Worker • Direct',
    department: 'Wire Harness Assembly',
    placement: 'Main body Assembly',
    shift: 'Shift A',
    doj: '2026-12-01',
    skillLevel: 'L0 (Training)',
    skillBadgeClass: 'bg-blue-50 text-blue-700 border-blue-200/70',
  },
  {
    id: 'tr-2',
    initials: 'AS',
    avatarBg: 'bg-emerald-500',
    name: 'Amit Sharma',
    email: 'amit.sharma@yazaki.com',
    empId: 'YZ-1810',
    designation: 'DOJO Trainee',
    grade: 'Operator',
    department: 'Final Assembly',
    placement: 'Line 1',
    shift: 'Shift B',
    doj: '2026-11-28',
    skillLevel: 'L1',
    skillBadgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  },
  {
    id: 'tr-3',
    initials: 'SY',
    avatarBg: 'bg-purple-600',
    name: 'Saurabh Yadav',
    email: 'saurabh.yadav@yazaki.com',
    empId: 'YZ-1811',
    designation: 'DOJO Trainee',
    grade: 'Technician',
    department: 'Quality Control',
    placement: 'QC Section',
    shift: 'Shift A',
    doj: '2026-11-25',
    skillLevel: 'L2',
    skillBadgeClass: 'bg-purple-50 text-purple-700 border-purple-200/70',
  },
];

const QUICK_ACTIONS = [
  {
    id: 'manage-users',
    label: 'Manage Users',
    icon: UserCog,
    iconBg: 'bg-red-50',
    iconColor: 'text-brand-600',
    targetPath: '/lms/batches',
  },
  {
    id: 'add-course',
    label: 'Add Course',
    icon: BookOpen,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    targetPath: '/lms/training-tests',
  },
  {
    id: 'create-paper',
    label: 'Create Question Paper',
    icon: FilePlus2,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    targetPath: '/lms/training-tests',
  },
  {
    id: 'view-reports',
    label: 'View Reports',
    icon: BarChart3,
    iconBg: 'bg-orange-50',
    iconColor: 'text-orange-500',
    targetPath: '/lms/reports-audit',
  },
];

const AUDIT_REPORTS = [
  {
    id: 'aud-1',
    title: 'IATF 16949 DOJO Training Compliance Audit',
    category: 'Compliance Audit',
    date: '2026-12-12',
    auditor: 'Quality Assurance Team',
    status: 'Compliant',
    statusClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  },
  {
    id: 'aud-2',
    title: 'Monthly Operator Skill Matrix & Certification Report',
    category: 'Training Report',
    date: '2026-12-10',
    auditor: 'Rajesh Sharma',
    status: 'Published',
    statusClass: 'bg-blue-50 text-blue-700 border-blue-200/70',
  },
  {
    id: 'aud-3',
    title: 'Batch Induction Attendance & Barcode Verification Log',
    category: 'Attendance Audit',
    date: '2026-12-08',
    auditor: 'DOJO Coordinator',
    status: 'Pending Review',
    statusClass: 'bg-orange-50 text-orange-700 border-orange-200/70',
  },
];

export function OverviewPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTrainees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DEMO_TRAINEES;
    return DEMO_TRAINEES.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.empId.toLowerCase().includes(q) ||
        t.department.toLowerCase().includes(q) ||
        t.skillLevel.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="space-y-6">
      {/* Page Title & Subtitle (Matched to Screenshot) */}
      <PageHeader
        title="LMS Overview"
        description="Comprehensive dashboard for DOJO trainees, examination assessments, curriculum statistics, and workforce readiness."
      />

      {/* 6 KPI Metric Cards (3x2 Grid) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {KPI_CARDS.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: index * 0.04 }}
              onClick={() => navigate(card.targetPath)}
              className="dojo-card group relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-2xl p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-12px_rgba(14,26,53,0.14)]"
            >
              {/* Soft Pastel Bottom-Right Radial Glow (Matched to Screenshot) */}
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute -bottom-10 -right-8 h-32 w-40 rounded-full bg-gradient-to-tl to-transparent opacity-80 blur-xl transition-opacity group-hover:opacity-100',
                  card.glowBg
                )}
              />

              <div className="relative z-10 flex items-center gap-4">
                <div
                  className={cn(
                    'flex h-13 w-13 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105',
                    card.iconBg,
                    card.iconColor
                  )}
                >
                  <Icon className="h-6 w-6" strokeWidth={1.9} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-600">
                    {card.label}
                  </p>
                  <p className="mt-0.5 text-2xl font-bold tracking-tight text-navy-900">
                    {card.value}
                  </p>
                  <div className="mt-1 flex items-center gap-1 text-[11px]">
                    <span className="inline-flex items-center font-semibold text-emerald-600">
                      <ArrowUp className="mr-0.5 h-3 w-3" />
                      {card.trend}
                    </span>
                    <span className="text-slate-500">from last month</span>
                  </div>
                </div>
              </div>

              <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-500 transition-all duration-150 group-hover:translate-x-0.5 group-hover:bg-navy-900 group-hover:text-white">
                <ArrowRight className="h-4 w-4" />
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Bottom Row: DOJO Trainee Workforce Table + Dark Navy Quick Actions Card */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: DOJO Trainee Workforce */}
        <div className="dojo-card overflow-hidden rounded-2xl xl:col-span-9">
          {/* Card Header */}
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="h-5 w-1 rounded-full bg-brand-600" />
              <h2 className="text-[15px] font-bold text-navy-900">
                DOJO Trainee Workforce
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/lms/batches')}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <div className="relative flex-1 sm:w-56 sm:flex-initial">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search trainees..."
                  aria-label="Search trainees"
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-8.5 pr-3 text-xs text-slate-800 placeholder:text-slate-400 transition-colors focus:border-navy-700 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Responsive Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                  <th className="px-5 py-3">Trainee</th>
                  <th className="px-4 py-3">Emp ID</th>
                  <th className="px-4 py-3">Designation &amp; Grade</th>
                  <th className="px-4 py-3">Department &amp; Placement</th>
                  <th className="px-4 py-3">Shift &amp; DOJ</th>
                  <th className="px-5 py-3 text-right">Skill Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredTrainees.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-xs text-slate-500"
                    >
                      No trainees match &ldquo;{searchQuery}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  filteredTrainees.map((trainee) => (
                    <tr
                      key={trainee.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-xs',
                              trainee.avatarBg
                            )}
                          >
                            {trainee.initials}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-navy-900">
                              {trainee.name}
                            </p>
                            <p className="truncate text-[11px] text-slate-400">
                              {trainee.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-navy-900">
                        {trainee.empId}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-navy-900">
                          {trainee.designation}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {trainee.grade}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-navy-900">
                          {trainee.department}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {trainee.placement}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-navy-900">
                          {trainee.shift}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          DOJ: {trainee.doj}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold',
                            trainee.skillBadgeClass
                          )}
                        >
                          {trainee.skillLevel}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Quick Actions Dark Navy + Crimson Glow Card (Matched to Screenshot) */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-navy-900 p-5 text-white shadow-[0_14px_32px_-10px_rgba(14,26,53,0.35)] xl:col-span-3">
          {/* Signature Crimson Red Corner Sweeps */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-600/85 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full bg-brand-600/75 blur-2xl"
          />

          <div className="relative z-10">
            <div className="mb-4 flex items-center gap-2">
              <Zap className="h-4 w-4 fill-brand-500 text-brand-500" />
              <h2 className="text-[15px] font-bold tracking-tight text-white">
                Quick Actions
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => navigate(action.targetPath)}
                    className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl bg-white px-2.5 py-4 text-center shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div
                      className={cn(
                        'mb-2.5 flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-150 group-hover:scale-105',
                        action.iconBg,
                        action.iconColor
                      )}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.9} />
                    </div>
                    <span className="text-[11px] font-semibold leading-snug text-navy-900">
                      {action.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      {/* Audits & Reports Summary Section */}
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-full bg-brand-600" />
            <h2 className="text-[15px] font-bold text-navy-900">
              Audits &amp; Compliance Reports
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate('/lms/reports-audit')}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <FileText className="h-3.5 w-3.5 text-brand-600" />
            <span>Open Reports &amp; Audit</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0">
          {AUDIT_REPORTS.map((report) => (
            <div
              key={report.id}
              className="flex flex-col justify-between gap-3 p-5 transition-colors hover:bg-slate-50/70"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-navy-900">
                  {report.status === 'Compliant' ? (
                    <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
                  ) : report.status === 'Published' ? (
                    <CheckCircle2 className="h-4.5 w-4.5 text-blue-600" />
                  ) : (
                    <ClipboardCheck className="h-4.5 w-4.5 text-orange-600" />
                  )}
                </div>
                <span
                  className={cn(
                    'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                    report.statusClass
                  )}
                >
                  {report.status}
                </span>
              </div>

              <div>
                <p className="text-[11px] font-medium text-slate-400">
                  {report.category}
                </p>
                <p className="mt-0.5 text-xs font-semibold leading-snug text-navy-900">
                  {report.title}
                </p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{report.auditor}</span>
                <span>{report.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
