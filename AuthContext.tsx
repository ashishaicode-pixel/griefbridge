import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  apiLogin,
  apiRegister,
  apiAnonSession,
  apiValidateToken,
  saveSession,
  loadSession,
  clearSession,
  type AuthUser,
} from '@/api/auth';

// ── Types ────────────────────────────────────────────────────────────────────

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  signInWithUsername: (username: string, password: string) => Promise<{ error: Error | null }>;
  signUpWithUsername: (username: string, password: string) => Promise<{ error: Error | null }>;
  signInAnonymously: () => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

// ── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount and validate the stored token
  useEffect(() => {
    const stored = loadSession();
    if (!stored) {
      setLoading(false);
      return;
    }

    apiValidateToken(stored.token)
      .then(({ valid, user: validUser }) => {
        if (valid) {
          setUser(validUser);
          setToken(stored.token);
        } else {
          clearSession();
        }
      })
      .catch(() => clearSession())
      .finally(() => setLoading(false));
  }, []);

  // ── Auth actions ───────────────────────────────────────────────────────────

  const signInWithUsername = async (username: string, password: string) => {
    try {
      const { token: t, user: u } = await apiLogin(username, password);
      saveSession(t, u);
      setToken(t);
      setUser(u);
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const signUpWithUsername = async (username: string, password: string) => {
    try {
      const { token: t, user: u } = await apiRegister(username, password);
      saveSession(t, u);
      setToken(t);
      setUser(u);
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const signInAnonymously = async () => {
    try {
      let credentialId = localStorage.getItem('anon_credential_id');
      if (!credentialId) {
        credentialId = crypto.randomUUID();
        localStorage.setItem('anon_credential_id', credentialId);
      }
      const { token: t, user: u } = await apiAnonSession(credentialId);
      saveSession(t, u);
      setToken(t);
      setUser(u);
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const signOut = async () => {
    clearSession();
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, signInWithUsername, signUpWithUsername, signInAnonymously, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
