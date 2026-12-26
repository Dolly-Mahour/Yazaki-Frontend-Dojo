import * as Dialog from '@radix-ui/react-dialog';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  BarChart3,
  BookOpen,
  Building2,
  FileText,
  GraduationCap,
  Layers,
  MapPin,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../utils/cn';
import { INITIAL_HIERARCHY_DATA } from '../RegionalHierarchy/mockData';
import { QuestionPaperEditorView } from './components/QuestionPaperEditorView';
import { INITIAL_COURSE_CATEGORIES } from './mockData';
import { useCoursesAndPapersStorage } from './storage';
import type {
  CourseMaterialItem,
  CourseQuestionPaper,
  CourseRecord,
  CourseRequirement,
  FoundationDayNumber,
} from './types';

const FOUNDATION_DAYS: FoundationDayNumber[] = [1, 2, 3, 4, 5];

const INPUT_CLASS =
  'h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none';
const LABEL_CLASS = 'mb-1 block text-xs font-semibold text-navy-900';

export function CoursesAndPapersPage() {
  const categories = INITIAL_COURSE_CATEGORIES;
  const { courses, setCourses } = useCoursesAndPapersStorage();

  // Filters
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('ALL');
  const [selectedDayFilter, setSelectedDayFilter] = useState<
    'ALL' | FoundationDayNumber
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Full-Page Question Paper Editor
  const [addCourseOpen, setAddCourseOpen] = useState(false);
  const [paperEditorState, setPaperEditorState] = useState<{
    courseId: string;
    paper: CourseQuestionPaper | null;
  } | null>(null);
  const [addMaterialCourseId, setAddMaterialCourseId] = useState<string | null>(
    null
  );
  const [manageCourseId, setManageCourseId] = useState<string | null>(null);
  const [resultsCourseId, setResultsCourseId] = useState<string | null>(null);

  // Add Course Form State
  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategoryId, setCourseCategoryId] = useState(
    INITIAL_COURSE_CATEGORIES[0].id
  );
  const [courseCategoryTag, setCourseCategoryTag] = useState('Safety');
  const [courseDayNumber, setCourseDayNumber] =
    useState<FoundationDayNumber>(1);
  const [courseRequirement, setCourseRequirement] =
    useState<CourseRequirement>('Mandatory');
  const {
    regionalUnits,
    plants,
    departments,
    subDepartments,
    ycCategories,
    customers,
    lines,
    processes,
  } = INITIAL_HIERARCHY_DATA;

  const [courseDepartment, setCourseDepartment] = useState(
    departments[0]?.name ?? 'Production'
  );
  const [coursePlacement, setCoursePlacement] = useState('');

  // Full 8-level hierarchy state for higher-level (> L0) process-specific courses
  const [courseRegionId, setCourseRegionId] = useState(
    regionalUnits[0]?.id ?? ''
  );
  const [coursePlantId, setCoursePlantId] = useState(plants[0]?.id ?? '');
  const [courseDeptId, setCourseDeptId] = useState(departments[0]?.id ?? '');
  const [courseSubDeptId, setCourseSubDeptId] = useState(
    subDepartments[0]?.id ?? ''
  );
  const [courseYcCategoryId, setCourseYcCategoryId] = useState(
    ycCategories[0]?.id ?? ''
  );
  const [courseCustomerId, setCourseCustomerId] = useState(
    customers[0]?.id ?? ''
  );
  const [courseLineId, setCourseLineId] = useState(lines[0]?.id ?? '');
  const [courseProcessId, setCourseProcessId] = useState(
    processes[0]?.id ?? ''
  );

  const coursePlantOptions = useMemo(
    () => plants.filter((p) => p.regionalUnitId === courseRegionId),
    [plants, courseRegionId]
  );
  const courseDeptOptions = useMemo(
    () => departments.filter((d) => d.plantId === coursePlantId),
    [departments, coursePlantId]
  );
  const courseSubDeptOptions = useMemo(
    () => subDepartments.filter((s) => s.departmentId === courseDeptId),
    [subDepartments, courseDeptId]
  );
  const courseYcOptions = useMemo(
    () => ycCategories.filter((yc) => yc.subDepartmentId === courseSubDeptId),
    [ycCategories, courseSubDeptId]
  );
  const courseLineOptions = useMemo(
    () =>
      lines.filter(
        (l) =>
          l.subDepartmentId === courseSubDeptId &&
          (!courseYcCategoryId || l.ycCategoryId === courseYcCategoryId) &&
          (!courseCustomerId || l.customerIds.includes(courseCustomerId))
      ),
    [lines, courseSubDeptId, courseYcCategoryId, courseCustomerId]
  );
  const courseProcessOptions = useMemo(
    () => processes.filter((pr) => pr.lineId === courseLineId),
    [processes, courseLineId]
  );

  // Add Material Form State
  const [matTitle, setMatTitle] = useState('');
  const [matFileName, setMatFileName] = useState('');
  const [matType, setMatType] = useState<CourseMaterialItem['type']>('PDF');

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId]
  );

  const isFoundationSelected =
    selectedCategory?.isFoundationFiveDays || selectedCategoryId === 'ALL';

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((c) => {
      if (
        selectedCategoryId !== 'ALL' &&
        c.categoryId !== selectedCategoryId
      ) {
        return false;
      }
      if (selectedDayFilter !== 'ALL' && c.dayNumber !== selectedDayFilter) {
        return false;
      }
      if (
        q &&
        !c.title.toLowerCase().includes(q) &&
        !c.code.toLowerCase().includes(q) &&
        !c.department.toLowerCase().includes(q) &&
        !c.categoryTag.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [courses, selectedCategoryId, selectedDayFilter, searchQuery]);

  const managedCourse = useMemo(
    () => courses.find((c) => c.id === manageCourseId) ?? null,
    [courses, manageCourseId]
  );

  const resultsCourse = useMemo(
    () => courses.find((c) => c.id === resultsCourseId) ?? null,
    [courses, resultsCourseId]
  );

  const materialCourse = useMemo(
    () => courses.find((c) => c.id === addMaterialCourseId) ?? null,
    [courses, addMaterialCourseId]
  );

  const openAddPaperForCourse = (
    course?: CourseRecord,
    existingPaper?: CourseQuestionPaper | null
  ) => {
    const target = course ?? courses[0];
    if (!target) {
      toast.warning('Create a course first before adding a question paper.');
      return;
    }
    const resolvedPaper =
      existingPaper !== undefined ? existingPaper : (target.papers[0] ?? null);
    setPaperEditorState({ courseId: target.id, paper: resolvedPaper });
  };

  const handleSaveEditedPaper = (
    courseId: string,
    savedPaper: CourseQuestionPaper,
    isNew: boolean
  ) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId) return c;
        if (isNew) {
          return { ...c, papers: [savedPaper, ...c.papers] };
        }
        return {
          ...c,
          papers: c.papers.map((p) => (p.id === savedPaper.id ? savedPaper : p)),
        };
      })
    );
    setPaperEditorState(null);
    toast.success(
      isNew
        ? `Question paper "${savedPaper.title}" added.`
        : `Question paper "${savedPaper.title}" updated.`
    );
  };

  // Handlers
  const handleCreateCourse = (e: FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim() || !courseCode.trim()) {
      toast.error('Please enter Course Code and Course Title.');
      return;
    }
    const cat =
      categories.find((c) => c.id === courseCategoryId) ?? categories[0];

    const selectedDeptName =
      departments.find((d) => d.id === courseDeptId)?.name ?? courseDepartment;
    const selectedLineName =
      lines.find((l) => l.id === courseLineId)?.name ?? '';
    const selectedProcessName =
      processes.find((pr) => pr.id === courseProcessId)?.name ?? '';

    const resolvedDepartment = cat.isFoundationFiveDays
      ? courseDepartment
      : selectedDeptName;
    const resolvedPlacement =
      coursePlacement.trim() ||
      (cat.isFoundationFiveDays
        ? `${courseDepartment} • Day ${courseDayNumber} Classroom`
        : [selectedLineName, selectedProcessName].filter(Boolean).join(' • ') ||
          `${selectedDeptName} • Shop-Floor Line`);

    const newCourse: CourseRecord = {
      id: `crs-${Date.now()}`,
      code: courseCode.trim().toUpperCase(),
      title: courseTitle.trim(),
      categoryId: cat.id,
      categoryTag: courseCategoryTag.trim() || cat.shortLabel,
      levelBadge: cat.levelBadge,
      dayNumber: cat.isFoundationFiveDays ? courseDayNumber : undefined,
      requirement: courseRequirement,
      status: 'ACTIVE',
      department: resolvedDepartment,
      placement: resolvedPlacement,
      papers: [],
      materials: [],
      passRatePct: 0,
      attemptsCount: 0,
    };
    setCourses((prev) => [newCourse, ...prev]);
    setAddCourseOpen(false);
    setCourseCode('');
    setCourseTitle('');
    setCoursePlacement('');
    toast.success(`Course "${newCourse.title}" created.`);
  };

  const handleCreateMaterial = (e: FormEvent) => {
    e.preventDefault();
    if (!addMaterialCourseId || !matTitle.trim()) {
      toast.error('Please enter Material Title.');
      return;
    }
    const newMat: CourseMaterialItem = {
      id: `mat-${Date.now()}`,
      title: matTitle.trim(),
      fileName:
        matFileName.trim() ||
        `${matTitle.trim().toLowerCase().replace(/\s+/g, '-')}.${matType.toLowerCase()}`,
      type: matType,
      uploadedAt: new Date().toISOString().slice(0, 10),
      sizeLabel: '1.6 MB',
    };
    setCourses((prev) =>
      prev.map((c) =>
        c.id === addMaterialCourseId
          ? { ...c, materials: [newMat, ...c.materials] }
          : c
      )
    );
    setAddMaterialCourseId(null);
    setMatTitle('');
    setMatFileName('');
    toast.success(`Study material "${newMat.title}" uploaded.`);
  };

  const handleDeleteCourse = (courseId: string) => {
    const target = courses.find((c) => c.id === courseId);
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    if (manageCourseId === courseId) setManageCourseId(null);
    toast.success(`Removed course ${target?.code ?? ''}.`);
  };

  const handleToggleCourseStatus = (courseId: string) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? { ...c, status: c.status === 'ACTIVE' ? 'DRAFT' : 'ACTIVE' }
          : c
      )
    );
  };

  const handleDeletePaper = (courseId: string, paperId: string) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? { ...c, papers: c.papers.filter((p) => p.id !== paperId) }
          : c
      )
    );
    toast.info('Question paper deleted.');
  };

  const handleDeleteMaterial = (courseId: string, matId: string) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? { ...c, materials: c.materials.filter((m) => m.id !== matId) }
          : c
      )
    );
    toast.info('Study material removed.');
  };

  const selectedCourseFormCat = categories.find(
    (cat) => cat.id === courseCategoryId
  );

  const editorCourse = paperEditorState
    ? courses.find((c) => c.id === paperEditorState.courseId) ?? null
    : null;
  const editorCategory = editorCourse
    ? categories.find((cat) => cat.id === editorCourse.categoryId)
    : undefined;

  if (paperEditorState && editorCourse) {
    return (
      <div className="space-y-6 pb-8">
        <PageHeader
          title="Courses and Papers"
          description="Create and edit question papers using the two-pane question editor."
          showBreadcrumbs
          breadcrumbs={[
            { label: 'Learning Center', path: '/lms/overview' },
            { label: 'Courses and Papers' },
            { label: editorCourse.code },
          ]}
        />
        <QuestionPaperEditorView
          course={editorCourse}
          category={editorCategory}
          initialPaper={paperEditorState.paper}
          onCancel={() => setPaperEditorState(null)}
          onSave={handleSaveEditedPaper}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header */}
      <PageHeader
        title="Courses and Papers"
        description="Manage courses, study materials, and question papers for the first 5 training days and higher-level certification categories."
        showBreadcrumbs
        breadcrumbs={[
          { label: 'Learning Center', path: '/lms/overview' },
          { label: 'Courses and Papers' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setCourseCategoryId(
                  selectedCategoryId !== 'ALL'
                    ? selectedCategoryId
                    : categories[0].id
                );
                setAddCourseOpen(true);
              }}
            >
              Add Course
            </Button>
          </div>
        }
      />

      {/* Skill Level Selector & Day Filter Strip */}
      <section className="dojo-card space-y-3 rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Skill Level Select Dropdown */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="skill-level-filter"
                className="text-xs font-bold text-navy-900"
              >
                Skill Level:
              </label>
              <select
                id="skill-level-filter"
                aria-label="Filter by Skill Level"
                value={selectedCategoryId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedCategoryId(nextId);
                  const nextCat = categories.find((c) => c.id === nextId);
                  if (nextId !== 'ALL' && !nextCat?.isFoundationFiveDays) {
                    setSelectedDayFilter('ALL');
                  }
                }}
                className="h-9 min-w-[240px] rounded-full border border-slate-200 bg-slate-50/80 px-3.5 text-xs font-semibold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
              >
                <option value="ALL">
                  All Skill Levels ({courses.length} Courses)
                </option>
                {categories.map((cat) => {
                  const count = courses.filter(
                    (c) => c.categoryId === cat.id
                  ).length;
                  return (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({count})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search course, code, dept..."
              className="h-9 w-full rounded-full border border-slate-200 bg-slate-50/80 pl-8.5 pr-3 text-xs text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

      </section>

      {/* Course Cards Grid (Matched to Reference Screenshot) */}
      {filteredCourses.length === 0 ? (
        <div className="dojo-card flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <BookOpen className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-bold text-navy-900">
            No courses found in this category
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-500">
            Create a new course or add a question paper for{' '}
            {selectedDayFilter !== 'ALL'
              ? `Day ${selectedDayFilter}`
              : (selectedCategory?.name ?? 'this category')}
            .
          </p>
          <div className="mt-4 flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setCourseCategoryId(
                  selectedCategoryId !== 'ALL'
                    ? selectedCategoryId
                    : categories[0].id
                );
                if (selectedDayFilter !== 'ALL') {
                  setCourseDayNumber(selectedDayFilter);
                }
                setAddCourseOpen(true);
              }}
            >
              Add Course
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => (
            <article
              key={course.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
            >
              <div>
                {/* Top Row: Code Pill + Category Tag + Active Status + Menu */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-indigo-50/90 px-2.5 py-1 font-mono text-[11px] font-bold text-indigo-800">
                      {course.code}
                    </span>
                    <span className="max-w-[115px] truncate rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {course.categoryTag}
                    </span>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wide',
                        course.status === 'ACTIVE'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 bg-slate-100 text-slate-500'
                      )}
                    >
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          course.status === 'ACTIVE'
                            ? 'bg-emerald-500'
                            : 'bg-slate-400'
                        )}
                      />
                      {course.status}
                    </span>
                  </div>

                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger asChild>
                      <button
                        type="button"
                        aria-label={`Actions for ${course.title}`}
                        className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                      <DropdownMenu.Content
                        align="end"
                        sideOffset={6}
                        className="z-50 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl focus:outline-none"
                      >
                        <DropdownMenu.Item
                          onSelect={() => setManageCourseId(course.id)}
                          className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 outline-none hover:bg-slate-100"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
                          <span>Manage Papers</span>
                        </DropdownMenu.Item>
                        <DropdownMenu.Item
                          onSelect={() => handleToggleCourseStatus(course.id)}
                          className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 outline-none hover:bg-slate-100"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                          <span>
                            Mark as{' '}
                            {course.status === 'ACTIVE' ? 'Draft' : 'Active'}
                          </span>
                        </DropdownMenu.Item>
                        <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />
                        <DropdownMenu.Item
                          onSelect={() => handleDeleteCourse(course.id)}
                          className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-red-600 outline-none hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete Course</span>
                        </DropdownMenu.Item>
                      </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                  </DropdownMenu.Root>
                </div>

                {/* Course Title */}
                <h3 className="mt-3.5 line-clamp-2 min-h-[2.75rem] text-[15px] font-bold leading-snug text-navy-900 transition-colors group-hover:text-brand-600">
                  {course.title}
                </h3>

                {/* Level + Day + Requirement Pills */}
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                    <GraduationCap className="h-3 w-3" />
                    <span>{course.levelBadge}</span>
                  </span>

                  {course.dayNumber && (
                    <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                      Day {course.dayNumber}
                    </span>
                  )}

                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                      course.requirement === 'Mandatory'
                        ? 'border-amber-200 bg-amber-50 text-amber-700'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    )}
                  >
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        course.requirement === 'Mandatory'
                          ? 'bg-amber-500'
                          : 'bg-slate-400'
                      )}
                    />
                    {course.requirement}
                  </span>
                </div>

                {/* Stats Box: PAPERS (and MATERIALS unless Aptitude-only card) */}
                <div
                  className={cn(
                    'mt-4 grid rounded-xl border border-slate-100 bg-slate-50/40',
                    course.isAptitudeOnly
                      ? 'grid-cols-1'
                      : 'grid-cols-2 divide-x divide-slate-100'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => openAddPaperForCourse(course)}
                    className="flex cursor-pointer items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-slate-100/70"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-brand-600">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Question Paper
                      </p>
                      <p className="text-base font-extrabold text-navy-900">
                        {course.papers[0]?.questions.length ?? 0}{' '}
                        <span className="text-xs font-semibold text-slate-500">
                          Qs
                        </span>
                      </p>
                    </div>
                  </button>

                  {!course.isAptitudeOnly && (
                    <div className="flex items-center gap-3 px-3.5 py-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <Layers className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Materials
                        </p>
                        <p className="text-base font-extrabold text-navy-900">
                          {course.materials.length}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* DOJO Box for First 5 Days (L0 → L1) / Department & Placement Info Box for Higher Levels */}
                {course.categoryId === 'cat-5day-foundation' ? (
                  <div className="mt-3 flex items-center justify-center rounded-xl bg-slate-50/90 px-3.5 py-4">
                    <span className="text-sm font-extrabold tracking-widest text-navy-900">
                      DOJO
                    </span>
                  </div>
                ) : (
                  <div className="mt-3 space-y-1.5 rounded-xl bg-slate-50/90 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-slate-500">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        <span>Department</span>
                      </span>
                      <span className="truncate font-semibold text-navy-900">
                        {course.department}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span>Placement</span>
                      </span>
                      <span className="truncate font-medium text-slate-700">
                        {course.placement}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Action Buttons */}
              <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                <div
                  className={cn(
                    'grid gap-2',
                    course.isAptitudeOnly
                      ? 'grid-cols-1'
                      : 'grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => openAddPaperForCourse(course)}
                    className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-indigo-200/90 bg-white px-3 text-[11.5px] font-bold text-brand-600 transition-colors hover:border-brand-300 hover:bg-red-50/60"
                  >
                    <Pencil className="h-3.5 w-3.5 shrink-0" />
                    <span>Edit Question Paper</span>
                  </button>

                  {!course.isAptitudeOnly && (
                    <button
                      type="button"
                      onClick={() => {
                        setAddMaterialCourseId(course.id);
                        setMatTitle('');
                        setMatFileName('');
                      }}
                      className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-200 bg-white px-3 text-[11.5px] font-bold text-emerald-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50/70"
                    >
                      <Upload className="h-3.5 w-3.5 shrink-0" />
                      <span>Material</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setManageCourseId(course.id)}
                    className="inline-flex h-9 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full border border-slate-200 bg-white px-2.5 text-[11.5px] font-semibold text-navy-900 transition-colors hover:border-slate-300 hover:bg-slate-50"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                    <span>Manage</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setResultsCourseId(course.id)}
                    className="inline-flex h-9 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full border border-sky-200 bg-white px-2.5 text-[11.5px] font-semibold text-sky-700 transition-colors hover:border-sky-300 hover:bg-sky-50/70"
                  >
                    <BarChart3 className="h-3.5 w-3.5 shrink-0" />
                    <span>Results</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ADD COURSE MODAL */}
      <Dialog.Root open={addCourseOpen} onOpenChange={setAddCourseOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[94vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Add New Course
                </Dialog.Title>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <form onSubmit={handleCreateCourse} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>
                    Course Code <span className="text-brand-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    placeholder="e.g. YZ-DOJO-104"
                    className={cn(INPUT_CLASS, 'font-mono uppercase')}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Topic / Tag</label>
                  <input
                    type="text"
                    value={courseCategoryTag}
                    onChange={(e) => setCourseCategoryTag(e.target.value)}
                    placeholder="e.g. Safety / Manufacturing"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>
                  Course Title <span className="text-brand-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="e.g. Day 4 — Continuity Checking & Defect Containment"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Skill Level</label>
                  <select
                    value={courseCategoryId}
                    onChange={(e) => setCourseCategoryId(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Requirement</label>
                  <select
                    value={courseRequirement}
                    onChange={(e) =>
                      setCourseRequirement(e.target.value as CourseRequirement)
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="Mandatory">Mandatory</option>
                    <option value="Optional">Optional</option>
                  </select>
                </div>
              </div>

              {selectedCourseFormCat?.isFoundationFiveDays ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={LABEL_CLASS}>Training Day (1–5)</label>
                    <select
                      value={courseDayNumber}
                      onChange={(e) =>
                        setCourseDayNumber(
                          Number(e.target.value) as FoundationDayNumber
                        )
                      }
                      className={INPUT_CLASS}
                    >
                      {FOUNDATION_DAYS.map((d) => (
                        <option key={d} value={d}>
                          Day {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Department</label>
                    <select
                      value={courseDepartment}
                      onChange={(e) => setCourseDepartment(e.target.value)}
                      className={INPUT_CLASS}
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                /* Full 8-Level Cascading Hierarchy for Courses > L0 */
                <div className="space-y-3 rounded-xl border border-slate-200/90 bg-slate-50/60 p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-navy-900">
                    Process Mapping (Full Hierarchy)
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={LABEL_CLASS}>Regional Unit</label>
                      <select
                        value={courseRegionId}
                        onChange={(e) => {
                          const nextReg = e.target.value;
                          const nextPlant =
                            plants.find((p) => p.regionalUnitId === nextReg)
                              ?.id ?? '';
                          const nextDept =
                            departments.find((d) => d.plantId === nextPlant)
                              ?.id ?? '';
                          const nextSub =
                            subDepartments.find(
                              (s) => s.departmentId === nextDept
                            )?.id ?? '';
                          const nextYc =
                            ycCategories.find(
                              (yc) => yc.subDepartmentId === nextSub
                            )?.id ?? '';
                          const nextLine =
                            lines.find((l) => l.ycCategoryId === nextYc)?.id ??
                            '';
                          const nextProc =
                            processes.find((pr) => pr.lineId === nextLine)
                              ?.id ?? '';
                          setCourseRegionId(nextReg);
                          setCoursePlantId(nextPlant);
                          setCourseDeptId(nextDept);
                          setCourseSubDeptId(nextSub);
                          setCourseYcCategoryId(nextYc);
                          setCourseLineId(nextLine);
                          setCourseProcessId(nextProc);
                        }}
                        className={INPUT_CLASS}
                      >
                        {regionalUnits.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Plant</label>
                      <select
                        value={coursePlantId}
                        onChange={(e) => {
                          const nextPlant = e.target.value;
                          const nextDept =
                            departments.find((d) => d.plantId === nextPlant)
                              ?.id ?? '';
                          const nextSub =
                            subDepartments.find(
                              (s) => s.departmentId === nextDept
                            )?.id ?? '';
                          const nextYc =
                            ycCategories.find(
                              (yc) => yc.subDepartmentId === nextSub
                            )?.id ?? '';
                          const nextLine =
                            lines.find((l) => l.ycCategoryId === nextYc)?.id ??
                            '';
                          const nextProc =
                            processes.find((pr) => pr.lineId === nextLine)
                              ?.id ?? '';
                          setCoursePlantId(nextPlant);
                          setCourseDeptId(nextDept);
                          setCourseSubDeptId(nextSub);
                          setCourseYcCategoryId(nextYc);
                          setCourseLineId(nextLine);
                          setCourseProcessId(nextProc);
                        }}
                        className={INPUT_CLASS}
                      >
                        {coursePlantOptions.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Department</label>
                      <select
                        value={courseDeptId}
                        onChange={(e) => {
                          const nextDept = e.target.value;
                          const nextSub =
                            subDepartments.find(
                              (s) => s.departmentId === nextDept
                            )?.id ?? '';
                          const nextYc =
                            ycCategories.find(
                              (yc) => yc.subDepartmentId === nextSub
                            )?.id ?? '';
                          const nextLine =
                            lines.find((l) => l.ycCategoryId === nextYc)?.id ??
                            '';
                          const nextProc =
                            processes.find((pr) => pr.lineId === nextLine)
                              ?.id ?? '';
                          setCourseDeptId(nextDept);
                          setCourseSubDeptId(nextSub);
                          setCourseYcCategoryId(nextYc);
                          setCourseLineId(nextLine);
                          setCourseProcessId(nextProc);
                        }}
                        className={INPUT_CLASS}
                      >
                        {courseDeptOptions.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Sub-Department</label>
                      <select
                        value={courseSubDeptId}
                        onChange={(e) => {
                          const nextSub = e.target.value;
                          const nextYc =
                            ycCategories.find(
                              (yc) => yc.subDepartmentId === nextSub
                            )?.id ?? '';
                          const nextLine =
                            lines.find((l) => l.ycCategoryId === nextYc)?.id ??
                            '';
                          const nextProc =
                            processes.find((pr) => pr.lineId === nextLine)
                              ?.id ?? '';
                          setCourseSubDeptId(nextSub);
                          setCourseYcCategoryId(nextYc);
                          setCourseLineId(nextLine);
                          setCourseProcessId(nextProc);
                        }}
                        className={INPUT_CLASS}
                      >
                        {courseSubDeptOptions.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>YC Category</label>
                      <select
                        value={courseYcCategoryId}
                        onChange={(e) => {
                          const nextYc = e.target.value;
                          const nextLine =
                            lines.find((l) => l.ycCategoryId === nextYc)?.id ??
                            '';
                          const nextProc =
                            processes.find((pr) => pr.lineId === nextLine)
                              ?.id ?? '';
                          setCourseYcCategoryId(nextYc);
                          setCourseLineId(nextLine);
                          setCourseProcessId(nextProc);
                        }}
                        className={INPUT_CLASS}
                      >
                        {courseYcOptions.map((yc) => (
                          <option key={yc.id} value={yc.id}>
                            {yc.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Customer</label>
                      <select
                        value={courseCustomerId}
                        onChange={(e) => {
                          const nextCust = e.target.value;
                          setCourseCustomerId(nextCust);
                          const nextLine =
                            lines.find(
                              (l) =>
                                l.subDepartmentId === courseSubDeptId &&
                                l.customerIds.includes(nextCust)
                            )?.id ?? '';
                          const nextProc =
                            processes.find((pr) => pr.lineId === nextLine)
                              ?.id ?? '';
                          setCourseLineId(nextLine);
                          setCourseProcessId(nextProc);
                        }}
                        className={INPUT_CLASS}
                      >
                        {customers.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Line</label>
                      <select
                        value={courseLineId}
                        onChange={(e) => {
                          const nextLine = e.target.value;
                          const nextProc =
                            processes.find((pr) => pr.lineId === nextLine)
                              ?.id ?? '';
                          setCourseLineId(nextLine);
                          setCourseProcessId(nextProc);
                        }}
                        className={INPUT_CLASS}
                      >
                        {courseLineOptions.length === 0 ? (
                          <option value="">No lines available</option>
                        ) : (
                          courseLineOptions.map((l) => (
                            <option key={l.id} value={l.id}>
                              {l.name}
                            </option>
                          ))
                        )}
                      </select>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Process</label>
                      <select
                        value={courseProcessId}
                        onChange={(e) => setCourseProcessId(e.target.value)}
                        className={INPUT_CLASS}
                      >
                        {courseProcessOptions.length === 0 ? (
                          <option value="">No processes available</option>
                        ) : (
                          courseProcessOptions.map((pr) => (
                            <option key={pr.id} value={pr.id}>
                              {pr.name}
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className={LABEL_CLASS}>Placement / Line Info</label>
                <input
                  type="text"
                  value={coursePlacement}
                  onChange={(e) => setCoursePlacement(e.target.value)}
                  placeholder="e.g. Engine Bay Harness • Line A1"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setAddCourseOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Create Course
                </Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* 4. UPLOAD MATERIAL MODAL */}
      <Dialog.Root
        open={Boolean(addMaterialCourseId)}
        onOpenChange={(open) => {
          if (!open) setAddMaterialCourseId(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[94vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div>
                <Dialog.Title className="text-base font-bold text-navy-900">
                  Add Course Material
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  {materialCourse?.code} — {materialCourse?.title}
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <form onSubmit={handleCreateMaterial} className="mt-4 space-y-3.5">
              <div>
                <label className={LABEL_CLASS}>
                  Material Title <span className="text-brand-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="e.g. Standard Work Instruction PDF"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Format</label>
                  <select
                    value={matType}
                    onChange={(e) =>
                      setMatType(e.target.value as CourseMaterialItem['type'])
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="PDF">PDF</option>
                    <option value="PPT">PPT</option>
                    <option value="SOP">SOP</option>
                    <option value="Video">Video</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>File Name</label>
                  <input
                    type="text"
                    value={matFileName}
                    onChange={(e) => setMatFileName(e.target.value)}
                    placeholder="e.g. WI-Line-A1.pdf"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setAddMaterialCourseId(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Upload Material
                </Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* 5. MANAGE COURSE MODAL */}
      <Dialog.Root
        open={Boolean(managedCourse)}
        onOpenChange={(open) => {
          if (!open) setManageCourseId(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[88vh] w-[95vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
            {managedCourse && (
              <>
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-indigo-800">
                      {managedCourse.code}
                    </span>
                    <Dialog.Title className="mt-1.5 text-base font-bold text-navy-900">
                      {managedCourse.title}
                    </Dialog.Title>
                    <Dialog.Description className="text-xs text-slate-500">
                      {managedCourse.department} · {managedCourse.placement}
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="mt-4 space-y-5">
                  {/* Question Paper */}
                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                        Question Paper
                      </h4>
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Pencil className="h-3.5 w-3.5" />}
                        onClick={() => {
                          setManageCourseId(null);
                          openAddPaperForCourse(managedCourse);
                        }}
                      >
                        Edit Question Paper
                      </Button>
                    </div>

                    {managedCourse.papers.length === 0 ? (
                      <p className="mt-2 rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                        No question papers added yet.
                      </p>
                    ) : (
                      <div className="mt-2 space-y-2">
                        {managedCourse.papers.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono font-bold text-navy-900">
                                  {p.code}
                                </span>
                                {p.dayNumber && (
                                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                                    Day {p.dayNumber}
                                  </span>
                                )}
                                <span className="text-slate-400">
                                  {p.deliveryCount &&
                                    p.deliveryCount < p.totalQuestions
                                    ? `${p.deliveryCount} shuffled / ${p.totalQuestions} pool`
                                    : `${p.totalQuestions} Qs`}
                                  {p.totalMarks ? ` · ${p.totalMarks} Marks` : ''}
                                  {' · '}Pass {p.passPercentage}% ·{' '}
                                  {p.durationMinutes} min
                                </span>
                              </div>
                              <p className="mt-0.5 font-semibold text-navy-900">
                                {p.title}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                title="Edit question paper"
                                onClick={() => {
                                  setManageCourseId(null);
                                  openAddPaperForCourse(managedCourse, p);
                                }}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-navy-900"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeletePaper(managedCourse.id, p.id)
                                }
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Materials List (Hidden for Aptitude-only paper) */}
                  {!managedCourse.isAptitudeOnly && (
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                          Study Materials ({managedCourse.materials.length})
                        </h4>
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<Upload className="h-3.5 w-3.5" />}
                          onClick={() => {
                            setManageCourseId(null);
                            setAddMaterialCourseId(managedCourse.id);
                          }}
                        >
                          Upload Material
                        </Button>
                      </div>

                      {managedCourse.materials.length === 0 ? (
                        <p className="mt-2 rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                          No study materials uploaded yet.
                        </p>
                      ) : (
                        <div className="mt-2 space-y-2">
                          {managedCourse.materials.map((m) => (
                            <div
                              key={m.id}
                              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-semibold text-navy-900">
                                  {m.title}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {m.fileName} · {m.type} · {m.sizeLabel}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteMaterial(managedCourse.id, m.id)
                                }
                                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setManageCourseId(null)}
                  >
                    Close
                  </Button>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* 6. COURSE RESULTS MODAL */}
      <Dialog.Root
        open={Boolean(resultsCourse)}
        onOpenChange={(open) => {
          if (!open) setResultsCourseId(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[94vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
            {resultsCourse && (
              <>
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
                  <div>
                    <Dialog.Title className="text-base font-bold text-navy-900">
                      Assessment Results Summary
                    </Dialog.Title>
                    <Dialog.Description className="text-xs text-slate-500">
                      {resultsCourse.code} — {resultsCourse.title}
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                    <p className="text-[10px] font-bold uppercase text-slate-400">
                      Attempts
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-navy-900">
                      {resultsCourse.attemptsCount}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                    <p className="text-[10px] font-bold uppercase text-emerald-700">
                      Pass Rate
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-emerald-700">
                      {resultsCourse.passRatePct}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
                    <p className="text-[10px] font-bold uppercase text-indigo-700">
                      Papers
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-indigo-700">
                      {resultsCourse.papers.length}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex justify-end border-t border-slate-100 pt-3.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setResultsCourseId(null)}
                  >
                    Close
                  </Button>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
