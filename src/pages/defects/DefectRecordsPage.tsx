import { ShieldAlert } from 'lucide-react';
import { ModulePlaceholder } from '../../components/common/ModulePlaceholder';

export function DefectRecordsPage() {
  return (
    <ModulePlaceholder
      title="Defect Records"
      description="Browse, filter, and review logged manufacturing defect entries across lines, shifts, and operators."
      portalName="Defect Management"
      icon={ShieldAlert}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'Defect Portal', path: '/defects/dashboard' },
        { label: 'Defect Records' },
      ]}
    />
  );
}
