import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, LayoutGrid, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PORTAL_LIST } from '../../config/navigation';
import { cn } from '../../utils/cn';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenChange(!open);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) {
      setQuery('');
    }
  }, [open]);

  const filteredPortals = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PORTAL_LIST;

    return PORTAL_LIST.map((portal) => ({
      ...portal,
      navItems: portal.navItems.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          portal.name.toLowerCase().includes(q)
      ),
    })).filter((portal) => portal.navItems.length > 0);
  }, [query]);

  const handleSelect = (path: string) => {
    onOpenChange(false);
    navigate(path);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/50 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-[12%] z-50 w-[92vw] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none">
          <Dialog.Title className="sr-only">
            Quick Navigation Search
          </Dialog.Title>
          <Dialog.Description className="sr-only">
            Search and jump to any DOJO 2.0 portal or module.
          </Dialog.Description>

          {/* Search Header */}
          <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5">
            <Search className="h-4.5 w-4.5 shrink-0 text-slate-400" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump to any portal or module (e.g. Attendance, Shift, Defect)..."
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close search"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Results */}
          <div className="max-h-[60vh] overflow-y-auto p-2.5">
            {/* Portal Home Shortcut */}
            {!query.trim() && (
              <div className="mb-2">
                <button
                  type="button"
                  onClick={() => handleSelect('/portals')}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-slate-100"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                      <LayoutGrid className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium text-navy-900">
                        Portal Selection Home
                      </p>
                      <p className="text-xs text-slate-500">
                        Switch between LMS, Manpower, and Defect Management
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </button>
              </div>
            )}

            {filteredPortals.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                No matching modules found for &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPortals.map((portal) => (
                  <div key={portal.id}>
                    <p className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {portal.name}
                    </p>
                    <div className="space-y-0.5">
                      {portal.navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelect(item.path)}
                            className={cn(
                              'group flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left transition-colors hover:bg-slate-100'
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <Icon className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-brand-600" />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-slate-800 group-hover:text-navy-900">
                                  {item.label}
                                </p>
                                <p className="truncate text-xs text-slate-500">
                                  {item.description}
                                </p>
                              </div>
                            </div>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-600" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Hint */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
            <span>Select a module to navigate directly</span>
            <span>
              Press <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px]">Esc</kbd> to close
            </span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
