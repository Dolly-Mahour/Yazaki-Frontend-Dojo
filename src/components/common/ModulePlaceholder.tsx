import type { LucideIcon } from 'lucide-react';
import { Clock, Layers, LayoutGrid } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { BreadcrumbItem } from '../../types';
import { PageHeader } from '../layout/PageHeader';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface ModulePlaceholderProps {
  title: string;
  description: string;
  portalName: string;
  breadcrumbs: BreadcrumbItem[];
  icon?: LucideIcon;
}

export function ModulePlaceholder({
  title,
  description,
  portalName,
  breadcrumbs,
  icon: Icon = Layers,
}: ModulePlaceholderProps) {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        breadcrumbs={breadcrumbs}
        actions={
          <Badge variant="outline" className="gap-1.5 py-1 shadow-2xs">
            <Clock className="h-3 w-3 text-brand-600" />
            Under Development
          </Badge>
        }
      />

      <div className="dojo-card relative overflow-hidden rounded-2xl p-8 sm:p-12">
        {/* Soft pastel corner glow matching screenshot cards */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-blue-100/50 blur-2xl"
        />

        <div className="relative mx-auto flex max-w-md flex-col items-center py-6 text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-brand-600 shadow-xs">
            <Icon className="h-7 w-7" strokeWidth={1.85} />
          </div>

          <Badge variant="brand" className="mb-3">
            {portalName}
          </Badge>

          <h2 className="text-lg font-bold text-navy-900">{title}</h2>

          <p className="mt-2 text-sm font-medium text-slate-700">
            This module is under development.
          </p>

          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            {description}
          </p>

          <div className="mt-7 flex items-center gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<LayoutGrid className="h-3.5 w-3.5" />}
              onClick={() => navigate('/portals')}
            >
              Switch Portal
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
