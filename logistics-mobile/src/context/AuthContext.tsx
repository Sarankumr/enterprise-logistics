import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TOKEN_KEYS } from '../services/api';
import { authService } from '../services/auth.service';
import { User, UserRoleType } from '../types';

interface AuthContextValue {
  user: User | null;
  primaryRole: UserRoleType;
  isAuthenticated: boolean;
  isDemo: boolean;
  loading: boolean;
  isAdmin: boolean;
  isVendor: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; demo?: boolean; error?: string }>;
  loginDemo: (role: UserRoleType) => Promise<void>;
  register: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phoneNumber?: string;
    companyName?: string;
    role: UserRoleType;
  }) => Promise<{ ok: boolean; demo?: boolean; error?: string }>;
  switchDemoRole: (role: UserRoleType) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [savedUser, savedDemo, token] = await Promise.all([
          AsyncStorage.getItem(TOKEN_KEYS.USER),
          AsyncStorage.getItem(TOKEN_KEYS.DEMO),
          AsyncStorage.getItem(TOKEN_KEYS.ACCESS),
        ]);
        if (savedUser && token) {
          setUser(JSON.parse(savedUser) as User);
          setIsDemo(savedDemo === 'true');
        }
      } catch {
        // Ignore storage read error
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persistSession = useCallback(async (u: User, accessToken: string, refreshToken: string, demo: boolean) => {
    setUser(u);
    setIsDemo(demo);
    await Promise.all([
      AsyncStorage.setItem(TOKEN_KEYS.USER, JSON.stringify(u)),
      AsyncStorage.setItem(TOKEN_KEYS.ACCESS, accessToken),
      AsyncStorage.setItem(TOKEN_KEYS.REFRESH, refreshToken),
      AsyncStorage.setItem(TOKEN_KEYS.DEMO, demo ? 'true' : 'false'),
    ]);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const data = await authService.login(email.trim(), password);
        await persistSession(data.user, data.accessToken, data.refreshToken, false);
        return { ok: true, demo: false };
      } catch (err: any) {
        const status = err?.response?.status;
        if (status === 401 || status === 403 || status === 400) {
          return {
            ok: false,
            error: err?.response?.data?.message || 'Invalid email or password',
          };
        }
        return {
          ok: false,
          error: 'Backend unreachable. You can sign in using Quick Demo Role Mode below.',
        };
      }
    },
    [persistSession]
  );

  const loginDemo = useCallback(
    async (role: UserRoleType) => {
      const session = authService.createDemoSession(role);
      await persistSession(session.user, session.accessToken, session.refreshToken, true);
    },
    [persistSession]
  );

  const switchDemoRole = useCallback(
    async (role: UserRoleType) => {
      const session = authService.createDemoSession(role);
      await persistSession(session.user, session.accessToken, session.refreshToken, true);
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      phoneNumber?: string;
      companyName?: string;
      role: UserRoleType;
    }) => {
      try {
        const data = await authService.register(payload);
        await persistSession(data.user, data.accessToken, data.refreshToken, false);
        return { ok: true, demo: false };
      } catch (err: any) {
        if (!err?.response) {
          const demoUser: User = {
            id: `demo-${Date.now()}`,
            email: payload.email,
            firstName: payload.firstName,
            lastName: payload.lastName,
            phoneNumber: payload.phoneNumber,
            roles: [payload.role],
            status: 'ACTIVE',
            vendorId: payload.role === 'VENDOR' ? 'vnd-demo-3' : undefined,
          };
          await persistSession(demoUser, `demo-token-${payload.role}`, `demo-refresh-${payload.role}`, true);
          return { ok: true, demo: true };
        }
        return {
          ok: false,
          error: err?.response?.data?.message || 'Registration failed',
        };
      }
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    if (!isDemo) {
      await authService.logout();
    }
    setUser(null);
    setIsDemo(false);
    await Promise.all([
      AsyncStorage.removeItem(TOKEN_KEYS.USER),
      AsyncStorage.removeItem(TOKEN_KEYS.ACCESS),
      AsyncStorage.removeItem(TOKEN_KEYS.REFRESH),
      AsyncStorage.removeItem(TOKEN_KEYS.DEMO),
    ]);
  }, [isDemo]);

  const primaryRole: UserRoleType = user?.roles?.[0] || 'CUSTOMER';
  const isAdmin = Boolean(user?.roles?.includes('SUPER_ADMIN') || user?.roles?.includes('ADMIN'));
  const isVendor = Boolean(user?.roles?.includes('VENDOR'));

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      primaryRole,
      isAuthenticated: Boolean(user),
      isDemo,
      loading,
      isAdmin,
      isVendor,
      login,
      loginDemo,
      register,
      switchDemoRole,
      logout,
    }),
    [user, primaryRole, isDemo, loading, isAdmin, isVendor, login, loginDemo, register, switchDemoRole, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
