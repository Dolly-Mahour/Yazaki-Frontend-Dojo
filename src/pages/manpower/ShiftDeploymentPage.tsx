import { CalendarClock } from 'lucide-react';
import { ModulePlaceholder } from '../../components/common/ModulePlaceholder';

export function ShiftDeploymentPage() {
  return (
    <ModulePlaceholder
      title="Shift Deployment"
      description="Coordinate shift rosters, line balancing, relief operator coverage, and daily deployment sheets."
      portalName="Manpower Management"
      icon={CalendarClock}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'Manpower Portal', path: '/manpower/dashboard' },
        { label: 'Shift Deployment' },
      ]}
    />
  );
}
