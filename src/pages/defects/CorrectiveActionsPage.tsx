import { Wrench } from 'lucide-react';
import { ModulePlaceholder } from '../../components/common/ModulePlaceholder';

export function CorrectiveActionsPage() {
  return (
    <ModulePlaceholder
      title="Corrective Actions"
      description="Track containment plans, corrective and preventive actions (CAPA), and retraining triggers."
      portalName="Defect Management"
      icon={Wrench}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'Defect Portal', path: '/defects/dashboard' },
        { label: 'Corrective Actions' },
      ]}
    />
  );
}
