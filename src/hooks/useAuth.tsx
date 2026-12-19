import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuthSession, User } from '../types';

const STORAGE_KEY = 'dojo_2_0_demo_session';

export const DEMO_USER: User = {
  id: 'usr-001',
  employeeId: 'YZK-1042',
  name: 'Rajesh Sharma',
  email: 'admin@yazaki.com',
  role: 'DOJO Training Manager',
  department: 'Manufacturing Excellence',
  plant: 'Plant 01 — Harness Assembly',
  avatarInitials: 'RS',
};

interface AuthContextValue {
  session: AuthSession | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (identifier: string, rememberMe: boolean) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function clearStoredSession(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Intentionally kept in memory only so opening/reloading the app always requires login.
  const [session, setSession] = useState<AuthSession | null>(() => {
    clearStoredSession();
    return null;
  });

  const login = useCallback((identifier: string, rememberMe: boolean) => {
    const trimmed = identifier.trim();
    const isEmail = trimmed.includes('@');
    const user: User = {
      ...DEMO_USER,
      email: isEmail ? trimmed : DEMO_USER.email,
      employeeId: !isEmail && trimmed ? trimmed.toUpperCase() : DEMO_USER.employeeId,
    };

    const nextSession: AuthSession = {
      user,
      rememberMe,
      loggedInAt: new Date().toISOString(),
    };

    clearStoredSession();
    setSession(nextSession);
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session),
      login,
      logout,
    }),
    [session, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
