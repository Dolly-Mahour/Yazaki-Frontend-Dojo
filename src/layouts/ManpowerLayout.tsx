import { PortalLayout } from '../components/layout/PortalLayout';
import { PORTALS } from '../config/navigation';

export function ManpowerLayout() {
  return <PortalLayout portal={PORTALS.manpower} />;
}
