import { FileSpreadsheet } from 'lucide-react';
import { ModulePlaceholder } from '../../components/common/ModulePlaceholder';

export function DefectEntryPage() {
  return (
    <ModulePlaceholder
      title="Defect Entry & Import"
      description="Log production defects by station and shift, or stage structured quality data imports."
      portalName="Defect Management"
      icon={FileSpreadsheet}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'Defect Portal', path: '/defects/dashboard' },
        { label: 'Defect Entry & Import' },
      ]}
    />
  );
}
