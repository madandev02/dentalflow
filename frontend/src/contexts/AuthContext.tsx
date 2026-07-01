import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, clearStoredToken, getStoredToken, setStoredToken } from '../lib/api';
import type { Role, User } from '../types/api';

interface AuthState {
  user: User | null;
  status: 'loading' | 'authenticated' | 'anonymous';
}

interface AuthContextValue extends AuthState {
  login: (payload: { email: string; password: string; rememberMe: boolean }) => Promise<void>;
  register: (payload: { name: string; email: string; phone?: string; role?: Role; password: string; password_confirmation: string }) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (payload: { token: string; email: string; password: string; password_confirmation: string }) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return value;
}

async function fetchCurrentUser(): Promise<User> {
  const response = await api.get<User>('/me');
  return response.data;
}

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const [state, setState] = useState<AuthState>({ user: null, status: 'loading' });

  const refreshUser = async (): Promise<void> => {
    const token = getStoredToken();

    if (!token) {
      setState({ user: null, status: 'anonymous' });
      return;
    }

    try {
      const user = await fetchCurrentUser();
      setState({ user, status: 'authenticated' });
    } catch {
      clearStoredToken();
      setState({ user: null, status: 'anonymous' });
    }
  };

  useEffect(() => {
    void refreshUser();
  }, []);

  const login = async ({ email, password, rememberMe }: { email: string; password: string; rememberMe: boolean }): Promise<void> => {
    const response = await api.post<{ token: string; user: User }>('/auth/login', { email, password });
    setStoredToken(response.data.token, rememberMe);
    setState({ user: response.data.user, status: 'authenticated' });
  };

  const register = async (payload: { name: string; email: string; phone?: string; role?: Role; password: string; password_confirmation: string }): Promise<void> => {
    const response = await api.post<{ token: string; user: User }>('/auth/register', payload);
    setStoredToken(response.data.token, true);
    setState({ user: response.data.user, status: 'authenticated' });
  };

  const logout = async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearStoredToken();
      setState({ user: null, status: 'anonymous' });
    }
  };

  const forgotPassword = async (email: string): Promise<void> => {
    await api.post('/auth/forgot-password', { email });
  };

  const resetPassword = async (payload: { token: string; email: string; password: string; password_confirmation: string }): Promise<void> => {
    await api.post('/auth/reset-password', payload);
  };

  const value = useMemo<AuthContextValue>(() => ({
    ...state,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    refreshUser,
  }), [state]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}