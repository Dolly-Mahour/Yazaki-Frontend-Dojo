import { cn } from '../../../../utils/cn';

type BadgeTone =
  | 'Not Started'
  | 'In Progress'
  | 'Pending'
  | 'Passed'
  | 'Failed'
  | 'Terminated'
  | 'Completed'
  | 'Fit'
  | 'Unfit'
  | 'Pass'
  | 'Fail'
  | 'Present'
  | 'Absent'
  | 'Paired'
  | 'Not Paired'
  | 'Connection Error'
  | 'Approved'
  | 'Rejected'
  | 'Promoted to L0'
  | 'Active'
  | 'Draft';

const TONE_MAP: Record<BadgeTone, string> = {
  'Not Started': 'border-slate-200 bg-slate-100 text-slate-600',
  'In Progress': 'border-blue-200 bg-blue-50 text-blue-700',
  Pending: 'border-orange-200 bg-orange-50 text-orange-700',
  Passed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Pass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Fit: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Present: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Paired: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Completed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Promoted to L0': 'border-purple-200 bg-purple-50 text-purple-700',
  Failed: 'border-red-200 bg-red-50 text-red-700',
  Fail: 'border-red-200 bg-red-50 text-red-700',
  Unfit: 'border-red-200 bg-red-50 text-red-700',
  Absent: 'border-red-200 bg-red-50 text-red-700',
  Terminated: 'border-red-300 bg-red-100 text-red-800',
  Rejected: 'border-red-200 bg-red-50 text-red-700',
  'Connection Error': 'border-red-200 bg-red-50 text-red-700',
  'Not Paired': 'border-orange-200 bg-orange-50 text-orange-700',
  Draft: 'border-slate-200 bg-slate-100 text-slate-600',
};

export function StatusBadge({
  status,
  className,
}: {
  status: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap',
        TONE_MAP[status],
        className
      )}
    >
      {status}
    </span>
  );
}
