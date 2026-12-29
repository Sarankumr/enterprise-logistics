import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { Appearance, Linking, Modal, Platform, StyleSheet, Text, View } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { QueryClient, QueryClientProvider, onlineManager } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { Ionicons } from '@expo/vector-icons';
import { APP_VARIANT } from '../config/appVariant';
import { mmkvStorage, STORAGE_KEYS } from '../storage/mmkv';
import { LangCode, TRANSLATIONS } from '../i18n/translations';
import { api } from '../services/api';
import { registerForPushNotifications } from '../services/firebaseMessaging';
import { trackEvent } from '../services/analytics';

SplashScreen.preventAutoHideAsync().catch(() => {});

// Connect React Query onlineManager to NetInfo (treat unknown as online on emulators/LAN)
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(state.isConnected !== false);
  });
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: 'always',
      staleTime: 15_000,
      retry: 1,
      refetchOnReconnect: true,
    },
    mutations: {
      networkMode: 'always',
    },
  },
});

export type ThemeMode = 'light' | 'dark' | 'system';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: string;
  companyName?: string;
  gstNumber?: string;
  countryCode: string;
  stateCode: string;
  address: string;
  language: string;
  theme: ThemeMode;
  kycStatus: string;
  avatarInitials: string;
}

interface AppContextValue {
  ready: boolean;
  onboarded: boolean;
  completeOnboarding: () => void;
  // Theme
  themeMode: ThemeMode;
  isDark: boolean;
  colors: typeof APP_VARIANT.light;
  setThemeMode: (m: ThemeMode) => void;
  // i18n
  language: LangCode;
  setLanguage: (l: LangCode) => void;
  t: (key: string) => string;
  // Network
  isConnected: boolean;
  // Region (Country & State driving GST/Prices/Policies)
  countryCode: string;
  stateCode: string;
  setRegion: (country: string, state: string) => void;
  // Auth
  user: UserProfile | null;
  token: string | null;
  signIn: (email: string, password: string, remember?: boolean) => Promise<void>;
  socialSignIn: (provider: 'google' | 'apple' | 'microsoft') => Promise<void>;
  register: (payload: any) => Promise<void>;
  refreshProfile: () => Promise<void>;
  signOut: () => void;
  // Drawer
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  // Version & Force Update
  appConfig: any;
  // Push
  pushInfo: { granted: boolean; token: string; mode: string } | null;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const InnerProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [themeMode, setThemeModeState] = useState<ThemeMode>('light');
  const [language, setLanguageState] = useState<LangCode>('en');
  const [isConnected, setIsConnected] = useState(true);
  const [countryCode, setCountryCode] = useState('IN');
  const [stateCode, setStateCode] = useState('TN');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [appConfig, setAppConfig] = useState<any>(null);
  const [pushInfo, setPushInfo] = useState<{ granted: boolean; token: string; mode: string } | null>(null);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsConnected(Boolean(state.isConnected && state.isInternetReachable !== false));
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    (async () => {
      await mmkvStorage.hydrate();
      setOnboarded(mmkvStorage.getBoolean(STORAGE_KEYS.ONBOARDED));
      const savedTheme = mmkvStorage.getString(STORAGE_KEYS.THEME) as ThemeMode | undefined;
      if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
        setThemeModeState(savedTheme);
      }
      const savedLang = mmkvStorage.getString(STORAGE_KEYS.LANGUAGE) as LangCode | undefined;
      if (savedLang && TRANSLATIONS[savedLang]) {
        setLanguageState(savedLang);
      }
      const savedCountry = mmkvStorage.getString(STORAGE_KEYS.REGION_COUNTRY);
      const savedState = mmkvStorage.getString(STORAGE_KEYS.REGION_STATE);
      if (savedCountry) setCountryCode(savedCountry);
      if (savedState) setStateCode(savedState);

      const savedToken = mmkvStorage.getString(STORAGE_KEYS.TOKEN);
      const savedUser = mmkvStorage.getJSON<UserProfile>(STORAGE_KEYS.USER);
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(savedUser);
      }

      // Check version / force update from backend
      api
        .get('/mobile/config', {
          params: {
            app: APP_VARIANT.appType,
            platform: Platform.OS === 'ios' ? 'ios' : 'android',
            version: APP_VARIANT.version,
          },
        })
        .then((res) => setAppConfig(res.data?.data))
        .catch(() => {});

      // Register push / FCM token
      registerForPushNotifications().then(setPushInfo).catch(() => {});

      setReady(true);
      await SplashScreen.hideAsync().catch(() => {});
      trackEvent('app_launched', { storageEngine: mmkvStorage.engine, version: APP_VARIANT.version });
    })();
  }, []);

  const isDark =
    themeMode === 'system' ? Appearance.getColorScheme() === 'dark' : themeMode === 'dark';
  const colors = isDark ? APP_VARIANT.dark : APP_VARIANT.light;

  const setThemeMode = useCallback((m: ThemeMode) => {
    setThemeModeState(m);
    mmkvStorage.setString(STORAGE_KEYS.THEME, m);
    trackEvent('theme_changed', { theme: m });
  }, []);

  const setLanguage = useCallback((l: LangCode) => {
    setLanguageState(l);
    mmkvStorage.setString(STORAGE_KEYS.LANGUAGE, l);
    trackEvent('language_changed', { language: l });
  }, []);

  const setRegion = useCallback((c: string, s: string) => {
    setCountryCode(c);
    setStateCode(s);
    mmkvStorage.setString(STORAGE_KEYS.REGION_COUNTRY, c);
    mmkvStorage.setString(STORAGE_KEYS.REGION_STATE, s);
    queryClient.invalidateQueries({ queryKey: ['regional-policies'] });
    queryClient.invalidateQueries({ queryKey: ['legal'] });
    trackEvent('region_changed', { countryCode: c, stateCode: s });
  }, []);

  const completeOnboarding = useCallback(() => {
    setOnboarded(true);
    mmkvStorage.setBoolean(STORAGE_KEYS.ONBOARDED, true);
    trackEvent('onboarding_completed');
  }, []);

  const t = useCallback(
    (key: string) => TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key,
    [language]
  );

  const signIn = useCallback(async (email: string, password: string, remember: boolean = true) => {
    const res = await api.post('/mobile/auth/login', {
      email,
      password,
      expectedRole: APP_VARIANT.defaultRole,
    });
    const { accessToken, refreshToken, user: u } = res.data.data;
    setToken(accessToken);
    setUser(u);
    mmkvStorage.setBoolean(STORAGE_KEYS.REMEMBER_ME, remember);
    if (remember) {
      mmkvStorage.setString(STORAGE_KEYS.SAVED_EMAIL, email.trim());
    } else {
      mmkvStorage.remove(STORAGE_KEYS.SAVED_EMAIL);
    }
    mmkvStorage.setString(STORAGE_KEYS.TOKEN, accessToken);
    mmkvStorage.setString(STORAGE_KEYS.REFRESH, refreshToken);
    mmkvStorage.setJSON(STORAGE_KEYS.USER, u);
    if (u.countryCode && u.stateCode) {
      setCountryCode(u.countryCode);
      setStateCode(u.stateCode);
      mmkvStorage.setString(STORAGE_KEYS.REGION_COUNTRY, u.countryCode);
      mmkvStorage.setString(STORAGE_KEYS.REGION_STATE, u.stateCode);
    }
    queryClient.invalidateQueries();
    trackEvent('login_success', { role: u.role, remember });
  }, []);

  const socialSignIn = useCallback(async (provider: 'google' | 'apple' | 'microsoft') => {
    const res = await api.post('/mobile/auth/social', {
      provider,
      role: APP_VARIANT.defaultRole,
    });
    const { accessToken, refreshToken, user: u } = res.data.data;
    setToken(accessToken);
    setUser(u);
    mmkvStorage.setString(STORAGE_KEYS.TOKEN, accessToken);
    mmkvStorage.setString(STORAGE_KEYS.REFRESH, refreshToken);
    mmkvStorage.setJSON(STORAGE_KEYS.USER, u);
    queryClient.invalidateQueries();
    trackEvent('social_login_success', { provider });
  }, []);

  const register = useCallback(async (payload: any) => {
    const res = await api.post('/mobile/auth/register', {
      ...payload,
      role: APP_VARIANT.defaultRole,
      countryCode,
      stateCode,
    });
    const { accessToken, refreshToken, user: u } = res.data.data;
    setToken(accessToken);
    setUser(u);
    mmkvStorage.setString(STORAGE_KEYS.TOKEN, accessToken);
    mmkvStorage.setString(STORAGE_KEYS.REFRESH, refreshToken);
    mmkvStorage.setJSON(STORAGE_KEYS.USER, u);
    queryClient.invalidateQueries();
    trackEvent('register_success', { role: u.role });
  }, [countryCode, stateCode]);

  const refreshProfile = useCallback(async () => {
    const res = await api.get('/mobile/profile');
    const u = res.data.data as UserProfile;
    setUser(u);
    mmkvStorage.setJSON(STORAGE_KEYS.USER, u);
    if (u.countryCode && u.stateCode) {
      setCountryCode(u.countryCode);
      setStateCode(u.stateCode);
    }
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    setToken(null);
    setDrawerOpen(false);
    mmkvStorage.remove(STORAGE_KEYS.TOKEN);
    mmkvStorage.remove(STORAGE_KEYS.REFRESH);
    mmkvStorage.remove(STORAGE_KEYS.USER);
    queryClient.clear();
    trackEvent('logout');
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      onboarded,
      completeOnboarding,
      themeMode,
      isDark,
      colors,
      setThemeMode,
      language,
      setLanguage,
      t,
      isConnected,
      countryCode,
      stateCode,
      setRegion,
      user,
      token,
      signIn,
      socialSignIn,
      register,
      refreshProfile,
      signOut,
      drawerOpen,
      setDrawerOpen,
      appConfig,
      pushInfo,
    }),
    [
      ready,
      onboarded,
      completeOnboarding,
      themeMode,
      isDark,
      colors,
      setThemeMode,
      language,
      setLanguage,
      t,
      isConnected,
      countryCode,
      stateCode,
      setRegion,
      user,
      token,
      signIn,
      socialSignIn,
      register,
      refreshProfile,
      signOut,
      drawerOpen,
      appConfig,
      pushInfo,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {/* Offline Network Banner */}
      {!isConnected ? (
        <View style={[styles.offlineBar, { backgroundColor: colors.error }]}>
          <Ionicons name="cloud-offline-outline" size={14} color="#FFF" />
          <Text style={styles.offlineText}>{t('offline_banner')}</Text>
        </View>
      ) : null}

      {children}

      {/* Force Update Blocking Modal */}
      <Modal visible={Boolean(appConfig?.mustUpdate)} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.updateIcon, { backgroundColor: `${colors.warning}22` }]}>
              <Ionicons name="arrow-up-circle-outline" size={40} color={colors.warning} />
            </View>
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: '900', marginTop: 12 }}>
              {t('force_update_title')}
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 13, textAlign: 'center', marginTop: 8 }}>
              {t('force_update_desc')} (v{APP_VARIANT.version} → v{appConfig?.latestVersion})
            </Text>
            <Text
              onPress={() => appConfig?.storeUrl && Linking.openURL(appConfig.storeUrl)}
              style={[styles.updateBtn, { backgroundColor: colors.primary }]}
            >
              {t('update_now')}
            </Text>
          </View>
        </View>
      </Modal>
    </AppContext.Provider>
  );
};

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <SafeAreaProvider>
    <QueryClientProvider client={queryClient}>
      <InnerProviders>{children}</InnerProviders>
    </QueryClientProvider>
  </SafeAreaProvider>
);

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProviders');
  return ctx;
};

const styles = StyleSheet.create({
  offlineBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 5,
  },
  offlineText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    borderRadius: 22,
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  updateIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  updateBtn: {
    marginTop: 18,
    color: '#FFF',
    fontWeight: '800',
    fontSize: 15,
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 12,
    overflow: 'hidden',
  },
});
