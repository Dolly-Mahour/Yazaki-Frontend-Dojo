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
  INITIAL_INSTRUCTOR_ASSIGNMENTS,
  INITIAL_INSTRUCTORS,
  INITIAL_OPERATOR_HISTORY,
  INITIAL_OPERATORS,
  SHARED_BATCHES,
} from './mockData';
import type {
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
    shift: 'A' | 'General' | 'B' | 'C';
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
      shift: 'A' | 'General' | 'B' | 'C';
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
      assignInstructor,
      reassignInstructor,
      endInstructorAssignment,
      getAssignedInstructorForBatch,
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
      assignInstructor,
      reassignInstructor,
      endInstructorAssignment,
      getAssignedInstructorForBatch,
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
