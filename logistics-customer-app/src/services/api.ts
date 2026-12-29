import axios from 'axios';
import Constants from 'expo-constants';
import { APP_VARIANT } from '../config/appVariant';
import { mmkvStorage, STORAGE_KEYS } from '../storage/mmkv';

const initialUrl =
  mmkvStorage.getString(STORAGE_KEYS.API_URL) ||
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ||
  APP_VARIANT.defaultApiUrl;

export const api = axios.create({
  baseURL: initialUrl,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'x-app-type': APP_VARIANT.appType,
  },
});

export function setApiUrl(url: string) {
  const clean = url.trim().replace(/\/+$/, '');
  api.defaults.baseURL = clean;
  mmkvStorage.setString(STORAGE_KEYS.API_URL, clean);
}

export function getApiUrl(): string {
  return mmkvStorage.getString(STORAGE_KEYS.API_URL) || api.defaults.baseURL || APP_VARIANT.defaultApiUrl;
}

api.interceptors.request.use((config) => {
  config.baseURL = getApiUrl();
  config.headers['x-app-type'] = APP_VARIANT.appType;
  const token = mmkvStorage.getString(STORAGE_KEYS.TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
