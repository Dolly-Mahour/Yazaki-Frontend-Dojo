import type {
  CourseCategory,
  CourseQuestionItem,
  CourseRecord,
  FoundationDayNumber,
} from './types';

export const INITIAL_COURSE_CATEGORIES: CourseCategory[] = [
  {
    id: 'cat-5day-foundation',
    name: 'L0 → L1 (First 5 Days Foundation)',
    shortLabel: 'L0 → L1 (First 5 Days)',
    levelBadge: 'L0 → L1',
    description:
      'Day 1 to Day 5 induction courses, Day 1 10-mark Aptitude Test, and 25 shuffled questions from 50-question pools for Days 1–5.',
    isFoundationFiveDays: true,
  },
  {
    id: 'cat-l1-l2',
    name: 'L1 → L2 (OJT & Station Certification)',
    shortLabel: 'L1 → L2',
    levelBadge: 'L1 → L2',
    description:
      'Station-specific CTQ standards, crimping precision, and 6-day OJT progression courses.',
  },
  {
    id: 'cat-l2-l3',
    name: 'L2 → L3 (Advanced Process & CTQ)',
    shortLabel: 'L2 → L3',
    levelBadge: 'L2 → L3',
    description:
      'Multi-station mastery, ultrasonic splice welding, and defect prevention certification.',
  },
  {
    id: 'cat-l3-l4',
    name: 'L3 → L4 (Trainer & Quality Auditor)',
    shortLabel: 'L3 → L4',
    levelBadge: 'L3 → L4',
    description:
      'Higher-level line leader, quality auditor, and DOJO instructor qualification courses.',
  },
];

function buildDay1Aptitude10MarksQuestions(): CourseQuestionItem[] {
  const prompts = [
    'Which number completes the sequence: 4, 8, 16, 32, ___?',
    'A harness requires 12 clips. How many clips are needed for 5 harnesses?',
    'If a shift starts at 06:30 AM and runs for 8 hours, what time does it end?',
    'Which wire color combination represents Red with a White stripe (R/W)?',
    'If 3 operators assemble 60 harnesses in 1 hour, how many does 1 operator assemble?',
    'Find the odd one out: Crimping, Taping, Clip Locking, Painting.',
    'What is 25% of 80 terminals?',
    'If a connector has 8 cavities and 5 are filled, how many remain empty?',
    'Which tool is used to verify terminal pull-force strength?',
    'What should you do first if you notice a bent pin in a housing?',
  ];
  const optionsList: string[][] = [
    ['64', '48', '56', '72'],
    ['60', '50', '48', '72'],
    ['02:30 PM', '03:00 PM', '01:30 PM', '02:00 PM'],
    ['Red base with White stripe', 'White base with Red stripe', 'Plain Red', 'Plain White'],
    ['20', '15', '30', '25'],
    ['Painting', 'Crimping', 'Taping', 'Clip Locking'],
    ['20', '15', '25', '30'],
    ['3', '2', '4', '5'],
    ['Pull-Force Gauge', 'Hammer', 'Measuring Tape', 'Screwdriver'],
    ['Stop, Call supervisor, and Wait', 'Force it in', 'Ignore it', 'Tape over it'],
  ];

  return prompts.map((prompt, idx) => ({
    id: `apt-10m-q-${idx + 1}`,
    prompt,
    options: optionsList[idx],
    correctIndex: 0,
    marks: 1,
    negativeMarks: 0,
  }));
}

function buildFiftyQuestionPool(
  day: FoundationDayNumber,
  _topicFocus: string
): CourseQuestionItem[] {
  const seedTemplates: Array<{
    prompt: string;
    options: string[];
  }> = [
    {
      prompt:
        'What is the mandatory action upon observing an abnormality on the line?',
      options: [
        'Follow Stop-Call-Wait protocol immediately',
        'Continue assembly and report after shift',
        'Adjust the jig manually',
        'Ask a nearby trainee to fix it',
      ],
    },
    {
      prompt:
        'Which PPE set is required before entering the shop-floor training zone?',
      options: [
        'Safety shoes, safety glasses, and prescribed apron',
        'Only cotton gloves',
        'No PPE required during classroom drills',
        'Only ear plugs',
      ],
    },
    {
      prompt:
        'What does the click-pull check confirm during terminal insertion?',
      options: [
        'Positive locking of the terminal inside the connector cavity',
        'Wire insulation color',
        'Total harness length',
        'Corrugated tube diameter',
      ],
    },
    {
      prompt:
        'Where must rejected or suspect parts be placed immediately?',
      options: [
        'Designated Red Bin for quality containment',
        'Inside the good parts tray',
        'On the workbench corner',
        'In the general scrap bag',
      ],
    },
    {
      prompt:
        'Which 5S step ensures tools and materials are returned to labeled shadow-board locations?',
      options: [
        'Set in Order (Seiton)',
        'Shine (Seiso)',
        'Sort (Seiri)',
        'Sustain (Shitsuke)',
      ],
    },
  ];

  return Array.from({ length: 50 }, (_, idx) => {
    const tpl = seedTemplates[idx % seedTemplates.length];
    return {
      id: `d${day}-pool-q-${idx + 1}`,
      prompt: tpl.prompt,
      options: [...tpl.options],
      correctIndex: 0,
      marks: 1,
      negativeMarks: 0,
    };
  });
}

export const INITIAL_COURSES: CourseRecord[] = [
  {
    id: 'crs-d1-apt',
    code: 'YZ-DOJO-APT',
    title: 'Day 1 — Aptitude Test (10 Marks)',
    categoryId: 'cat-5day-foundation',
    categoryTag: 'Day 1 · Aptitude',
    levelBadge: 'L0 → L1',
    dayNumber: 1,
    isAptitudeOnly: true,
    requirement: 'Mandatory',
    status: 'ACTIVE',
    department: 'Production',
    placement: 'DOJO Classroom • Day 1 Aptitude',
    passRatePct: 95,
    attemptsCount: 128,
    papers: [
      {
        id: 'qp-d1-apt-10',
        code: 'QP-D1-APT10',
        title: 'Day 1 — Aptitude Test (10 Marks)',
        dayNumber: 1,
        passPercentage: 80,
        durationMinutes: 15,
        totalQuestions: 10,
        deliveryCount: 10,
        totalMarks: 10,
        shuffleOnStart: true,
        createdAt: '2026-12-01',
        status: 'Active',
        questions: buildDay1Aptitude10MarksQuestions(),
      },
    ],
    materials: [],
  },
  {
    id: 'crs-d1',
    code: 'YZ-DOJO-D1',
    title: 'Day 1 — DOJO Induction & 5S Shop-Floor Safety',
    categoryId: 'cat-5day-foundation',
    categoryTag: 'Day 1 · Safety',
    levelBadge: 'L0 → L1',
    dayNumber: 1,
    requirement: 'Mandatory',
    status: 'ACTIVE',
    department: 'Production',
    placement: 'DOJO Classroom • Day 1 Induction',
    passRatePct: 94,
    attemptsCount: 128,
    papers: [
      {
        id: 'qp-d1-50',
        code: 'QP-D1-SHF25',
        title: 'Day 1 — Foundation Assessment (25 Shuffled / 50 Pool)',
        dayNumber: 1,
        passPercentage: 80,
        durationMinutes: 30,
        totalQuestions: 50,
        deliveryCount: 25,
        totalMarks: 25,
        shuffleOnStart: true,
        createdAt: '2026-12-01',
        status: 'Active',
        questions: buildFiftyQuestionPool(1, 'Safety & 5S'),
      },
    ],
    materials: [
      {
        id: 'mat-1',
        title: 'DOJO 5S & Shop-Floor Safety Handbook',
        fileName: 'DOJO-Day1-Safety-5S.pdf',
        type: 'PDF',
        uploadedAt: '2026-11-28',
        sizeLabel: '2.4 MB',
      },
      {
        id: 'mat-2',
        title: 'PPE & Emergency Evacuation Briefing',
        fileName: 'PPE-Briefing-Deck.pptx',
        type: 'PPT',
        uploadedAt: '2026-11-29',
        sizeLabel: '4.1 MB',
      },
    ],
  },
  {
    id: 'crs-d2',
    code: 'YZ-DOJO-D2',
    title: 'Day 2 — Wire Color Coding, Circuit Reading & Terminal Care',
    categoryId: 'cat-5day-foundation',
    categoryTag: 'Day 2 · Foundation',
    levelBadge: 'L0 → L1',
    dayNumber: 2,
    requirement: 'Mandatory',
    status: 'ACTIVE',
    department: 'Production',
    placement: 'DOJO Classroom • Day 2 Foundation',
    passRatePct: 91,
    attemptsCount: 96,
    papers: [
      {
        id: 'qp-d2-50',
        code: 'QP-D2-SHF25',
        title: 'Day 2 — Wire & Terminal Assessment (25 Shuffled / 50 Pool)',
        dayNumber: 2,
        passPercentage: 80,
        durationMinutes: 30,
        totalQuestions: 50,
        deliveryCount: 25,
        totalMarks: 25,
        shuffleOnStart: true,
        createdAt: '2026-12-02',
        status: 'Active',
        questions: buildFiftyQuestionPool(2, 'Wire & Terminals'),
      },
    ],
    materials: [
      {
        id: 'mat-3',
        title: 'Wire Gauge & Color Identification SOP',
        fileName: 'SOP-Day2-WireColors.pdf',
        type: 'SOP',
        uploadedAt: '2026-12-02',
        sizeLabel: '1.8 MB',
      },
    ],
  },
  {
    id: 'crs-d3',
    code: 'YZ-DOJO-D3',
    title: 'Day 3 — Jig Board Routing, Taping Pitch & Clip Locking',
    categoryId: 'cat-5day-foundation',
    categoryTag: 'Day 3 · Assembly',
    levelBadge: 'L0 → L1',
    dayNumber: 3,
    requirement: 'Mandatory',
    status: 'ACTIVE',
    department: 'Production',
    placement: 'Assembly Line 1 • Day 3 Practical',
    passRatePct: 89,
    attemptsCount: 84,
    papers: [
      {
        id: 'qp-d3-50',
        code: 'QP-D3-SHF25',
        title: 'Day 3 — Routing & Taping Assessment (25 Shuffled / 50 Pool)',
        dayNumber: 3,
        passPercentage: 80,
        durationMinutes: 30,
        totalQuestions: 50,
        deliveryCount: 25,
        totalMarks: 25,
        shuffleOnStart: true,
        createdAt: '2026-12-03',
        status: 'Active',
        questions: buildFiftyQuestionPool(3, 'Routing & Taping'),
      },
    ],
    materials: [
      {
        id: 'mat-4',
        title: 'Standard Taping Patterns & Clip Seating Guide',
        fileName: 'WI-Day3-Taping-Clips.pdf',
        type: 'PDF',
        uploadedAt: '2026-12-04',
        sizeLabel: '3.0 MB',
      },
    ],
  },
  {
    id: 'crs-d4',
    code: 'YZ-DOJO-D4',
    title: 'Day 4 — Defect Identification, Red-Bin & Continuity Checks',
    categoryId: 'cat-5day-foundation',
    categoryTag: 'Day 4 · Quality',
    levelBadge: 'L0 → L1',
    dayNumber: 4,
    requirement: 'Mandatory',
    status: 'ACTIVE',
    department: 'Quality',
    placement: 'Quality Lab • Day 4 Containment',
    passRatePct: 90,
    attemptsCount: 72,
    papers: [
      {
        id: 'qp-d4-50',
        code: 'QP-D4-SHF25',
        title: 'Day 4 — Quality & Defect Assessment (25 Shuffled / 50 Pool)',
        dayNumber: 4,
        passPercentage: 80,
        durationMinutes: 30,
        totalQuestions: 50,
        deliveryCount: 25,
        totalMarks: 25,
        shuffleOnStart: true,
        createdAt: '2026-12-04',
        status: 'Active',
        questions: buildFiftyQuestionPool(4, 'Defect & Continuity'),
      },
    ],
    materials: [
      {
        id: 'mat-d4',
        title: 'Boundary Samples & Red-Bin Containment SOP',
        fileName: 'SOP-Day4-Quality-RedBin.pdf',
        type: 'SOP',
        uploadedAt: '2026-12-04',
        sizeLabel: '2.1 MB',
      },
    ],
  },
  {
    id: 'crs-d5',
    code: 'YZ-DOJO-D5',
    title: 'Day 5 — Final L0 Practical & Standard Work Evaluation',
    categoryId: 'cat-5day-foundation',
    categoryTag: 'Day 5 · Final L0',
    levelBadge: 'L0 → L1',
    dayNumber: 5,
    requirement: 'Mandatory',
    status: 'ACTIVE',
    department: 'Production',
    placement: 'DOJO Evaluation Bay • Day 5 Final',
    passRatePct: 92,
    attemptsCount: 68,
    papers: [
      {
        id: 'qp-d5-50',
        code: 'QP-D5-SHF25',
        title: 'Day 5 — Final L0 Assessment (25 Shuffled / 50 Pool)',
        dayNumber: 5,
        passPercentage: 80,
        durationMinutes: 30,
        totalQuestions: 50,
        deliveryCount: 25,
        totalMarks: 25,
        shuffleOnStart: true,
        createdAt: '2026-12-05',
        status: 'Active',
        questions: buildFiftyQuestionPool(5, 'Final L0 Readiness'),
      },
    ],
    materials: [
      {
        id: 'mat-d5',
        title: 'L0 Final Readiness & Standard Work Checklist',
        fileName: 'CHK-Day5-Final-L0.pdf',
        type: 'PDF',
        uploadedAt: '2026-12-05',
        sizeLabel: '1.5 MB',
      },
    ],
  },
  {
    id: 'crs-4',
    code: 'YZ-CTQ-202',
    title: 'Komax Precision Crimping & Crimp Height CTQ Standards',
    categoryId: 'cat-l1-l2',
    categoryTag: 'Manufacturing',
    levelBadge: 'L1 → L2',
    requirement: 'Mandatory',
    status: 'ACTIVE',
    department: 'Connector Manufacturing',
    placement: 'Komax Lead Prep • Line C1 - Crimping',
    passRatePct: 88,
    attemptsCount: 64,
    papers: [
      {
        id: 'qp-202',
        code: 'QP-L2-CRM',
        title: 'Komax Crimp Height & Pull-Force CTQ Assessment',
        passPercentage: 85,
        durationMinutes: 35,
        totalQuestions: 25,
        deliveryCount: 25,
        totalMarks: 100,
        createdAt: '2026-12-05',
        status: 'Active',
        questions: [
          {
            id: 'q-4',
            prompt:
              'When must a crimp height & pull-force first-piece check be performed?',
            options: [
              'At shift start, applicator changeover, and reel change',
              'Once per week',
              'Only after a customer complaint',
              'At the end of the month',
            ],
            correctIndex: 0,
            marks: 4,
            negativeMarks: 0,
          },
        ],
      },
    ],
    materials: [
      {
        id: 'mat-5',
        title: 'Komax Applicator Setup & CTQ Spec Sheet',
        fileName: 'CTQ-Komax-Crimping-Rev3.pdf',
        type: 'SOP',
        uploadedAt: '2026-12-01',
        sizeLabel: '2.9 MB',
      },
    ],
  },
  {
    id: 'crs-5',
    code: 'YZ-MFG-205',
    title: 'Ultrasonic Splice Welding & Insulation Seal Inspection',
    categoryId: 'cat-l2-l3',
    categoryTag: 'Manufacturing',
    levelBadge: 'L2 → L3',
    requirement: 'Mandatory',
    status: 'ACTIVE',
    department: 'Wire Harness Operations',
    placement: 'Splice Welding Bay • Line C2 - Inspection',
    passRatePct: 92,
    attemptsCount: 41,
    papers: [],
    materials: [
      {
        id: 'mat-6',
        title: 'Ultrasonic Splice Welding Quality Standard',
        fileName: 'WI-Splice-Welding-L3.pdf',
        type: 'PDF',
        uploadedAt: '2026-12-06',
        sizeLabel: '1.9 MB',
      },
    ],
  },
];
