import { apiClient } from './api';
import { User, UserRoleType } from '../types';
import { DEMO_USERS } from './mockData';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
  isDemo?: boolean;
}

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await apiClient.post('/auth/login', { email, password });
    return res.data.data as AuthResponse;
  },

  async register(payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phoneNumber?: string;
    companyName?: string;
    role: UserRoleType;
  }): Promise<AuthResponse> {
    const res = await apiClient.post('/auth/register', payload);
    return res.data.data as AuthResponse;
  },

  async getMe(): Promise<User> {
    const res = await apiClient.get('/auth/me');
    return res.data.data as User;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    }
  },

  createDemoSession(role: UserRoleType): AuthResponse {
    const user = DEMO_USERS[role];
    return {
      accessToken: `demo-token-${role}`,
      refreshToken: `demo-refresh-${role}`,
      user,
      isDemo: true,
    };
  },
};
