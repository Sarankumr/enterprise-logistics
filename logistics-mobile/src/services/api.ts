import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const TOKEN_KEYS = {
  ACCESS: '@logistics_access_token',
  REFRESH: '@logistics_refresh_token',
  USER: '@logistics_user',
  DEMO: '@logistics_demo_mode',
} as const;

let currentBaseUrl = 'http://localhost:5001/api/v1';

export const apiClient = axios.create({
  baseURL: currentBaseUrl,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function setApiBaseUrl(url: string) {
  if (!url) return;
  currentBaseUrl = url.replace(/\/+$/, '');
  apiClient.defaults.baseURL = currentBaseUrl;
}

export function getApiBaseUrl(): string {
  return currentBaseUrl;
}

export async function pingBackendHealth(): Promise<{ ok: boolean; latencyMs: number; message: string }> {
  const start = Date.now();
  try {
    const healthUrl = currentBaseUrl.replace(/\/api\/v\d+\/?$/, '') + '/health';
    const res = await axios.get(healthUrl, { timeout: 4000 });
    return {
      ok: res.status >= 200 && res.status < 300,
      latencyMs: Date.now() - start,
      message: res.data?.status || 'healthy',
    };
  } catch (err: any) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: err?.message || 'Unreachable',
    };
  }
}

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  config.baseURL = currentBaseUrl;
  const token = await AsyncStorage.getItem(TOKEN_KEYS.ACCESS);
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !isRefreshing) {
      originalRequest._retry = true;
      isRefreshing = true;
      try {
        const refreshToken = await AsyncStorage.getItem(TOKEN_KEYS.REFRESH);
        if (!refreshToken) throw new Error('No refresh token');
        const refreshRes = await axios.post(`${currentBaseUrl}/auth/refresh-token`, { refreshToken });
        const newAccess = refreshRes.data?.data?.accessToken;
        const newRefresh = refreshRes.data?.data?.refreshToken;
        if (newAccess) {
          await AsyncStorage.setItem(TOKEN_KEYS.ACCESS, newAccess);
          if (newRefresh) await AsyncStorage.setItem(TOKEN_KEYS.REFRESH, newRefresh);
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          return apiClient(originalRequest);
        }
      } catch {
        // Leave caller to handle auth failure gracefully
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);
