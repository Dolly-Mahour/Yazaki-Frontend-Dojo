import * as Dialog from '@radix-ui/react-dialog';
import {
  Building2,
  Calendar,
  Download,
  Eye,
  MessageSquareText,
  QrCode,
  Search,
  Star,
  User,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { DashboardKpiTile } from '../../../components/ui/DashboardKpiTile';
import { FilterPanelCard } from '../../../components/ui/FilterPanelCard';
import { useHierarchyService, type FullHierarchyData } from '../../../services';
import { cn } from '../../../utils/cn';
import {
  PlantQrModal,
  type DepartmentOption,
  type PlantOption,
} from './components/PlantQrModal';
import { useFeedbackStorage } from './storage';
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_STATUSES,
  RATING_LABELS,
  type FeedbackStatus,
  type FeedbackSubmission,
} from './types';

const FALLBACK_PLANTS: PlantOption[] = [
  { id: 'gujarat', name: 'Gujarat Plant', regionName: 'West Region' },
  { id: 'pune', name: 'Pune Plant', regionName: 'West Region' },
  { id: 'chennai', name: 'Chennai Plant', regionName: 'South Region' },
  { id: 'bhiwadi', name: 'Bhiwadi Plant', regionName: 'North Region' },
];

const STATUS_BADGE_CLASS: Record<FeedbackStatus, string> = {
  New: 'border-amber-200 bg-amber-50 text-amber-700',
  Reviewed: 'border-blue-200 bg-blue-50 text-blue-700',
  'Action Taken': 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function FeedbackPage() {
  const hierarchyService = useHierarchyService();
  const { submissions, updateReview } = useFeedbackStorage();

  const [liveHierarchy, setLiveHierarchy] = useState<FullHierarchyData | null>(
    null
  );
  const [qrModalOpen, setQrModalOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [ratingFilter, setRatingFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Detail & Review Modal
  const [selectedFeedback, setSelectedFeedback] =
    useState<FeedbackSubmission | null>(null);
  const [reviewStatus, setReviewStatus] = useState<FeedbackStatus>('Reviewed');
  const [reviewNotes, setReviewNotes] = useState('');

  useEffect(() => {
    let active = true;
    hierarchyService
      .getFullHierarchy()
      .then((data) => {
        if (active) setLiveHierarchy(data);
      })
      .catch(() => {
        // Fallback plants used if hierarchy endpoint unavailable
      });
    return () => {
      active = false;
    };
  }, [hierarchyService]);

  const plantOptions: PlantOption[] = useMemo(() => {
    if (!liveHierarchy || liveHierarchy.units.length === 0) {
      return FALLBACK_PLANTS;
    }
    const regionMap = new Map(
      liveHierarchy.regionalUnits.map((r) => [r.id, r.name])
    );
    return liveHierarchy.units.map((u) => ({
      id: String(u.id),
      name: u.name,
      regionName: regionMap.get(u.regionalUnitId) ?? '',
    }));
  }, [liveHierarchy]);

  const departmentOptions: DepartmentOption[] = useMemo(() => {
    if (!liveHierarchy) return [];
    return liveHierarchy.departments.map((d) => ({
      id: String(d.id),
      name: d.name,
      plantId: String(d.unitId),
    }));
  }, [liveHierarchy]);

  // Combined unique plant names for filter dropdown
  const filterPlantNames = useMemo(() => {
    const names = new Set<string>();
    for (const p of plantOptions) names.add(p.name);
    for (const s of submissions) {
      if (s.plantName) names.add(s.plantName);
    }
    return Array.from(names).sort();
  }, [plantOptions, submissions]);

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.filter((item) => {
      if (plantFilter !== 'ALL' && item.plantName !== plantFilter) return false;
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter)
        return false;
      if (ratingFilter !== 'ALL' && String(item.rating) !== ratingFilter)
        return false;
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (q) {
        const hay = [
          item.id,
          item.personName,
          item.employeeOrTraineeId,
          item.plantName,
          item.departmentName,
          item.category,
          item.subject,
          item.comments,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    submissions,
    searchQuery,
    plantFilter,
    categoryFilter,
    ratingFilter,
    statusFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSubmissions.length / pageSize)
  );
  const safePage = Math.min(page, totalPages);
  const paginatedSubmissions = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredSubmissions.slice(start, start + pageSize);
  }, [filteredSubmissions, safePage, pageSize]);

  const kpis = useMemo(() => {
    const total = submissions.length;
    const avg =
      total > 0
        ? (
            submissions.reduce((sum, s) => sum + s.rating, 0) / total
          ).toFixed(1)
        : '0.0';
    const newCount = submissions.filter((s) => s.status === 'New').length;
    const actionTaken = submissions.filter(
      (s) => s.status === 'Action Taken'
    ).length;
    return { total, avg, newCount, actionTaken };
  }, [submissions]);

  const hasFilters =
    searchQuery.trim() !== '' ||
    plantFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    ratingFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  const handleClearFilters = () => {
    setSearchQuery('');
    setPlantFilter('ALL');
    setCategoryFilter('ALL');
    setRatingFilter('ALL');
    setStatusFilter('ALL');
    setPage(1);
  };

  const openDetailModal = (item: FeedbackSubmission) => {
    setSelectedFeedback(item);
    setReviewStatus(item.status);
    setReviewNotes(item.reviewNotes ?? '');
  };

  const handleSaveReview = () => {
    if (!selectedFeedback) return;
    updateReview(selectedFeedback.id, reviewStatus, reviewNotes);
    toast.success(`Updated feedback ${selectedFeedback.id} to "${reviewStatus}".`);
    setSelectedFeedback(null);
  };

  const handleExportCsv = () => {
    if (filteredSubmissions.length === 0) {
      toast.info('No feedback entries to export.');
      return;
    }

    const headers = [
      'Ref ID',
      'Submitted At',
      'Plant',
      'Region',
      'Department',
      'Shift',
      'Submitted By',
      'Employee/Trainee ID',
      'Role',
      'Category',
      'Rating',
      'Subject',
      'Comments',
      'Status',
      'Source',
      'Review Notes',
    ];

    const rows = filteredSubmissions.map((s) => [
      s.id,
      formatDateTime(s.submittedAt),
      s.plantName,
      s.regionName,
      s.departmentName,
      s.shift,
      s.personName,
      s.employeeOrTraineeId,
      s.personType,
      s.category,
      `${s.rating}/5`,
      s.subject,
      s.comments,
      s.status,
      s.source,
      s.reviewNotes ?? '',
    ]);

    const csv =
      '\uFEFF' +
      [headers, ...rows]
        .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Plant_Feedback_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredSubmissions.length} feedback records.`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Plant Feedback"
        description="Review feedback submitted by plant personnel via QR code scans and generate printable QR codes for any plant."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="h-4 w-4" />}
              onClick={handleExportCsv}
            >
              Export CSV
            </Button>
            <Button
              variant="navy"
              size="sm"
              leftIcon={<QrCode className="h-4 w-4" />}
              onClick={() => setQrModalOpen(true)}
            >
              Plant QR Code
            </Button>
          </div>
        }
      />

      {/* KPI Tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <DashboardKpiTile
          label="Total Feedback"
          value={kpis.total}
          subtitle="Submitted across plants"
          tone="slate"
        />
        <DashboardKpiTile
          label="Average Rating"
          value={`${kpis.avg} / 5`}
          subtitle="Overall plant satisfaction"
          tone="blue"
        />
        <DashboardKpiTile
          label="New / Pending Review"
          value={kpis.newCount}
          subtitle="Awaiting LC team review"
          tone="crimson"
        />
        <DashboardKpiTile
          label="Action Taken"
          value={kpis.actionTaken}
          subtitle="Resolved & closed items"
          tone="emerald"
        />
      </div>

      {/* Filters */}
      <FilterPanelCard title="Feedback Filters">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, ID, subject..."
            className="h-7.5 w-full rounded-full border border-slate-200 bg-slate-50 pr-3 pl-8 text-xs font-medium text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by Plant"
          value={plantFilter}
          onChange={(e) => {
            setPlantFilter(e.target.value);
            setPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Plants</option>
          {filterPlantNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Category"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Categories</option>
          {FEEDBACK_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Rating"
          value={ratingFilter}
          onChange={(e) => {
            setRatingFilter(e.target.value);
            setPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Ratings</option>
          <option value="5">5 Stars — Excellent</option>
          <option value="4">4 Stars — Very Good</option>
          <option value="3">3 Stars — Good</option>
          <option value="2">2 Stars — Fair</option>
          <option value="1">1 Star — Poor</option>
        </select>

        <select
          aria-label="Filter by Status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-7.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {FEEDBACK_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-navy-900"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </FilterPanelCard>

      {/* Feedback Table */}
      <div className="dojo-card overflow-hidden rounded-2xl border border-slate-200/90 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <MessageSquareText className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-navy-900">
              Submitted Feedback ({filteredSubmissions.length})
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="h-7 rounded-md border border-slate-200 bg-slate-50 px-2 text-xs font-semibold text-navy-900 focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th className="whitespace-nowrap px-4 py-3">Ref &amp; Date</th>
                <th className="whitespace-nowrap px-4 py-3">Plant / Dept</th>
                <th className="whitespace-nowrap px-4 py-3">Submitted By</th>
                <th className="whitespace-nowrap px-4 py-3">Category</th>
                <th className="whitespace-nowrap px-4 py-3">Rating</th>
                <th className="px-4 py-3">Subject &amp; Feedback</th>
                <th className="whitespace-nowrap px-4 py-3">Status</th>
                <th className="whitespace-nowrap px-4 py-3 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedSubmissions.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No feedback submissions match your filters. Click{' '}
                    <span className="font-semibold text-navy-900">
                      Plant QR Code
                    </span>{' '}
                    to generate a scannable feedback link.
                  </td>
                </tr>
              ) : (
                paginatedSubmissions.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      <p className="font-mono font-bold text-navy-900">
                        {item.id}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {formatDateTime(item.submittedAt)}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      <p className="font-semibold text-navy-900">
                        {item.plantName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {item.departmentName} · {item.shift}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      <p className="font-semibold text-navy-900">
                        {item.personName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {item.personType}
                        {!item.isAnonymous && item.employeeOrTraineeId !== '—'
                          ? ` · ${item.employeeOrTraineeId}`
                          : ''}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {item.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={cn(
                              'h-3.5 w-3.5',
                              star <= item.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-200'
                            )}
                          />
                        ))}
                      </div>
                      <p className="mt-0.5 text-[10.5px] font-medium text-slate-500">
                        {item.rating}/5 ({RATING_LABELS[item.rating]})
                      </p>
                    </td>
                    <td className="max-w-xs px-4 py-3 align-top">
                      <p className="font-semibold text-navy-900">
                        {item.subject}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                        {item.comments}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      <span
                        className={cn(
                          'inline-flex rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold',
                          STATUS_BADGE_CLASS[item.status]
                        )}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right align-top">
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                        onClick={() => openDetailModal(item)}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-600">
            <span>
              Page <strong className="text-navy-900">{safePage}</strong> of{' '}
              <strong className="text-navy-900">{totalPages}</strong>
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Plant QR Code Generator Modal */}
      <PlantQrModal
        open={qrModalOpen}
        onOpenChange={setQrModalOpen}
        plants={plantOptions}
        departments={departmentOptions}
      />

      {/* Feedback Detail & Review Modal */}
      <Dialog.Root
        open={Boolean(selectedFeedback)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setSelectedFeedback(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-900/50 backdrop-blur-xs" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[95vw] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none">
            {selectedFeedback && (
              <>
                <div className="flex items-center justify-between border-b border-slate-100 bg-navy-900 px-5 py-3.5 text-white">
                  <div>
                    <Dialog.Title className="text-sm font-bold">
                      Feedback {selectedFeedback.id}
                    </Dialog.Title>
                    <Dialog.Description className="text-[11px] text-slate-300">
                      {selectedFeedback.source} ·{' '}
                      {formatDateTime(selectedFeedback.submittedAt)}
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close modal"
                      className="cursor-pointer rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="space-y-4 p-5 text-xs">
                  <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-start gap-2">
                      <Building2 className="mt-0.5 h-3.5 w-3.5 text-brand-600" />
                      <div>
                        <p className="text-[10.5px] font-semibold text-slate-500">
                          Plant &amp; Dept
                        </p>
                        <p className="font-bold text-navy-900">
                          {selectedFeedback.plantName}
                        </p>
                        <p className="text-[11px] text-slate-600">
                          {selectedFeedback.departmentName} ·{' '}
                          {selectedFeedback.shift}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <User className="mt-0.5 h-3.5 w-3.5 text-navy-700" />
                      <div>
                        <p className="text-[10.5px] font-semibold text-slate-500">
                          Submitted By
                        </p>
                        <p className="font-bold text-navy-900">
                          {selectedFeedback.personName}
                        </p>
                        <p className="text-[11px] text-slate-600">
                          {selectedFeedback.personType}
                          {!selectedFeedback.isAnonymous &&
                          selectedFeedback.employeeOrTraineeId !== '—'
                            ? ` · ${selectedFeedback.employeeOrTraineeId}`
                            : ''}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {selectedFeedback.category}
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={cn(
                            'h-4 w-4',
                            star <= selectedFeedback.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-200'
                          )}
                        />
                      ))}
                      <span className="ml-1 font-bold text-navy-900">
                        {selectedFeedback.rating}/5
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <p className="text-sm font-bold text-navy-900">
                      {selectedFeedback.subject}
                    </p>
                    <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                      {selectedFeedback.comments}
                    </p>
                  </div>

                  {/* Review Status & Action Notes */}
                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Review Status
                      </label>
                      <select
                        value={reviewStatus}
                        onChange={(e) =>
                          setReviewStatus(e.target.value as FeedbackStatus)
                        }
                        className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                      >
                        {FEEDBACK_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Review / Action Notes
                      </label>
                      <textarea
                        rows={3}
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        placeholder="Add follow-up actions or resolution notes..."
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
                      />
                    </div>

                    {selectedFeedback.reviewedAt && (
                      <p className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Calendar className="h-3 w-3" />
                        Last updated: {formatDateTime(selectedFeedback.reviewedAt)}
                      </p>
                    )}

                    <div className="flex justify-end gap-2 pt-1">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedFeedback(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="navy"
                        size="sm"
                        onClick={handleSaveReview}
                      >
                        Save Review
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
