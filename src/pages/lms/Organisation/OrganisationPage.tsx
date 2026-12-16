import { Building2 } from 'lucide-react';
import { ModulePlaceholder } from '../../../components/common/ModulePlaceholder';

export function OrganisationPage() {
  return (
    <ModulePlaceholder
      title="Organisation & Masters"
      description="Configure plants, departments, production lines, stations, designations, and master training parameters."
      portalName="Learning Management System"
      icon={Building2}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'LMS Portal', path: '/lms/overview' },
        { label: 'Organisation & Masters' },
      ]}
    />
  );
}
