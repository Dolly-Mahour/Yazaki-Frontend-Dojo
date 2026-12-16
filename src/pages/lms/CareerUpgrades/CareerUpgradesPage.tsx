import { TrendingUp } from 'lucide-react';
import { ModulePlaceholder } from '../../../components/common/ModulePlaceholder';

export function CareerUpgradesPage() {
  return (
    <ModulePlaceholder
      title="Career & Upgrades"
      description="Plan skill level upgrades, re-certification workflows, and structured career progression pathways."
      portalName="Learning Management System"
      icon={TrendingUp}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'LMS Portal', path: '/lms/overview' },
        { label: 'Career & Upgrades' },
      ]}
    />
  );
}
