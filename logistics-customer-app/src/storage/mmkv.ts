import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Unified MMKV Storage Layer
 * - Uses native react-native-mmkv (fast C++ JSI storage) in Dev/Production builds.
 * - Gracefully falls back to in-memory + AsyncStorage when running inside Expo Go,
 *   where custom native C++ modules are not bundled.
 */
interface NativeMMKVLike {
  getString(key: string): string | undefined;
  set(key: string, value: string | boolean | number): void;
  getBoolean(key: string): boolean | undefined;
  delete(key: string): void;
  clearAll(): void;
}

const memoryCache = new Map<string, string>();
let nativeMmkv: NativeMMKVLike | null = null;
let engineName: 'MMKV' | 'AsyncStorage+Memory' = 'AsyncStorage+Memory';

try {
  // Dynamically require so Expo Go does not crash on load
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mmkvPkg = require('react-native-mmkv');
  if (mmkvPkg?.MMKV) {
    const instance = new mmkvPkg.MMKV({ id: 'entlogix-store' }) as NativeMMKVLike;
    instance.set('__probe', '1');
    instance.delete('__probe');
    nativeMmkv = instance;
    engineName = 'MMKV';
  }
} catch {
  nativeMmkv = null;
  engineName = 'AsyncStorage+Memory';
}

export const STORAGE_KEYS = {
  ONBOARDED: 'app.onboarded',
  TOKEN: 'auth.accessToken',
  REFRESH: 'auth.refreshToken',
  USER: 'auth.user',
  THEME: 'ui.themeMode',
  LANGUAGE: 'ui.language',
  API_URL: 'net.apiBaseUrl',
  REGION_COUNTRY: 'region.countryCode',
  REGION_STATE: 'region.stateCode',
  FCM_TOKEN: 'push.fcmToken',
  REMEMBER_ME: 'auth.rememberMe',
  SAVED_EMAIL: 'auth.savedEmail',
} as const;

export const mmkvStorage = {
  engine: engineName,

  async hydrate(): Promise<void> {
    if (nativeMmkv) return;
    try {
      const keys = Object.values(STORAGE_KEYS);
      const pairs = await AsyncStorage.multiGet(keys);
      for (const [k, v] of pairs) {
        if (v !== null) memoryCache.set(k, v);
      }
    } catch {
      // Ignore hydrate failure
    }
  },

  getString(key: string): string | undefined {
    if (nativeMmkv) return nativeMmkv.getString(key);
    return memoryCache.get(key);
  },

  setString(key: string, value: string): void {
    if (nativeMmkv) {
      nativeMmkv.set(key, value);
      return;
    }
    memoryCache.set(key, value);
    AsyncStorage.setItem(key, value).catch(() => {});
  },

  getBoolean(key: string): boolean {
    if (nativeMmkv) return Boolean(nativeMmkv.getBoolean(key));
    return memoryCache.get(key) === 'true';
  },

  setBoolean(key: string, value: boolean): void {
    if (nativeMmkv) {
      nativeMmkv.set(key, value);
      return;
    }
    const s = value ? 'true' : 'false';
    memoryCache.set(key, s);
    AsyncStorage.setItem(key, s).catch(() => {});
  },

  getJSON<T>(key: string): T | null {
    const raw = this.getString(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  setJSON(key: string, value: any): void {
    this.setString(key, JSON.stringify(value));
  },

  remove(key: string): void {
    if (nativeMmkv) {
      nativeMmkv.delete(key);
      return;
    }
    memoryCache.delete(key);
    AsyncStorage.removeItem(key).catch(() => {});
  },
};
