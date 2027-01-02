import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuthService } from '../services';
import type { AuthSession, User } from '../types';

const STORAGE_KEY = 'dojo_2_0_auth_session';

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function loadStoredSession(): AuthSession | null {
  try {
    const raw =
      window.sessionStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (!parsed?.user || !parsed?.accessToken) {
      return null;
    }
    return parsed as AuthSession;
  } catch {
    return null;
  }
}

function saveStoredSession(session: AuthSession): void {
  try {
    clearStoredSession();
    const storage = session.rememberMe
      ? window.localStorage
      : window.sessionStorage;
    storage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage access errors
  }
}

function clearStoredSession(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

interface AuthContextValue {
  session: AuthSession | null;
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (
    username: string,
    password: string,
    rememberMe: boolean
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const authService = useAuthService();
  const [session, setSession] = useState<AuthSession | null>(() =>
    loadStoredSession()
  );

  const login = useCallback(
    async (username: string, password: string, rememberMe: boolean) => {
      const data = await authService.login({
        username: username.trim(),
        password,
        rememberMe,
      });

      const user: User = {
        id: String(data.user.id),
        employeeId: data.user.employeeCode || data.user.username,
        name: data.user.fullName,
        email: data.user.email || data.user.username,
        role: data.user.role,
        department: data.user.department || 'DOJO 2.0',
        plant: data.user.plant || 'Yazaki Plant',
        avatarInitials: getInitials(data.user.fullName),
      };

      const nextSession: AuthSession = {
        user,
        accessToken: data.accessToken,
        rememberMe,
        loggedInAt: new Date().toISOString(),
      };

      saveStoredSession(nextSession);
      setSession(nextSession);
    },
    [authService]
  );

  const logout = useCallback(() => {
    clearStoredSession();
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      accessToken: session?.accessToken ?? null,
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
