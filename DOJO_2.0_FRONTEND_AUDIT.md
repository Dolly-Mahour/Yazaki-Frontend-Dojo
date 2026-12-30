# DOJO 2.0 Frontend — Complete Technical & Functional Audit Report

**Project:** `dojo-2-frontend` (`Yazaki-Frontend`)  
**Audit Date:** December 30, 2026  
**Audit Mode:** Strict Read-Only Deep Codebase & Build Audit  
**Repository Root:** `c:\Users\Asus\Downloads\YIPL\Yazaki-Frontend`  

---

## 1. Executive Summary

This report documents a complete, evidence-based, read-only audit of the **Dojo 2.0 Frontend** (`Yazaki-Frontend`), inspecting all **153 files** under `src/`, all **32 active routed pages** (plus 5 redirect routes and 12 unrouted placeholder pages), all **8 backend service modules** (84 service methods), authentication/security controls, Dojo 2.0 business workflows, UI/UX responsiveness, code quality, and production build health.

### Key Headline Findings

1. **High UI Volume, Low Real End-to-End Integration (~41% Overall Completion):**  
   While the frontend looks visually polished and compiles cleanly (`tsc -b && vite build` passes with 0 errors), **the majority of business-critical Dojo 2.0 workflows remain 100% dummy-data or `localStorage` prototypes**. Out of **32 active routed pages**:
   - **9 routes** are genuinely connected to backend APIs (though 6 of these suffer from severe hybrid mock contamination, dropped form fields, or broken edit modals).
   - **1 route** (`ManpowerOverviewPage`) is a hybrid page that fetches 2 APIs while rendering **~90% synthetic/fabricated KPIs, charts, and CSV exports**.
   - **13 routes** are **100% dummy-data / `localStorage`-only** with zero backend API calls (including `Overview`, `5-Days Initial Training`, `6-Days OJT`, `Courses & Papers`, `Roles & Permissions`, `Skill Management`, `Instructor Assignment`, `Operator Assignment`, `CTQ Monitoring`, `BatchTrainees`, `TraineeDetail`, and both Projector displays).
   - **6 routes** (the entire **Defect Management** portal) are **18-line `"Under Development"` placeholder stubs**.
   - **3 routes** are Auth/Portal/404 utility pages (`LoginPage` is API-connected; `PortalSelectionPage` and `NotFoundPage` are static).
   - Additionally, **12 unrouted orphan placeholder pages** exist in `src/pages/lms/` (7) and `src/pages/manpower/` (5).

2. **Severe Dojo 2.0 Business Workflow Contradictions & Missing Stages:**
   - **5-Day vs. 3-Day Split-Brain:** `InitialTrainingPage` routes cover Day 1–5, but `InitialTrainee` types, `TrainingOverviewTab`, `TraineeProfileModal`, and `ResultsApprovalTab` are still hardcoded for **3-Day Training** (`canMoveToL0` is locked to `trainingDay === 3`, making Day 4/5 trainees impossible to promote).
   - **8-Day Practical Training is Completely Missing:** No page, component, route, or service exists for 8-Day Practical Training.
   - **6-Day vs. 15-Day OJT Contradiction:** `OjtTraining/` implements a 6-day mock workflow, while `SkillManagement` and `ManpowerOverviewPage` reference a 15-day OJT workflow.
   - **Barcodes Are Unscannable:** `generateBarcodeBars()` in `src/pages/lms/Attendance/utils/printBarcodes.ts` renders a decorative non-standard SVG pattern (not Code128/Code39) that physical scanners cannot read.
   - **Live Test Scoring Bug:** `InitialTrainingPage.tsx:309` divides correct answers by `answeredCount` instead of `totalQuestions`, meaning answering 1 of 25 questions correctly yields **100% (Passed)**.

3. **Critical Security & Production Blockers:**
   - **Stored/DOM XSS via `document.write`:** `src/pages/lms/Attendance/utils/printBarcodes.ts` interpolates unescaped trainee/attendance fields into same-origin `window.open()` print windows, enabling theft of `dojo_2_0_auth_session` JWTs from Web Storage.
   - **Zero RBAC / Permission Enforcement:** `ProtectedRoute.tsx` only checks `Boolean(session)`. `user.role` is display-only. Any authenticated user can access `/lms/users`, `/lms/roles-permissions`, and `/lms/regional-hierarchy`.
   - **No 401/403 Handling, No Token Expiry Check, No Refresh, No Server Logout:** Expired tokens leave users stranded in an authenticated UI state with failing requests.
   - **Broken Mobile Navigation (`< 1024px`):** `Navbar.tsx` ignores all its props (`_props: NavbarProps`), removing the mobile hamburger menu button, breadcrumbs, and CommandPalette trigger.
   - **Production Data Hazard:** `AddUploadBatchModal.tsx` includes a live `"Load Sample Batch (45 Trainees)"` button that POSTs 43 fake trainees directly into the real backend database.

---

## 2. Project Technology Stack

Verified directly from `package.json`, `tsconfig.json`, `tsconfig.app.json`, `vite.config.ts`, `index.html`, `src/index.css`, and `src/`.

| Category | Technology / Implementation | Version / Details | Source File |
|---|---|---|---|
| **Frontend Framework** | React | `19.0.0` (`react`, `react-dom`) | `package.json` |
| **Language** | TypeScript | `~5.7.2` (`strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `noUncheckedSideEffectImports`) | `package.json`, `tsconfig.app.json` |
| **Build Tool** | Vite (`@vitejs/plugin-react`) | `^6.2.0` (resolved `6.4.6`), `@vitejs/plugin-react ^4.3.4` | `package.json`, `vite.config.ts` |
| **CSS / Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) | `^4.0.9` with `@theme` custom tokens in `src/index.css` | `package.json`, `vite.config.ts`, `src/index.css` |
| **Class Utilities** | `clsx`, `tailwind-merge`, `class-variance-authority` | `^2.1.1`, `^3.7.3`, `^0.7.1` (`src/utils/cn.ts`) | `package.json`, `src/utils/cn.ts` |
| **UI Primitives** | Radix UI (`dialog`, `dropdown-menu`, `popover`, `tooltip`) | `1.3.4`, `2.2.4`, `1.3.4`, `1.4.4` | `package.json` |
| **Icons** | `lucide-react` | `^0.475.0` | `package.json` |
| **Animations** | `framer-motion` | `^15.0.2` | `package.json` |
| **Notifications / Toasts** | `sonner` | `^2.0.8` (`<Toaster position="top-right" richColors closeButton />`) | `package.json`, `src/App.tsx` |
| **Routing** | `react-router-dom` | `^7.2.0` (`BrowserRouter`, nested `<Route>`, `<Outlet>`) | `package.json`, `src/routes/AppRoutes.tsx` |
| **State Management** | React Context + local `useState` | `AuthProvider`, `ServiceProvider`, `LmsDemoProvider`, `HierarchyProvider` (no Redux/Zustand/React Query) | `src/App.tsx`, `src/hooks/useAuth.tsx` |
| **API Integration** | Custom `fetch`-based `HttpClient` | `src/services/httpClient.ts` with 8 service classes injected via `ServiceProvider` | `src/services/httpClient.ts`, `src/services/ServiceProvider.tsx` |
| **Authentication** | JWT Bearer token in `localStorage`/`sessionStorage` | `POST /auth/login` via `AuthService`; `credentials: 'include'` | `src/hooks/useAuth.tsx`, `src/services/auth.service.ts` |
| **Authorization / RBAC** | **Not Implemented** | `ProtectedRoute` checks authentication boolean only; zero role/permission checks | `src/routes/ProtectedRoute.tsx` |
| **Form Validation** | **None (Manual ad-hoc `if` checks)** | No `react-hook-form`, `zod`, `yup`, or `formik` installed | `package.json` |
| **Charts / Visualization** | **None (Custom HTML/CSS flexbox bars)** | `src/pages/manpower/components/BarChartCard.tsx` (no Recharts/Chart.js/ECharts) | `package.json`, `BarChartCard.tsx` |
| **Tables / Data Grids** | **None (Hand-rolled HTML `<table>`)** | No TanStack Table/AG Grid; `src/components/ui/Table.tsx` exists but has 0 imports | `package.json`, `src/components/ui/Table.tsx` |
| **Barcode Generation** | **None (Custom decorative SVG)** | No `jsbarcode` or `bwip-js`; `generateBarcodeBars()` produces unscannable bars | `src/pages/lms/Attendance/utils/printBarcodes.ts` |
| **Excel Parsing** | **None (Manual CSV split + Base64 upload)** | No `xlsx`/`sheetjs`; `.xlsx` files are base64-encoded and sent in JSON | `src/services/*.service.ts`, `AddUploadBatchModal.tsx` |
| **Testing Frameworks** | **None Installed** | No Vitest, Jest, Playwright, Cypress, or React Testing Library; 0 test files | `package.json` |
| **Linting** | **Broken / Missing** | `"lint": "eslint ."` in `package.json`, but `eslint` is not installed and no config exists | `package.json` |
| **Deployment Config** | Vercel SPA Rewrite | All routes rewrite to `/index.html` | `vercel.json` |

---

## 3. Project Architecture & Folder Structure

### High-Level Directory Tree (`src/`)

```text
src/
├── App.tsx                       # Root providers: BrowserRouter, Tooltip, Service, Auth, LmsDemo, Toaster
├── main.tsx                      # React 19 createRoot mount
├── index.css                     # Tailwind v4 @import + @theme design tokens + utility classes
├── config/
│   └── navigation.ts             # Portal definitions (LMS, Manpower, Defects) & sidebar nav trees
├── hooks/
│   └── useAuth.tsx               # AuthContext + localStorage/sessionStorage persistence
├── layouts/
│   ├── LMSLayout.tsx             # Wrapper around PortalLayout for 'lms'
│   ├── ManpowerLayout.tsx        # Wrapper around PortalLayout for 'manpower'
│   └── DefectLayout.tsx          # Wrapper around PortalLayout for 'defects'
├── routes/
│   ├── AppRoutes.tsx             # All SPA routes (public, protected, portal-scoped, 404)
│   └── ProtectedRoute.tsx        # Auth-only guard (no RBAC, no token expiry validation)
├── services/                     # 8 API service classes + HttpClient + ServiceProvider DI
│   ├── httpClient.ts
│   ├── ServiceProvider.tsx
│   ├── auth.service.ts
│   ├── attendance.service.ts
│   ├── dojoRequirements.service.ts
│   ├── hierarchy.service.ts
│   ├── manpowerRequirements.service.ts
│   ├── training.service.ts
│   ├── users.service.ts
│   └── workers.service.ts
├── components/
│   ├── common/                   # BrandLogo, CommandPalette, ModulePlaceholder, YazakiWaveBackground
│   ├── layout/                   # PortalLayout, Sidebar, Navbar, PageHeader
│   └── ui/                       # Badge, Button, Card*, DashboardKpiTile, FilterPanelCard, Input*, Table*, Tooltip (* = unused)
├── pages/
│   ├── auth/LoginPage.tsx
│   ├── portals/PortalSelectionPage.tsx
│   ├── NotFound.tsx
│   ├── lms/                      # 12 active feature dirs + shared/ + 7 unrouted orphan stub dirs
│   ├── manpower/                 # 4 active pages + BarChartCard + 5 unrouted orphan stub pages
│   └── defects/                  # 6 routed ModulePlaceholder stub pages
├── types/index.ts                # Shared Portal, NavItem, User, AuthSession types
└── utils/cn.ts                   # clsx + tailwind-merge helper
```

### Architectural Assessment
- **Strengths:** Clean portal separation (`lms`, `manpower`, `defects`), dedicated `src/services/` abstraction injected via `ServiceProvider`, strict TypeScript (`0` `any` usages, `0` `console.*` calls), and modular per-feature folders under `src/pages/lms/`.
- **Weaknesses:**
  - **No Server-State Layer:** No TanStack Query / SWR — every page manually manages `useEffect`/`useState` fetching with inconsistent loading/error handling and frequent silent `catch {}` blocks.
  - **Monolithic God Components:** 11 files exceed 800 lines, peaking at **2,079 lines** (`AddUploadBatchModal.tsx`), **1,541 lines** (`CoursesAndPapersPage.tsx`), **1,520 lines** (`SkillManagementPage.tsx`), and **1,426 lines** (`OjtTraineeDetailView.tsx`).
  - **Unused Design System Primitives:** `Card.tsx`, `Input.tsx`, and `Table.tsx` in `src/components/ui/` have **0 imports** across the entire codebase; pages hand-roll inputs, cards, and tables with duplicated styling.
  - **Zero Code Splitting:** All routes are eagerly imported in `AppRoutes.tsx`, producing a single **1.60 MB** JS bundle.
  - **No Error Boundaries:** Zero React Error Boundaries exist; any runtime render error crashes the entire application.
  - **Dead/Orphan Code Accumulation:** 12 unrouted placeholder pages, plus dead multi-hundred-line components (`DayWiseTrainingTab.tsx` 926L, `AttendanceScanTab.tsx` 593L, `HierarchyTree.tsx` 274L, `AttendanceHistoryModal.tsx` 208L) and unreachable drawers (`NodeDetailsDrawer`, `InstructorProfileDrawer`).

---

## 4. Complete Page Inventory

### 4.1 Core, Auth & Utility Routes

| # | Page Name | Route URL | Parent Module | Purpose | Main Components | Current Status | Classification |
|---|---|---|---|---|---|---|---|
| 1 | Login | `/login` | Auth (Public) | User sign-in via username/password | `LoginPage`, `BrandLogo`, `YazakiWaveBackground` | Connected to `POST /auth/login`; demo text remnants remain | **Partially Functional** (no refresh/logout API) |
| 2 | Portal Selection | `/portals` | Core (Protected) | Hub to enter Learning Center, Manpower, or Defect portals | `PortalSelectionPage`, `CommandPalette` | Functional navigation; dummy notification bell; missing `<h1>` | **Functional** (Static config) |
| 3 | Not Found (404) | `*` | Core | Fallback for invalid routes | `NotFoundPage`, `BrandLogo` | Functional redirect to `/portals` or `/login` | **Fully Functional** |

### 4.2 Learning Center (LMS / DOJO) Portal (`/lms`)

| # | Page Name | Route URL | Sidebar Nav? | Purpose | Main Components | Current Status | Classification |
|---|---|---|---|---|---|---|---|
| 4 | Overview | `/lms/overview` | Yes | Executive DOJO KPIs, recent batches, attendance summary | `OverviewPage`, `DashboardKpiTile` | 100% static hardcoded data with internal count contradiction (7 vs 248) | **Dummy-Data-Based** |
| 5 | Batch and Barcode | `/lms/barcode` | Yes | Upload trainee batches, manage barcodes, view batch directory | `AttendancePage (mode="barcode")`, `AddUploadBatchModal`, `BatchBarcodeModal` | Calls live batch/worker APIs, but Present/Absent is always `0/N`, Plant/Dept hardcoded, barcodes unscannable | **Partially Functional / Buggy** |
| 6 | Batch Trainees & Barcodes | `/lms/barcode/batch/:batchCode` | No (drill-down) | Generate/print barcodes for a specific batch | `BatchTraineesPage`, `BarcodeAssignmentTab`, `BarcodePreviewModal` | Uses `location.state`, falls back to `mockData.ts` on refresh; zero API calls; print/gen state lost on reload | **Dummy-Data-Based / Broken on Reload** |
| 7 | Edit Batch & Trainees | `/lms/barcode/batch/:batchCode/edit` | No (drill-down) | Edit batch metadata & add/edit/delete trainees | `BatchEditTraineesPage` | Calls live APIs (`updateBatch`, `updateWorker`, `registerTrainee`, `removeWorker`), but drops `email/trade/plant/dept` and uses mock dropdowns | **Partially Functional / Buggy** |
| 8 | 5-Days Foundation Training | `/lms/foundation-training/*` | Yes (5 day sub-items) | Day 1–5 induction: material study, remote pairing, aptitude/day tests, medical & color blindness sheets, L0 approval | `InitialTrainingPage`, `TrainingOverviewTab`, `MaterialStudyTab`, `TestManagementTab`, `HealthCheckupSheet`, `ColorBlindnessSheet`, `ResultsApprovalTab`, `TraineeProfileModal` | 100% mockData + localStorage; 5-day vs 3-day split-brain; broken `/color-blindness` deep link; live test scoring denominator bug; Day 4/5 cannot move to L0 | **Dummy-Data-Based / Broken Logic** |
| 9 | Classroom Test Projector | `/lms/initial-training/projector` | No (Public) | Classroom projector screen for live MCQ tests | `ProjectorDisplayPage` | Reads `localStorage` (`dojo_2_0_projector_live_state`); same-browser only | **Dummy-Data-Based (LocalStorage)** |
| 10 | Classroom Material Projector | `/lms/initial-training/material-projector` | No (Public) | Classroom projector screen for study slides | `MaterialProjectorPage`, `materialProjector.ts` | Reads/writes `localStorage`; ignores real files and renders hardcoded slide templates | **Dummy-Data-Based (LocalStorage)** |
| 11 | 6 Days OJT Training | `/lms/ojt-training` | Yes | Track 6-day OJT daily evaluations, final assessment, documents, L2 status | `OjtTrainingPage`, `OjtTraineeDetailView` | 100% `mockData.ts` + React `useState`; file upload discards bytes; no cross-module sync | **Dummy-Data-Based** |
| 12 | Courses and Papers | `/lms/courses-papers` | Yes | Manage Day 1–5 & higher-level courses, study materials, and MCQ question papers | `CoursesAndPapersPage`, `QuestionPaperEditorView`, `storage.ts` | `mockData.ts` + `localStorage` (`dojo2_courses_and_papers_v4`); no real file picker; dead day filter; static results modal | **Dummy-Data-Based (LocalStorage)** |
| 13 | Regional Units (Hierarchy) | `/lms/regional-hierarchy/*` | Yes | Manage 8-level org hierarchy (Region → Process) | `RegionalHierarchyPage`, `HierarchyContext`, `HierarchyLevelView`, `HierarchyFormModal`, `DeleteConfirmModal` | Live API CRUD for all 8 levels, but `HierarchyLevelView` ignores search/KPI/onRowClick props (`NodeDetailsDrawer` unreachable), employee counts use mock data, multi-customer line mapping silently drops extra IDs | **Partially Functional / Buggy** |
| 14 | User Management | `/lms/users` | Yes | Manage system users, roles, and org access | `UserManagementPage`, `UserFormModal`, `UserDetailsDrawer` | Live CRUD (`GET/POST/PUT/DELETE /users`), but drops `mobileNumber/employeeId/subDepartmentId`, `UserDetailsDrawer` uses mock hierarchy, no delete confirmation | **Partially Functional / Buggy** |
| 15 | Roles & Permissions | `/lms/roles-permissions` | Yes | Configure role permission matrix across portals | `RolesPermissionsPage`, `AddRoleModal` | 100% mockData + React state; "Save Permissions" is toast-only no-op; no Edit/Delete; zero RBAC enforcement | **Dummy-Data-Based / UI-Only** |
| 16 | Instructor Assignment | `/lms/instructor-assignment` | Yes | Assign instructors to batches & stages | `InstructorAssignmentPage`, `AssignInstructorModal`, `InstructorProfileDrawer` | 100% `LmsDemoContext` mock; `InstructorProfileDrawer` unreachable; `batchFilter` has no UI | **Dummy-Data-Based** |
| 17 | Employee Management | `/lms/employees` | Yes | Manage converted employees, Excel import, profile & status | `EmployeeManagementPage`, `AddEmployeeModal`, `EmployeeEditModal`, `EmployeeProfileDrawer`, `UploadEmployeesExcelModal` | Live API (`GET/POST /employees`, bulk-upload, `PATCH /workers/:id`), but fabricates skill/license/history; `EmployeeEditModal` uses mock hierarchy causing `NaN` IDs on save; quick-status options revert to Active | **Partially Functional / Severely Buggy** |
| 18 | Skill Management | `/lms/skill-management` | **No (Commented out in `navigation.ts`)** | Employee skill matrix, L0–L3 progression, evaluation scheduling | `SkillManagementPage`, `AssignEvaluationModal`, `EmployeeSkillProfileDrawer` | Route active in `AppRoutes.tsx` but hidden from sidebar; 100% mockData + React state; hardcoded approver | **Dummy-Data-Based (Hidden Route)** |
| 19 | Operator Assignment | `/lms/operator-assignment` | Yes | Deploy certified operators to lines/processes | `OperatorAssignmentPage`, `AssignOperatorModal`, `AssignmentHistoryDrawer` | 100% `LmsDemoContext` mock; no sorting or pagination | **Dummy-Data-Based** |

### 4.3 Manpower Management Portal (`/manpower`)

| # | Page Name | Route URL | Sidebar Nav? | Purpose | Main Components | Current Status | Classification |
|---|---|---|---|---|---|---|---|
| 20 | Manpower Overview | `/manpower/overview` | Yes | Executive manpower KPIs, L1–L4 breakdown, 5 trend charts, CSV export | `ManpowerOverviewPage`, `BarChartCard`, `DashboardKpiTile` | Calls `GET /hierarchy` & `GET /attendance` (silently swallowing errors), but all 5 KPIs, L1–L4 panel, 3 of 5 charts, and CSV export are synthetic/fake | **Hybrid / Mostly Dummy** |
| 21 | Attendance Management | `/manpower/attendance` | Yes | Daily trainee & employee attendance register, manual mark, Excel upload | `AttendancePage (mode="attendance")`, `AttendanceRegisterTab`, `EmployeeAttendanceTab`, `UploadAttendanceExcelModal` | Connected to live `/attendance`, `/workers`, `/attendance/mark`, `/attendance/bulk-upload`; capped at 200 workers; no loading/error states; no export buttons | **Partially Functional** |
| 22 | Trainee Attendance Detail | `/manpower/attendance/trainee/:traineeId` | No (drill-down) | Individual trainee attendance log & history | `TraineeDetailPage` | Zero API calls; relies on `location.state`, falls back to `mockData.ts` or "Not Found" on reload | **Dummy-Data-Based / Broken on Reload** |
| 23 | Manpower Requirements | `/manpower/requirements` | Yes | CRUD for plant/dept/line/shift/skill manpower targets | `ManpowerRequirementsPage` | 100% live API CRUD (`/manpower-requirements`, `/hierarchy`); missing delete confirmation, search, sort, YC Category in modal | **Functional (Minor Gaps)** |
| 24 | DOJO Requirements | `/manpower/dojo-requirements` | Yes | CRUD for monthly L0 DOJO trainee intake targets | `DojoRequirementsPage`, `DashboardKpiTile` | 100% live API CRUD (`/dojo-requirements`, `/hierarchy/regional-units`, `/hierarchy/units`); missing delete confirmation, search, sort | **Functional (Minor Gaps)** |
| 25 | Critical Station Monitoring | `/manpower/critical-station-monitoring` | Yes (typo: `"Crititical"`) | Daily CTQ operator presence, absenteeism, attrition | `CtqMonitoringPage`, `BarChartCard` | 100% hardcoded mock; date pickers completely unused; absenteeism hardcoded to 1 day; attrition hardcoded to 0 | **Dummy-Data-Based / Broken** |

### 4.4 Defect Management Portal (`/defects`)

| # | Page Name | Route URL | Sidebar Nav? | Purpose | Main Components | Current Status | Classification |
|---|---|---|---|---|---|---|---|
| 26 | Defect Dashboard | `/defects/dashboard` | Yes | Executive defect rate & PPM summary | `DefectDashboardPage` → `ModulePlaceholder` | 18-line `"Under Development"` stub | **UI-Only Placeholder** |
| 27 | Defect Entry & Import | `/defects/entry` | Yes | Log defects or import quality sheets | `DefectEntryPage` → `ModulePlaceholder` | 18-line `"Under Development"` stub | **UI-Only Placeholder** |
| 28 | Defect Records | `/defects/records` | Yes | Browse/filter logged defects | `DefectRecordsPage` → `ModulePlaceholder` | 18-line `"Under Development"` stub | **UI-Only Placeholder** |
| 29 | Defect Analysis | `/defects/analysis` | Yes | Pareto & root-cause analysis | `DefectAnalysisPage` → `ModulePlaceholder` | 18-line `"Under Development"` stub | **UI-Only Placeholder** |
| 30 | Corrective Actions | `/defects/corrective-actions` | Yes | Track CAPA & retraining triggers | `CorrectiveActionsPage` → `ModulePlaceholder` | 18-line `"Under Development"` stub | **UI-Only Placeholder** |
| 31 | Reports & Analytics | `/defects/reports` | Yes | Export quality performance reports | `DefectReportsPage` → `ModulePlaceholder` | 18-line `"Under Development"` stub | **UI-Only Placeholder** |

*(Note: No separate CMS portal exists in the codebase; course/content management lives inside LMS `/lms/courses-papers`.)*

### 4.5 Unrouted / Orphan Placeholder Pages (12 Files — Dead Code)

All 12 files render `ModulePlaceholder` (17–18 lines each) and are not imported or routed anywhere:
- **LMS (7):** `BatchManagementPage.tsx`, `CareerUpgradesPage.tsx`, `DocumentLibraryPage.tsx`, `EmployeeSkillsPage.tsx`, `OrganisationPage.tsx`, `ReportsAuditPage.tsx`, `TrainingTestsPage.tsx`
- **Manpower (5):** `ManpowerDashboardPage.tsx`, `EmployeeAllocationPage.tsx`, `ManpowerReportsPage.tsx`, `ShiftDeploymentPage.tsx`, `WorkforceAvailabilityPage.tsx`

---

## 5. Module-Wise Completion Analysis

| Portal / Module | Routed Pages | API-Connected | Hybrid / Mostly Dummy | 100% Dummy / LocalStorage | Placeholder Stubs | Est. Module Completion | Summary |
|---|---:|---:|---:|---:|---:|---:|---|
| **Auth & Core Shell** | 3 | 1 | 0 | 2 (static) | 0 | **55%** | Login works against `/auth/login`, but no RBAC, no token expiry/refresh, no server logout, and broken mobile `Navbar`. |
| **LMS / Learning Center** | 16 | 5 | 0 | 11 | 0 (+7 orphan) | **34%** | Rich UI across 16 routes, but only Batch/Edit, Regional Hierarchy, Users, and Employees hit real APIs — and all 5 have significant bugs/mock leaks. Core DOJO training (Initial, OJT, Courses, Skills, Roles, Assignments) is 100% mock/localStorage. |
| **Manpower Management** | 6 | 3 | 1 | 2 | 0 (+5 orphan) | **54%** | `ManpowerRequirements` and `DojoRequirements` are genuinely complete CRUD modules. `Attendance` is connected. `Overview` is mostly fake; `CTQ` and `TraineeDetail` are 100% dummy. |
| **Defect Management** | 6 | 0 | 0 | 0 | 6 | **2%** | Layout, sidebar navigation, and routes exist, but all 6 pages are identical 18-line `"Under Development"` stubs. |
| **TOTAL** | **31** *(+1 404 = 32)* | **9** | **1** | **13** *(+2 static)* | **6** *(+12 orphan)* | **41%** | Strong visual scaffolding; backend integration and workflow integrity lag heavily behind UI volume. |

---

## 6. Dummy Data vs Backend Integration

### 6.1 Page-by-Page Data Source & Integration Table

| Page | Component / File | Data Source | API Endpoint(s) | Actual Status | Required Action |
|---|---|---|---|---|---|
| Login | `src/pages/auth/LoginPage.tsx` | Real API | `POST /auth/login` | Connected; demo text left in UI; no logout/refresh API | Remove demo strings; add `/auth/logout` & token refresh |
| LMS Overview | `src/pages/lms/Overview/OverviewPage.tsx` | Hardcoded arrays (`OVERVIEW_KPI_CARDS`, `RECENT_BATCHES`) + `INITIAL_HIERARCHY_DATA` | None | 100% Dummy; internal KPI vs batch count mismatch | Connect to live dashboard/batch/attendance summary endpoints |
| Batch & Barcode | `src/pages/lms/Attendance/AttendancePage.tsx` (`mode="barcode"`) | Real API + `LmsDemoContext` + `mockData.ts` | `GET /attendance`, `GET /workers`, `GET /training/batches`, `GET /training/enrollments`, `POST /training/batches`, `POST /training/batches/:id/upload-trainees`, `POST /trainees` | Hybrid/Buggy: Present/Absent always `0/N`; Plant/Dept hardcoded; strips real barcodes if batch not in mock context | Remove `mockData`/`LmsDemoContext`; fix `batchCode` mapping; persist barcode/print status; remove "Load Sample Batch" |
| Batch Trainees | `src/pages/lms/Attendance/BatchTraineesPage.tsx` | `location.state` + `mockData.ts` fallback | None | Dummy on reload; barcode gen/print local-only | Fetch `GET /training/batches/:batchId/trainees`; wire barcode API |
| Edit Batch Trainees | `src/pages/lms/Attendance/BatchEditTraineesPage.tsx` | Real API + mock dropdowns | `GET/PATCH /training/batches`, `GET /training/batches/:id/trainees`, `GET/PATCH/DELETE /workers`, `POST /trainees` | Connected but drops `email/trade/plant/dept`; writes fake `'9999999999'` phone | Send all edited fields; replace mock `PLANTS/DEPARTMENTS` with live hierarchy |
| 5-Days Foundation Training | `src/pages/lms/InitialTraining/InitialTrainingPage.tsx` + tabs | `InitialTraining/mockData.ts` + `localStorage` + `LmsDemoContext` | None | 100% Dummy / `localStorage` | Build & connect backend APIs for batches, day progress, tests, medical/color sheets, L0 approval |
| Classroom Projectors | `ProjectorDisplayPage.tsx`, `MaterialProjectorPage.tsx` | `localStorage` + hardcoded `DAY_SLIDE_TEMPLATES` | None | 100% LocalStorage / Hardcoded slides | Replace `localStorage` polling with WebSocket/SSE + real file/PDF/PPT viewer |
| 6 Days OJT Training | `src/pages/lms/OjtTraining/OjtTrainingPage.tsx` | `OjtTraining/mockData.ts` + `INITIAL_HIERARCHY_DATA` | None | 100% Dummy React state; file upload discards bytes | Connect to OJT backend APIs & real document storage |
| Courses & Papers | `src/pages/lms/CoursesAndPapers/CoursesAndPapersPage.tsx` | `CoursesAndPapers/mockData.ts` + `localStorage` (`dojo2_courses_and_papers_v4`) | None | 100% LocalStorage; no real file upload; static results | Connect to CMS/Courses/Papers backend APIs & multipart file upload |
| Regional Hierarchy | `src/pages/lms/RegionalHierarchy/HierarchyContext.tsx` & `HierarchyLevelView.tsx` | Real API (`HierarchyContext`) + mock `INITIAL_EMPLOYEES` | `GET /hierarchy`, `POST/PUT/DELETE` on all 8 `/hierarchy/*` collections | Connected for CRUD, but employee counts use mock IDs (`0` for live nodes) & search/KPIs/drawer props ignored | Wire `HierarchyLevelView` props; fetch real employee counts per node; fix customer/line mapping |
| User Management | `src/pages/lms/UserManagement/UserManagementPage.tsx` | Real API + `UserManagement/mockData.ts` + `INITIAL_HIERARCHY_DATA` | `GET/POST/PUT/DELETE /users`, `GET /hierarchy` | Connected for CRUD, but drops 3 fields; `UserDetailsDrawer` uses mock hierarchy (`—`) | Pass live hierarchy to `UserDetailsDrawer`; persist mobile/employeeId/subDept; fetch real roles |
| Roles & Permissions | `src/pages/lms/RolesPermissions/RolesPermissionsPage.tsx` | `RolesPermissions/mockData.ts` | None | 100% Dummy; "Save Permissions" is toast-only no-op | Connect to backend RBAC/roles API and enforce permissions app-wide |
| Instructor Assignment | `src/pages/lms/InstructorAssignment/InstructorAssignmentPage.tsx` | `LmsDemoContext` + `INITIAL_HIERARCHY_DATA` + `Attendance/mockData.ts` | None | 100% Dummy | Connect to backend instructor & batch assignment APIs |
| Employee Management | `src/pages/lms/EmployeeManagement/EmployeeManagementPage.tsx` | Real API + fabricated fields + mock `EmployeeEditModal` | `GET /employees`, `POST /employees`, `POST /employees/bulk-upload`, `PATCH /workers/:id`, `GET /hierarchy` | Hybrid/Broken: skill/license/history fabricated; `EmployeeEditModal` sends `NaN` hierarchy IDs; quick-status reverts | Pass live hierarchy to `EmployeeEditModal`; call `getEmployeeTrainingHistory`/`getEmployeeConversionHistory`; remove hardcoded skill/license |
| Skill Management | `src/pages/lms/SkillManagement/SkillManagementPage.tsx` | `SkillManagement/mockData.ts` + `INITIAL_HIERARCHY_DATA` | None | 100% Dummy (and hidden from sidebar) | Connect to backend skill matrix/evaluation APIs and restore sidebar link when ready |
| Operator Assignment | `src/pages/lms/OperatorAssignment/OperatorAssignmentPage.tsx` | `LmsDemoContext` + `INITIAL_HIERARCHY_DATA` | None | 100% Dummy | Connect to backend operator deployment & history APIs |
| Manpower Overview | `src/pages/manpower/ManpowerOverviewPage.tsx` | Real API (2 endpoints, errors swallowed) + synthetic formulas + `INITIAL_EMPLOYEES` | `GET /hierarchy`, `GET /attendance` | ~90% Synthetic/Dummy; KPIs, L1–L4, 3 charts & CSV export are fake | Replace all synthetic formulas with live manpower/DOJO/attrition/skill aggregation endpoints |
| Attendance Management | `src/pages/manpower/Attendance` (`AttendancePage` `mode="attendance"`) | Real API | `GET /attendance`, `GET /workers?pageSize=200`, `POST /attendance/mark`, `POST /attendance/bulk-upload` | Connected; worker dropdown capped at 200; no loading/error states | Add server-side pagination/search, loading/error UI, and wire existing CSV/print helpers |
| Trainee Attendance Detail | `src/pages/lms/Attendance/TraineeDetailPage.tsx` | `location.state` + `mockData.ts` | None | Dummy/Broken on reload | Call `attendanceService.getByWorker(id)` & `workersService.getById(id)` |
| Manpower Requirements | `src/pages/manpower/ManpowerRequirementsPage.tsx` | Real API | `GET/POST/PUT/DELETE /manpower-requirements`, `GET /hierarchy` | **100% Backend-Connected** | Add delete confirmation, search, sort, YC Category in modal, inline error retry |
| DOJO Requirements | `src/pages/manpower/DojoRequirementsPage.tsx` | Real API | `GET/POST/PUT/DELETE /dojo-requirements`, `GET /hierarchy/regional-units`, `GET /hierarchy/units` | **100% Backend-Connected** | Add delete confirmation, search, sort, inline error retry |
| Critical Station Monitoring | `src/pages/manpower/CtqMonitoringPage.tsx` | Hardcoded formulas + `INITIAL_HIERARCHY_DATA` | None | 100% Dummy (date pickers ignored; attrition hardcoded `0`) | Build & connect live CTQ monitoring API |
| Defect Management (6 pages) | `src/pages/defects/*.tsx` | None (`ModulePlaceholder`) | None | 100% Stub | Implement all 6 Defect Management pages & backend services |

### 6.2 Unused / Disconnected API Service Methods (31 of 84 Methods Unused)

Although service methods exist in `src/services/`, **31 out of 84 methods (37%) are never called anywhere in `src/`**:
- **`AttendanceService` (5 unused):** `bulkMark` (`POST /attendance/bulk`), `correct` (`PATCH /attendance/:id`), `getByWorker` (`GET /attendance/worker/:workerId`), `getByEnrollment` (`GET /attendance/enrollment/:enrollmentId`), `getSummary` (`GET /attendance/summary`).
- **`WorkersService` (6 unused):** `getAllTrainees` (`GET /trainees`), `getById` (`GET /workers/:id`), `convertToEmployee` (`POST /workers/:id/convert-to-employee`), `getEmployeeAttendance` (`GET /employees/:id/attendance`), `getEmployeeTrainingHistory` (`GET /employees/:id/training-history`), `getEmployeeConversionHistory` (`GET /employees/:id/conversion-history`).
- **`TrainingService` (3 unused):** `getBatchById` (`GET /training/batches/:id`), `enrollWorker` (`POST /training/enrollments`), `evaluateEligibility` (`POST /training/enrollments/:enrollmentId/evaluate-eligibility`).
- **`HierarchyService` (14 unused):** `getById` on all 8 resources + `getAll` on 6 sub-resources (`departments`, `subDepartments`, `ycCategories`, `customers`, `lines`, `processes`).
- **`UsersService` / `ManpowerRequirementsService` / `DojoRequirementsService` (3 unused):** `getById` on each.

*Notably, `TraineeDetailPage` and `EmployeeManagementPage` fabricate or fall back to mock data even though `attendanceService.getByWorker`, `workersService.getEmployeeTrainingHistory`, `workersService.getEmployeeConversionHistory`, and `workersService.convertToEmployee` already exist in `src/services/`!*

---

## 7. Page-Wise Functional Audit

The table below catalogs every verified broken, deceptive, incomplete, or no-op element discovered through source inspection:

| Page | Feature | Expected Behaviour | Actual Behaviour | Issue | Priority |
|---|---|---|---|---|---|
| **Global Shell (`Navbar.tsx`)** | Mobile sidebar toggle, breadcrumbs, CommandPalette button | Hamburger opens mobile drawer `<1024px`; breadcrumbs & search trigger render | `Navbar(_props)` ignores all props; `<nav aria-label="Breadcrumb">` is empty; no mobile menu button exists | Mobile/tablet navigation is completely unusable | **P0** |
| **Global Shell (`Navbar.tsx`, `PortalSelectionPage.tsx`)** | Notifications bell | Shows live alerts/notifications | Permanent red dot opens hardcoded `"Demo — You're all caught up"` popover | Dummy UI element | **P2** |
| **Batch & Barcode (`AttendancePage.tsx`)** | Batch Directory Present / Absent counts | Displays live present/absent counts per batch | Maps `batch` to `enrollmentId.slice(0,8)` and compares to `batchCode` on hardcoded `'2026-12-15'` → always `0 / N` | Broken aggregation logic | **P0** |
| **Batch & Barcode (`AddUploadBatchModal.tsx`)** | Individual trainee creation | Saves all entered fields including 8-level org hierarchy & age | Silently drops all 8 org hierarchy fields + `age`; no `disabled={isSubmitting}` on submit; empty batch select stays `'DOJO-B26-01'` | Data loss & duplicate-submit bug | **P0** |
| **Batch & Barcode (`AddUploadBatchModal.tsx`)** | CSV bulk upload & "Load Sample Batch" | Uploads only valid previewed rows; no fake-data generator in prod | Uploads entire unfiltered CSV file including invalid rows; "Load Sample Batch" POSTs 43 fake trainees to real DB | Data corruption hazard | **P0** |
| **Batch & Barcode (`printBarcodes.ts`, `BarcodeGraphic.tsx`)** | Barcode generation & printing | Generates scannable Code128/Code39 barcodes safely | Generates decorative non-standard bars (unscannable); `document.write` interpolates unescaped HTML (XSS) | Core feature broken + XSS | **P0** |
| **Batch Trainees (`BatchTraineesPage.tsx`)** | Generate / Print barcode & reload persistence | Persists barcode/print status to DB; loads batch by `:batchCode` | Local state only; falls back to `mockData.ts` on refresh; filter dropdowns hardcoded from mock | Zero persistence; breaks on refresh | **P1** |
| **Edit Batch Trainees (`BatchEditTraineesPage.tsx`)** | Edit/Add trainee form | Persists `email`, `trade`, `plant`, `department` and real phone | Silently drops `email`, `trade`, `plant`, `department`; writes `'9999999999'` if phone blank | Silent data loss & fake data | **P1** |
| **Attendance Mgmt (`AttendancePage.tsx`, Tabs)** | Worker list, exports, loading/error states | Full worker pagination, CSV/print export, loading & error UI | Worker list capped at `pageSize: 200`; `catch {}` swallows errors; `exportAttendanceCsv`/`openPrintableAttendanceRegister` unwired; no loading spinner | Silent failures & missing exports | **P1** |
| **Trainee Detail (`TraineeDetailPage.tsx`)** | Direct URL / reload | Fetches trainee & attendance history from API | Reads `location.state` only; falls back to `mockData.ts` or `"Trainee Not Found"` on reload | Broken deep link / refresh | **P1** |
| **5-Days Training (`InitialTrainingPage.tsx:309`)** | Live test score calculation | `correctCount / totalQuestions * 100` | Divides by `Math.max(1, answeredCount)` → answering 1 of 25 correctly = **100% Passed**; never updates trainee day records | Critical business logic bug | **P0** |
| **5-Days Training (`ResultsApprovalTab.tsx:76-81`)** | Move to L0 progression | Enables promotion after passing Day 5 (final day) | Hardcoded to `res.trainingDay === 3`; Day 4 & 5 trainees can never be promoted; local state only | Workflow deadlock (5-day vs 3-day) | **P1** |
| **5-Days Training (`HealthCheckupSheet.tsx`, `ColorBlindnessSheet.tsx`)** | `/color-blindness` route, Save Results, FIT/UNFIT restore | Opens color blindness tab; persists form; restores status if corrected | `/color-blindness` opens Medical tab; Save Results is toast-only; changing Fail→Pass does not restore `overallStatus` from `'Terminated'` | Broken routing & state bugs | **P1** |
| **5-Days Training (`TrainingOverviewTab.tsx`)** | Top Search input | Filters visible batches/trainees | `filteredTrainees` prop is completely ignored by `TrainingOverviewTab` | Search bar does nothing on Overview | **P2** |
| **5-Days Training (`MaterialStudyTab.tsx`, `materialProjector.ts`)** | Material slide projection | Projects uploaded PDF/PPT/SOP content | Ignores actual file and renders 3 hardcoded generic slides per day | Fake projection | **P1** |
| **6 Days OJT (`OjtTraineeDetailView.tsx`)** | Document upload & preview, L2 progression | Uploads files to storage, previews real docs, updates Skill Matrix | Discards file bytes; "View" shows static placeholder modal; L2 promotion is local state only; 5-col grid orphans Day 6 | Dummy workflow | **P1** |
| **Courses & Papers (`CoursesAndPapersPage.tsx`, `QuestionPaperEditorView.tsx`)** | Upload material, day filter, paper total marks, results | Real file upload, working day filter, recalculated marks, real results | Text-only material modal (`sizeLabel: '1.6 MB'` hardcoded); `selectedDayFilter` has no UI; `totalMarks` not recalculated on edit; static mock results | Incomplete & mock-only | **P2** |
| **Regional Hierarchy (`HierarchyLevelView.tsx`, `HierarchyContext.tsx`)** | Search, KPIs, Details Drawer, Employee counts, Multi-customer Line | Search/KPIs/drawer work; real employee counts; multi-customer lines saved | `HierarchyLevelView` ignores `kpis`, `searchPlaceholder`, `onRowClick` (`NodeDetailsDrawer` unreachable); employee counts use mock IDs (`0`); Line saves only `customerIds[0]`; Customer create omits YC Category dropdown | Broken UI props & silent data truncation | **P1** |
| **User Management (`UserManagementPage.tsx`, `UserDetailsDrawer.tsx`)** | Create/Edit user, View drawer, Delete user | Persists all form fields; shows org names; confirms delete | Drops `mobileNumber`, `employeeId`, `subDepartmentId`; `UserDetailsDrawer` uses mock hierarchy (`—`); unknown roles coerce to `'Super Admin'`; Delete has no confirmation | Data loss & unsafe delete | **P1** |
| **Roles & Permissions (`RolesPermissionsPage.tsx`)** | Save Permissions, Edit/Delete role | Persists RBAC matrix and enforces access | "Save Permissions" is toast-only no-op; no Edit/Delete role; zero effect on app access | UI-only mockup | **P0** |
| **Employee Management (`EmployeeManagementPage.tsx`, `EmployeeEditModal.tsx`)** | Edit employee, Quick Status, Profile history | Saves live hierarchy IDs & fields; updates status; shows real history | `EmployeeEditModal` uses mock string IDs → sends `NaN` on save and drops 5 fields; Quick Status `"Under OJT"`/`"On Hold"` sends `'EMPLOYEE'` and reverts to `'Active'`; skill/license/history hardcoded | Broken Edit & Status mutations | **P0** |
| **Instructor Assignment (`InstructorAssignmentPage.tsx`)** | Profile Drawer, Batch filter, End assignment | View instructor profile; filter by batch; confirm before ending | `InstructorProfileDrawer` is unreachable (`setProfileInstructor` never set); `batchFilter` has no UI; End has no confirmation; 100% mock | Dead UI & mock-only | **P2** |
| **Manpower Overview (`ManpowerOverviewPage.tsx`)** | KPIs, Charts, Date pickers, CSV export | Real metrics filtered by hierarchy/date; real employee export | KPIs/L1–L4/3 charts 100% synthetic; X-axis hardcoded `01 Dec–30 Dec`; CSV export fabricates fake employees (`SAMPLE_OPERATOR_NAMES`) and labels `.csv` as `"Excel sheet"` | Misleading fake analytics | **P1** |
| **Manpower & DOJO Requirements** | Delete action, Search/Sort | Confirm before deleting; search/sort rows | Trash icon executes `DELETE` immediately with no confirmation modal; no search or column sorting; years hardcoded `[2025, 2026, 2027]` | Accidental deletion risk | **P1** |
| **CTQ Monitoring (`CtqMonitoringPage.tsx`)** | Date pickers, Charts | Live CTQ metrics for selected date range | `fromDate`/`toDate` state never read; absenteeism hardcoded to `08 Dec = 1`; attrition hardcoded `0` | 100% fake dashboard | **P1** |
| **Defect Management (6 pages)** | All defect features | Log, view, analyze defects & CAPA | All 6 pages render `ModulePlaceholder` ("Under Development") | Unimplemented module | **P1** |

---

## 8. Dojo 2.0 Business Workflow Audit

### Workflow A: Trainee Entry & Batch Management
- **Implemented:** Live API calls for `createBatch`, `uploadBatchTraineesExcel`/`Rows`, `registerTrainee`, `updateBatch`, `updateWorker`, `removeWorker`.
- **Partially Implemented:** Individual trainee creation (drops 8 org hierarchy fields + `age`), Excel bulk upload (`.xlsx` lacks preview/row-error table; `.csv` uploads invalid rows), batch editing (drops 4 trainee fields).
- **Missing:** Standalone "Create Empty Batch" / "Delete Batch", scannable Code128/Code39 barcodes, backend barcode generation/print persistence, **Doctor assignment**, and real **Instructor assignment** during batch creation.
- **Dummy Data:** Organizational dropdowns in `AddUploadBatchModal` (`INITIAL_HIERARCHY_DATA`), `PLANTS`/`DEPARTMENTS` in `BatchEditTraineesPage`, `BatchTraineesPage` reload fallback, `LmsDemoContext` instructor check.
- **Navigation & State:** Navigating `/lms/barcode` → `/lms/barcode/batch/:batchCode` works via `location.state`, but **breaks on browser refresh**.
- **Where It Breaks:** (1) `AttendancePage` strips real backend barcodes if the batch code isn't in mock `LmsDemoContext`; (2) generated barcodes cannot be scanned by physical hardware; (3) Batch Directory Present/Absent always shows `0/N`.

### Workflow B: Initial Training & Assessment (3-Day vs. 5-Day Conflict)
- **Implemented (UI/Mock only):** Day 1 Aptitude Test console, Color Blindness sheet (`IA-HR-xx-F-054`), Doctor Health Checkup sheet (`IA-HS-xx-F-069`), Material Study + Projector, Daily MCQ test console, 80% pass threshold, Results Approval tab.
- **Partially Implemented:** Day 1–5 routing exists, but data model (`InitialTrainee`), Overview table, Trainee Profile modal, and Results Approval only support **Days 1–3**.
- **Missing:** **Zero backend integration**, **Instructor feedback form**, **Trainee feedback form**, real hardware remote integration (120 remotes are simulated via `setTimeout` + manual A/B/C/D clicks), real PDF/PPT slide rendering, and real L0 handoff to OJT.
- **Dummy Data:** **100% dummy data** (`InitialTraining/mockData.ts`) + `localStorage` for courses/projectors.
- **Navigation & State:** Sidebar links to Day 1–5 work, but `/day-1/color-blindness` wrongly opens Medical Checksheet; state resets on page refresh.
- **Where It Breaks:** (1) Live test score divides by `answeredCount` instead of `totalQuestions` (1/25 answered correctly = 100% Pass); (2) live test results never update trainee day progress; (3) `canMoveToL0` is hardcoded to `trainingDay === 3`, blocking Day 4/5 promotion; (4) `ColorBlindnessSheet` & `HealthCheckupSheet` overwrite each other and fail to un-terminate trainees when corrected.

### Workflow C: Department Assignment & 8-Day Practical Training
- **Implemented:** **NONE.**
- **Missing:** Entire **8-Day Practical Training** module, post-L0 department assignment flow, first-grade instructor assignment tied to practical training, practical assessment forms, and skill evaluation handoff.
- **Backend Integration:** **None.**
- **Where It Breaks:** Complete workflow gap between Initial Training (L0) and OJT.

### Workflow D: OJT & Final Evaluation (6-Day vs. 15-Day Conflict)
- **Implemented (UI/Mock only):** 6-Day OJT trainee list, daily theory/practical evaluation view (`OjtTraineeDetailView`), final assessment pass/fail toggle, document upload metadata UI, static appraisal modal.
- **Partially Implemented:** Duration is **6 Days OJT** in `OjtTraining/`, contradicting **15-Day OJT** referenced in `SkillManagement` and `ManpowerOverviewPage`.
- **Missing:** **Zero backend integration**, Line Leader role/sign-off (uses instructor name), actual file upload/preview, automatic Trainee → Employee/Operator conversion (`workersService.convertToEmployee()` is unused), Skill Matrix sync, 6-Day Appraisal module, and Certification/Operator Licence generation.
- **Dummy Data:** **100% dummy data** (`OjtTraining/mockData.ts`, `SkillManagement/mockData.ts`, `LmsDemoContext`).
- **Where It Breaks:** Passing OJT only flips `skillLevel: 'L1' → 'L2'` in local React state — lost on refresh and never reflected in `EmployeeManagement`, `SkillManagement`, or `OperatorAssignment`.

### Workflow E: Attendance Management
- **Implemented:** Live manual attendance marking (`POST /attendance/mark`), bulk Excel upload (`POST /attendance/bulk-upload`) with row-error reporting, Trainee & Employee split register tabs with filters and pagination.
- **Partially Implemented:** Attendance history (`TraineeDetailPage` works only via `location.state`, breaks on refresh; `attendanceService.getByWorker` is unused); manual worker select is capped at 200 workers.
- **Missing:** **Barcode-based attendance scanning** (`AttendanceScanTab.tsx` is 593 lines of orphaned dead code), **external ACsent/CLMS attendance sync** (button commented out in `AttendancePage.tsx`), attendance correction UI (`attendanceService.correct` is unused), and CSV/Print register export buttons.
- **Where It Breaks:** Refreshing `/manpower/attendance/trainee/:traineeId` loses state; Batch Directory Present/Absent shows `0/N`; employee `'Late'` filter can never match any API record.

---

## 9. UI/UX Audit

### Strengths
- **Cohesive Visual Identity:** Clean Tailwind v4 token palette (`brand-*` Yazaki red, `navy-*`, `surface-*`) with `Inter` typography, crisp `lucide-react` iconography, and polished card/badge aesthetics on desktop (`>= 1280px`).
- **Consistent Portal Layouts:** All 3 portals share `PortalLayout`, `Sidebar`, `Navbar`, and `PageHeader` with smooth `framer-motion` transitions and `sonner` toast feedback.
- **Desktop Sidebar:** Collapsible (`252px` ↔ `76px`), supports 3-level nested navigation, compact-mode tooltips, and portal switcher dropdown.

### Identified UI/UX & Accessibility Defects

| Category | Location | Finding | Severity |
|---|---|---|---|
| **Broken Responsive Mobile Nav** | `src/components/layout/Navbar.tsx:22`, `Sidebar.tsx:513` | Desktop sidebar hides below `1024px` (`hidden lg:block`), and `Navbar` ignores `onToggleSidebar` — **no hamburger button exists**, making mobile/tablet navigation impossible. | **Critical** |
| **Empty Breadcrumbs & Hidden Search** | `src/components/layout/Navbar.tsx:38-42`, `PortalSelectionPage.tsx:64` | `<nav aria-label="Breadcrumb">` renders empty; `CommandPalette` has no visible trigger button (discoverable only via `Ctrl+K`) and ignores nested nav `children`. | **High** |
| **Navigation Typo** | `src/config/navigation.ts:233` | Sidebar label reads `"Crititical Station Monitoring"`. | **Low** |
| **Layout / Grid Bugs** | `OjtTraineeDetailView.tsx:419` | 6-day OJT tracker uses `lg:grid-cols-5`, stranding Day 6 alone on row 2. | **Medium** |
| **Pagination Overflow** | `AttendanceRegisterTab.tsx`, `EmployeeAttendanceTab.tsx` | Renders every page number (`Array.from({ length: totalPages })`) without ellipsis — breaks layout with many pages. | **Medium** |
| **Unclamped / Touch-Broken Chart Tooltips** | `src/pages/manpower/components/BarChartCard.tsx` | Hover-only tooltips (`onMouseEnter`) fail on touch/keyboard; portal coordinates lack viewport clamping; zero-height bars clutter dense charts with `0` labels. | **Medium** |
| **Missing Loading & Error States** | `AttendancePage`, `EmployeeManagementPage`, `UserManagementPage`, `RegionalHierarchyPage`, `ManpowerOverviewPage` | Multiple API-driven pages lack loading spinners (flashing empty states) and silently swallow API errors (`catch {}`) with no retry UI. | **High** |
| **Accessibility Violations** | `LoginPage.tsx`, `PortalSelectionPage.tsx`, `Navbar.tsx`, `Sidebar.tsx` | Missing `<label>`/`aria-label` on login inputs; `<button role="checkbox">` inside `<label>`; missing `<h1>` on Login & Portal Selection; `focus:outline-none` without `focus-visible:ring-*`; mobile drawer lacks `role="dialog"`, `Escape` handler, and focus trap. | **Medium** |
| **Unused Design System Primitives** | `src/components/ui/{Card,Input,Table}.tsx` | 0 imports across the codebase, leading to inconsistent hand-rolled tables, inputs, and modals across modules. | **Low** |
| **Unfinished / Demo Copy** | `LoginPage.tsx:35,240`, `Navbar.tsx:50-84`, `OverviewPage.tsx` | Demo strings (`"Enterprise Operating System (Demo)"`, `"For this demo, click Sign In..."`), dummy notification bell, and mojibake characters (`â€“`, `â€”`) in `shared/mockData.ts`. | **Low** |

---

## 10. Authentication, Authorization & Security Audit

*Important: Frontend authorization is a UX safeguard only and never replaces backend enforcement. All RBAC, data scoping, and session checks listed below also require backend verification.*

| Severity | Issue | File Location(s) | Technical Details & Risk |
|---|---|---|---|
| **Critical** | **Zero RBAC / Permission Enforcement** | `src/routes/ProtectedRoute.tsx`, `src/routes/AppRoutes.tsx`, `src/config/navigation.ts`, all page components | `ProtectedRoute` only checks `Boolean(session)`. `user.role` is never evaluated for route access, sidebar visibility, or destructive actions. Any authenticated user can directly open `/lms/users`, `/lms/roles-permissions`, `/lms/regional-hierarchy`, and invoke CRUD endpoints (backend enforcement must be verified). |
| **Critical** | **DOM / Stored XSS via `document.write`** | `src/pages/lms/Attendance/utils/printBarcodes.ts:260-316, 369-420` | `openPrintableBarcodeSheet` and `openPrintableAttendanceRegister` open a same-origin blank window and inject unescaped `t.name`, `t.batch`, `t.department`, `t.trade`, `r.traineeName`, etc. via `printWindow.document.write()`. Malicious Excel/form data executes JS in the app origin and can exfiltrate `dojo_2_0_auth_session` JWTs. |
| **High** | **No 401/403 Handling, No Token Expiry Check, No Refresh** | `src/services/httpClient.ts:102-117`, `src/hooks/useAuth.tsx:20-35` | `httpClient` throws a generic `Error` on `401`/`403` without clearing session or redirecting to `/login`. `loadStoredSession()` never inspects JWT `exp` or validates the session with the backend. |
| **High** | **JWT Stored in `localStorage` / `sessionStorage`** | `src/hooks/useAuth.tsx:37-46`, `src/services/httpClient.ts:63-74` | Full `AuthSession` including `accessToken` is stored in Web Storage, making bearer tokens stealable via any XSS (such as the `printBarcodes.ts` vulnerability above). Prefer `HttpOnly; Secure; SameSite` cookies on the backend. |
| **High** | **Client-Side-Only Logout (No Server Revocation)** | `src/hooks/useAuth.tsx:110-113`, `src/services/httpClient.ts:93` | `logout()` only clears Web Storage and never calls a backend `/auth/logout` endpoint. Because `httpClient` sends `credentials: 'include'`, any server-side session/refresh cookie remains valid after logout. |
| **Medium** | **Unauthenticated Public Projector Routes** | `src/routes/AppRoutes.tsx:46-54`, `MaterialProjectorPage.tsx` | `/lms/initial-training/projector` and `/lms/initial-training/material-projector` sit outside `<ProtectedRoute />`. `MaterialProjectorPage` exposes internal training materials and allows unauthenticated mutation of `localStorage` slide state. |
| **Medium** | **Client-Side-Only Medical Remarks Gate** | `src/pages/lms/InitialTraining/components/TraineeProfileModal.tsx:161-180` | `"Authorised Personnel Only"` medical remarks are sent to the browser and hidden only behind a local boolean toggle with no role check. |
| **Medium** | **Weak File Upload & Form Input Validation** | `AddUploadBatchModal.tsx`, `UploadAttendanceExcelModal.tsx`, `UploadEmployeesExcelModal.tsx`, `HealthCheckupSheet.tsx` | No client-side file size limits or magic-byte checks (files are base64-encoded into JSON payloads, risking memory/payload DoS on large spreadsheets); no format validation on phone, Aadhaar, PAN, IFSC, or medical fields. |
| **Medium** | **Production Data Pollution Trigger in UI** | `src/pages/lms/Attendance/components/AddUploadBatchModal.tsx` | `"Load Sample Batch (45 Trainees)"` button is exposed in the live modal and POSTs 43 fake trainees directly to the real backend API when confirmed. |
| **Low** | **CSRF Exposure Surface (`credentials: 'include'`)** | `src/services/httpClient.ts:93` | Every request sends cookies cross-origin if configured, without any visible CSRF token header; backend CORS & CSRF protections require verification. |
| **Positive** | **Clean Secrets, Logging & Eval Hygiene** | Entire `src/` | **0** hardcoded credentials/secrets, **0** `console.log` calls, **0** `dangerouslySetInnerHTML`, **0** `.innerHTML`, **0** `eval()`/`new Function`. `.env` is gitignored and only defines `VITE_API_BASE_URL`. |

---

## 11. Code Quality & Architecture Audit

### Positive Highlights
- **Strict TypeScript:** `tsconfig.app.json` enables `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, and `noUncheckedSideEffectImports`.
- **Zero `any` & Zero `console.*`:** Across all 153 source files, there are **0** explicit `any` annotations/casts and **0** `console.log`/`warn`/`error` statements.

### Key Code Quality & Maintainability Issues

1. **Monolithic Components (Top 10 Largest Files):**
   | File | Lines | Concern |
   |---|---:|---|
   | `src/pages/lms/Attendance/components/AddUploadBatchModal.tsx` | **2,079** | Mixes CSV parser, 45-field form, sample generator, Excel upload, and 8-level hierarchy |
   | `src/pages/lms/CoursesAndPapers/CoursesAndPapersPage.tsx` | **1,541** | Category/course CRUD, material upload, results modal, and hierarchy logic in one file |
   | `src/pages/lms/SkillManagement/SkillManagementPage.tsx` | **1,520** | 3 tabs, 10 filters, KPIs, sorting, pagination, CSV export, and approval queue |
   | `src/pages/lms/OjtTraining/components/OjtTraineeDetailView.tsx` | **1,426** | Daily evaluation, final assessment, document upload/preview, appraisal modal |
   | `src/pages/manpower/ManpowerRequirementsPage.tsx` | **1,336** | 12-filter table + cascading Add/Edit modal |
   | `src/pages/lms/InitialTraining/components/TestManagementTab.tsx` | **1,299** | Remote pairing simulation + live test console + projector sync |
   | `src/pages/lms/InitialTraining/components/HealthCheckupSheet.tsx` | **1,230** | Full medical form + embedded color blindness sheet |
   | `src/pages/lms/RegionalHierarchy/RegionalHierarchyPage.tsx` | **1,158** | Massive `if/else` chain across 8 hierarchy levels |
   | `src/pages/manpower/ManpowerOverviewPage.tsx` | **1,136** | 9 filters + 5 KPIs + 5 charts + fake CSV export |
   | `src/pages/lms/EmployeeManagement/EmployeeManagementPage.tsx` | **1,027** | Table, filters, live mapping, fabricated fields, modals, CSV export |

2. **Extensive Code Duplication:**
   - **8-Level Cascading Hierarchy Filters (~150–200 lines)** copy-pasted across 11+ files (`ManpowerOverviewPage`, `ManpowerRequirementsPage`, `CtqMonitoringPage`, `UserManagementPage`, `UserFormModal`, `EmployeeManagementPage`, `EmployeeEditModal`, `SkillManagementPage`, `OperatorAssignmentPage`, `AssignOperatorModal`, `InstructorAssignmentPage`), causing divergent filtering bugs.
   - **Base64 `btoa` Excel Upload Loop** duplicated in `attendance.service.ts`, `training.service.ts`, and `workers.service.ts`.
   - **CSV Export Helper** duplicated in `UserManagementPage`, `EmployeeManagementPage`, `SkillManagementPage`, `OperatorAssignmentPage`, `ManpowerOverviewPage`, and `printBarcodes.ts`.
   - **`getInitials()` & Timestamp Formatting** duplicated across 4+ files each.

3. **Dead / Unreachable Code:**
   - **12 unrouted placeholder pages** (7 LMS, 5 Manpower).
   - **4 dead multi-hundred-line components:** `DayWiseTrainingTab.tsx` (926L), `AttendanceScanTab.tsx` (593L), `HierarchyTree.tsx` (274L), `AttendanceHistoryModal.tsx` (208L), plus `employeeMockData.ts` (65L).
   - **2 unreachable drawers:** `NodeDetailsDrawer.tsx` (239L) and `InstructorProfileDrawer.tsx` (277L).
   - **3 unused UI primitives:** `Card.tsx`, `Input.tsx`, `Table.tsx`.
   - **31 unused service methods** across `src/services/`.

4. **React Hook & Runtime Risks:**
   - **Missing `useCallback` dependency:** `InitialTrainingPage.tsx:333` omits `day1QuestionPool` from `handleCompleteLiveTest`.
   - **Stale prop initialization:** `HealthCheckupSheet.tsx:168-174` and `AddUploadBatchModal.tsx` initialize state from props once at mount without re-syncing.
   - **No `AbortController` / Request Cancellation:** `httpClient.ts` lacks request timeouts and abort signals, risking state updates on unmounted components and hung requests.
   - **Duplicate API Fetches:** `UserFormModal.tsx:80-95` re-fetches `GET /hierarchy` on mount even though `UserManagementPage.tsx` already loaded it.
   - **No Error Boundaries & No Code Splitting:** Single `1.60 MB` JS chunk; zero `React.lazy()` boundaries.

---

## 12. Build & Runtime Health

All verification commands were executed read-only against `c:\Users\Asus\Downloads\YIPL\Yazaki-Frontend` without installing dependencies or modifying any source/config files.

| Verification Check | Exact Command Executed | Result | Duration | Findings / Output |
|---|---|---|---|---|
| **TypeScript App Check** | `npx tsc -p tsconfig.app.json --noEmit` | **PASSED** (Exit 0) | ~46s | 0 TypeScript errors across `src/` |
| **TypeScript Node Check** | `npx tsc -p tsconfig.node.json --noEmit` | **PASSED** (Exit 0) | Included | 0 TypeScript errors in Vite/Node config |
| **ESLint Check** | `npm run lint` (`eslint .`) | **FAILED** (Exit 1) | <1s | `'eslint' is not recognized as an internal or external command`. ESLint is missing from `devDependencies` and no ESLint config exists. |
| **Production Build** | `npm run build` (`tsc -b && vite build`) | **PASSED with Warning** (Exit 0) | 18.53s | `2,238 modules transformed`. Output: `index.html` (0.86 kB), `index.css` (92.85 kB / 14.69 kB gz), `index.js` (**1,603.36 kB** / 395.94 kB gz). **Warning:** Vite chunk size > 500 kB due to zero dynamic `import()` code splitting. |
| **Environment Variables** | Inspected `.env` & `.env.example` keys | **OK** | — | Only `VITE_API_BASE_URL` is used (defaults to `http://localhost:5000/api/v1`). |
| **Automated Tests** | Inspected `package.json` | **NOT AVAILABLE** | — | No test script, no test runner, 0 test files. |

---

## 13. Completion Percentage Dashboard

Scores are strictly evidence-based. Visually complete pages backed by dummy data are **not** counted as functionally complete.

| Dimension | Score | Calculation Methodology & Evidence |
|---|---:|---|
| **Overall Frontend Completion** | **41%** | Weighted composite of functional implementation (30%), backend integration (25%), workflow integrity (20%), UI/UX (15%), and auth/security/readiness (10%). |
| **UI/UX Completion** | **74%** | Polished desktop design across LMS & Manpower (25 rich pages), deducted for 6 Defect stubs (-15%), broken mobile `Navbar` (-6%), and missing loading/error/a11y polish (-5%). |
| **Page Implementation** | **62%** | 25 of 32 routed pages have built UI (78%), minus 6 Defect stubs and weighted down by 12 unrouted orphan pages and hidden `SkillManagement` route. |
| **Functional Implementation** | **40%** | Only `ManpowerRequirements`, `DojoRequirements`, `Login`, `PortalSelection`, and `NotFound` work cleanly end-to-end; all other API pages have dropped fields, broken modals, or broken aggregations, and 13 pages are local/mock-only. |
| **Backend API Integration** | **29%** | 9 of 31 app routes (29%) are genuinely backend-connected (`ManpowerOverview` is ~90% synthetic); 31 of 84 service methods (37%) are unused; 0 APIs exist for Initial Training, OJT, Courses, Roles, Skills, Assignments, CTQ, or Defects. |
| **Business Workflow Implementation** | **22%** | Workflow A (45%), Workflow B (15% — mock + 5d/3d conflict + scoring bug), Workflow C (0% — 8-day practical missing), Workflow D (10% — mock + 6d/15d conflict), Workflow E (40% — manual/Excel work, barcode scan dead). Average = 22%. |
| **Authentication & Authorization** | **25%** | Login works (+25%), but 0% RBAC enforcement, 0% token expiry/refresh/401 handling, 0% server logout, and Web Storage JWT + XSS exposure. |
| **Responsive Design** | **35%** | Tables use `overflow-x-auto` and cards stack on grid breakpoints, but **mobile navigation `<1024px` is completely broken** (no hamburger menu in `Navbar.tsx`) and chart tooltips fail on touch. |
| **Code Quality** | **55%** | Strong TypeScript strictness (`0` `any`, `0` `console.*`, clean build: +30%), clean service layer (+25%), heavily penalized by 10+ monolithic 1,000–2,000-line files, massive filter duplication, 0 ESLint, 0 tests, 0 Error Boundaries, and extensive dead code. |
| **Production Readiness** | **20%** | Blocks on P0 security (XSS, zero RBAC, no 401 handling), broken mobile nav, unscannable barcodes, data-loss bugs in Employee/Batch/User forms, fake sample-batch DB writer, and unintegrated core DOJO workflows. |

---

## 14. Missing Features & Pending Tasks

### P0 — Critical (Blocks Core Functionality, Security, or Release)

| # | Task | Affected Page / Module | File Location | Why Required | Expected Result | Dependency |
|---|---|---|---|---|---|---|
| 1 | Fix DOM/Stored XSS in print utilities | Attendance & Barcode | `src/pages/lms/Attendance/utils/printBarcodes.ts` | Unescaped HTML in `document.write` allows JWT theft | Escape all HTML entities or render via React print component | Frontend |
| 2 | Implement RBAC & permission guards | App-wide | `src/routes/ProtectedRoute.tsx`, `src/config/navigation.ts`, `RolesPermissionsPage.tsx` | Any authenticated user can access admin/user/hierarchy routes | Route, nav, and action guards backed by backend permissions API | Frontend + Backend |
| 3 | Add 401/403 interceptor, token expiry check, refresh & server logout | Auth & HTTP Client | `src/services/httpClient.ts`, `src/hooks/useAuth.tsx`, `src/services/auth.service.ts` | Expired sessions silently fail; logout doesn't revoke cookies | Auto-refresh or clear session & redirect to `/login`; call `/auth/logout` | Frontend + Backend |
| 4 | Fix broken mobile navigation & empty Navbar | Global Layout | `src/components/layout/Navbar.tsx`, `Sidebar.tsx` | Users on `<1024px` screens cannot open sidebar | Render hamburger button, breadcrumbs, and CommandPalette trigger | Frontend |
| 5 | Replace fake decorative barcode generator with Code128/Code39 | Batch & Barcode | `src/pages/lms/Attendance/utils/printBarcodes.ts`, `BarcodeGraphic.tsx` | Current SVG bars are unscannable by physical scanners | Scannable standard barcodes persisted via backend | Frontend + Backend |
| 6 | Fix `EmployeeEditModal` mock hierarchy (`NaN` IDs) & broken Quick Status | Employee Management | `src/pages/lms/EmployeeManagement/EmployeeEditModal.tsx`, `EmployeeManagementPage.tsx` | Saving edits sends `NaN` hierarchy IDs; Under OJT/On Hold reverts to Active | Pass live hierarchy, persist all edited fields, support real worker statuses | Frontend + Backend |
| 7 | Fix `AddUploadBatchModal` data loss, invalid CSV upload & remove live "Load Sample Batch" | Batch & Barcode | `src/pages/lms/Attendance/components/AddUploadBatchModal.tsx` | Drops 8 hierarchy fields + `age`; uploads invalid CSV rows; writes 43 fake rows to prod DB | Send all fields, filter invalid rows before upload, remove/gate sample generator | Frontend + Backend |
| 8 | Fix Batch Directory Present/Absent (`0/N`) & barcode stripping bug | Batch & Barcode | `src/pages/lms/Attendance/AttendancePage.tsx` | Compares truncated UUID to `batchCode` on hardcoded `'2026-12-15'`; strips real barcodes | Match by real `batchCode` & current date; remove `LmsDemoContext` dependency | Frontend |
| 9 | Fix live test scoring denominator bug | 5-Days Foundation Training | `src/pages/lms/InitialTraining/InitialTrainingPage.tsx:309` | Answering 1/25 correctly scores 100% Pass | Divide `correctCount` by `totalQuestions` (and apply negative marks if configured) | Frontend |

### P1 — High (Essential Business Functionality)

| # | Task | Affected Page / Module | File Location | Why Required | Expected Result | Dependency |
|---|---|---|---|---|---|---|
| 10 | Resolve 5-Day vs. 3-Day split-brain & connect Initial Training to backend | 5-Days Foundation Training | `src/pages/lms/InitialTraining/*` | Types/Overview/Approval are stuck on 3 days; Day 4/5 cannot move to L0; 100% mock | Consistent 5-day (or 3-day per business spec) model persisted via backend APIs; fix `/color-blindness` deep link | Frontend + Backend |
| 11 | Implement missing 8-Day Practical Training & Department Assignment workflow | LMS Training | Missing (new module) | Core Dojo 2.0 stage between Initial Training and OJT is absent | Complete 8-day practical training, dept assignment & assessment module | Frontend + Backend |
| 12 | Reconcile 6-Day vs. 15-Day OJT, connect OJT to backend & wire Employee conversion | OJT Training & Employee Mgmt | `src/pages/lms/OjtTraining/*`, `src/services/workers.service.ts` | 100% mock; file uploads discard bytes; `convertToEmployee()` unused | Live OJT tracking, real file storage, Line Leader sign-off, automatic L2 & employee conversion | Frontend + Backend |
| 13 | Connect LMS Overview, Roles, Skills, Instructor & Operator Assignments to backend | LMS Portal | `OverviewPage`, `RolesPermissionsPage`, `SkillManagementPage`, `InstructorAssignmentPage`, `OperatorAssignmentPage` | All 5 modules run on static mock data / `LmsDemoContext` | Live API-backed CRUD, real KPIs, and cross-module state sync | Frontend + Backend |
| 14 | Connect Courses & Papers to backend + real file upload & real projector viewer | Courses & Papers, Projectors | `CoursesAndPapersPage.tsx`, `MaterialProjectorPage.tsx`, `ProjectorDisplayPage.tsx` | Uses `localStorage`, hardcoded slides, text-only upload | Multipart file upload, real PDF/PPT/video rendering, WebSocket/SSE projector sync | Frontend + Backend |
| 15 | Wire `BatchTraineesPage` & `TraineeDetailPage` to live APIs | Attendance & Barcode | `BatchTraineesPage.tsx`, `TraineeDetailPage.tsx` | Both break on page reload and fall back to mock data | Fetch via `getBatchTrainees`, `getByWorker`, `workersService.getById` | Frontend |
| 16 | Fix `RegionalHierarchy` ignored props (`HierarchyLevelView`) & mock employee counts | Regional Hierarchy | `src/pages/lms/RegionalHierarchy/HierarchyLevelView.tsx`, `HierarchyContext.tsx` | Search, KPIs, and `NodeDetailsDrawer` are dead; employee counts show `0` | Render search/KPIs/drawer; query live employee counts; fix Customer YC Category & Line mapping | Frontend + Backend |
| 17 | Fix `UserManagement` dropped fields, mock `UserDetailsDrawer`, and add delete confirmations | User Mgmt, Manpower/DOJO Req | `UserManagementPage.tsx`, `UserDetailsDrawer.tsx`, `ManpowerRequirementsPage.tsx`, `DojoRequirementsPage.tsx` | Silent field loss; drawer shows `—`; Trash icon deletes immediately | Persist all user fields, use live hierarchy in drawer, add confirmation modals before `DELETE` | Frontend + Backend |
| 18 | Replace fake KPIs/charts/CSV in `ManpowerOverviewPage` & `CtqMonitoringPage` | Manpower Portal | `ManpowerOverviewPage.tsx`, `CtqMonitoringPage.tsx` | Displays fabricated metrics and fake employees (`SAMPLE_OPERATOR_NAMES`) | Live backend aggregation APIs with real date/hierarchy filtering | Frontend + Backend |
| 19 | Implement all 6 Defect Management pages | Defect Management Portal | `src/pages/defects/*.tsx` | Entire portal is 6 `"Under Development"` placeholders | Functional defect entry, records, Pareto analysis, CAPA, and reports | Frontend + Backend |
| 20 | Wire barcode attendance scanning & external sync | Attendance Management | `AttendancePage.tsx`, `AttendanceScanTab.tsx` (orphan) | No barcode scan workflow exists in active UI | Restore/wire barcode scanner tab to `POST /attendance/mark` | Frontend + Backend |
| 21 | Add Doctor Assignment & Instructor/Trainee Feedback forms | LMS Training | `AddUploadBatchModal.tsx`, `InitialTraining/*` | Required Dojo 2.0 workflow steps are completely absent | Doctor assignment per batch; instructor & trainee feedback capture | Frontend + Backend |

### P2 — Medium (Important Engineering & UX Improvements)

| # | Task | Affected Page / Module | File Location | Why Required | Expected Result | Dependency |
|---|---|---|---|---|---|---|
| 22 | Add React Error Boundaries & request timeouts/AbortController | App-wide | `src/App.tsx`, `src/services/httpClient.ts` | Runtime errors white-screen app; hung requests never cancel | Graceful fallback UI + cancellable fetch with timeout | Frontend |
| 23 | Implement route-level code splitting (`React.lazy`) | Routing / Build | `src/routes/AppRoutes.tsx` | Single 1.60 MB JS bundle triggers Vite size warning | Per-portal/route lazy chunks < 300 kB | Frontend |
| 24 | Install & configure ESLint + automated test suite (Vitest/RTL) | Tooling / CI | `package.json` | `npm run lint` fails; 0 tests exist | Working linter and unit/integration tests for critical logic | Frontend |
| 25 | Extract shared `useHierarchyFilters`, `exportToCsv`, and pagination components | Code Quality | `src/hooks/`, `src/utils/`, `src/components/ui/` | 11+ copy-pasted filter blocks with divergent bugs; pagination overflows | Single reusable filter hook, CSV util, and ellipsis pagination | Frontend |
| 26 | Add loading spinners & inline error/retry banners to all API pages | LMS & Manpower | `AttendancePage`, `EmployeeManagementPage`, `UserManagementPage`, `RegionalHierarchyPage` | Silent `catch {}` blocks hide network/backend failures | Clear loading skeletons and actionable error states | Frontend |
| 27 | Refactor oversized 1,000–2,000-line components & remove dead code | Code Quality | `AddUploadBatchModal.tsx`, `CoursesAndPapersPage.tsx`, 12 orphan stubs, 4 dead components | High maintenance risk & bloated codebase | Modular sub-components and removal of unreachable dead code | Frontend |
| 28 | Fix server-side pagination for workers (`pageSize: 200` cap) | Attendance & Employees | `AttendancePage.tsx`, `EmployeeManagementPage.tsx` | Plants with >200 workers silently lose records | True server-side search & pagination | Frontend + Backend |

### P3 — Low (UI Polish & Optional Enhancements)

| # | Task | Affected Page / Module | File Location | Why Required | Expected Result | Dependency |
|---|---|---|---|---|---|---|
| 29 | Fix accessibility gaps (`<label>`, `<h1>`, `focus-visible`, drawer ARIA) | Auth & Shell | `LoginPage.tsx`, `PortalSelectionPage.tsx`, `Navbar.tsx`, `Sidebar.tsx` | Improves keyboard/screen-reader usability | WCAG-compliant focus states, landmarks, and labels | Frontend |
| 30 | Fix `BarChartCard` touch tooltips & viewport clamping | Manpower Charts | `src/pages/manpower/components/BarChartCard.tsx` | Tooltips clip at viewport edges and fail on touch devices | Clamped click/focus-accessible tooltips | Frontend |
| 31 | Remove demo copy, typo (`"Crititical"`), and mojibake strings | UI Polish | `navigation.ts:233`, `LoginPage.tsx`, `Navbar.tsx`, `shared/mockData.ts` | Unprofessional demo text visible to end users | Clean production copy and UTF-8 punctuation | Frontend |
| 32 | Wire real notifications or remove dummy red-dot bell | Global Header | `Navbar.tsx`, `PortalSelectionPage.tsx` | Misleading unread indicator | Real notification feed or clean removal | Frontend + Backend |

---

## 15. Production Readiness Checklist

- [x] TypeScript compiles cleanly with strict mode (`tsc -b` passes, 0 errors, 0 `any`).
- [x] Vite production build succeeds (`vite build` exit 0).
- [x] No hardcoded secrets, API keys, or `console.log` statements in `src/`.
- [ ] **BLOCKED:** ESLint installed and passing (`npm run lint` currently fails).
- [ ] **BLOCKED:** XSS vulnerability in `printBarcodes.ts` (`document.write`) remediated.
- [ ] **BLOCKED:** RBAC / permission enforcement wired on routes, navigation, and actions.
- [ ] **BLOCKED:** 401/403 session handling, JWT expiry check, token refresh, and server logout implemented.
- [ ] **BLOCKED:** Mobile navigation (`<1024px`) fixed in `Navbar.tsx`.
- [ ] **BLOCKED:** Core Dojo 2.0 workflows (Initial Training, 8-Day Practical, OJT, Courses, Skills, Assignments) connected to real backend APIs.
- [ ] **BLOCKED:** Scannable Code128/Code39 barcodes implemented and persisted.
- [ ] **BLOCKED:** Data-loss bugs in `AddUploadBatchModal`, `BatchEditTraineesPage`, `EmployeeEditModal`, and `UserManagementPage` fixed.
- [ ] **BLOCKED:** Live `"Load Sample Batch"` DB-writing demo button removed.
- [ ] **BLOCKED:** Confirmation dialogs added to all `DELETE` actions.
- [ ] **BLOCKED:** Fake KPIs/charts/CSV exports in `OverviewPage`, `ManpowerOverviewPage`, and `CtqMonitoringPage` replaced with real data.
- [ ] **BLOCKED:** Defect Management portal (6 pages) implemented.
- [ ] **BLOCKED:** React Error Boundaries, request timeouts, and route-level code splitting added.
- [ ] **BLOCKED:** Automated unit/integration tests added.

---

## 16. Final Senior Developer Verdict

### Answers to the 10 Production Readiness Questions

1. **How much of the frontend is actually completed?**  
   **~41% overall.** While ~74% of the desktop UI screens exist visually, true end-to-end functional and backend-integrated completion is far lower (~29% API integration, ~22% business workflow completion).

2. **How much is only UI with dummy data?**  
   **13 active routed pages (42% of app pages) are 100% dummy-data or `localStorage`-only**, **1 page (`ManpowerOverviewPage`) is ~90% synthetic**, and **6 routed pages (`Defects`) are empty `"Under Development"` placeholders** (plus 12 unrouted placeholder files). Combined, **over 64% of the routed application is either dummy data or unimplemented stubs**.

3. **Which pages are genuinely connected to backend APIs?**  
   Only **9 routes** are genuinely backed by live APIs: `LoginPage` (`/login`), `ManpowerRequirementsPage` (`/manpower/requirements`), `DojoRequirementsPage` (`/manpower/dojo-requirements`), `AttendancePage` (`/lms/barcode` & `/manpower/attendance`), `BatchEditTraineesPage` (`/lms/barcode/batch/:batchCode/edit`), `RegionalHierarchyPage` (`/lms/regional-hierarchy/*`), `UserManagementPage` (`/lms/users`), and `EmployeeManagementPage` (`/lms/employees`). Of these, only `Login`, `ManpowerRequirements`, and `DojoRequirements` operate cleanly without mock contamination or field-dropping bugs.

4. **Which pages have broken or incomplete functionality?**  
   Almost every page has notable defects — most critically: `Navbar` (mobile menu completely broken), `EmployeeEditModal` (`NaN` hierarchy IDs + dropped fields), `EmployeeManagementPage` (broken Quick Status + fabricated skill/license/history), `AddUploadBatchModal` (drops 9 fields, uploads invalid CSV rows, exposes live fake-data DB button), `AttendancePage` (Batch Directory Present/Absent always `0/N`, strips real barcodes), `InitialTrainingPage` (scoring divides by `answeredCount`, Day 4/5 cannot move to L0, broken `/color-blindness` deep link), `HierarchyLevelView` (ignores search/KPI/drawer props, mock employee counts), `UserManagementPage` (drops 3 fields, mock `UserDetailsDrawer`), `BatchTraineesPage` & `TraineeDetailPage` (break on reload), and `CtqMonitoringPage` (date pickers ignored, hardcoded zeros).

5. **Which Dojo business workflows are incomplete?**  
   **All 5 core workflows are incomplete:** (A) Trainee Entry & Batch Management has unscannable barcodes, dropped fields, and no Doctor/Instructor assignment; (B) Initial Training is 100% mock with a 5-Day vs. 3-Day split-brain, scoring bug, and no feedback forms; (C) **8-Day Practical Training is 100% missing**; (D) OJT is 100% mock with a 6-Day vs. 15-Day mismatch and no Employee/Skill Matrix transition; (E) Attendance lacks barcode scanning (`AttendanceScanTab` is orphaned dead code) and external sync.

6. **What are the biggest architectural problems?**  
   (1) Lack of a server-state library (React Query/SWR) causing inconsistent fetching, silent `catch {}` blocks, and duplicate requests; (2) monolithic 1,000–2,079-line components; (3) massive copy-pasted cascading hierarchy filter logic across 11+ files; (4) zero code splitting (`1.60 MB` single JS bundle); (5) zero Error Boundaries; and (6) heavy dead code (12 orphan pages, 4 dead components, 31 unused service methods).

7. **What are the biggest security concerns?**  
   (1) **Critical XSS** via unescaped `document.write` in `printBarcodes.ts` coupled with JWT storage in `localStorage`/`sessionStorage`; (2) **zero RBAC/permission enforcement** across all routes and actions; (3) **no 401/403 handling, token expiry check, refresh flow, or server-side logout**; and (4) unauthenticated public projector routes and client-only medical remarks gating.

8. **What must be fixed before production deployment?**  
   All **P0** items (XSS fix, RBAC enforcement, 401/refresh/logout handling, mobile `Navbar` fix, scannable barcodes, `EmployeeEditModal`/`AddUploadBatchModal`/`AttendancePage` data-loss & fake-data fixes, live test scoring fix) plus **P1** backend integration for Initial Training, OJT, Courses, Roles, Assignments, Overview/CTQ analytics, confirmation dialogs on `DELETE`, and resolving the 3-day/5-day, 8-day practical, and 6-day/15-day workflow specifications.

9. **What can be postponed until after the first release?**  
   Defect Management portal (if released as Phase 2 and temporarily hidden from `PortalSelectionPage`), `BarChartCard` visual refinements, dark mode, notification center, non-critical accessibility polish, and internal refactoring of large working components.

10. **Is the current frontend ready for backend integration and production testing?**  
    - **Ready for Production Deployment / UAT?** **NO — Hard Reject.** Deploying in its current state risks data corruption, XSS token theft, broken mobile usability, unscannable barcodes, and misleading synthetic dashboards.
    - **Ready for Active Backend Integration?** **PARTIALLY (Yes, with immediate P0 fixes).** The project has a solid TypeScript/Vite/Tailwind v4 foundation and a clean `src/services/` pattern already proven on `ManpowerRequirements` and `DojoRequirements`. Fixing the P0 security/data-loss bugs first will provide a safe baseline to systematically replace `mockData.ts` and `LmsDemoContext` across the remaining LMS and Manpower modules.

### Final Verdict: **NOT READY FOR PRODUCTION (41% Complete — Prototype / Early Integration Stage)**
