import { FolderOpen } from 'lucide-react';
import { ModulePlaceholder } from '../../../components/common/ModulePlaceholder';

export function DocumentLibraryPage() {
  return (
    <ModulePlaceholder
      title="Document Library"
      description="Store and manage SOPs, work instructions, DOJO training manuals, and version-controlled guidelines."
      portalName="Learning Management System"
      icon={FolderOpen}
      breadcrumbs={[
        { label: 'DOJO 2.0', path: '/portals' },
        { label: 'LMS Portal', path: '/lms/overview' },
        { label: 'Document Library' },
      ]}
    />
  );
}
