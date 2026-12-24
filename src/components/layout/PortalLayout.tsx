import { motion } from 'framer-motion';
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { findNavItemByPath } from '../../config/navigation';
import type { BreadcrumbItem, PortalConfig } from '../../types';
import { CommandPalette } from '../common/CommandPalette';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

interface PortalLayoutProps {
  portal: PortalConfig;
}

export function PortalLayout({ portal }: PortalLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const location = useLocation();

  const isCompactDashboard =
    location.pathname === '/manpower/overview' ||
    location.pathname === '/manpower/critical-station-monitoring';

  const activeNav = findNavItemByPath(portal.id, location.pathname);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'DOJO 2.0', path: '/portals' },
    { label: portal.shortName, path: portal.defaultPath },
    ...(activeNav ? [{ label: activeNav.label }] : []),
  ];

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      setSidebarCollapsed((prev) => !prev);
    }
  };

  return (
    <div className="dojo-canvas-bg relative flex min-h-screen w-full overflow-x-clip">
      {/* Subtle Bottom-Right Dot Grid Accent (Matched to Screenshot) */}
      <div
        aria-hidden="true"
        className="dojo-dot-accent pointer-events-none fixed bottom-2 right-3 z-0 h-20 w-36 opacity-60"
      />

      <Sidebar
        portal={portal}
        collapsed={sidebarCollapsed}
        onToggleSidebar={handleToggleSidebar}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <Navbar
          breadcrumbs={breadcrumbs}
          onToggleSidebar={handleToggleSidebar}
          onOpenCommandPalette={() => setCommandOpen(true)}
        />

        <main
          className={
            isCompactDashboard
              ? 'flex flex-1 flex-col px-4 py-3 sm:px-5 lg:px-6'
              : 'flex flex-1 flex-col px-4 py-5 sm:px-6 lg:px-7 xl:px-8'
          }
        >
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="flex w-full flex-1 flex-col"
          >
            <Outlet />
          </motion.div>
        </main>

        <footer
          className={
            isCompactDashboard
              ? 'border-t border-slate-200/60 bg-white/40 px-4 py-2 sm:px-5 lg:px-6'
              : 'border-t border-slate-200/60 bg-white/40 px-4 py-3 sm:px-6 lg:px-7 xl:px-8'
          }
        >
          <div className="flex w-full flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>
              YAZAKI CORPORATION &nbsp;© {new Date().getFullYear()} &nbsp;•&nbsp;
              Enterprise Operating System (Demo)
            </span>
          </div>
        </footer>
      </div>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}
