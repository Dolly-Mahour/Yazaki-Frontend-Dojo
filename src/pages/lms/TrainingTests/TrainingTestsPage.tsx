import { BookOpen } from 'lucide-react';
import { ModulePlaceholder } from '../../../components/common/ModulePlaceholder';

export function TrainingTestsPage() {
  return (
    <ModulePlaceholder
      title="Training & Test Management"
      description="Manage classroom modules, practical evaluations, question banks, and trainee assessment scores."
      portalName="Learning Management System"
      icon={BookOpen}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'LMS Portal', path: '/lms/overview' },
        { label: 'Training & Test Management' },
      ]}
    />
  );
}
