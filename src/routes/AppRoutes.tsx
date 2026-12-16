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
import { EmployeeManagementPage } from '../pages/lms/EmployeeManagement/EmployeeManagementPage';
import { InitialTrainingPage } from '../pages/lms/InitialTraining/InitialTrainingPage';
import { ProjectorDisplayPage } from '../pages/lms/InitialTraining/ProjectorDisplayPage';
import { OverviewPage } from '../pages/lms/Overview/OverviewPage';
import { RegionalHierarchyPage } from '../pages/lms/RegionalHierarchy/RegionalHierarchyPage';
import { RolesPermissionsPage } from '../pages/lms/RolesPermissions/RolesPermissionsPage';
import { SkillManagementPage } from '../pages/lms/SkillManagement/SkillManagementPage';
import { UserManagementPage } from '../pages/lms/UserManagement/UserManagementPage';
import { EmployeeAllocationPage } from '../pages/manpower/EmployeeAllocationPage';
import { ManpowerDashboardPage } from '../pages/manpower/ManpowerDashboardPage';
import { ManpowerReportsPage } from '../pages/manpower/ManpowerReportsPage';
import { ManpowerRequirementsPage } from '../pages/manpower/ManpowerRequirementsPage';
import { ShiftDeploymentPage } from '../pages/manpower/ShiftDeploymentPage';
import { WorkforceAvailabilityPage } from '../pages/manpower/WorkforceAvailabilityPage';
import { NotFoundPage } from '../pages/NotFound';
import { PortalSelectionPage } from '../pages/portals/PortalSelectionPage';
import { ProtectedRoute } from './ProtectedRoute';

export function AppRoutes() {
  return (
    <Routes>
      {/* Default Redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Public Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Application Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/portals" element={<PortalSelectionPage />} />

        {/* Standalone Projector Display Route (No Sidebar/Navbar) */}
        <Route
          path="/lms/initial-training/projector"
          element={<ProjectorDisplayPage />}
        />

        {/* LMS Portal */}
        <Route path="/lms" element={<LMSLayout />}>
          <Route index element={<Navigate to="/lms/overview" replace />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="initial-training" element={<InitialTrainingPage />} />
          <Route
            path="regional-hierarchy/*"
            element={<RegionalHierarchyPage />}
          />
          <Route path="users" element={<UserManagementPage />} />
          <Route
            path="roles-permissions"
            element={<RolesPermissionsPage />}
          />
          <Route path="employees" element={<EmployeeManagementPage />} />
          <Route path="skill-management" element={<SkillManagementPage />} />
        </Route>

        {/* Manpower Management Portal */}
        <Route path="/manpower" element={<ManpowerLayout />}>
          <Route index element={<Navigate to="/manpower/dashboard" replace />} />
          <Route path="dashboard" element={<ManpowerDashboardPage />} />
          <Route path="requirements" element={<ManpowerRequirementsPage />} />
          <Route path="allocation" element={<EmployeeAllocationPage />} />
          <Route path="shift-deployment" element={<ShiftDeploymentPage />} />
          <Route path="workforce" element={<WorkforceAvailabilityPage />} />
          <Route path="reports" element={<ManpowerReportsPage />} />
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
