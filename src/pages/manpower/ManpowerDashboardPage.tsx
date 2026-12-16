import { LayoutDashboard } from 'lucide-react';
import { ModulePlaceholder } from '../../components/common/ModulePlaceholder';

export function ManpowerDashboardPage() {
  return (
    <ModulePlaceholder
      title="Manpower Dashboard"
      description="Real-time overview of plant headcount, shift coverage, line readiness, and staffing gaps."
      portalName="Manpower Management"
      icon={LayoutDashboard}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'Manpower Portal', path: '/manpower/dashboard' },
        { label: 'Manpower Dashboard' },
      ]}
    />
  );
}
