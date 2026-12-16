import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Check,
  ChevronRight,
  ChevronsUpDown,
  LayoutGrid,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { Fragment } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PORTAL_LIST } from '../../config/navigation';
import { useAuth } from '../../hooks/useAuth';
import type { PortalConfig } from '../../types';
import { cn } from '../../utils/cn';
import { BrandLogo } from '../common/BrandLogo';
import { Tooltip } from '../ui/Tooltip';

interface SidebarProps {
  portal: PortalConfig;
  collapsed: boolean;
  onToggleSidebar: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  portal,
  collapsed,
  onToggleSidebar,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const PortalIcon = portal.icon;

  const handleLogout = () => {
    logout();
    toast.success('Signed out of DOJO 2.0');
    navigate('/login', { replace: true });
  };

  const handlePortalSwitch = (target: PortalConfig) => {
    onCloseMobile();
    if (target.id !== portal.id) {
      toast.info(`Switched to ${target.name}`);
      navigate(target.defaultPath);
    }
  };

  const renderSidebarContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <div className="relative flex h-full flex-col overflow-hidden bg-white text-slate-700 select-none">
        {/* Top White Brand Header + Right-Aligned Toggle Button */}
        <div
          className={cn(
            'relative flex h-16 shrink-0 items-center border-b border-slate-100 bg-white',
            isCompact ? 'justify-center px-2' : 'justify-between px-4'
          )}
        >
          {isCompact ? (
            <Tooltip content="Expand sidebar" side="right">
              <button
                type="button"
                onClick={onToggleSidebar}
                aria-label="Toggle navigation sidebar"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-navy-900 transition-colors hover:bg-slate-100"
              >
                <Menu className="h-5 w-5" strokeWidth={2} />
              </button>
            </Tooltip>
          ) : (
            <>
              <Link
                to="/portals"
                onClick={onCloseMobile}
                title="Return to Portal Selection"
                className="flex min-w-0 items-center focus:outline-none"
              >
                <BrandLogo size="sm" />
              </Link>

              {isMobileDrawer ? (
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              ) : (
                <Tooltip content="Collapse sidebar" side="right">
                  <button
                    type="button"
                    onClick={onToggleSidebar}
                    aria-label="Toggle navigation sidebar"
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-navy-900 transition-colors hover:bg-slate-100"
                  >
                    <Menu className="h-5 w-5" strokeWidth={2} />
                  </button>
                </Tooltip>
              )}
            </>
          )}
        </div>

        {/* Compact Brand Badge when Collapsed + Portal Switcher Dropdown */}
        <div
          className={cn(
            'px-3 pt-3 pb-1',
            isCompact && 'flex flex-col items-center gap-2.5 px-2'
          )}
        >
          {isCompact && (
            <Tooltip content="Return to Portal Selection" side="right">
              <Link
                to="/portals"
                onClick={onCloseMobile}
                className="focus:outline-none"
              >
                <BrandLogo compact />
              </Link>
            </Tooltip>
          )}

          <DropdownMenu.Root>
            <Tooltip
              content={`Switch Portal (${portal.name})`}
              disabled={!isCompact}
            >
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  className={cn(
                    'flex cursor-pointer items-center rounded-xl border border-slate-200/90 bg-slate-50/90 text-left transition-colors hover:border-slate-300 hover:bg-slate-100 focus:outline-none',
                    isCompact
                      ? 'h-10 w-10 justify-center p-0'
                      : 'w-full justify-between gap-2 px-3 py-2'
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <PortalIcon className="h-4 w-4 shrink-0 text-brand-600" />
                    {!isCompact && (
                      <span className="truncate text-xs font-semibold text-navy-900">
                        {portal.shortName}
                      </span>
                    )}
                  </div>
                  {!isCompact && (
                    <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  )}
                </button>
              </DropdownMenu.Trigger>
            </Tooltip>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                side={isCompact ? 'right' : 'bottom'}
                align="start"
                sideOffset={8}
                className="z-50 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
              >
                <DropdownMenu.Label className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Switch Portal
                </DropdownMenu.Label>
                {PORTAL_LIST.map((item) => {
                  const Icon = item.icon;
                  const isCurrent = item.id === portal.id;
                  return (
                    <DropdownMenu.Item
                      key={item.id}
                      onSelect={() => handlePortalSwitch(item)}
                      className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 outline-none transition-colors hover:bg-slate-100 focus:bg-slate-100"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={cn(
                            'flex h-7 w-7 items-center justify-center rounded-lg',
                            isCurrent
                              ? 'bg-red-50 text-brand-600'
                              : 'bg-slate-100 text-slate-600'
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <p className="font-semibold text-navy-900">
                            {item.shortName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {item.navItems.length} modules
                          </p>
                        </div>
                      </div>
                      {isCurrent && (
                        <Check className="h-4 w-4 text-brand-600" />
                      )}
                    </DropdownMenu.Item>
                  );
                })}
                <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />
                <DropdownMenu.Item
                  onSelect={() => {
                    onCloseMobile();
                    navigate('/portals');
                  }}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 outline-none hover:bg-slate-100 hover:text-navy-900 focus:bg-slate-100"
                >
                  <LayoutGrid className="h-3.5 w-3.5 text-slate-400" />
                  <span>All Portals</span>
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>

        {/* Navigation Menu */}
        <nav
          aria-label={`${portal.name} navigation`}
          className={cn(
            'flex-1 space-y-1.5 overflow-y-auto py-3',
            isCompact ? 'flex flex-col items-center px-2' : 'px-3'
          )}
        >
          {portal.navItems.map((item, idx) => {
            const ItemIcon = item.icon;
            const showDividerAfter = idx === 2 && portal.navItems.length > 5;

            return (
              <Fragment key={item.id}>
                <Tooltip content={item.label} disabled={!isCompact}>
                  <NavLink
                    to={item.path}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      cn(
                        'group relative flex items-center rounded-xl text-[13px] font-medium transition-all duration-150',
                        isCompact
                          ? 'h-10 w-10 justify-center p-0'
                          : 'w-full justify-between gap-2.5 px-3.5 py-2.5',
                        isActive
                          ? 'bg-gradient-to-r from-[#344052] via-[#151d28] to-[#020408] text-white shadow-[0_8px_18px_-6px_rgba(2,4,8,0.45)]'
                          : 'text-slate-600 hover:bg-slate-100/90 hover:text-navy-900'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className="flex min-w-0 items-center gap-3">
                          <ItemIcon
                            className={cn(
                              'h-[18px] w-[18px] shrink-0 transition-colors',
                              isActive
                                ? 'text-white'
                                : 'text-slate-400 group-hover:text-navy-900'
                            )}
                            strokeWidth={1.85}
                          />
                          {!isCompact && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </div>
                        {!isCompact && isActive && (
                          <ChevronRight className="h-4 w-4 shrink-0 text-white/85" />
                        )}
                      </>
                    )}
                  </NavLink>
                </Tooltip>

                {showDividerAfter && (
                  <div
                    className={cn(
                      'my-2 border-t border-slate-100',
                      isCompact ? 'w-8' : 'w-full'
                    )}
                  />
                )}
              </Fragment>
            );
          })}
        </nav>

        {/* Sign Out Action */}
        <div
          className={cn(
            'mt-auto border-t border-slate-100 p-3',
            isCompact && 'flex justify-center px-2'
          )}
        >
          <Tooltip content="Sign Out" disabled={!isCompact}>
            <button
              type="button"
              onClick={handleLogout}
              className={cn(
                'flex cursor-pointer items-center rounded-xl text-[13px] font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600',
                isCompact
                  ? 'h-10 w-10 justify-center p-0'
                  : 'w-full gap-3 px-3.5 py-2.5'
              )}
            >
              <LogOut className="h-[18px] w-[18px] shrink-0" />
              {!isCompact && <span>Sign Out</span>}
            </button>
          </Tooltip>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 border-r border-slate-200/80 bg-white transition-all duration-200 lg:block shadow-[4px_0_24px_-12px_rgba(14,26,53,0.08)]',
          collapsed ? 'w-[76px]' : 'w-[252px]'
        )}
      >
        <div className="sticky top-0 h-screen">
          {renderSidebarContent(false)}
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-68 max-w-[85vw] bg-white shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
