import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Popover from '@radix-ui/react-popover';
import {
  Bell,
  ChevronDown,
  LayoutGrid,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../../hooks/useAuth';
import type { BreadcrumbItem } from '../../types';
import { Badge } from '../ui/Badge';

interface NavbarProps {
  breadcrumbs?: BreadcrumbItem[];
  onToggleSidebar?: () => void;
  onOpenCommandPalette?: () => void;
}

export function Navbar(_props: NavbarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Signed out of DOJO 2.0');
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/70 bg-white/90 px-4 backdrop-blur-md sm:px-7">
      {/* Left: Hamburger Toggle + Clean Breadcrumb Trail (Matched to Screenshot) */}
      <div className="flex min-w-0 items-center gap-3.5">


        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-2 text-[13px]"
        >
        </nav>
      </div>

      {/* Right: Quick Search + Notification Bell + Clean Circular Avatar Dropdown */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">


        {/* Notifications Popover */}
        <Popover.Root>
          <Popover.Trigger asChild>
            <button
              type="button"
              aria-label="Notifications"
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-navy-900 transition-colors hover:bg-slate-100 focus:outline-none"
            >
              <Bell className="h-[19px] w-[19px]" strokeWidth={1.8} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-500 ring-2 ring-white" />
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              align="end"
              sideOffset={8}
              className="z-50 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl focus:outline-none"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="text-xs font-semibold text-navy-900">
                  Notifications
                </span>
                <Badge variant="default">Demo</Badge>
              </div>
              <div className="py-6 text-center">
                <p className="text-xs font-medium text-slate-700">
                  You&apos;re all caught up
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Training alerts and certification notices will appear here.
                </p>
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        {/* Circular Profile Avatar + Chevron Dropdown (Matched to Screenshot) */}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              aria-label="User profile menu"
              className="flex cursor-pointer items-center gap-1.5 rounded-full py-1 pl-1 pr-1.5 transition-colors hover:bg-slate-100 focus:outline-none"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200/80 text-slate-600 ring-1 ring-slate-200">
                <UserIcon className="h-4.5 w-4.5" />
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={8}
              className="z-50 w-64 rounded-2xl border border-slate-200 bg-white py-1.5 shadow-xl focus:outline-none"
            >
              <div className="border-b border-slate-100 px-3.5 py-2.5">
                <p className="text-xs font-semibold text-navy-900">
                  {user?.name}
                </p>
                <p className="text-[11px] text-slate-500">{user?.role}</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {user?.employeeId} · {user?.plant}
                </p>
              </div>

              <div className="p-1">
                <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-slate-500">
                  <UserIcon className="h-3.5 w-3.5 text-slate-400" />
                  <span className="truncate">{user?.email}</span>
                </div>

                <DropdownMenu.Item
                  onSelect={() => navigate('/portals')}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 outline-none hover:bg-slate-100 hover:text-navy-900 focus:bg-slate-100"
                >
                  <LayoutGrid className="h-3.5 w-3.5 text-slate-400" />
                  <span>Switch Portal</span>
                </DropdownMenu.Item>
              </div>

              <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />

              <div className="p-1">
                <DropdownMenu.Item
                  onSelect={handleLogout}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-red-600 outline-none hover:bg-red-50 focus:bg-red-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </DropdownMenu.Item>
              </div>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
