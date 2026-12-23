import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { BrandConfig, FeatureFlags, ThemeColors, ThemeMode } from './types';
import { getTenantById, TENANT_PRESETS } from './tenants';
import { setApiBaseUrl } from '../services/api';

const STORAGE_TENANT_KEY = '@wl_tenant_id';
const STORAGE_CUSTOM_KEY = '@wl_custom_override';
const STORAGE_THEME_KEY = '@wl_theme_mode';

export interface CustomBrandOverride {
  appName?: string;
  tagline?: string;
  companyName?: string;
  supportEmail?: string;
  logoInitials?: string;
  apiBaseUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  currency?: string;
  features?: Partial<FeatureFlags>;
}

interface BrandContextValue {
  brand: BrandConfig;
  colors: ThemeColors;
  mode: ThemeMode;
  isDark: boolean;
  presets: BrandConfig[];
  customOverride: CustomBrandOverride;
  ready: boolean;
  selectTenant: (tenantId: string) => Promise<void>;
  updateCustomBrand: (patch: CustomBrandOverride) => Promise<void>;
  resetCustomBrand: () => Promise<void>;
  toggleThemeMode: () => Promise<void>;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
}

const BrandContext = createContext<BrandContextValue | undefined>(undefined);

function applyOverride(base: BrandConfig, override: CustomBrandOverride): BrandConfig {
  const mergedLight: ThemeColors = {
    ...base.light,
    ...(override.primaryColor
      ? { primary: override.primaryColor, primaryLight: override.primaryColor, primaryDark: override.primaryColor }
      : {}),
    ...(override.accentColor ? { accent: override.accentColor } : {}),
  };
  const mergedDark: ThemeColors = {
    ...base.dark,
    ...(override.primaryColor ? { primary: override.primaryColor } : {}),
    ...(override.accentColor ? { accent: override.accentColor } : {}),
  };

  return {
    ...base,
    appName: override.appName?.trim() || base.appName,
    tagline: override.tagline?.trim() || base.tagline,
    companyName: override.companyName?.trim() || base.companyName,
    supportEmail: override.supportEmail?.trim() || base.supportEmail,
    logoInitials: (override.logoInitials?.trim() || base.logoInitials).slice(0, 3).toUpperCase(),
    apiBaseUrl: override.apiBaseUrl?.trim() || base.apiBaseUrl,
    currency: override.currency?.trim() || base.currency,
    features: { ...base.features, ...(override.features || {}) },
    light: mergedLight,
    dark: mergedDark,
  };
}

export const BrandProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const buildTenantId =
    (Constants.expoConfig?.extra?.tenantId as string | undefined) ||
    process.env.EXPO_PUBLIC_TENANT_ID ||
    'enterprise';

  const buildApiUrl =
    (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ||
    process.env.EXPO_PUBLIC_API_URL ||
    undefined;

  const [tenantId, setTenantId] = useState<string>(buildTenantId);
  const [customOverride, setCustomOverride] = useState<CustomBrandOverride>(
    buildApiUrl ? { apiBaseUrl: buildApiUrl } : {}
  );
  const [mode, setMode] = useState<ThemeMode>('light');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [savedTenant, savedOverride, savedMode] = await Promise.all([
          AsyncStorage.getItem(STORAGE_TENANT_KEY),
          AsyncStorage.getItem(STORAGE_CUSTOM_KEY),
          AsyncStorage.getItem(STORAGE_THEME_KEY),
        ]);
        if (savedTenant) setTenantId(savedTenant);
        if (savedOverride) {
          const parsed = JSON.parse(savedOverride) as CustomBrandOverride;
          setCustomOverride(parsed);
        }
        if (savedMode === 'light' || savedMode === 'dark') {
          setMode(savedMode);
        }
      } catch {
        // Ignore storage read failures
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const brand = useMemo(() => {
    const base = getTenantById(tenantId);
    return applyOverride(base, customOverride);
  }, [tenantId, customOverride]);

  useEffect(() => {
    setApiBaseUrl(brand.apiBaseUrl);
  }, [brand.apiBaseUrl]);

  const colors = mode === 'dark' ? brand.dark : brand.light;

  const selectTenant = useCallback(async (id: string) => {
    setTenantId(id);
    setCustomOverride({});
    await AsyncStorage.setItem(STORAGE_TENANT_KEY, id);
    await AsyncStorage.removeItem(STORAGE_CUSTOM_KEY);
  }, []);

  const updateCustomBrand = useCallback(
    async (patch: CustomBrandOverride) => {
      const next: CustomBrandOverride = {
        ...customOverride,
        ...patch,
        features: {
          ...(customOverride.features || {}),
          ...(patch.features || {}),
        },
      };
      setCustomOverride(next);
      await AsyncStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(next));
    },
    [customOverride]
  );

  const resetCustomBrand = useCallback(async () => {
    setCustomOverride({});
    await AsyncStorage.removeItem(STORAGE_CUSTOM_KEY);
  }, []);

  const setThemeMode = useCallback(async (nextMode: ThemeMode) => {
    setMode(nextMode);
    await AsyncStorage.setItem(STORAGE_THEME_KEY, nextMode);
  }, []);

  const toggleThemeMode = useCallback(async () => {
    const nextMode: ThemeMode = mode === 'light' ? 'dark' : 'light';
    await setThemeMode(nextMode);
  }, [mode, setThemeMode]);

  const value = useMemo<BrandContextValue>(
    () => ({
      brand,
      colors,
      mode,
      isDark: mode === 'dark',
      presets: TENANT_PRESETS,
      customOverride,
      ready,
      selectTenant,
      updateCustomBrand,
      resetCustomBrand,
      toggleThemeMode,
      setThemeMode,
    }),
    [brand, colors, mode, customOverride, ready, selectTenant, updateCustomBrand, resetCustomBrand, toggleThemeMode, setThemeMode]
  );

  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>;
};

export const useBrand = (): BrandContextValue => {
  const ctx = useContext(BrandContext);
  if (!ctx) {
    throw new Error('useBrand must be used inside BrandProvider');
  }
  return ctx;
};
