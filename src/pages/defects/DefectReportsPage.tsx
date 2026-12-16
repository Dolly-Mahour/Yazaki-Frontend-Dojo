import { ClipboardCheck } from 'lucide-react';
import { ModulePlaceholder } from '../../components/common/ModulePlaceholder';

export function DefectReportsPage() {
  return (
    <ModulePlaceholder
      title="Reports & Analytics"
      description="Export quality performance reports, defect trend summaries, and corrective action closure metrics."
      portalName="Defect Management"
      icon={ClipboardCheck}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'Defect Portal', path: '/defects/dashboard' },
        { label: 'Reports & Analytics' },
      ]}
    />
  );
}
