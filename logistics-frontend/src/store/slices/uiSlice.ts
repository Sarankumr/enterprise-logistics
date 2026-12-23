import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Language, DEFAULT_LANGUAGE } from '../../i18n';

export type ThemeMode = 'light' | 'dark';

interface ToastNotification {
  message: string;
  severity: 'success' | 'error' | 'warning' | 'info';
}

interface UiState {
  sidebarOpen: boolean;
  activeNotification: ToastNotification | null;
  language: Language;
  themeMode: ThemeMode;
}

const getInitialLanguage = (): Language => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('app_language') as Language;
    if (saved && ['en', 'es', 'fr', 'de', 'zh', 'ar'].includes(saved)) {
      return saved;
    }
  }
  return DEFAULT_LANGUAGE;
};

const getInitialThemeMode = (): ThemeMode => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('app_theme_mode') as ThemeMode;
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  }
  return 'light';
};

const initialState: UiState = {
  sidebarOpen: true,
  activeNotification: null,
  language: getInitialLanguage(),
  themeMode: getInitialThemeMode(),
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    showToast: (state, action: PayloadAction<ToastNotification>) => {
      state.activeNotification = action.payload;
    },
    clearToast: (state) => {
      state.activeNotification = null;
    },
    setLanguage: (state, action: PayloadAction<Language>) => {
      state.language = action.payload;
      if (typeof window !== 'undefined') {
        localStorage.setItem('app_language', action.payload);
        document.documentElement.lang = action.payload;
        document.documentElement.dir = action.payload === 'ar' ? 'rtl' : 'ltr';
      }
    },
    toggleThemeMode: (state) => {
      state.themeMode = state.themeMode === 'light' ? 'dark' : 'light';
      if (typeof window !== 'undefined') {
        localStorage.setItem('app_theme_mode', state.themeMode);
        document.documentElement.setAttribute('data-theme', state.themeMode);
      }
    },
    setThemeMode: (state, action: PayloadAction<ThemeMode>) => {
      state.themeMode = action.payload;
      if (typeof window !== 'undefined') {
        localStorage.setItem('app_theme_mode', action.payload);
        document.documentElement.setAttribute('data-theme', action.payload);
      }
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  showToast,
  clearToast,
  setLanguage,
  toggleThemeMode,
  setThemeMode,
} = uiSlice.actions;
export default uiSlice.reducer;
