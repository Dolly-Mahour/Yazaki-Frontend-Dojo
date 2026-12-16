import { ArrowLeft, FileQuestion } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/common/BrandLogo';
import { Button } from '../components/ui/Button';
import { useAuth } from '../hooks/useAuth';

export function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="dojo-canvas-bg relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="dojo-card mb-8 rounded-2xl px-5 py-3">
        <BrandLogo size="md" />
      </div>

      <div className="dojo-card w-full max-w-md rounded-2xl p-8 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-brand-600">
          <FileQuestion className="h-7 w-7" />
        </div>

        <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
          Error 404
        </p>
        <h1 className="mt-1.5 text-xl font-bold text-navy-900">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          The page you are looking for does not exist or has been moved within
          DOJO 2.0.
        </p>

        <div className="mt-6 flex justify-center">
          <Button
            variant="primary"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() =>
              navigate(isAuthenticated ? '/portals' : '/login', {
                replace: true,
              })
            }
          >
            {isAuthenticated ? 'Back to Portals' : 'Back to Login'}
          </Button>
        </div>
      </div>
    </div>
  );
}
