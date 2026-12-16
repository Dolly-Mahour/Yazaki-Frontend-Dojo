import { UsersRound } from 'lucide-react';
import { ModulePlaceholder } from '../../../components/common/ModulePlaceholder';

export function BatchManagementPage() {
  return (
    <ModulePlaceholder
      title="Batch & Trainee Management"
      description="Create induction batches, register trainees, manage onboarding schedules, and track batch progression."
      portalName="Learning Management System"
      icon={UsersRound}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'LMS Portal', path: '/lms/overview' },
        { label: 'Batch & Trainee Management' },
      ]}
    />
  );
}
