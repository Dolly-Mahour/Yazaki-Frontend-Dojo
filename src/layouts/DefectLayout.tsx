import { PortalLayout } from '../components/layout/PortalLayout';
import { PORTALS } from '../config/navigation';

export function DefectLayout() {
  return <PortalLayout portal={PORTALS.defects} />;
}
