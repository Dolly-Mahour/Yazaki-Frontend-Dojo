import { UserCheck } from 'lucide-react';
import { ModulePlaceholder } from '../../components/common/ModulePlaceholder';

export function WorkforceAvailabilityPage() {
  return (
    <ModulePlaceholder
      title="Workforce Availability"
      description="Monitor daily operator availability, absenteeism impact, and standby buffer workforce pools."
      portalName="Manpower Management"
      icon={UserCheck}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'Manpower Portal', path: '/manpower/dashboard' },
        { label: 'Workforce Availability' },
      ]}
    />
  );
}
