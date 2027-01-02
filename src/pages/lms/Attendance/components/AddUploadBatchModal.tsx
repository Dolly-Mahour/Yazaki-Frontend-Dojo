import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  QrCode,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { toast } from 'sonner';
import { Button } from '../../../../components/ui/Button';
import {
  useTrainingService,
  type BatchUploadRowError,
} from '../../../../services';
import { cn } from '../../../../utils/cn';
import { INITIAL_HIERARCHY_DATA } from '../../RegionalHierarchy/mockData';
import type { BatchMetaRecord, TraineeRecord } from '../types';
import { downloadExcelTemplateCsv } from '../utils/printBarcodes';

interface ParsedUploadRow {
  rowNumber: number;
  lcEmplId: string;
  batchCode: string;
  employeeCode: string;
  name: string;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: 'Male' | 'Female' | 'Other';
  fathersName: string;
  referenceBy: string;
  bloodGroup: string;
  maritalStatus: string;
  doj: string;
  birthDate: string;
  reJoin: string;
  oldEmployeeCode: string;
  qualification: string;
  phone: string;
  emergencyContactNo1: string;
  lastWorkingDate: string;
  region: string;
  plant: string;
  department: string;
  subDepartment: string;
  ycCategory: string;
  customer: string;
  line: string;
  process: string;
  bus: string;
  routeNo: string;
  villagePostOffice: string;
  district: string;
  state: string;
  pinCode: string;
  aadharCardNo: string;
  panNo: string;
  uan: string;
  esiNo: string;
  bankName: string;
  bankBranch: string;
  ifscCode: string;
  bankAccountNo: string;
  age: string;
  apron: string;
  experience: string;
  errors: string[];
}

interface AddUploadBatchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingTrainees: TraineeRecord[];
  existingBatches: BatchMetaRecord[];
  onBatchCreated: (
    batchMeta: BatchMetaRecord,
    newTrainees: TraineeRecord[]
  ) => void;
  onIndividualAdded: (
    trainee: TraineeRecord,
    batchMeta?: BatchMetaRecord
  ) => void;
  onOpenBatchBarcodes: (batchCode: string) => void;
}

const SAMPLE_FIRST_NAMES = [
  'Aarav',
  'Vivaan',
  'Aditya',
  'Rohan',
  'Karan',
  'Pranav',
  'Siddharth',
  'Omkar',
  'Nikhil',
  'Saurabh',
  'Priya',
  'Sneha',
  'Pooja',
  'Neha',
  'Komal',
  'Ritu',
  'Divya',
  'Meera',
  'Anjali',
  'Kavita',
];
const SAMPLE_LAST_NAMES = [
  'Patel',
  'Sharma',
  'Kulkarni',
  'Deshmukh',
  'Verma',
  'Yadav',
  'Nair',
  'Joshi',
  'Pawar',
  'Shinde',
  'Solanki',
  'Chauhan',
  'Meena',
  'Rana',
  'Kadam',
];
const BLOOD_GROUPS = ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-'] as const;

function generateSampleUploadRows(
  batchCode: string,
  count: number
): Omit<ParsedUploadRow, 'errors'>[] {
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

  const rows: Omit<ParsedUploadRow, 'errors'>[] = [];
  for (let i = 0; i < count; i++) {
    const first = SAMPLE_FIRST_NAMES[i % SAMPLE_FIRST_NAMES.length];
    const last = SAMPLE_LAST_NAMES[(i * 3) % SAMPLE_LAST_NAMES.length];
    const isFemale = i % SAMPLE_FIRST_NAMES.length >= 10;
    const seq = String(i + 1).padStart(3, '0');
    const lcEmplId = `TRN-2616-${seq}`;
    const dept = departments[i % 2] ?? departments[0];
    const subDept =
      subDepartments.find((s) => s.departmentId === dept?.id) ??
      subDepartments[0];
    const yc =
      ycCategories.find((y) => y.subDepartmentId === subDept?.id) ??
      ycCategories[0];
    const line =
      lines.find((l) => l.subDepartmentId === subDept?.id) ?? lines[0];
    const proc =
      processes.find((p) => p.lineId === line?.id) ?? processes[0];
    const cust =
      customers.find((c) => line?.customerIds.includes(c.id)) ?? customers[0];

    // Inject 2 realistic validation demo issues on row 12 (duplicate ID) and row 24 (missing mobile)
    rows.push({
      rowNumber: i + 1,
      lcEmplId: i === 11 ? 'TRN-2616-005' : lcEmplId,
      batchCode,
      employeeCode: `40178${String(500 + i)}`,
      name: `${first} ${last}`,
      firstName: first,
      middleName: 'Kumar',
      lastName: last,
      gender: isFemale ? 'Female' : 'Male',
      fathersName: `Rajendra ${last}`,
      referenceBy: 'KK',
      bloodGroup: BLOOD_GROUPS[i % BLOOD_GROUPS.length],
      maritalStatus: i % 3 === 0 ? 'Married' : 'Unmarried',
      doj: '2026-12-16',
      birthDate: '2001-05-15',
      reJoin: 'No',
      oldEmployeeCode: '',
      qualification: i % 2 === 0 ? '12th / ITI' : 'Diploma',
      phone: i === 23 ? '' : `98231${String(55100 + i)}`,
      emergencyContactNo1: `98231${String(66100 + i)}`,
      lastWorkingDate: '',
      region: regionalUnits[0]?.name ?? 'North Region',
      plant: plants[0]?.name ?? 'Gujarat Plant',
      department: dept?.name ?? 'Production',
      subDepartment: subDept?.name ?? 'Assembly',
      ycCategory: yc?.name ?? 'YC Wire Harness (4W)',
      customer: cust?.name ?? 'Maruti Suzuki',
      line: line?.name ?? 'Assembly Line 1',
      process: proc?.name ?? 'Engine Fitting',
      bus: i % 2 === 0 ? 'Yes' : 'No',
      routeNo: i % 2 === 0 ? `Route-0${(i % 5) + 1}` : '',
      villagePostOffice: 'Sanand Post',
      district: 'Ahmedabad',
      state: 'Gujarat',
      pinCode: '382110',
      aadharCardNo: `23456789${String(1000 + i)}`,
      panNo: `ABCDE${String(1000 + i)}F`,
      uan: `10123456${String(1000 + i)}`,
      esiNo: `311234${String(1000 + i)}`,
      bankName: 'Axis Bank',
      bankBranch: 'Sanand',
      ifscCode: 'UTIB0000123',
      bankAccountNo: `91201001234${String(1000 + i)}`,
      age: String(21 + (i % 8)),
      apron: 'Yes',
      experience: i % 3 === 0 ? '1 Year' : 'Fresher',
    });
  }
  return rows;
}

function parseCsvText(text: string): Omit<ParsedUploadRow, 'errors'>[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length <= 1) return [];

  const splitCsvLine = (line: string): string[] => {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  };

  return lines.slice(1).map((line, idx) => {
    const c = splitCsvLine(line);
    const rawGender = (c[7] ?? 'Male').toLowerCase();
    const gender: 'Male' | 'Female' | 'Other' =
      rawGender === 'female' || rawGender === 'f'
        ? 'Female'
        : rawGender === 'other'
          ? 'Other'
          : 'Male';
    const firstName = c[4] ?? '';
    const middleName = c[5] ?? '';
    const lastName = c[6] ?? '';
    const fullName =
      c[3] || [firstName, middleName, lastName].filter(Boolean).join(' ');

    return {
      rowNumber: idx + 1,
      lcEmplId: (c[0] ?? '').toUpperCase(),
      batchCode: (c[1] ?? 'DOJO-B26-04').toUpperCase(),
      employeeCode: c[2] ?? '',
      name: fullName,
      firstName,
      middleName,
      lastName,
      gender,
      fathersName: c[8] ?? '',
      referenceBy: c[9] ?? '',
      bloodGroup: c[10] ?? '',
      maritalStatus: c[11] ?? '',
      doj: c[12] || new Date().toISOString().slice(0, 10),
      birthDate: c[13] ?? '',
      reJoin: c[14] ?? 'No',
      oldEmployeeCode: c[15] ?? '',
      qualification: c[16] ?? '',
      phone: c[17] ?? '',
      emergencyContactNo1: c[18] ?? '',
      lastWorkingDate: c[19] ?? '',
      region: c[20] ?? INITIAL_HIERARCHY_DATA.regionalUnits[0]?.name ?? '',
      plant: c[21] ?? INITIAL_HIERARCHY_DATA.plants[0]?.name ?? '',
      department: c[22] ?? INITIAL_HIERARCHY_DATA.departments[0]?.name ?? '',
      subDepartment:
        c[23] ?? INITIAL_HIERARCHY_DATA.subDepartments[0]?.name ?? '',
      ycCategory: c[24] ?? INITIAL_HIERARCHY_DATA.ycCategories[0]?.name ?? '',
      customer: c[25] ?? INITIAL_HIERARCHY_DATA.customers[0]?.name ?? '',
      line: c[26] ?? INITIAL_HIERARCHY_DATA.lines[0]?.name ?? '',
      process: c[27] ?? INITIAL_HIERARCHY_DATA.processes[0]?.name ?? '',
      bus: c[28] ?? 'No',
      routeNo: c[29] ?? '',
      villagePostOffice: c[30] ?? '',
      district: c[31] ?? '',
      state: c[32] ?? '',
      pinCode: c[33] ?? '',
      aadharCardNo: c[34] ?? '',
      panNo: c[35] ?? '',
      uan: c[36] ?? '',
      esiNo: c[37] ?? '',
      bankName: c[38] ?? '',
      bankBranch: c[39] ?? '',
      ifscCode: c[40] ?? '',
      bankAccountNo: c[41] ?? '',
      age: c[42] ?? '',
      apron: c[43] ?? 'No',
      experience: c[44] ?? '',
    };
  });
}

interface IndividualTraineeForm {
  lcEmplId: string;
  batchCode: string;
  employeeCode: string;
  employeeName: string;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: 'Male' | 'Female' | 'Other';
  fathersName: string;
  referenceBy: string;
  bloodGroup: string;
  maritalStatus: string;
  doj: string;
  birthDate: string;
  reJoin: string;
  oldEmployeeCode: string;
  qualification: string;
  contactNoPrimary: string;
  emergencyContactNo1: string;
  lastWorkingDate: string;
  regionId: string;
  plantId: string;
  departmentId: string;
  subDepartmentId: string;
  ycCategoryId: string;
  customerId: string;
  lineId: string;
  processId: string;
  bus: string;
  routeNo: string;
  villagePostOffice: string;
  district: string;
  state: string;
  pinCode: string;
  aadharCardNo: string;
  panNo: string;
  uan: string;
  esiNo: string;
  bankName: string;
  bankBranch: string;
  ifscCode: string;
  bankAccountNo: string;
  age: string;
  apron: string;
  experience: string;
}

function buildDefaultIndividualForm(
  defaultBatchCode: string
): IndividualTraineeForm {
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
  const regionId = regionalUnits[0]?.id ?? '';
  const plantId =
    plants.find((p) => p.regionalUnitId === regionId)?.id ?? plants[0]?.id ?? '';
  const departmentId =
    departments.find((d) => d.plantId === plantId)?.id ?? departments[0]?.id ?? '';
  const subDepartmentId =
    subDepartments.find((s) => s.departmentId === departmentId)?.id ??
    subDepartments[0]?.id ??
    '';
  const ycCategoryId =
    ycCategories.find((yc) => yc.subDepartmentId === subDepartmentId)?.id ??
    ycCategories[0]?.id ??
    '';
  const line =
    lines.find((l) => l.ycCategoryId === ycCategoryId) ?? lines[0];
  const customerId = line?.customerIds[0] ?? customers[0]?.id ?? '';
  const lineId = line?.id ?? '';
  const processId =
    processes.find((pr) => pr.lineId === lineId)?.id ?? processes[0]?.id ?? '';

  return {
    lcEmplId: '',
    batchCode: defaultBatchCode,
    employeeCode: '',
    employeeName: '',
    firstName: '',
    middleName: '',
    lastName: '',
    gender: 'Male',
    fathersName: '',
    referenceBy: '',
    bloodGroup: 'O+',
    maritalStatus: 'Unmarried',
    doj: new Date().toISOString().slice(0, 10),
    birthDate: '',
    reJoin: 'No',
    oldEmployeeCode: '',
    qualification: '',
    contactNoPrimary: '',
    emergencyContactNo1: '',
    lastWorkingDate: '',
    regionId,
    plantId,
    departmentId,
    subDepartmentId,
    ycCategoryId,
    customerId,
    lineId,
    processId,
    bus: 'No',
    routeNo: '',
    villagePostOffice: '',
    district: '',
    state: '',
    pinCode: '',
    aadharCardNo: '',
    panNo: '',
    uan: '',
    esiNo: '',
    bankName: '',
    bankBranch: '',
    ifscCode: '',
    bankAccountNo: '',
    age: '',
    apron: 'Yes',
    experience: '',
  };
}

const INPUT_CLASS =
  'h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none';
const LABEL_CLASS = 'mb-1 block text-[11px] font-semibold text-navy-900';

function rowsToCsvFile(
  rows: Omit<ParsedUploadRow, 'errors'>[],
  batchCode: string
): File {
  const headers = [
    'LCEmplId',
    'BatchNo',
    'EmployeeName',
    'FirstName',
    'MiddleName',
    'LastName',
    'Gender',
    'FathersName',
    'ReferenceByContr',
    'BloodGroup',
    'MaritalStatus',
    'ContractFromDOJ',
    'BirthDate',
    'ReJoin',
    'OldEmployeeCode',
    'Qualification',
    'ContactNoPrimary',
    'EmergencyContactNo1',
    'LastWorkingDate',
    'Region',
    'Plant',
    'DepartmentCode',
    'SubDepartmentCode',
    'YCCategory',
    'Customer',
    'Line',
    'Process',
    'Bus',
    'RouteNo',
    'VillagePostOffice',
    'Distt',
    'State',
    'PinCode',
    'AadharCardNo',
    'PanNo',
    'UAN',
    'ESINo',
    'BankName',
    'BankBranch',
    'IFSCCode',
    'BankAccountNo',
    'Age',
    'Apron',
    'Exp',
  ];
  const escapeCell = (val: string) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csvLines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.lcEmplId,
        r.batchCode || batchCode,
        r.name,
        r.firstName,
        r.middleName,
        r.lastName,
        r.gender,
        r.fathersName,
        r.referenceBy,
        r.bloodGroup,
        r.maritalStatus,
        r.doj,
        r.birthDate,
        r.reJoin,
        r.oldEmployeeCode,
        r.qualification,
        r.phone,
        r.emergencyContactNo1,
        r.lastWorkingDate,
        r.region,
        r.plant,
        r.department,
        r.subDepartment,
        r.ycCategory,
        r.customer,
        r.line,
        r.process,
        r.bus,
        r.routeNo,
        r.villagePostOffice,
        r.district,
        r.state,
        r.pinCode,
        r.aadharCardNo,
        r.panNo,
        r.uan,
        r.esiNo,
        r.bankName,
        r.bankBranch,
        r.ifscCode,
        r.bankAccountNo,
        r.age,
        r.apron,
        r.experience,
      ]
        .map(escapeCell)
        .join(',')
    ),
  ];
  return new File([csvLines.join('\n')], `${batchCode}-trainees.csv`, {
    type: 'text/csv',
  });
}

export function AddUploadBatchModal({
  open,
  onOpenChange,
  existingTrainees,
  existingBatches,
  onBatchCreated,
  onIndividualAdded,
  onOpenBatchBarcodes,
}: AddUploadBatchModalProps) {
  const trainingService = useTrainingService();
  const [mode, setMode] = useState<'excel' | 'individual'>('excel');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  // Excel upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [rawRows, setRawRows] = useState<Omit<ParsedUploadRow, 'errors'>[]>([]);
  const [batchCodeInput, setBatchCodeInput] = useState(
    () => `DOJO-B26-${String(existingBatches.length + 1).padStart(2, '0')}`
  );
  const [batchName, setBatchName] = useState('DOJO Induction Batch 04');
  const [batchStartDate, setBatchStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [backendFailures, setBackendFailures] = useState<BatchUploadRowError[]>(
    []
  );
  const [successSummary, setSuccessSummary] = useState<{
    batchCode: string;
    totalRows: number;
    totalAdded: number;
    barcodesGenerated: number;
    skippedCount: number;
  } | null>(null);

  // Individual trainee form state
  const defaultBatchCode = existingBatches[0]?.batchCode ?? 'DOJO-B26-01';
  const [form, setForm] = useState<IndividualTraineeForm>(() =>
    buildDefaultIndividualForm(defaultBatchCode)
  );
  const [indError, setIndError] = useState('');

  const updateField = <K extends keyof IndividualTraineeForm>(
    key: K,
    value: IndividualTraineeForm[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (indError) setIndError('');
  };

  // Cascading hierarchy options for Individual Trainee form
  const plantOptions = useMemo(
    () => plants.filter((p) => p.regionalUnitId === form.regionId),
    [plants, form.regionId]
  );
  const deptOptions = useMemo(
    () => departments.filter((d) => d.plantId === form.plantId),
    [departments, form.plantId]
  );
  const subDeptOptions = useMemo(
    () => subDepartments.filter((s) => s.departmentId === form.departmentId),
    [subDepartments, form.departmentId]
  );
  const ycCategoryOptions = useMemo(
    () => ycCategories.filter((yc) => yc.subDepartmentId === form.subDepartmentId),
    [ycCategories, form.subDepartmentId]
  );
  const lineOptions = useMemo(
    () =>
      lines.filter(
        (l) =>
          l.subDepartmentId === form.subDepartmentId &&
          (!form.ycCategoryId || l.ycCategoryId === form.ycCategoryId) &&
          (!form.customerId || l.customerIds.includes(form.customerId))
      ),
    [lines, form.subDepartmentId, form.ycCategoryId, form.customerId]
  );
  const processOptions = useMemo(
    () => processes.filter((pr) => pr.lineId === form.lineId),
    [processes, form.lineId]
  );

  const existingIdSet = useMemo(
    () => new Set(existingTrainees.map((t) => t.traineeId.toUpperCase())),
    [existingTrainees]
  );

  // Validate uploaded rows (required fields + duplicate LC Empl ID detection)
  const validatedRows: ParsedUploadRow[] = useMemo(() => {
    const seenInFile = new Set<string>();
    return rawRows.map((row) => {
      const errors: string[] = [];
      if (!row.name.trim()) errors.push('Missing Trainee Name');
      if (!row.lcEmplId.trim()) errors.push('Missing LC Empl ID');
      if (!row.phone.trim()) errors.push('Missing Contact No.');
      if (!row.doj.trim()) errors.push('Missing DOJ');
      if (!row.batchCode.trim()) errors.push('Missing Batch No.');

      const normId = row.lcEmplId.trim().toUpperCase();
      if (normId) {
        if (existingIdSet.has(normId)) {
          errors.push('LC Empl ID already exists');
        } else if (seenInFile.has(normId)) {
          errors.push('Duplicate LC Empl ID in file');
        }
        seenInFile.add(normId);
      }

      return { ...row, errors };
    });
  }, [rawRows, existingIdSet]);

  const validRows = useMemo(
    () => validatedRows.filter((r) => r.errors.length === 0),
    [validatedRows]
  );
  const invalidRows = useMemo(
    () => validatedRows.filter((r) => r.errors.length > 0),
    [validatedRows]
  );

  const resetAll = () => {
    setUploadedFile(null);
    setUploadedFileName('');
    setRawRows([]);
    setUploadError('');
    setBackendFailures([]);
    setIsSubmitting(false);
    setSuccessSummary(null);
    setForm(buildDefaultIndividualForm(defaultBatchCode));
    setIndError('');
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) resetAll();
    onOpenChange(next);
  };

  const handleFileSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);
    setUploadedFileName(file.name);
    setUploadError('');
    setBackendFailures([]);
    setSuccessSummary(null);

    const nextNum = existingBatches.length + 1;
    const defaultCode = `DOJO-B26-${String(nextNum).padStart(2, '0')}`;
    const isBinaryExcel = /\.(xlsx|xls)$/i.test(file.name);

    if (isBinaryExcel) {
      setRawRows([]);
      setBatchCodeInput(defaultCode);
      setBatchName(file.name.replace(/\.(xlsx|xls)$/i, ''));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const parsed = parseCsvText(text);
      if (parsed.length > 0) {
        setRawRows(parsed);
        if (parsed[0]?.batchCode) setBatchCodeInput(parsed[0].batchCode);
        if (parsed[0]?.doj) setBatchStartDate(parsed[0].doj);
      } else {
        setRawRows([]);
        setBatchCodeInput(defaultCode);
      }
    };
    reader.readAsText(file);
  };

  const handleLoadSampleBatch = () => {
    const nextNum = existingBatches.length + 1;
    const code = `DOJO-B26-${String(nextNum).padStart(2, '0')}`;
    setUploadedFile(null);
    setUploadedFileName(`${code}-Trainees-45.csv`);
    setBatchCodeInput(code);
    setBatchName(`DOJO Induction Batch ${String(nextNum).padStart(2, '0')}`);
    setBatchStartDate('2026-12-16');
    setUploadError('');
    setBackendFailures([]);
    setSuccessSummary(null);
    setRawRows(generateSampleUploadRows(code, 45));
  };

  const handleConfirmBatchUpload = async () => {
    if (!uploadedFile && validRows.length === 0) return;

    const first = validRows[0];
    const resolvedBatchCode = (
      batchCodeInput ||
      first?.batchCode ||
      `DOJO-B26-${String(existingBatches.length + 1).padStart(2, '0')}`
    )
      .trim()
      .toUpperCase();
    const resolvedStartDate =
      first?.doj || batchStartDate || new Date().toISOString().slice(0, 10);
    const endDateObj = new Date(`${resolvedStartDate}T00:00:00.000Z`);
    endDateObj.setUTCDate(endDateObj.getUTCDate() + 5);
    const resolvedEndDate = endDateObj.toISOString().slice(0, 10);
    const resolvedBatchName =
      batchName.trim() || `${resolvedBatchCode} Induction Batch`;

    const fileToUpload =
      uploadedFile ?? rowsToCsvFile(validRows, resolvedBatchCode);

    setIsSubmitting(true);
    setUploadError('');
    setBackendFailures([]);

    try {
      const uploadResult = await trainingService.uploadBatchTrainees(
        fileToUpload,
        resolvedBatchCode || undefined
      );

      setBackendFailures(uploadResult.errors ?? []);

      if (uploadResult.insertedCount === 0) {
        const msg =
          uploadResult.skippedCount > 0
            ? `No trainees were inserted. ${uploadResult.skippedCount} row(s) were skipped due to validation errors.`
            : 'Uploaded file contains no valid trainee rows.';
        setUploadError(msg);
        toast.error(msg);
        return;
      }

      const finalBatchCode =
        uploadResult.batchNo?.trim() || resolvedBatchCode;

      const batchMeta: BatchMetaRecord = {
        id: finalBatchCode,
        batchCode: finalBatchCode,
        batchName: resolvedBatchName,
        plant: first?.plant.trim() || plants[0]?.name || 'Gujarat Plant',
        department:
          first?.department.trim() || departments[0]?.name || 'Production',
        doj: resolvedStartDate,
        endDate: resolvedEndDate,
        traineeCount: uploadResult.insertedCount,
        source: 'Excel Upload',
        status: 'Active',
      };

      onBatchCreated(batchMeta, []);
      setSuccessSummary({
        batchCode: finalBatchCode,
        totalRows: uploadResult.totalRows,
        totalAdded: uploadResult.insertedCount,
        barcodesGenerated: 0,
        skippedCount: uploadResult.skippedCount,
      });

      if (uploadResult.skippedCount > 0) {
        toast.warning(
          `Uploaded ${uploadResult.insertedCount} trainee(s); ${uploadResult.skippedCount} row(s) were skipped.`
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to upload batch trainees.';
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleIndividualSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const normId = form.lcEmplId.trim().toUpperCase();
    const resolvedName =
      form.employeeName.trim() ||
      [form.firstName, form.middleName, form.lastName]
        .map((s) => s.trim())
        .filter(Boolean)
        .join(' ');

    if (!resolvedName || !normId) {
      setIndError('Please fill in LC Empl ID and Trainee Name.');
      return;
    }
    if (existingIdSet.has(normId)) {
      setIndError(
        `LC Empl ID "${normId}" already exists. Duplicate barcodes are not allowed.`
      );
      return;
    }

    const normBatch = form.batchCode.trim().toUpperCase();
    setIsSubmitting(true);
    setIndError('');

    try {
      const nameParts = resolvedName.split(/\s+/).filter(Boolean);
      const regionName =
        regionalUnits.find((r) => r.id === form.regionId)?.name ?? null;
      const plantName =
        plants.find((p) => p.id === form.plantId)?.name ??
        plants[0]?.name ??
        'Gujarat Plant';
      const departmentName =
        departments.find((d) => d.id === form.departmentId)?.name ??
        departments[0]?.name ??
        'Production';
      const subDepartmentName =
        subDepartments.find((s) => s.id === form.subDepartmentId)?.name ?? null;
      const ycCategoryName =
        ycCategories.find((yc) => yc.id === form.ycCategoryId)?.name ?? null;
      const customerName =
        customers.find((c) => c.id === form.customerId)?.name ?? null;
      const lineName = lines.find((l) => l.id === form.lineId)?.name ?? null;
      const processName =
        processes.find((pr) => pr.id === form.processId)?.name ?? null;

      const parsedAge = form.age.trim() ? Number(form.age) : null;

      const created = await trainingService.createBatchTrainee({
        LCEmplId: normId,
        EmployeeName: resolvedName,
        BatchNo: normBatch || null,
        FirstName: form.firstName.trim() || nameParts[0] || resolvedName,
        MiddleName: form.middleName.trim() || null,
        LastName:
          form.lastName.trim() ||
          (nameParts.length > 1 ? nameParts[nameParts.length - 1] : null),
        Gender: form.gender,
        FathersName: form.fathersName.trim() || null,
        ReferenceByContr: form.referenceBy.trim() || null,
        BloodGroup: form.bloodGroup || null,
        MaritalStatus: form.maritalStatus || null,
        ContractFromDOJ: form.doj || null,
        BirthDate: form.birthDate || null,
        ReJoin: form.reJoin || null,
        OldEmployeeCode: form.oldEmployeeCode.trim() || null,
        Qualification: form.qualification.trim() || null,
        ContactNoPrimary: form.contactNoPrimary.trim() || null,
        EmergencyContactNo1: form.emergencyContactNo1.trim() || null,
        LastWorkingDate: form.lastWorkingDate || null,
        Region: regionName,
        Plant: plantName,
        DepartmentCode: departmentName,
        SubDepartmentCode: subDepartmentName,
        YCCategory: ycCategoryName,
        Customer: customerName,
        Line: lineName,
        Process: processName,
        Bus: form.bus || null,
        RouteNo: form.routeNo.trim() || null,
        VillagePostOffice: form.villagePostOffice.trim() || null,
        Distt: form.district.trim() || null,
        State: form.state.trim() || null,
        PinCode: form.pinCode.trim() || null,
        AadharCardNo: form.aadharCardNo.trim() || null,
        PanNo: form.panNo.trim().toUpperCase() || null,
        UAN: form.uan.trim() || null,
        ESINo: form.esiNo.trim() || null,
        BankName: form.bankName.trim() || null,
        BankBranch: form.bankBranch.trim() || null,
        IFSCCode: form.ifscCode.trim().toUpperCase() || null,
        BankAccountNo: form.bankAccountNo.trim() || null,
        Age:
          parsedAge !== null && !Number.isNaN(parsedAge) ? parsedAge : null,
        Apron: form.apron || null,
        Exp: form.experience.trim() || null,
      });

      const timestamp = `${new Date().toISOString().slice(0, 10)} ${new Date().toLocaleTimeString(
        'en-US',
        { hour: '2-digit', minute: '2-digit', hour12: true }
      )}`;
      const resolvedBatch = created.batchNo?.trim() || normBatch || 'UNASSIGNED';
      const resolvedDoj = (
        created.dateOfJoining ||
        form.doj ||
        created.createdAt
      ).slice(0, 10);

      const persistedBarcode = created.barcodeValue?.trim() || null;

      const newTrainee: TraineeRecord = {
        id: created.id,
        traineeId: created.lcEmplId || created.workerCode,
        lcEmplId: created.lcEmplId || created.workerCode,
        employeeCode: created.employeeCode ?? '',
        name: created.fullName,
        email:
          created.email ||
          `${resolvedName.toLowerCase().replace(/\s+/g, '.')}@yazaki.com`,
        phone: created.primaryContact || '—',
        gender: form.gender,
        trade: processName || 'Wire Harness',
        batch: resolvedBatch,
        plant: created.plantName || plantName,
        department: created.departmentName || departmentName,
        shift: created.shiftId || 'Shift A',
        doj: resolvedDoj,
        barcode: persistedBarcode,
        barcodeStatus: persistedBarcode ? 'Generated' : 'Pending',
        generatedAt: persistedBarcode ? timestamp : undefined,
      };

      const endDateObj = new Date(`${resolvedDoj}T00:00:00.000Z`);
      endDateObj.setUTCDate(endDateObj.getUTCDate() + 5);

      const batchExists = existingBatches.some(
        (b) => b.batchCode === resolvedBatch
      );
      const newBatchMeta: BatchMetaRecord | undefined = batchExists
        ? undefined
        : {
            id: resolvedBatch,
            batchCode: resolvedBatch,
            batchName: `${resolvedBatch} Batch`,
            plant: created.plantName || plantName,
            department: created.departmentName || departmentName,
            doj: resolvedDoj,
            endDate: endDateObj.toISOString().slice(0, 10),
            source: 'Manual',
            status: 'Active',
          };

      onIndividualAdded(newTrainee, newBatchMeta);
      resetAll();
      onOpenChange(false);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to register trainee.';
      setIndError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[92vh] w-[96vw] max-w-5xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <Dialog.Title className="text-base font-bold text-navy-900">
                Add / Upload Training Batch
              </Dialog.Title>
              <Dialog.Description className="text-xs text-slate-500">
                Upload an Excel sheet (30–120 trainees) or register an individual
                trainee with automatic unique barcode generation.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Mode Tabs */}
          {!successSummary && (
            <div className="mt-4 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setMode('excel')}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all',
                  mode === 'excel'
                    ? 'bg-navy-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                )}
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>Upload Excel</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('individual')}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all',
                  mode === 'individual'
                    ? 'bg-navy-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                )}
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Add Individual Trainee</span>
              </button>
            </div>
          )}

          {/* SUCCESS STATE AFTER BATCH CREATION */}
          {successSummary ? (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-base font-bold text-navy-900">
                Batch Created Successfully
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Batch{' '}
                <strong className="font-mono text-navy-900">
                  {successSummary.batchCode}
                </strong>{' '}
                has been registered. You can now generate, preview, and download
                barcodes for the trainees.
              </p>

              <div className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-3">
                <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Total Rows
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-navy-900">
                    {successSummary.totalRows}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Trainees Added
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                    {successSummary.totalAdded}
                  </p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-white p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Skipped
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-amber-700">
                    {successSummary.skippedCount}
                  </p>
                </div>
              </div>

              {backendFailures.length > 0 && (
                <div className="mt-4 overflow-hidden rounded-xl border border-amber-200 bg-white text-left">
                  <div className="border-b border-amber-100 bg-amber-50/70 px-3.5 py-2 text-[11px] font-bold text-amber-800">
                    Skipped Rows ({backendFailures.length})
                  </div>
                  <div className="max-h-40 overflow-y-auto">
                    <table className="w-full border-collapse text-left text-[11px]">
                      <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold uppercase text-slate-500">
                        <tr>
                          <th className="px-3 py-2">Row #</th>
                          <th className="px-3 py-2">LC Empl ID</th>
                          <th className="px-3 py-2">Reason</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {backendFailures.map((f, idx) => (
                          <tr key={`${f.rowNumber}-${idx}`}>
                            <td className="whitespace-nowrap px-3 py-2 font-mono font-semibold text-navy-900">
                              {f.rowNumber}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2 font-mono text-slate-700">
                              {f.lcEmplId ?? '—'}
                            </td>
                            <td className="px-3 py-2 text-amber-800">
                              {f.reason}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleOpenChange(false)}
                >
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<QrCode className="h-4 w-4" />}
                  onClick={() => {
                    const code = successSummary.batchCode;
                    handleOpenChange(false);
                    onOpenBatchBarcodes(code);
                  }}
                >
                  Generate &amp; Download Batch Barcodes
                </Button>
              </div>
            </div>
          ) : mode === 'excel' ? (
            /* EXCEL UPLOAD FLOW */
            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
                <div className="max-w-2xl text-xs">
                  <p className="font-semibold text-navy-900">
                    Step 1: Prepare your trainee Excel / CSV sheet
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Includes LC Empl ID, Batch No., Trainee Name,
                    Personal/Contact, Hierarchy (Region, Plant, Department,
                    Sub-Department, YC Category, Customer, Line, Process),
                    Transport/Address, Statutory (Aadhar, PAN, UAN, ESI), Bank
                    details, Age, Apron &amp; Experience.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={downloadExcelTemplateCsv}
                >
                  Download Excel Template
                </Button>
              </div>

              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/40 px-6 py-7 text-center">
                <Upload className="h-7 w-7 text-slate-400" />
                <p className="mt-2 text-xs font-semibold text-navy-900">
                  {uploadedFileName
                    ? `Selected file: ${uploadedFileName}`
                    : 'Upload Excel (.xlsx / .csv) containing 30–120 trainees'}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Records will be validated for missing fields and duplicate LC
                  Empl IDs before batch creation.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.csv"
                  onChange={handleFileSelected}
                  className="hidden"
                />

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <Button
                    variant="navy"
                    size="sm"
                    leftIcon={<Upload className="h-3.5 w-3.5" />}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Choose File
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<FileSpreadsheet className="h-3.5 w-3.5" />}
                    onClick={handleLoadSampleBatch}
                  >
                    Load Sample Batch (45 Trainees)
                  </Button>
                </div>
              </div>

              {validatedRows.length > 0 && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <div className="sm:col-span-1">
                      <label className="mb-1 block text-[11px] font-semibold text-navy-900">
                        Batch Name
                      </label>
                      <input
                        type="text"
                        value={batchName}
                        onChange={(e) => setBatchName(e.target.value)}
                        className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-navy-900 focus:border-navy-700 focus:outline-none"
                      />
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2">
                      <p className="text-[10px] font-bold uppercase text-slate-400">
                        Total Uploaded
                      </p>
                      <p className="text-lg font-extrabold text-navy-900">
                        {validatedRows.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2">
                      <p className="text-[10px] font-bold uppercase text-emerald-700">
                        Valid Records
                      </p>
                      <p className="text-lg font-extrabold text-emerald-700">
                        {validRows.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-2">
                      <p className="text-[10px] font-bold uppercase text-amber-700">
                        Invalid / Duplicates
                      </p>
                      <p className="text-lg font-extrabold text-amber-700">
                        {invalidRows.length}
                      </p>
                    </div>
                  </div>

                  <div className="max-h-64 overflow-auto rounded-xl border border-slate-200">
                    <table className="w-full min-w-[1100px] border-collapse text-left text-xs">
                      <thead className="sticky top-0 bg-slate-50">
                        <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="px-3 py-2">LC Empl ID</th>
                          <th className="px-3 py-2">Batch No.</th>
                          <th className="px-3 py-2">Trainee Name</th>
                          <th className="px-3 py-2">Contact No.</th>
                          <th className="px-3 py-2">Department</th>
                          <th className="px-3 py-2">Sub-Department</th>
                          <th className="px-3 py-2">YC Category</th>
                          <th className="px-3 py-2">Customer</th>
                          <th className="px-3 py-2">Validation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {validatedRows.map((row) => {
                          const hasErr = row.errors.length > 0;
                          return (
                            <tr
                              key={row.rowNumber}
                              className={cn(hasErr && 'bg-amber-50/50')}
                            >
                              <td className="whitespace-nowrap px-3 py-2 font-mono font-semibold text-navy-900">
                                {row.lcEmplId || '—'}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2 font-mono text-slate-600">
                                {row.batchCode}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2 font-medium text-navy-900">
                                {row.name || '—'}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                                {row.phone || '—'}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                                {row.department}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                                {row.subDepartment}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                                {row.ycCategory}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                                {row.customer}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2">
                                {hasErr ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                    {row.errors.join(', ')}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Valid
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {uploadedFile && (
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-navy-900">
                      Fallback Batch No. (Optional)
                    </label>
                    <input
                      type="text"
                      value={batchCodeInput}
                      onChange={(e) =>
                        setBatchCodeInput(e.target.value.toUpperCase())
                      }
                      placeholder="Applied if BatchNo column is empty"
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 font-mono text-xs font-semibold text-navy-900 focus:border-navy-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-navy-900">
                      Batch Name
                    </label>
                    <input
                      type="text"
                      value={batchName}
                      onChange={(e) => setBatchName(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-navy-900 focus:border-navy-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-navy-900">
                      Start Date (DOJ)
                    </label>
                    <input
                      type="date"
                      value={batchStartDate}
                      onChange={(e) => setBatchStartDate(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-navy-900 focus:border-navy-700 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {uploadError && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              {backendFailures.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-red-200 bg-white">
                  <div className="border-b border-red-100 bg-red-50/70 px-3.5 py-2 text-[11px] font-bold text-red-800">
                    Validation Errors ({backendFailures.length})
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    <table className="w-full border-collapse text-left text-[11px]">
                      <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold uppercase text-slate-500">
                        <tr>
                          <th className="px-3 py-2">Row #</th>
                          <th className="px-3 py-2">LC Empl ID</th>
                          <th className="px-3 py-2">Reason</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {backendFailures.map((f, idx) => (
                          <tr key={`${f.rowNumber}-${idx}`}>
                            <td className="whitespace-nowrap px-3 py-2 font-mono font-semibold text-navy-900">
                              {f.rowNumber}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2 font-mono text-slate-700">
                              {f.lcEmplId ?? '—'}
                            </td>
                            <td className="px-3 py-2 text-red-700">
                              {f.reason}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={() => handleOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={
                    isSubmitting || (!uploadedFile && validRows.length === 0)
                  }
                  onClick={() => void handleConfirmBatchUpload()}
                >
                  {isSubmitting
                    ? 'Uploading Batch...'
                    : uploadedFile
                      ? 'Confirm & Upload Batch File'
                      : `Confirm Batch Upload (${validRows.length} Valid)`}
                </Button>
              </div>
            </div>
          ) : (
            /* INDIVIDUAL TRAINEE FORM — ALL SCREENSHOT FIELDS (NO S.NO) */
            <form onSubmit={handleIndividualSubmit} className="mt-5 space-y-5">
              {/* Section 1: Identity & Employment Details */}
              <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/40 p-4">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-navy-900">
                  1. Trainee &amp; Employment Details
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className={LABEL_CLASS}>
                      LC Empl ID <span className="text-brand-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={form.lcEmplId}
                      onChange={(e) => updateField('lcEmplId', e.target.value)}
                      placeholder="e.g. TRN-2616-099"
                      className={cn(INPUT_CLASS, 'font-mono uppercase')}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Batch No.</label>
                    <input
                      type="text"
                      list="existing-batch-codes"
                      value={form.batchCode}
                      onChange={(e) =>
                        updateField('batchCode', e.target.value.toUpperCase())
                      }
                      placeholder="e.g. DOJO-B26-01"
                      className={cn(INPUT_CLASS, 'font-mono uppercase')}
                    />
                    <datalist id="existing-batch-codes">
                      {existingBatches.map((b) => (
                        <option key={b.batchCode} value={b.batchCode} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>
                      Trainee Name <span className="text-brand-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={form.employeeName}
                      onChange={(e) =>
                        updateField('employeeName', e.target.value)
                      }
                      placeholder="Full Name"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>First Name</label>
                    <input
                      type="text"
                      value={form.firstName}
                      onChange={(e) => updateField('firstName', e.target.value)}
                      placeholder="First Name"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Middle Name</label>
                    <input
                      type="text"
                      value={form.middleName}
                      onChange={(e) =>
                        updateField('middleName', e.target.value)
                      }
                      placeholder="Middle Name"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Last Name</label>
                    <input
                      type="text"
                      value={form.lastName}
                      onChange={(e) => updateField('lastName', e.target.value)}
                      placeholder="Last Name"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Contract From (DOJ)</label>
                    <input
                      type="date"
                      required
                      value={form.doj}
                      onChange={(e) => updateField('doj', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>ReJoin</label>
                    <select
                      value={form.reJoin}
                      onChange={(e) => updateField('reJoin', e.target.value)}
                      className={INPUT_CLASS}
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Old Employee Code</label>
                    <input
                      type="text"
                      value={form.oldEmployeeCode}
                      onChange={(e) =>
                        updateField('oldEmployeeCode', e.target.value)
                      }
                      placeholder="If ReJoin"
                      className={cn(INPUT_CLASS, 'font-mono')}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Last Working Date</label>
                    <input
                      type="date"
                      value={form.lastWorkingDate}
                      onChange={(e) =>
                        updateField('lastWorkingDate', e.target.value)
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Reference By (Contr)</label>
                    <input
                      type="text"
                      value={form.referenceBy}
                      onChange={(e) =>
                        updateField('referenceBy', e.target.value)
                      }
                      placeholder="Contractor / Reference"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Personal & Contact Information */}
              <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/40 p-4">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-navy-900">
                  2. Personal &amp; Contact Details
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className={LABEL_CLASS}>Gender</label>
                    <select
                      value={form.gender}
                      onChange={(e) =>
                        updateField(
                          'gender',
                          e.target.value as 'Male' | 'Female' | 'Other'
                        )
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Father&apos;s Name</label>
                    <input
                      type="text"
                      value={form.fathersName}
                      onChange={(e) =>
                        updateField('fathersName', e.target.value)
                      }
                      placeholder="Father's Name"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Birth Date</label>
                    <input
                      type="date"
                      value={form.birthDate}
                      onChange={(e) => updateField('birthDate', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Age</label>
                    <input
                      type="number"
                      min={18}
                      max={65}
                      value={form.age}
                      onChange={(e) => updateField('age', e.target.value)}
                      placeholder="e.g. 24"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Blood Group</label>
                    <select
                      value={form.bloodGroup}
                      onChange={(e) =>
                        updateField('bloodGroup', e.target.value)
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Marital Status</label>
                    <select
                      value={form.maritalStatus}
                      onChange={(e) =>
                        updateField('maritalStatus', e.target.value)
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="Unmarried">Unmarried</option>
                      <option value="Married">Married</option>
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Qualification</label>
                    <input
                      type="text"
                      value={form.qualification}
                      onChange={(e) =>
                        updateField('qualification', e.target.value)
                      }
                      placeholder="e.g. 12th / ITI / Diploma"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>EXP.</label>
                    <input
                      type="text"
                      value={form.experience}
                      onChange={(e) =>
                        updateField('experience', e.target.value)
                      }
                      placeholder="e.g. Fresher / 2 Years"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>
                      Contact No. Primary{' '}
                      <span className="text-brand-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={form.contactNoPrimary}
                      onChange={(e) =>
                        updateField('contactNoPrimary', e.target.value)
                      }
                      placeholder="10-digit mobile"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>
                      Emergency Contact No. 1
                    </label>
                    <input
                      type="text"
                      value={form.emergencyContactNo1}
                      onChange={(e) =>
                        updateField('emergencyContactNo1', e.target.value)
                      }
                      placeholder="Emergency phone"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Apron</label>
                    <select
                      value={form.apron}
                      onChange={(e) => updateField('apron', e.target.value)}
                      className={INPUT_CLASS}
                    >
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 3: Organizational Hierarchy (Department & Sub-Department show names) */}
              <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/40 p-4">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-navy-900">
                  3. Organizational Assignment
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className={LABEL_CLASS}>Region</label>
                    <select
                      value={form.regionId}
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
                          processes.find((pr) => pr.lineId === nextLine)?.id ??
                          '';
                        setForm((prev) => ({
                          ...prev,
                          regionId: nextReg,
                          plantId: nextPlant,
                          departmentId: nextDept,
                          subDepartmentId: nextSub,
                          ycCategoryId: nextYc,
                          lineId: nextLine,
                          processId: nextProc,
                        }));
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
                      value={form.plantId}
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
                          processes.find((pr) => pr.lineId === nextLine)?.id ??
                          '';
                        setForm((prev) => ({
                          ...prev,
                          plantId: nextPlant,
                          departmentId: nextDept,
                          subDepartmentId: nextSub,
                          ycCategoryId: nextYc,
                          lineId: nextLine,
                          processId: nextProc,
                        }));
                      }}
                      className={INPUT_CLASS}
                    >
                      {plantOptions.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Department</label>
                    <select
                      value={form.departmentId}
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
                          processes.find((pr) => pr.lineId === nextLine)?.id ??
                          '';
                        setForm((prev) => ({
                          ...prev,
                          departmentId: nextDept,
                          subDepartmentId: nextSub,
                          ycCategoryId: nextYc,
                          lineId: nextLine,
                          processId: nextProc,
                        }));
                      }}
                      className={INPUT_CLASS}
                    >
                      {deptOptions.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Sub-Department</label>
                    <select
                      value={form.subDepartmentId}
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
                          processes.find((pr) => pr.lineId === nextLine)?.id ??
                          '';
                        setForm((prev) => ({
                          ...prev,
                          subDepartmentId: nextSub,
                          ycCategoryId: nextYc,
                          lineId: nextLine,
                          processId: nextProc,
                        }));
                      }}
                      className={INPUT_CLASS}
                    >
                      {subDeptOptions.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>YC Category</label>
                    <select
                      value={form.ycCategoryId}
                      onChange={(e) => {
                        const nextYc = e.target.value;
                        const nextLine =
                          lines.find((l) => l.ycCategoryId === nextYc)?.id ??
                          '';
                        const nextProc =
                          processes.find((pr) => pr.lineId === nextLine)?.id ??
                          '';
                        setForm((prev) => ({
                          ...prev,
                          ycCategoryId: nextYc,
                          lineId: nextLine,
                          processId: nextProc,
                        }));
                      }}
                      className={INPUT_CLASS}
                    >
                      {ycCategoryOptions.map((yc) => (
                        <option key={yc.id} value={yc.id}>
                          {yc.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Customer</label>
                    <select
                      value={form.customerId}
                      onChange={(e) =>
                        updateField('customerId', e.target.value)
                      }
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
                      value={form.lineId}
                      onChange={(e) => {
                        const nextLine = e.target.value;
                        const nextProc =
                          processes.find((pr) => pr.lineId === nextLine)?.id ??
                          '';
                        setForm((prev) => ({
                          ...prev,
                          lineId: nextLine,
                          processId: nextProc,
                        }));
                      }}
                      className={INPUT_CLASS}
                    >
                      {lineOptions.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Process</label>
                    <select
                      value={form.processId}
                      onChange={(e) => updateField('processId', e.target.value)}
                      className={INPUT_CLASS}
                    >
                      {processOptions.map((pr) => (
                        <option key={pr.id} value={pr.id}>
                          {pr.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 4: Transport & Address */}
              <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/40 p-4">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-navy-900">
                  4. Transport &amp; Address
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className={LABEL_CLASS}>BUS</label>
                    <select
                      value={form.bus}
                      onChange={(e) => updateField('bus', e.target.value)}
                      className={INPUT_CLASS}
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Route No</label>
                    <input
                      type="text"
                      value={form.routeNo}
                      onChange={(e) => updateField('routeNo', e.target.value)}
                      placeholder="e.g. Route-04"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Village Post Office</label>
                    <input
                      type="text"
                      value={form.villagePostOffice}
                      onChange={(e) =>
                        updateField('villagePostOffice', e.target.value)
                      }
                      placeholder="Village / Post Office"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>District</label>
                    <input
                      type="text"
                      value={form.district}
                      onChange={(e) => updateField('district', e.target.value)}
                      placeholder="District"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>State</label>
                    <input
                      type="text"
                      value={form.state}
                      onChange={(e) => updateField('state', e.target.value)}
                      placeholder="State"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Pin Code</label>
                    <input
                      type="text"
                      value={form.pinCode}
                      onChange={(e) => updateField('pinCode', e.target.value)}
                      placeholder="6-digit Pin Code"
                      className={cn(INPUT_CLASS, 'font-mono')}
                    />
                  </div>
                </div>
              </div>

              {/* Section 5: Statutory & Bank Details */}
              <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/40 p-4">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-navy-900">
                  5. Statutory &amp; Banking Details
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className={LABEL_CLASS}>Aadhar Card No.</label>
                    <input
                      type="text"
                      value={form.aadharCardNo}
                      onChange={(e) =>
                        updateField('aadharCardNo', e.target.value)
                      }
                      placeholder="12-digit Aadhar"
                      className={cn(INPUT_CLASS, 'font-mono')}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>PAN No.</label>
                    <input
                      type="text"
                      value={form.panNo}
                      onChange={(e) => updateField('panNo', e.target.value)}
                      placeholder="e.g. ABCDE1234F"
                      className={cn(INPUT_CLASS, 'font-mono uppercase')}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>UAN</label>
                    <input
                      type="text"
                      value={form.uan}
                      onChange={(e) => updateField('uan', e.target.value)}
                      placeholder="12-digit UAN"
                      className={cn(INPUT_CLASS, 'font-mono')}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>ESI No.</label>
                    <input
                      type="text"
                      value={form.esiNo}
                      onChange={(e) => updateField('esiNo', e.target.value)}
                      placeholder="ESI Number"
                      className={cn(INPUT_CLASS, 'font-mono')}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Bank Name</label>
                    <input
                      type="text"
                      value={form.bankName}
                      onChange={(e) => updateField('bankName', e.target.value)}
                      placeholder="e.g. Axis Bank / SBI"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Bank Branch</label>
                    <input
                      type="text"
                      value={form.bankBranch}
                      onChange={(e) =>
                        updateField('bankBranch', e.target.value)
                      }
                      placeholder="Branch Name"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>IFSC Code</label>
                    <input
                      type="text"
                      value={form.ifscCode}
                      onChange={(e) => updateField('ifscCode', e.target.value)}
                      placeholder="e.g. UTIB0000123"
                      className={cn(INPUT_CLASS, 'font-mono uppercase')}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Bank Account No.</label>
                    <input
                      type="text"
                      value={form.bankAccountNo}
                      onChange={(e) =>
                        updateField('bankAccountNo', e.target.value)
                      }
                      placeholder="Account Number"
                      className={cn(INPUT_CLASS, 'font-mono')}
                    />
                  </div>
                </div>
              </div>

              {indError && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{indError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={() => handleOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? 'Adding Trainee...'
                    : 'Add Trainee & Generate Barcode'}
                </Button>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
