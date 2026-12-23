import { PaletteOptions } from '@mui/material/styles';

export const getPalette = (mode: 'light' | 'dark' = 'light'): PaletteOptions => {
  if (mode === 'dark') {
    return {
      mode: 'dark',
      primary: {
        main: '#6366F1', // Electric Iris / Radiant Indigo
        light: '#818CF8', // Luminous Iris Shimmer
        dark: '#4F46E5', // Deep Imperial Indigo
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: '#A3E635', // Lime / Chartreuse transit accent
        light: '#BEF264',
        dark: '#65A30D',
        contrastText: '#0D0F1D',
      },
      warning: {
        main: '#F59E0B', // Radiant Amber / Prepared
        light: '#FBBF24',
        dark: '#B45309',
        contrastText: '#000000',
      },
      success: {
        main: '#10B981', // Luminescent Emerald Neon
        light: '#34D399',
        dark: '#047857',
        contrastText: '#FFFFFF',
      },
      error: {
        main: '#EF4444', // Coral Red / Failed
        light: '#F87171',
        dark: '#DC2626',
        contrastText: '#FFFFFF',
      },
      info: {
        main: '#38BDF8', // Celestial Sky Blue / Completed
        light: '#7DD3FC',
        dark: '#0284C7',
        contrastText: '#000000',
      },
      background: {
        default: '#0D0F1D', // Deepest Cosmic Obsidian
        paper: '#16192E', // Dark Titanium Slate Surface
      },
      text: {
        primary: '#F8FAFC', // Pure Diamond White
        secondary: '#94A3B8', // Silver Mist Slate
        disabled: '#475569',
      },
      divider: 'rgba(255, 255, 255, 0.08)',
    };
  }

  return {
    mode: 'light',
    primary: {
      main: '#1E2238', // Deep Midnight Indigo Navy (from design reference)
      light: '#2D3254',
      dark: '#131626',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#84CC16', // Vibrant Lime / Chartreuse In-Transit
      light: '#A3E635',
      dark: '#65A30D',
      contrastText: '#1A2E05',
    },
    warning: {
      main: '#F59E0B', // Warm Amber (Prepared)
      light: '#FBBF24',
      dark: '#B45309',
      contrastText: '#FFFFFF',
    },
    success: {
      main: '#10B981', // Emerald
      light: '#34D399',
      dark: '#059669',
      contrastText: '#FFFFFF',
    },
    error: {
      main: '#EF4444', // Coral Red (Failed)
      light: '#F87171',
      dark: '#DC2626',
      contrastText: '#FFFFFF',
    },
    info: {
      main: '#0284C7', // Sky Blue (Completed)
      light: '#38BDF8',
      dark: '#0369A1',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F4F6FA', // Soft clean dashboard canvas (from design reference)
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1E2238', // Deep Midnight Navy
      secondary: '#64748B', // Cool Muted Slate
      disabled: '#94A3B8',
    },
    divider: 'rgba(30, 34, 56, 0.08)',
  };
};

export const palette = getPalette('light');
export default palette;
