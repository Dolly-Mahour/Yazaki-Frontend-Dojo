import { INITIAL_EMPLOYEES } from '../EmployeeManagement/mockData';
import { INITIAL_HIERARCHY_DATA } from '../RegionalHierarchy/mockData';
import type {
  EmployeeAttendanceRecord,
  EmployeeAttendanceStatus,
} from './types';

const plantMap = new Map(
  INITIAL_HIERARCHY_DATA.plants.map((p) => [p.id, p.name])
);
const deptMap = new Map(
  INITIAL_HIERARCHY_DATA.departments.map((d) => [d.id, d.name])
);
const lineMap = new Map(
  INITIAL_HIERARCHY_DATA.lines.map((l) => [l.id, l.name])
);

const DATES = ['2026-12-15', '2026-12-14'];

const STATUS_PATTERN: EmployeeAttendanceStatus[] = [
  'Present',
  'Present',
  'Present',
  'Late',
  'Present',
  'Absent',
  'Present',
  'On Leave',
  'Present',
  'Present',
];

export const INITIAL_EMPLOYEE_ATTENDANCE_RECORDS: EmployeeAttendanceRecord[] =
  DATES.flatMap((date, dateIdx) =>
    INITIAL_EMPLOYEES.map((emp, idx) => {
      const status =
        emp.status === 'Inactive'
          ? 'Absent'
          : STATUS_PATTERN[(idx + dateIdx * 3) % STATUS_PATTERN.length];

      const checkInTime =
        status === 'Present'
          ? `07:${String(48 + (idx % 10)).padStart(2, '0')} AM`
          : status === 'Late'
          ? `08:${String(14 + (idx % 9)).padStart(2, '0')} AM`
          : '—';

      const checkOutTime =
        status === 'Present' || status === 'Late'
          ? dateIdx === 0
            ? 'In Shift'
            : `04:${String(30 + (idx % 12)).padStart(2, '0')} PM`
          : '—';

      return {
        id: `emp-att-${date}-${emp.id}`,
        employeeId: emp.employeeId,
        traineeId: emp.traineeId,
        employeeName: emp.fullName,
        plant: plantMap.get(emp.plantId) ?? emp.plantId,
        department: deptMap.get(emp.departmentId) ?? emp.departmentId,
        line: lineMap.get(emp.lineId) ?? emp.lineId,
        shift: emp.shift,
        skillLevel: emp.skillLevel,
        date,
        checkInTime,
        checkOutTime,
        status,
        source: idx % 3 === 0 ? 'CLMS Sync' : 'Biometric / ACsent Sync',
      };
    })
  );
