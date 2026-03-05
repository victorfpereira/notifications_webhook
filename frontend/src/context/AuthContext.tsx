import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '../types';
import { authApi } from '../services/api';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, passwordConfirm: string) => Promise<void>;
  logout: () => void;
  setUser: (u: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

function loadStored(): AuthState {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const userJson = sessionStorage.getItem(USER_KEY);
    const user = userJson ? (JSON.parse(userJson) as User) : null;
    if (token && user) return { user, token, loading: false };
    // Sem token = não logado, não precisa carregar nada
    if (!token) return { user: null, token: null, loading: false };
    // Tem token mas não tem user no storage = precisa validar com /auth/me
    return { user: null, token, loading: true };
  } catch {
    /* ignore */
  }
  return { user: null, token: null, loading: false };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(loadStored);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    sessionStorage.setItem(TOKEN_KEY, res.access_token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(res.user));
    setState({ user: res.user, token: res.access_token, loading: false });
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string, passwordConfirm: string) => {
      const res = await authApi.register({ name, email, password, passwordConfirm });
      sessionStorage.setItem(TOKEN_KEY, res.access_token);
      sessionStorage.setItem(USER_KEY, JSON.stringify(res.user));
      setState({ user: res.user, token: res.access_token, loading: false });
    },
    [],
  );

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    setState({ user: null, token: null, loading: false });
  }, []);

  const setUser = useCallback((user: User | null) => {
    setState((s) => {
      const next = { ...s, user };
      if (user) sessionStorage.setItem(USER_KEY, JSON.stringify(user));
      else sessionStorage.removeItem(USER_KEY);
      return next;
    });
  }, []);

  useEffect(() => {
    if (!state.token || state.user) return;
    authApi
      .me()
      .then((user) => setState((s) => ({ ...s, user, loading: false })))
      .catch(() => setState((s) => ({ ...s, user: null, token: null, loading: false })));
  }, [state.token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      login,
      register,
      logout,
      setUser,
    }),
    [state, login, register, logout, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
