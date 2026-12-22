import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { INITIAL_EMPLOYEES } from '../EmployeeManagement/mockData';
import type { EmployeeRecord } from '../EmployeeManagement/types';
import {
  buildEmptyEightDays,
  INITIAL_EIGHT_DAY_TOPICS,
  INITIAL_EIGHT_DAY_TRAINEES,
  INITIAL_ELIGIBLE_EIGHT_DAY_CANDIDATES,
  INITIAL_INSTRUCTOR_ASSIGNMENTS,
  INITIAL_INSTRUCTORS,
  INITIAL_OPERATOR_HISTORY,
  INITIAL_OPERATORS,
  SHARED_BATCHES,
} from './mockData';
import type {
  EightDayTopicConfig,
  EightDayTraineeDayProgress,
  EightDayTraineeRecord,
  EligibleEightDayCandidate,
  InstructorAssignmentRecord,
  InstructorRecord,
  OperatorAssignmentHistoryItem,
  OperatorRecord,
  SharedBatchInfo,
  SharedTrainingStage,
} from './types';

interface LmsDemoContextValue {
  batches: SharedBatchInfo[];
  instructors: InstructorRecord[];
  instructorAssignments: InstructorAssignmentRecord[];
  operators: OperatorRecord[];
  operatorHistory: OperatorAssignmentHistoryItem[];
  employees: EmployeeRecord[];
  eligibleCandidates: EligibleEightDayCandidate[];
  eightDayTopics: EightDayTopicConfig[];
  eightDayTrainees: EightDayTraineeRecord[];

  // Instructor Assignment actions
  assignInstructor: (
    payload: Omit<InstructorAssignmentRecord, 'id' | 'assignmentId' | 'status'>
  ) => void;
  reassignInstructor: (assignmentId: string, newInstructorId: string) => void;
  endInstructorAssignment: (assignmentId: string) => void;
  getAssignedInstructorForBatch: (
    batchCode: string,
    stage: SharedTrainingStage
  ) => InstructorRecord | null;

  // 3-Day -> 8-Day bridge
  registerL0ApprovedTrainee: (candidate: EligibleEightDayCandidate) => void;

  // 8-Day Safety & Quality actions
  enrolEligibleTrainees: (params: {
    traineeIds: string[];
    instructorId: string;
    startDate: string;
    scheduleLabel: string;
    departmentByTraineeId?: Record<string, string>;
  }) => void;
  updateEightDayTopicTitle: (day: number, title: string) => void;
  updateEightDayTraineeDay: (
    traineeId: string,
    day: number,
    updater: (prev: EightDayTraineeDayProgress) => EightDayTraineeDayProgress
  ) => void;
  updateEightDayApproval: (
    traineeId: string,
    nextStatus: EightDayTraineeRecord['l1ApprovalStatus'],
    recommendation?: string
  ) => void;
  convertEightDayTraineeToEmployee: (traineeId: string) => string | null;

  // Employee Management shared mutations
  updateEmployeeRecord: (updated: EmployeeRecord) => void;

  // Operator Assignment actions
  assignOperatorDeployment: (params: {
    employeeId: string;
    regionalUnitId: string;
    plantId: string;
    departmentId: string;
    subDepartmentId: string;
    customerId: string;
    lineId: string;
    processId: string;
    workstation: string;
    shift: 'A' | 'B' | 'C';
    startDate: string;
    supervisor: string;
    reason: string;
    previousDeptLineProcess: string;
    newDeptLineProcess: string;
  }) => void;
}

const LmsDemoContext = createContext<LmsDemoContextValue | undefined>(
  undefined
);

export function LmsDemoProvider({ children }: { children: ReactNode }) {
  const [batches] = useState<SharedBatchInfo[]>(SHARED_BATCHES);
  const [instructors] = useState<InstructorRecord[]>(INITIAL_INSTRUCTORS);
  const [instructorAssignments, setInstructorAssignments] = useState<
    InstructorAssignmentRecord[]
  >(INITIAL_INSTRUCTOR_ASSIGNMENTS);
  const [operators, setOperators] =
    useState<OperatorRecord[]>(INITIAL_OPERATORS);
  const [operatorHistory, setOperatorHistory] = useState<
    OperatorAssignmentHistoryItem[]
  >(INITIAL_OPERATOR_HISTORY);
  const [employees, setEmployees] =
    useState<EmployeeRecord[]>(INITIAL_EMPLOYEES);
  const [eligibleCandidates, setEligibleCandidates] = useState<
    EligibleEightDayCandidate[]
  >(INITIAL_ELIGIBLE_EIGHT_DAY_CANDIDATES);
  const [eightDayTopics, setEightDayTopics] = useState<EightDayTopicConfig[]>(
    INITIAL_EIGHT_DAY_TOPICS
  );
  const [eightDayTrainees, setEightDayTrainees] = useState<
    EightDayTraineeRecord[]
  >(INITIAL_EIGHT_DAY_TRAINEES);

  const assignInstructor = useCallback(
    (
      payload: Omit<
        InstructorAssignmentRecord,
        'id' | 'assignmentId' | 'status'
      >
    ) => {
      const nextNum = 101 + instructorAssignments.length;
      const newRecord: InstructorAssignmentRecord = {
        ...payload,
        id: `ias-${Date.now()}`,
        assignmentId: `ASG-INS-${nextNum}`,
        status: 'Active',
      };
      setInstructorAssignments((prev) => [newRecord, ...prev]);

      // If assigning to 8-Day Safety & Quality, also sync instructor on enrolled trainees in that batch
      if (payload.trainingStage === '8-Day Safety & Quality Training') {
        setEightDayTrainees((prev) =>
          prev.map((t) =>
            t.batchCode === payload.batchCode
              ? { ...t, assignedInstructorId: payload.instructorId }
              : t
          )
        );
      }
    },
    [instructorAssignments.length]
  );

  const reassignInstructor = useCallback(
    (assignmentId: string, newInstructorId: string) => {
      setInstructorAssignments((prev) =>
        prev.map((a) =>
          a.id === assignmentId ? { ...a, instructorId: newInstructorId } : a
        )
      );
    },
    []
  );

  const endInstructorAssignment = useCallback((assignmentId: string) => {
    setInstructorAssignments((prev) =>
      prev.map((a) => (a.id === assignmentId ? { ...a, status: 'Ended' } : a))
    );
  }, []);

  const getAssignedInstructorForBatch = useCallback(
    (
      batchCode: string,
      stage: SharedTrainingStage
    ): InstructorRecord | null => {
      const active = instructorAssignments.find(
        (a) =>
          a.batchCode === batchCode &&
          a.trainingStage === stage &&
          a.status === 'Active'
      );
      if (!active) return null;
      return (
        instructors.find((i) => i.instructorId === active.instructorId) ?? null
      );
    },
    [instructorAssignments, instructors]
  );

  const registerL0ApprovedTrainee = useCallback(
    (candidate: EligibleEightDayCandidate) => {
      setEligibleCandidates((prev) => {
        const exists = prev.some((c) => c.traineeId === candidate.traineeId);
        if (exists) {
          return prev.map((c) =>
            c.traineeId === candidate.traineeId ? candidate : c
          );
        }
        return [candidate, ...prev];
      });
    },
    []
  );

  const enrolEligibleTrainees = useCallback(
    ({
      traineeIds,
      instructorId,
      startDate,
      scheduleLabel,
      departmentByTraineeId,
    }: {
      traineeIds: string[];
      instructorId: string;
      startDate: string;
      scheduleLabel: string;
      departmentByTraineeId?: Record<string, string>;
    }) => {
      const idSet = new Set(traineeIds);
      const selected = eligibleCandidates.filter(
        (c) =>
          idSet.has(c.traineeId) &&
          c.foundationResult === 'Passed' &&
          c.l0Approval === 'Approved'
      );
      if (selected.length === 0) return;

      setEightDayTrainees((prev) => {
        const existingIds = new Set(prev.map((t) => t.traineeId));
        const additions: EightDayTraineeRecord[] = selected
          .filter((c) => !existingIds.has(c.traineeId))
          .map((c) => ({
            id: `ed-${Date.now()}-${c.traineeId}`,
            traineeId: c.traineeId,
            name: c.name,
            batchCode: c.batchCode,
            regionalUnitId: 'reg-north',
            plantId: c.plantId,
            departmentId:
              departmentByTraineeId?.[c.traineeId] || c.departmentId,
            assignedInstructorId: instructorId,
            startDate,
            scheduleLabel,
            days: buildEmptyEightDays(),
            overallStatus: 'In Progress',
            l1ApprovalStatus: 'Not Ready',
            instructorRecommendation: '',
          }));
        return [...additions, ...prev];
      });
    },
    [eligibleCandidates]
  );

  const updateEightDayTopicTitle = useCallback((day: number, title: string) => {
    setEightDayTopics((prev) =>
      prev.map((t) => (t.day === day ? { ...t, title } : t))
    );
  }, []);

  const updateEightDayTraineeDay = useCallback(
    (
      traineeId: string,
      day: number,
      updater: (prev: EightDayTraineeDayProgress) => EightDayTraineeDayProgress
    ) => {
      setEightDayTrainees((prev) =>
        prev.map((tr) => {
          if (tr.traineeId !== traineeId) return tr;
          const nextDays = tr.days.map((d) => (d.day === day ? updater(d) : d));
          const hasFailed = nextDays.some((d) => d.status === 'Failed');
          const absences = nextDays.filter((d) => d.attendance === 'Absent').length;
          const allDone = nextDays.every(
            (d) => d.status === 'Passed' || d.status === 'Absent'
          );

          let nextOverall = tr.overallStatus;
          let nextL1 = tr.l1ApprovalStatus;
          if (hasFailed || absences > 1) {
            nextOverall = 'Failed / Terminated';
            nextL1 = 'Rejected';
          } else if (allDone) {
            nextOverall = 'Pending Review';
            if (nextL1 === 'Not Ready') nextL1 = 'Pending Review';
          } else {
            nextOverall = 'In Progress';
          }

          return {
            ...tr,
            days: nextDays,
            overallStatus: nextOverall,
            l1ApprovalStatus: nextL1,
          };
        })
      );
    },
    []
  );

  const updateEightDayApproval = useCallback(
    (
      traineeId: string,
      nextStatus: EightDayTraineeRecord['l1ApprovalStatus'],
      recommendation?: string
    ) => {
      setEightDayTrainees((prev) =>
        prev.map((tr) => {
          if (tr.traineeId !== traineeId) return tr;
          return {
            ...tr,
            l1ApprovalStatus: nextStatus,
            overallStatus:
              nextStatus === 'Rejected'
                ? 'Failed / Terminated'
                : nextStatus === 'Approved' ||
                    nextStatus === 'Eligible for Conversion' ||
                    nextStatus === 'Converted to Employee'
                  ? 'Completed'
                  : 'Pending Review',
            instructorRecommendation:
              recommendation !== undefined
                ? recommendation
                : tr.instructorRecommendation,
          };
        })
      );
    },
    []
  );

  const convertEightDayTraineeToEmployee = useCallback(
    (traineeId: string): string | null => {
      const target = eightDayTrainees.find((t) => t.traineeId === traineeId);
      if (!target) return null;
      if (target.convertedEmployeeId) return target.convertedEmployeeId;

      const generatedEmpId = `YZ-EMP-${2450 + employees.length}`;
      const today = new Date().toISOString().slice(0, 10);

      const newEmployee: EmployeeRecord = {
        id: `emp-conv-${Date.now()}`,
        employeeId: generatedEmpId,
        traineeId: target.traineeId,
        fullName: target.name,
        email: `${target.name.toLowerCase().replace(/\s+/g, '.')}@yazaki-india.com`,
        mobileNumber: '+91 98250 90011',
        joiningDate: today,
        regionalUnitId: target.regionalUnitId,
        plantId: target.plantId,
        departmentId: target.departmentId,
        subDepartmentId: 'sub-gj-asm',
        lineId: 'line-gj-1',
        processId: 'proc-1',
        shift: 'Shift A',
        skillLevel: 'L1',
        operatorLicenseStatus: 'Not Issued',
        status: 'Under OJT',
        supervisorName: 'Mahesh Solanki',
        avatarColor: 'bg-brand-600',
        lastUpdated: today,
        traineeHistory: {
          batchCode: target.batchCode,
          inductionStartDate: target.startDate,
          inductionCompletionDate: today,
          conversionDate: today,
          day1To3Score: 90,
          medicalStatus: 'Fit',
          medicalClearedDate: target.startDate,
          approvedByInstructor: 'Ananya Deshmukh',
          ojtHoursCompleted: 0,
          ojtHoursRequired: 120,
          remarks:
            'Demo employee conversion after 8-Day Safety & Quality completion. Original Trainee ID permanently linked; operator licence not yet issued.',
        },
      };

      setEmployees((prev) => [newEmployee, ...prev]);

      // Also register in Operator Assignment pool as Under Training (unqualified until OJT + L3)
      const newOperator: OperatorRecord = {
        id: `op-conv-${Date.now()}`,
        employeeId: generatedEmpId,
        traineeId: target.traineeId,
        fullName: target.name,
        employmentStatus: 'Under OJT',
        ojtStatus: 'Not Started',
        appraisalStatus: 'Pending',
        overallSkillLevel: 'L1',
        qualifications: [
          {
            processId: 'proc-1',
            lineId: 'line-gj-1',
            skillLevel: 'L1',
            licenceStatus: 'Not Issued',
          },
        ],
        regionalUnitId: target.regionalUnitId,
        plantId: target.plantId,
        departmentId: target.departmentId,
        subDepartmentId: 'sub-gj-asm',
        customerId: 'cust-maruti',
        lineId: 'line-gj-1',
        processId: 'proc-1',
        workstation: 'Unassigned (Pending OJT)',
        shift: 'A',
        supervisor: 'Mahesh Solanki',
        assignmentStartDate: '—',
        assignmentStatus: 'Under Training',
      };
      setOperators((prev) => [newOperator, ...prev]);

      setEightDayTrainees((prev) =>
        prev.map((t) =>
          t.traineeId === traineeId
            ? {
                ...t,
                l1ApprovalStatus: 'Converted to Employee',
                overallStatus: 'Completed',
                convertedEmployeeId: generatedEmpId,
              }
            : t
        )
      );

      return generatedEmpId;
    },
    [eightDayTrainees, employees.length]
  );

  const updateEmployeeRecord = useCallback((updated: EmployeeRecord) => {
    setEmployees((prev) =>
      prev.map((e) => (e.id === updated.id ? updated : e))
    );
  }, []);

  const assignOperatorDeployment = useCallback(
    (params: {
      employeeId: string;
      regionalUnitId: string;
      plantId: string;
      departmentId: string;
      subDepartmentId: string;
      customerId: string;
      lineId: string;
      processId: string;
      workstation: string;
      shift: 'A' | 'B' | 'C';
      startDate: string;
      supervisor: string;
      reason: string;
      previousDeptLineProcess: string;
      newDeptLineProcess: string;
    }) => {
      const target = operators.find((o) => o.employeeId === params.employeeId);
      if (!target) return;

      const prevAssign =
        target.assignmentStatus === 'Assigned'
          ? `${target.workstation} (Shift ${target.shift})`
          : target.assignmentStatus;

      setOperators((prev) =>
        prev.map((o) =>
          o.employeeId === params.employeeId
            ? {
                ...o,
                regionalUnitId: params.regionalUnitId,
                plantId: params.plantId,
                departmentId: params.departmentId,
                subDepartmentId: params.subDepartmentId,
                customerId: params.customerId,
                lineId: params.lineId,
                processId: params.processId,
                workstation: params.workstation,
                shift: params.shift,
                supervisor: params.supervisor,
                assignmentStartDate: params.startDate,
                assignmentStatus: 'Assigned',
              }
            : o
        )
      );

      const historyEntry: OperatorAssignmentHistoryItem = {
        id: `oph-${Date.now()}`,
        employeeId: target.employeeId,
        employeeName: target.fullName,
        previousAssignment: prevAssign,
        currentAssignment: `${params.workstation} (Shift ${params.shift})`,
        previousDeptLineProcess: params.previousDeptLineProcess,
        newDeptLineProcess: params.newDeptLineProcess,
        workstation: params.workstation,
        shift: params.shift,
        assignmentDate: params.startDate,
        assignedBy: 'Rajesh Sharma (Manpower Admin)',
        reason: params.reason || 'Process deployment confirmed.',
      };
      setOperatorHistory((prev) => [historyEntry, ...prev]);
    },
    [operators]
  );

  const value = useMemo<LmsDemoContextValue>(
    () => ({
      batches,
      instructors,
      instructorAssignments,
      operators,
      operatorHistory,
      employees,
      eligibleCandidates,
      eightDayTopics,
      eightDayTrainees,
      assignInstructor,
      reassignInstructor,
      endInstructorAssignment,
      getAssignedInstructorForBatch,
      registerL0ApprovedTrainee,
      enrolEligibleTrainees,
      updateEightDayTopicTitle,
      updateEightDayTraineeDay,
      updateEightDayApproval,
      convertEightDayTraineeToEmployee,
      updateEmployeeRecord,
      assignOperatorDeployment,
    }),
    [
      batches,
      instructors,
      instructorAssignments,
      operators,
      operatorHistory,
      employees,
      eligibleCandidates,
      eightDayTopics,
      eightDayTrainees,
      assignInstructor,
      reassignInstructor,
      endInstructorAssignment,
      getAssignedInstructorForBatch,
      registerL0ApprovedTrainee,
      enrolEligibleTrainees,
      updateEightDayTopicTitle,
      updateEightDayTraineeDay,
      updateEightDayApproval,
      convertEightDayTraineeToEmployee,
      updateEmployeeRecord,
      assignOperatorDeployment,
    ]
  );

  return (
    <LmsDemoContext.Provider value={value}>{children}</LmsDemoContext.Provider>
  );
}

export function useLmsDemo() {
  const ctx = useContext(LmsDemoContext);
  if (!ctx) {
    throw new Error('useLmsDemo must be used within LmsDemoProvider');
  }
  return ctx;
}
