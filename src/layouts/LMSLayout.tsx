import { PortalLayout } from '../components/layout/PortalLayout';
import { PORTALS } from '../config/navigation';

export function LMSLayout() {
  return <PortalLayout portal={PORTALS.lms} />;
}
