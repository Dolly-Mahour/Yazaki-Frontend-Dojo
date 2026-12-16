import { PortalLayout } from '../components/layout/PortalLayout';
import { PORTALS } from '../config/navigation';
import { LmsDemoProvider } from '../pages/lms/shared/LmsDemoContext';

export function LMSLayout() {
  return (
    <LmsDemoProvider>
      <PortalLayout portal={PORTALS.lms} />
    </LmsDemoProvider>
  );
}
