import { Award } from 'lucide-react';
import { ModulePlaceholder } from '../../../components/common/ModulePlaceholder';

export function EmployeeSkillsPage() {
  return (
    <ModulePlaceholder
      title="Employee & Skill Management"
      description="Maintain operator skill matrices, station certifications, multi-skilling records, and proficiency levels."
      portalName="Learning Management System"
      icon={Award}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'LMS Portal', path: '/lms/overview' },
        { label: 'Employee & Skill Management' },
      ]}
    />
  );
}
