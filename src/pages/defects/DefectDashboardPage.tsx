import { LayoutDashboard } from 'lucide-react';
import { ModulePlaceholder } from '../../components/common/ModulePlaceholder';

export function DefectDashboardPage() {
  return (
    <ModulePlaceholder
      title="Defect Dashboard"
      description="Executive summary of manufacturing defect rates, critical quality alerts, and line PPM trends."
      portalName="Defect Management"
      icon={LayoutDashboard}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'Defect Portal', path: '/defects/dashboard' },
        { label: 'Defect Dashboard' },
      ]}
    />
  );
}
