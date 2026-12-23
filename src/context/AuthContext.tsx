import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { api, extractErrorMessage, setAuthToken } from '../lib/api';
import type { SafeUser } from '../types';

interface AuthContextValue {
  user: SafeUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<SafeUser>;
  register: (payload: {
    name: string;
    email: string;
    mobile: string;
    password: string;
    confirmPassword: string;
  }) => Promise<SafeUser>;
  setupAdmin: (payload: {
    name: string;
    email: string;
    mobile: string;
    password: string;
  }) => Promise<SafeUser>;
  updateProfile: (payload: {
    name: string;
    mobile: string;
    newPassword?: string;
  }) => Promise<SafeUser>;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const applySession = useCallback((nextUser: SafeUser, nextToken: string) => {
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<SafeUser> => {
      try {
        const res = await api.post<{ user: SafeUser; token: string }>('/auth/login', {
          email,
          password,
        });
        applySession(res.data.user, res.data.token);
        return res.data.user;
      } catch (err) {
        throw new Error(extractErrorMessage(err, 'Invalid email address or password.'));
      }
    },
    [applySession]
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      mobile: string;
      password: string;
      confirmPassword: string;
    }): Promise<SafeUser> => {
      try {
        const res = await api.post<{ user: SafeUser; token: string }>('/auth/register', payload);
        applySession(res.data.user, res.data.token);
        return res.data.user;
      } catch (err) {
        throw new Error(extractErrorMessage(err, 'Unable to create your account.'));
      }
    },
    [applySession]
  );

  const setupAdmin = useCallback(
    async (payload: {
      name: string;
      email: string;
      mobile: string;
      password: string;
    }): Promise<SafeUser> => {
      try {
        const res = await api.post<{ user: SafeUser; token: string }>('/auth/setup-admin', payload);
        applySession(res.data.user, res.data.token);
        return res.data.user;
      } catch (err) {
        throw new Error(extractErrorMessage(err, 'Unable to configure administrator account.'));
      }
    },
    [applySession]
  );

  const updateProfile = useCallback(
    async (payload: { name: string; mobile: string; newPassword?: string }): Promise<SafeUser> => {
      try {
        const res = await api.put<{ user: SafeUser }>('/auth/profile', payload);
        setUser(res.data.user);
        return res.data.user;
      } catch (err) {
        throw new Error(extractErrorMessage(err, 'Unable to update your profile.'));
      }
    },
    []
  );

  const refreshUser = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api.get<{ user: SafeUser }>('/auth/me');
      setUser(res.data.user);
    } catch {
      setAuthToken(null);
      setToken(null);
      setUser(null);
    }
  }, [token]);

  const logout = useCallback(() => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        login,
        register,
        setupAdmin,
        updateProfile,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
