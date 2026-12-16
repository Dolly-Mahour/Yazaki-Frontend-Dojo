import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Popover from '@radix-ui/react-popover';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  ChevronDown,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { BrandLogo } from '../../components/common/BrandLogo';
import { CommandPalette } from '../../components/common/CommandPalette';
import { YazakiWaveBackground } from '../../components/common/YazakiWaveBackground';
import { Badge } from '../../components/ui/Badge';
import { PORTAL_LIST } from '../../config/navigation';
import { useAuth } from '../../hooks/useAuth';
import type { PortalId } from '../../types';
import { cn } from '../../utils/cn';

const PORTAL_CARD_STYLES: Record<
  PortalId,
  {
    iconBg: string;
    iconColor: string;
    pillClass: string;
    glowBg: string;
    buttonClass: string;
  }
> = {
  lms: {
    iconBg: 'bg-red-50',
    iconColor: 'text-[#d1151a]',
    pillClass: 'bg-red-50 text-[#b11116]',
    glowBg: 'from-red-100/75',
    buttonClass:
      'bg-[#d1151a] text-white hover:bg-[#b11116] shadow-[0_8px_20px_-6px_rgba(209,21,26,0.45)]',
  },
  manpower: {
    iconBg: 'bg-[#0e1a35]/[0.08]',
    iconColor: 'text-[#0e1a35]',
    pillClass: 'bg-[#0e1a35]/[0.08] text-[#0e1a35]',
    glowBg: 'from-slate-200/80',
    buttonClass:
      'bg-[#0e1a35] text-white hover:bg-[#17284d] shadow-[0_8px_20px_-6px_rgba(14,26,53,0.4)]',
  },
  defects: {
    iconBg: 'bg-[#0e1a35]/[0.08]',
    iconColor: 'text-[#0e1a35]',
    pillClass: 'bg-[#0e1a35]/[0.08] text-[#0e1a35]',
    glowBg: 'from-slate-200/80',
    buttonClass:
      'bg-[#0e1a35] text-white hover:bg-[#17284d] shadow-[0_8px_20px_-6px_rgba(14,26,53,0.4)]',
  },
};

export function PortalSelectionPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [commandOpen, setCommandOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Signed out of DOJO 2.0');
    navigate('/login', { replace: true });
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <YazakiWaveBackground />

      {/* Airy Top Navigation Bar (Matched to Screenshot) */}
      <header className="relative z-20 mx-auto flex h-20 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Clean Brand Pill */}
        <div className="inline-flex items-center rounded-full bg-white/80 px-4 py-2 shadow-[0_4px_16px_-6px_rgba(14,26,53,0.08)] backdrop-blur-sm">
          <BrandLogo size="sm" />
        </div>

        {/* Right: Quick Jump Pill + Notification Bell + Circular Avatar Dropdown */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">




          {/* Notifications Popover */}
          <Popover.Root>
            <Popover.Trigger asChild>
              <button
                type="button"
                aria-label="Notifications"
                className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-navy-900 transition-colors hover:bg-white/80 focus:outline-none"
              >
                <Bell className="h-[19px] w-[19px]" strokeWidth={1.85} />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-600 ring-2 ring-white" />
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
                    Plant notifications and training alerts will appear here.
                  </p>
                </div>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>

          {/* Profile Avatar Dropdown */}
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                aria-label="User profile menu"
                className="flex cursor-pointer items-center gap-1.5 rounded-full py-1 pl-1 pr-1.5 transition-colors hover:bg-white/80 focus:outline-none"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200/80 text-navy-900 ring-1 ring-white">
                  <UserIcon className="h-4.5 w-4.5" />
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-600" />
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
                    {user?.name ?? 'Demo User'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {user?.role ?? 'DOJO Training Manager'}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {user?.employeeId} · {user?.plant}
                  </p>
                </div>

                <div className="p-1">
                  <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-slate-500">
                    <UserIcon className="h-3.5 w-3.5 text-slate-400" />
                    <span className="truncate">{user?.email}</span>
                  </div>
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

      {/* Main Portal Selection Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Block (Matched to Screenshot) */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="mb-8 max-w-2xl"
        >
          {/* <div className="mb-3 h-[2.5px] w-7 rounded-full bg-brand-600" />

          <div className="inline-flex items-center gap-1.5 rounded-full bg-red-50/95 px-3 py-1 text-xs font-semibold text-[#b91c1c] ring-1 ring-red-100">
            <Factory className="h-3.5 w-3.5 text-brand-600" />
            <span>{user?.plant ?? 'Plant 01 — Harness Assembly'}</span>
          </div> */}

          {/* <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-[34px]">
            Welcome to <span className="text-[#d1151a]">DOJO 2.0</span>
          </h1>
          <p className="mt-1.5 text-sm font-medium text-slate-500 sm:text-[15px]">
            Select a portal to continue.
          </p> */}
        </motion.div>

        {/* Three Portal Cards (Matched to Screenshot) */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PORTAL_LIST.map((portal, index) => {
            const Icon = portal.icon;
            const style = PORTAL_CARD_STYLES[portal.id];

            return (
              <motion.div
                key={portal.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: index * 0.06,
                  ease: 'easeOut',
                }}
                className="h-full"
              >
                <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[24px] border border-white/90 bg-white p-6 shadow-[0_16px_40px_-14px_rgba(14,26,53,0.11),0_2px_8px_-2px_rgba(14,26,53,0.04)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_22px_48px_-14px_rgba(14,26,53,0.16)] sm:p-7">
                  {/* Soft Pastel Bottom-Right Radial Glow */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      'pointer-events-none absolute -bottom-10 -right-10 h-44 w-52 rounded-full bg-gradient-to-tl to-transparent opacity-85 blur-2xl transition-opacity group-hover:opacity-100',
                      style.glowBg
                    )}
                  />

                  <div className="relative z-10">
                    {/* Top Row: Pastel Circle Icon + Matching Module Count Pill */}
                    <div className="flex items-center justify-between">
                      <div
                        className={cn(
                          'flex h-14 w-14 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105',
                          style.iconBg,
                          style.iconColor
                        )}
                      >
                        <Icon className="h-6 w-6" strokeWidth={1.9} />
                      </div>

                      <span
                        className={cn(
                          'rounded-full px-3 py-1 text-xs font-semibold',
                          style.pillClass
                        )}
                      >
                        {portal.navItems.length} Modules
                      </span>
                    </div>

                    <h2 className="mt-5 text-[19px] font-bold tracking-tight text-navy-900">
                      {portal.cardTitle}
                    </h2>
                  </div>

                  {/* Bottom CTA Button */}
                  <div className="relative z-10 mt-7">
                    <button
                      type="button"
                      onClick={() => navigate(portal.defaultPath)}
                      className={cn(
                        'flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all duration-150 active:scale-[0.99]',
                        style.buttonClass
                      )}
                    >
                      <span>{portal.buttonLabel}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </main>

      <div className="h-6 shrink-0" />

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}
