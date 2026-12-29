import { motion } from 'framer-motion';
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import yazakiLogo from '../../assets/yazaki-logo.png';
import { YazakiWaveBackground } from '../../components/common/YazakiWaveBackground';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../utils/cn';

interface LocationState {
  from?: { pathname: string };
}

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/portals" replace />;
  }

  const handleForgotPassword = () => {
    toast.info('Password recovery is managed by Plant IT Administration.', {
      description: 'For this demo, click Sign In to Workspace to continue.',
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!identifier.trim() || !password.trim()) {
      setError('Please enter your Email / Employee ID and Password.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      await login(identifier, password, rememberMe);
      toast.success('Signed in to DOJO 2.0', {
        description: 'Select a portal to continue.',
      });

      const targetPath = state?.from?.pathname;
      if (targetPath && targetPath !== '/login') {
        navigate(targetPath, { replace: true });
      } else {
        navigate('/portals', { replace: true });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden px-4 py-8 sm:px-6 sm:py-10">
      {/* Unified Luminous Crimson-to-Blush Corner Waves (Matched to Portals Image) */}
      <YazakiWaveBackground />

      {/* Top Spacer for Vertical Centering */}
      <div className="h-2 shrink-0" />

      {/* Center Logo + Floating Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="relative z-10 flex w-full max-w-[445px] flex-col items-center"
      >


        {/* White Floating Card with Top-Left & Bottom-Right Crimson Ribbon Accents */}
        <div className="relative w-full overflow-hidden rounded-[26px] border border-white/90 bg-white px-7 py-8 shadow-[0_24px_60px_-15px_rgba(14,26,53,0.16),0_4px_16px_-4px_rgba(14,26,53,0.06)] sm:px-9 sm:py-9">
          {/* Card Top-Left Crimson Ribbon Corner Accent */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute left-0 top-0 h-20 w-24"
          >
            <path d="M0,0 L110,0 L0,88 Z" fill="#fee2e2" fillOpacity="0.65" />
            <path d="M0,0 L76,0 L0,62 Z" fill="#e3191e" fillOpacity="0.22" />
          </svg>

          {/* Card Bottom-Right Soft Rose Ribbon Corner Accent */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 right-0 h-20 w-24"
          >
            <path
              d="M120,100 L22,100 L120,18 Z"
              fill="#fee2e2"
              fillOpacity="0.7"
            />
            <path
              d="M120,100 L68,100 L120,54 Z"
              fill="#e3191e"
              fillOpacity="0.32"
            />
          </svg>

          <div className="relative z-10">
            {/* DOJO 2.0 Pill with Flanking Hairlines */}
            {/* Centered YAZAKI Logo */}
            <div className="mb-7 flex items-center justify-center">
              <img
                src={yazakiLogo}
                alt="YAZAKI"
                className="h-8 w-auto object-contain select-none sm:h-9"
              />
            </div>


            {error && (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-center text-xs font-medium text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {/* Email / Employee ID Pill Input */}
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-4 h-4.5 w-4.5 text-navy-900" />
                <input
                  id="identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  placeholder="Email or Employee ID"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (error) setError('');
                  }}
                  className="h-12 w-full rounded-full border border-slate-200/90 bg-[#f8fafc] pl-11 pr-4 text-sm text-navy-900 placeholder:text-slate-400 transition-all focus:border-navy-800/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/15"
                />
              </div>

              {/* Password Pill Input */}
              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-4 h-4.5 w-4.5 text-navy-900" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  className="h-12 w-full rounded-full border border-slate-200/90 bg-[#f8fafc] pl-11 pr-11 text-sm text-navy-900 placeholder:text-slate-400 transition-all focus:border-navy-800/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 cursor-pointer rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
                >
                  {showPassword ? (
                    <Eye className="h-4.5 w-4.5" />
                  ) : (
                    <EyeOff className="h-4.5 w-4.5" />
                  )}
                </button>
              </div>

              {/* Remember Me + Forgot Password Row */}
              <div className="flex items-center justify-between px-1 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-600 select-none">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={rememberMe}
                    onClick={() => setRememberMe((prev) => !prev)}
                    className={cn(
                      'flex h-4.5 w-4.5 cursor-pointer items-center justify-center rounded-[5px] border transition-colors',
                      rememberMe
                        ? 'border-[#d1151a] bg-[#d1151a] text-white'
                        : 'border-slate-300 bg-white text-transparent'
                    )}
                  >
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </button>
                  <span>Remember Me</span>
                </label>

                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="cursor-pointer text-xs font-semibold text-[#d1151a] transition-colors hover:text-[#a91426]"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Sign In to Workspace Pill Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#374151] via-[#374151] to-[#000] text-sm font-semibold text-white shadow-[0_12px_26px_-6px_rgba(209,21,26,0.55)] transition-all duration-150 hover:from-[#d1101d] hover:to-[#8f0a17] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <span>{isSubmitting ? 'Signing In...' : 'Sign In to Workspace'}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </motion.div>

      {/* Bottom Centered Footer with Flanking Hairlines */}
      <footer className="relative z-10 mt-8 flex w-full max-w-xl items-center justify-center gap-4 text-[11px] font-medium text-navy-900/75">
        <span className="hidden h-px flex-1 bg-slate-300/70 sm:block" />
        <span className="text-center">
          YAZAKI CORPORATION &nbsp;© {new Date().getFullYear()} &nbsp;•&nbsp;
          Enterprise Operating System (Demo)
        </span>
        <span className="hidden h-px flex-1 bg-slate-300/70 sm:block" />
      </footer>
    </div>
  );
}
