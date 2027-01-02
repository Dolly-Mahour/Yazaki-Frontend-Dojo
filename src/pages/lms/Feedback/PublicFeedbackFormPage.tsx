import {
  Building2,
  CheckCircle2,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { BrandLogo } from '../../../components/common/BrandLogo';
import { YazakiWaveBackground } from '../../../components/common/YazakiWaveBackground';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../utils/cn';
import { addFeedbackSubmission } from './storage';
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_PERSON_TYPES,
  RATING_LABELS,
  type FeedbackCategory,
  type FeedbackPersonType,
  type FeedbackRating,
  type FeedbackSubmission,
} from './types';

const DEFAULT_PLANTS = [
  'Gujarat Plant',
  'Pune Plant',
  'Chennai Plant',
  'Bhiwadi Plant',
  'Sanand Plant',
];

const SHIFTS = ['Shift A', 'General', 'Shift B', 'Shift C'] as const;

export function PublicFeedbackFormPage() {
  const [searchParams] = useSearchParams();
  const qrPlant = searchParams.get('plant')?.trim() ?? '';
  const qrRegion = searchParams.get('region')?.trim() ?? '';
  const qrDept = searchParams.get('dept')?.trim() ?? '';
  const isQrSource = searchParams.get('src') === 'qr';

  const plantSuggestions = useMemo(() => {
    if (!qrPlant) return DEFAULT_PLANTS;
    return DEFAULT_PLANTS.includes(qrPlant)
      ? DEFAULT_PLANTS
      : [qrPlant, ...DEFAULT_PLANTS];
  }, [qrPlant]);

  const [plantName, setPlantName] = useState(qrPlant || DEFAULT_PLANTS[0]);
  const [regionName, setRegionName] = useState(qrRegion);
  const [departmentName, setDepartmentName] = useState(qrDept);
  const [shift, setShift] = useState<string>('Shift A');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [personName, setPersonName] = useState('');
  const [employeeOrTraineeId, setEmployeeOrTraineeId] = useState('');
  const [personType, setPersonType] = useState<FeedbackPersonType>('Operator');
  const [category, setCategory] =
    useState<FeedbackCategory>('Training Quality');
  const [rating, setRating] = useState<FeedbackRating>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [subject, setSubject] = useState('');
  const [comments, setComments] = useState('');
  const [submittedRecord, setSubmittedRecord] =
    useState<FeedbackSubmission | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!plantName.trim()) {
      toast.error('Please select or enter your plant.');
      return;
    }
    if (!isAnonymous && !personName.trim()) {
      toast.error('Please enter your name or choose Submit Anonymously.');
      return;
    }
    if (!subject.trim()) {
      toast.error('Please enter a short feedback subject.');
      return;
    }
    if (comments.trim().length < 10) {
      toast.error('Please provide at least 10 characters of feedback details.');
      return;
    }

    const created = addFeedbackSubmission({
      plantName: plantName.trim(),
      regionName: regionName.trim() || 'Plant Unit',
      departmentName: departmentName.trim() || 'General',
      shift,
      personName: isAnonymous ? 'Anonymous' : personName.trim(),
      employeeOrTraineeId: isAnonymous
        ? '—'
        : employeeOrTraineeId.trim() || '—',
      personType,
      isAnonymous,
      category,
      rating,
      subject: subject.trim(),
      comments: comments.trim(),
      source: isQrSource ? 'QR Code Scan' : 'Direct Link',
    });

    setSubmittedRecord(created);
    toast.success('Thank you! Your feedback has been submitted.');
  };

  const handleReset = () => {
    setSubmittedRecord(null);
    setSubject('');
    setComments('');
    setRating(5);
    setHoverRating(0);
    if (!isAnonymous) {
      setPersonName('');
      setEmployeeOrTraineeId('');
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-8">
      <YazakiWaveBackground />

      <div className="relative z-10 w-full max-w-xl">
        {/* Top Brand Header */}
        <div className="mb-5 flex flex-col items-center text-center">
          <BrandLogo className="h-9" />
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[11px] font-bold text-brand-700">
            <Building2 className="h-3.5 w-3.5" />
            <span>{plantName || 'Yazaki Plant'} · Plant Feedback Form</span>
          </div>
        </div>

        {submittedRecord ? (
          <div className="dojo-card rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-5 text-xl font-extrabold text-navy-900">
              Feedback Submitted Successfully
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Thank you for sharing your input for{' '}
              <span className="font-semibold text-navy-900">
                {submittedRecord.plantName}
              </span>
              . Your feedback is now visible to the Learning Center team.
            </p>

            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs">
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500">Reference ID</span>
                <span className="font-mono font-bold text-navy-900">
                  {submittedRecord.id}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200/70 py-1">
                <span className="text-slate-500">Category</span>
                <span className="font-semibold text-navy-900">
                  {submittedRecord.category}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200/70 py-1">
                <span className="text-slate-500">Rating</span>
                <span className="font-semibold text-amber-600">
                  {submittedRecord.rating} / 5 ({RATING_LABELS[submittedRecord.rating]})
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <Button
                variant="navy"
                leftIcon={<MessageSquarePlus className="h-4 w-4" />}
                onClick={handleReset}
              >
                Submit Another Feedback
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="dojo-card overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg"
          >
            <div className="bg-navy-900 px-6 py-4 text-white">
              <h1 className="text-base font-extrabold tracking-tight">
                Submit Plant Feedback
              </h1>
              <p className="mt-0.5 text-xs text-slate-300">
                Share training feedback, safety observations, workstation issues,
                or suggestions directly with the Learning Center.
              </p>
            </div>

            <div className="space-y-4 p-6">
              {/* Plant, Department, Shift */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fb-plant"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Plant <span className="text-brand-600">*</span>
                  </label>
                  <select
                    id="fb-plant"
                    value={plantName}
                    onChange={(e) => setPlantName(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {plantSuggestions.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="fb-dept"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Department / Area
                  </label>
                  <input
                    id="fb-dept"
                    type="text"
                    value={departmentName}
                    onChange={(e) => setDepartmentName(e.target.value)}
                    placeholder="e.g. Production, DOJO Center, Assembly"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fb-person-type"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Your Role
                  </label>
                  <select
                    id="fb-person-type"
                    value={personType}
                    onChange={(e) =>
                      setPersonType(e.target.value as FeedbackPersonType)
                    }
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {FEEDBACK_PERSON_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="fb-shift"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Shift
                  </label>
                  <select
                    id="fb-shift"
                    value={shift}
                    onChange={(e) => setShift(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {SHIFTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Anonymous Toggle */}
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-navy-700" />
                  <div>
                    <p className="text-xs font-semibold text-navy-900">
                      Submit Anonymously
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Hide your name and employee/trainee ID from the report
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
              </label>

              {/* Person Details (hidden if anonymous) */}
              {!isAnonymous && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fb-name"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Full Name <span className="text-brand-600">*</span>
                    </label>
                    <input
                      id="fb-name"
                      type="text"
                      value={personName}
                      onChange={(e) => setPersonName(e.target.value)}
                      placeholder="Enter your full name"
                      className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fb-emp-id"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Employee / Trainee ID
                    </label>
                    <input
                      id="fb-emp-id"
                      type="text"
                      value={employeeOrTraineeId}
                      onChange={(e) => setEmployeeOrTraineeId(e.target.value)}
                      placeholder="e.g. YZ-OP-1042"
                      className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Category & Star Rating */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fb-category"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Feedback Category
                  </label>
                  <select
                    id="fb-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as FeedbackCategory)
                    }
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                  >
                    {FEEDBACK_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="mb-1 block text-xs font-semibold text-slate-700">
                    Overall Rating <span className="text-brand-600">*</span>
                  </span>
                  <div className="flex h-10 items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3">
                    <div className="flex items-center gap-1">
                      {([1, 2, 3, 4, 5] as FeedbackRating[]).map((star) => {
                        const active = star <= (hoverRating || rating);
                        return (
                          <button
                            key={star}
                            type="button"
                            aria-label={`Rate ${star} out of 5`}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(star)}
                            className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                          >
                            <Star
                              className={cn(
                                'h-5 w-5 transition-colors',
                                active
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300'
                              )}
                            />
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-[11px] font-bold text-navy-900">
                      {RATING_LABELS[(hoverRating || rating) as FeedbackRating]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Hidden/Optional region input if not passed */}
              {!qrRegion && (
                <div>
                  <label
                    htmlFor="fb-region"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Region (Optional)
                  </label>
                  <input
                    id="fb-region"
                    type="text"
                    value={regionName}
                    onChange={(e) => setRegionName(e.target.value)}
                    placeholder="e.g. West Region, North Region, South Region"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {/* Subject */}
              <div>
                <label
                  htmlFor="fb-subject"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Subject / Headline <span className="text-brand-600">*</span>
                </label>
                <input
                  id="fb-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of your feedback"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Comments */}
              <div>
                <label
                  htmlFor="fb-comments"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Feedback Details <span className="text-brand-600">*</span>
                </label>
                <textarea
                  id="fb-comments"
                  rows={4}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Describe your experience, observation, or suggestion..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
                />
              </div>

              <Button
                type="submit"
                variant="navy"
                className="w-full"
                leftIcon={<Send className="h-4 w-4" />}
              >
                Submit Feedback
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
