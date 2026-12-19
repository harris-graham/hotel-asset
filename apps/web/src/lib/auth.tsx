import type { AuthUser } from '@hotel-asset/contracts';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { login as apiLogin, logout as apiLogout, onSessionChange, refreshSession } from './api-client';

interface AuthContextValue {
  user: AuthUser | null;
  /** True until the first silent refresh attempt has finished. */
  loading: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSessionChange((session) => setUser(session?.user ?? null));
    void refreshSession().finally(() => setLoading(false));
    return unsubscribe;
  }, []);

  const signIn = useCallback(async (username: string, password: string) => {
    await apiLogin(username, password);
  }, []);

  const signOut = useCallback(async () => {
    await apiLogout();
  }, []);

  const value = useMemo(() => ({ user, loading, signIn, signOut }), [user, loading, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
