import { ClipboardList } from 'lucide-react';
import { ModulePlaceholder } from '../../components/common/ModulePlaceholder';

export function ManpowerRequirementsPage() {
  return (
    <ModulePlaceholder
      title="Manpower Requirements"
      description="Define station-wise headcount plans, skill-grade requirements, and production line staffing targets."
      portalName="Manpower Management"
      icon={ClipboardList}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'Manpower Portal', path: '/manpower/dashboard' },
        { label: 'Manpower Requirements' },
      ]}
    />
  );
}
