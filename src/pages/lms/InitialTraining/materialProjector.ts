import type { CourseMaterialItem } from '../CoursesAndPapers/types';
import type { TrainingDayNumber } from './types';

export const MATERIAL_PROJECTOR_STORAGE_KEY = 'dojo2_material_projector_v1';

export interface MaterialSlide {
  slideNumber: number;
  heading: string;
  subtitle: string;
  keyPoints: string[];
  trainerNote: string;
  callout?: string;
}

export interface MaterialProjectorState {
  isActive: boolean;
  batchId: string;
  trainingDay: TrainingDayNumber;
  courseCode: string;
  courseTitle: string;
  materialId: string;
  materialTitle: string;
  materialFileName: string;
  materialType: CourseMaterialItem['type'];
  currentSlideIndex: number;
  slides: MaterialSlide[];
  updatedAt: number;
}

const DAY_SLIDE_TEMPLATES: Record<TrainingDayNumber, MaterialSlide[]> = {
  1: [
    {
      slideNumber: 1,
      heading: 'Yazaki DOJO Induction & Shop-Floor Discipline',
      subtitle: 'Zero-Defect Mindset & Mandatory Safety Rules',
      keyPoints: [
        'Always wear prescribed PPE: safety shoes, safety glasses, and DOJO apron before entering the training zone.',
        'Follow Stop–Call–Wait immediately whenever an abnormality, bent pin, or tool issue is observed.',
        'Maintain strict cell-phone-free and jewelry-free discipline inside production and DOJO areas.',
      ],
      trainerNote:
        'Demonstrate proper PPE check on one trainee and confirm everyone understands the Stop-Call-Wait hand signal.',
      callout: 'Safety First — Zero Compromise on Shop-Floor Discipline',
    },
    {
      slideNumber: 2,
      heading: '5S Workplace Organization Standard',
      subtitle: 'Seiri · Seiton · Seiso · Seiketsu · Shitsuke',
      keyPoints: [
        'Sort (Seiri): Separate necessary tools from unnecessary items at the workstation.',
        'Set in Order (Seiton): Return every gauge, tape roll, and cutter to its labeled shadow-board outline.',
        'Shine & Standardize (Seiso / Seiketsu): Keep jig boards clean and inspect daily before shift start.',
      ],
      trainerNote:
        'Point to the classroom 5S shadow board and verify trainees can identify each zone.',
      callout: 'A place for everything, and everything in its place.',
    },
    {
      slideNumber: 3,
      heading: 'Emergency Evacuation & Red-Bin Containment',
      subtitle: 'Abnormality Handling & Assembly Points',
      keyPoints: [
        'Place any dropped, damaged, or suspect component immediately into the designated Red Bin.',
        'Never attempt to straighten a bent terminal or rework a part without supervisor approval.',
        'Know the nearest emergency exit, fire extinguisher location, and assembly point.',
      ],
      trainerNote:
        'Review plant emergency siren tones and evacuation route map posted near the classroom door.',
      callout: 'Never pass a defect forward — Contain in Red Bin immediately.',
    },
  ],
  2: [
    {
      slideNumber: 1,
      heading: 'Wire Color Coding & Stripe Identification',
      subtitle: 'Reading Yazaki Harness Circuit Specifications',
      keyPoints: [
        'Primary base color is listed first, followed by stripe color (e.g., R/W = Red base with White stripe).',
        'Verify wire gauge (sq.mm) and circuit number against the standard work sheet before routing.',
        'Inspect wire insulation for nicks, cuts, or burns prior to terminal insertion.',
      ],
      trainerNote:
        'Hold up sample wire bundles (R/W, B/Y, G/L) and ask trainees to call out base and stripe colors.',
      callout: 'Base Color First / Stripe Color Second — Always Double-Check',
    },
    {
      slideNumber: 2,
      heading: 'Terminal Care & Click-Pull Insertion Check',
      subtitle: 'Preventing Back-Out & Bent-Pin Defects',
      keyPoints: [
        'Hold the wire close to the terminal grip and insert straight along the cavity axis.',
        'Listen and feel for the positive locking "Click" as the lance engages.',
        'Perform a gentle pull-back check on every inserted wire to confirm secure retention.',
      ],
      trainerNote:
        'Demonstrate both a proper click-pull insertion and a half-locked terminal so trainees see the difference.',
      callout: 'Insert Straight → Hear Click → Gentle Pull Check',
    },
    {
      slideNumber: 3,
      heading: 'Connector Cavity Orientation & CPA Locks',
      subtitle: 'Secondary Locking & Error Proofing',
      keyPoints: [
        'Confirm connector orientation using the keyway and cavity numbering embossed on the housing.',
        'Engage the secondary lock (TPA / spacer) only after all circuits in the housing pass pull-check.',
        'Tag and isolate any housing with damaged latches into the Red Bin.',
      ],
      trainerNote:
        'Pass around sample 8-pin and 16-pin housings for cavity number identification practice.',
    },
  ],
  3: [
    {
      slideNumber: 1,
      heading: 'Jig Board Routing & Branch Length Accuracy',
      subtitle: 'Standard Work Sequence on Assembly Boards',
      keyPoints: [
        'Route main trunk circuits first, followed by sub-branches in the numbered work-instruction order.',
        'Keep wire tension uniform without excess slack or sharp bends around jig forks.',
        'Ensure corrugated tubes and grommets are positioned at exact datum marks.',
      ],
      trainerNote:
        'Walk trainees through the Day 3 jig board layout and highlight critical datum points.',
      callout: 'Follow Numbered Routing Sequence — No Wire Crossovers',
    },
    {
      slideNumber: 2,
      heading: 'Standard Taping Pitch & Overlap Rules',
      subtitle: 'Half-Lap, Spot Taping & Spiral Taping Standards',
      keyPoints: [
        'Half-lap taping requires 50% overlap per wrap with smooth, wrinkle-free finish.',
        'Start and end taping with 2 full anchor wraps; press tape tail firmly to prevent flagging.',
        'Maintain specified tape pitch on spiral sections without exposing loose wires.',
      ],
      trainerNote:
        'Demonstrate clean tape cut and tail-press finish on a practice harness trunk.',
      callout: 'Zero Wrinkles · Zero Flagging · Exact Overlap Pitch',
    },
    {
      slideNumber: 3,
      heading: 'Clip Locking & Protector Seating',
      subtitle: 'Securing Harnesses for Vehicle Mounting',
      keyPoints: [
        'Match clip color and orientation arrow to the jig board fixture specification.',
        'Verify full snap engagement on plastic protectors and channel covers.',
        'Check clip rotation clearance before moving the harness to the next station.',
      ],
      trainerNote:
        'Show good vs. tilted clip boundary samples from the DOJO display board.',
    },
  ],
  4: [
    {
      slideNumber: 1,
      heading: 'Critical Defect Identification & Boundary Samples',
      subtitle: 'Visual Inspection Standards for L0 Operators',
      keyPoints: [
        'Recognize top critical defects: bent pin, half-lock terminal, wrong cavity, exposed copper, and missing seal.',
        'Compare suspect harnesses directly against approved OK / NG boundary samples.',
        'Never rely on memory — always refer to the station visual aid chart.',
      ],
      trainerNote:
        'Display the physical OK / NG defect board and have trainees identify 5 hidden defects.',
      callout: 'Do Not Accept, Do Not Make, Do Not Pass a Defect',
    },
    {
      slideNumber: 2,
      heading: 'Continuity & Checker Table Verification',
      subtitle: '100% Electrical & Clip Inspection',
      keyPoints: [
        'Seat every connector fully into the checker module until the lock indicator engages.',
        'Wait for green PASS confirmation and stamp/label generation before unloading.',
        'On any buzzer or red NG alarm, follow Stop–Call–Wait immediately.',
      ],
      trainerNote:
        'Explain how the continuity tester catches open circuits, short circuits, and wrong cavity insertions.',
    },
    {
      slideNumber: 3,
      heading: 'Red-Bin Segregation & Traceability',
      subtitle: 'Containing Suspect Lots Immediately',
      keyPoints: [
        'Attach a completed Red Defect Tag with date, shift, station, and defect description.',
        'Record abnormality count on the hourly production & quality tracking board.',
        'Verify rework authorization before any harness re-enters the good-parts flow.',
      ],
      trainerNote:
        'Show a filled-out Red Defect Tag and review every required field.',
    },
  ],
  5: [
    {
      slideNumber: 1,
      heading: 'Standard Work Combination & Takt Time',
      subtitle: 'Balancing Quality, Safety & Cycle Time',
      keyPoints: [
        'Complete every work element in the exact Standard Work Sheet sequence.',
        'Never skip a click-pull or visual inspection step to save cycle time.',
        'Maintain ergonomic posture and two-hand motion economy to prevent fatigue.',
      ],
      trainerNote:
        'Review the Day 5 practical evaluation rubric and target takt time.',
      callout: 'Quality & Safety Always Come Before Speed',
    },
    {
      slideNumber: 2,
      heading: 'L0 Final Readiness & Handover Checklist',
      subtitle: 'Preparing for 6-Day OJT Line Deployment',
      keyPoints: [
        'Pass the Day 5 25-question foundation assessment with 80% or higher score.',
        'Demonstrate consistent defect-free execution during the DOJO practical audit.',
        'Review assigned plant, department, line, and OJT mentor details before shop-floor handover.',
      ],
      trainerNote:
        'Confirm every trainee has completed Days 1–4 sheets before launching the final Day 5 exam.',
    },
    {
      slideNumber: 3,
      heading: 'Continuous Improvement & Daily Shift Habits',
      subtitle: 'Kaizen Mindset on the Production Line',
      keyPoints: [
        'Attend daily 5-minute shift startup huddle and review quality alerts.',
        'Speak up immediately about near-misses, ergonomic strain, or recurring tool wear.',
        'Carry forward 5S and Stop–Call–Wait habits into every shift of OJT and beyond.',
      ],
      trainerNote:
        'Open the floor for final trainee Q&A before starting Remote Connection and the Day 5 examination.',
    },
  ],
};

export function buildSlidesForMaterial(
  day: TrainingDayNumber,
  material: CourseMaterialItem,
  _courseTitle: string
): MaterialSlide[] {
  const baseSlides = DAY_SLIDE_TEMPLATES[day] ?? DAY_SLIDE_TEMPLATES[1];
  return [
    {
      slideNumber: 1,
      heading: material.title,
      subtitle: `Day ${day} · ${material.type} (${material.fileName})`,
      keyPoints: [
        `5-Days Foundation Training — Day ${day}`,
        `Document: ${material.fileName} (${material.sizeLabel})`,
        'Instructor-led material study prior to the Day assessment.',
      ],
      trainerNote:
        'Introduce the module objectives and verify all trainees can clearly read the projector screen.',
      callout: `Day ${day} Material Study — ${material.type}`,
    },
    ...baseSlides.map((s, idx) => ({
      ...s,
      slideNumber: idx + 2,
    })),
  ];
}

export function writeMaterialProjectorState(state: MaterialProjectorState): void {
  try {
    window.localStorage.setItem(
      MATERIAL_PROJECTOR_STORAGE_KEY,
      JSON.stringify(state)
    );
  } catch {
    // Ignore storage quota issues
  }
}

export function readMaterialProjectorState(): MaterialProjectorState | null {
  try {
    const raw = window.localStorage.getItem(MATERIAL_PROJECTOR_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as MaterialProjectorState;
  } catch {
    return null;
  }
}
