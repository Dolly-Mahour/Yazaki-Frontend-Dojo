import { FileText } from 'lucide-react';
import { ModulePlaceholder } from '../../../components/common/ModulePlaceholder';

export function ReportsAuditPage() {
  return (
    <ModulePlaceholder
      title="Reports & Audit"
      description="Generate training compliance reports, audit trails, certification logs, and exportable summaries."
      portalName="Learning Management System"
      icon={FileText}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'LMS Portal', path: '/lms/overview' },
        { label: 'Reports & Audit' },
      ]}
    />
  );
}
