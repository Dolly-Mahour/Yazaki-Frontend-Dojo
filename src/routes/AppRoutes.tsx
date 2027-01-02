import { Navigate, Route, Routes } from 'react-router-dom';
import { DefectLayout } from '../layouts/DefectLayout';
import { LMSLayout } from '../layouts/LMSLayout';
import { ManpowerLayout } from '../layouts/ManpowerLayout';
import { LoginPage } from '../pages/auth/LoginPage';
import { CorrectiveActionsPage } from '../pages/defects/CorrectiveActionsPage';
import { DefectAnalysisPage } from '../pages/defects/DefectAnalysisPage';
import { DefectDashboardPage } from '../pages/defects/DefectDashboardPage';
import { DefectEntryPage } from '../pages/defects/DefectEntryPage';
import { DefectRecordsPage } from '../pages/defects/DefectRecordsPage';
import { DefectReportsPage } from '../pages/defects/DefectReportsPage';
import { AttendancePage } from '../pages/lms/Attendance/AttendancePage';
import { BatchEditTraineesPage } from '../pages/lms/Attendance/BatchEditTraineesPage';
import { BatchTraineesPage } from '../pages/lms/Attendance/BatchTraineesPage';
import { TraineeDetailPage } from '../pages/lms/Attendance/TraineeDetailPage';
import { CoursesAndPapersPage } from '../pages/lms/CoursesAndPapers/CoursesAndPapersPage';
import { EmployeeManagementPage } from '../pages/lms/EmployeeManagement/EmployeeManagementPage';
import { FeedbackPage } from '../pages/lms/Feedback/FeedbackPage';
import { PublicFeedbackFormPage } from '../pages/lms/Feedback/PublicFeedbackFormPage';
import { InitialTrainingPage } from '../pages/lms/InitialTraining/InitialTrainingPage';
import { MaterialProjectorPage } from '../pages/lms/InitialTraining/MaterialProjectorPage';
import { ProjectorDisplayPage } from '../pages/lms/InitialTraining/ProjectorDisplayPage';
import { InstructorAssignmentPage } from '../pages/lms/InstructorAssignment/InstructorAssignmentPage';
import { OjtTrainingPage } from '../pages/lms/OjtTraining/OjtTrainingPage';
import { OperatorAssignmentPage } from '../pages/lms/OperatorAssignment/OperatorAssignmentPage';
import { OverviewPage } from '../pages/lms/Overview/OverviewPage';
import { RegionalHierarchyPage } from '../pages/lms/RegionalHierarchy/RegionalHierarchyPage';
import { RolesPermissionsPage } from '../pages/lms/RolesPermissions/RolesPermissionsPage';
import { SkillManagementPage } from '../pages/lms/SkillManagement/SkillManagementPage';
import { UserManagementPage } from '../pages/lms/UserManagement/UserManagementPage';
import { CtqMonitoringPage } from '../pages/manpower/CtqMonitoringPage';
import { DojoRequirementsPage } from '../pages/manpower/DojoRequirementsPage';
import { ManpowerOverviewPage } from '../pages/manpower/ManpowerOverviewPage';
import { ManpowerRequirementsPage } from '../pages/manpower/ManpowerRequirementsPage';
import { NotFoundPage } from '../pages/NotFound';
import { PortalSelectionPage } from '../pages/portals/PortalSelectionPage';
import { ProtectedRoute } from './ProtectedRoute';

export function AppRoutes() {
  return (
    <Routes>
      {/* Default Redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/feedback" element={<PublicFeedbackFormPage />} />

      {/* Standalone Projector Display Routes (No Sidebar/Navbar, Public Classroom Display) */}
      <Route
        path="/lc/initial-training/projector"
        element={<ProjectorDisplayPage />}
      />
      <Route
        path="/lc/initial-training/material-projector"
        element={<MaterialProjectorPage />}
      />

      {/* Protected Application Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/portals" element={<PortalSelectionPage />} />

        {/* Learning Center (LC) Portal */}
        <Route path="/lc" element={<LMSLayout />}>
          <Route index element={<Navigate to="/lc/overview" replace />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route
            path="barcode"
            element={<AttendancePage key="barcode" mode="barcode" />}
          />
          <Route
            path="barcode/batch/:batchCode"
            element={<BatchTraineesPage />}
          />
          <Route
            path="barcode/batch/:batchCode/edit"
            element={<BatchEditTraineesPage />}
          />
          <Route
            path="initial-training"
            element={<Navigate to="/lc/foundation-training" replace />}
          />
          <Route
            path="foundation-training/*"
            element={<InitialTrainingPage />}
          />
          <Route path="ojt-training" element={<OjtTrainingPage />} />
          <Route path="courses-papers" element={<CoursesAndPapersPage />} />
          <Route
            path="regional-hierarchy/*"
            element={<RegionalHierarchyPage />}
          />
          <Route path="users" element={<UserManagementPage />} />
          <Route
            path="roles-permissions"
            element={<RolesPermissionsPage />}
          />
          <Route
            path="instructor-assignment"
            element={<InstructorAssignmentPage />}
          />
          <Route path="employees" element={<EmployeeManagementPage />} />
          <Route path="skill-management" element={<SkillManagementPage />} />
          <Route
            path="operator-assignment"
            element={<OperatorAssignmentPage />}
          />
          <Route path="feedback" element={<FeedbackPage />} />
        </Route>

        {/* Legacy /lms/* Redirect to /lc/overview */}
        <Route path="/lms/*" element={<Navigate to="/lc/overview" replace />} />

        {/* Manpower Management Portal */}
        <Route path="/manpower" element={<ManpowerLayout />}>
          <Route index element={<Navigate to="/manpower/overview" replace />} />
          <Route path="overview" element={<ManpowerOverviewPage />} />
          <Route
            path="attendance"
            element={<AttendancePage key="attendance" mode="attendance" />}
          />
          <Route
            path="attendance/trainee/:traineeId"
            element={<TraineeDetailPage />}
          />
          <Route
            path="dashboard"
            element={<Navigate to="/manpower/overview" replace />}
          />
          <Route path="requirements" element={<ManpowerRequirementsPage />} />
          <Route path="dojo-requirements" element={<DojoRequirementsPage />} />
          <Route path="critical-station-monitoring" element={<CtqMonitoringPage />} />
        </Route>

        {/* Defect Management Portal */}
        <Route path="/defects" element={<DefectLayout />}>
          <Route index element={<Navigate to="/defects/dashboard" replace />} />
          <Route path="dashboard" element={<DefectDashboardPage />} />
          <Route path="entry" element={<DefectEntryPage />} />
          <Route path="records" element={<DefectRecordsPage />} />
          <Route path="analysis" element={<DefectAnalysisPage />} />
          <Route path="corrective-actions" element={<CorrectiveActionsPage />} />
          <Route path="reports" element={<DefectReportsPage />} />
        </Route>
      </Route>

      {/* 404 Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
