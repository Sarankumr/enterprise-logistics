import { createTheme, Theme } from '@mui/material/styles';
import type {} from '@mui/x-data-grid/themeAugmentation';
import { getPalette } from './palette';
import { typography } from './typography';

export const createAppTheme = (mode: 'light' | 'dark' = 'light'): Theme => {
  const currentPalette = getPalette(mode);
  const isDark = mode === 'dark';

  return createTheme({
    palette: currentPalette,
    typography,
    shape: {
      borderRadius: 16,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          '@keyframes auroraGlow': {
            '0%, 100%': { boxShadow: '0 0 20px rgba(99, 102, 241, 0.25)' },
            '50%': { boxShadow: '0 0 35px rgba(6, 182, 212, 0.4)' },
          },
          '@keyframes radarPulse': {
            '0%': { transform: 'scale(0.95)', boxShadow: '0 0 0 0 rgba(180, 240, 50, 0.7)' },
            '70%': { transform: 'scale(1)', boxShadow: '0 0 0 8px rgba(180, 240, 50, 0)' },
            '100%': { transform: 'scale(0.95)', boxShadow: '0 0 0 0 rgba(180, 240, 50, 0)' },
          },
          '@keyframes fadeInUp': {
            '0%': {
              opacity: 0,
              transform: 'translateY(12px)',
            },
            '100%': {
              opacity: 1,
              transform: 'translateY(0)',
            },
          },
          '@keyframes floatSlow': {
            '0%, 100%': { transform: 'translateY(0)' },
            '50%': { transform: 'translateY(-4px)' },
          },
          '@keyframes shimmerSlide': {
            '0%': { backgroundPosition: '-200% 0' },
            '100%': { backgroundPosition: '200% 0' },
          },
          body: {
            backgroundColor: isDark ? '#0D0F1D' : '#F4F6FA',
            color: isDark ? '#F8FAFC' : '#1E2238',
            transition: 'background-color 0.25s cubic-bezier(0.16, 1, 0.3, 1), color 0.25s ease',
            scrollbarColor: isDark ? '#1E2338 #0D0F1D' : '#CBD5E1 #F4F6FA',
            '&::-webkit-scrollbar': {
              width: 8,
              height: 8,
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: isDark ? 'rgba(99, 102, 241, 0.28)' : 'rgba(30, 34, 56, 0.25)',
              borderRadius: 4,
              border: `2px solid ${isDark ? '#0D0F1D' : '#F4F6FA'}`,
            },
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: 24, // Pill button style from design reference
            textTransform: 'none',
            fontWeight: 700,
            padding: '9px 22px',
            fontSize: '0.86rem',
            letterSpacing: '0.01em',
            transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            position: 'relative',
            overflow: 'hidden',
            '&:active': {
              transform: 'scale(0.98)',
            },
          },
          containedPrimary: {
            backgroundColor: isDark ? '#6366F1' : '#1E2238',
            background: isDark
              ? 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #06B6D4 100%)'
              : '#1E2238',
            color: '#FFFFFF',
            boxShadow: isDark
              ? '0 6px 20px 0 rgba(99, 102, 241, 0.4)'
              : '0 4px 14px 0 rgba(30, 34, 56, 0.25)',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.2)' : 'none',
            '&:hover': {
              backgroundColor: isDark ? '#4F46E5' : '#2D3254',
              transform: 'translateY(-2px)',
              boxShadow: isDark
                ? '0 10px 30px 0 rgba(99, 102, 241, 0.55)'
                : '0 8px 20px 0 rgba(30, 34, 56, 0.35)',
            },
          },
          containedSecondary: {
            backgroundColor: isDark ? '#A3E635' : '#B4F032',
            color: '#1A3A05',
            fontWeight: 800,
            boxShadow: '0 4px 14px 0 rgba(180, 240, 50, 0.3)',
            '&:hover': {
              backgroundColor: '#A3E635',
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 22px 0 rgba(180, 240, 50, 0.45)',
            },
          },
          outlined: {
            borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(30, 34, 56, 0.15)',
            color: isDark ? '#F8FAFC' : '#1E2238',
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF',
            '&:hover': {
              borderColor: isDark ? '#818CF8' : '#1E2238',
              backgroundColor: isDark ? 'rgba(99, 102, 241, 0.15)' : '#F8FAFC',
              transform: 'translateY(-2px)',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 22,
            backgroundImage: 'none',
            backgroundColor: isDark ? '#16192E' : '#FFFFFF',
            boxShadow: isDark
              ? '0 8px 30px 0 rgba(0, 0, 0, 0.55)'
              : '0 4px 20px 0 rgba(0, 0, 0, 0.04)',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
            transition: 'all 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
            position: 'relative',
            '&:hover': {
              borderColor: isDark ? 'rgba(99, 102, 241, 0.4)' : 'rgba(30, 34, 56, 0.25)',
              transform: 'translateY(-3px)',
              boxShadow: isDark
                ? '0 16px 45px 0 rgba(0, 0, 0, 0.75)'
                : '0 12px 30px 0 rgba(30, 34, 56, 0.08)',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: isDark ? '#16192E' : '#FFFFFF',
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 20,
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF',
            transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? 'rgba(99, 102, 241, 0.5)' : '#1E2238',
            },
            '&.Mui-focused': {
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#FFFFFF',
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: isDark ? '#6366F1' : '#1E2238',
                borderWidth: 1.5,
              },
              boxShadow: isDark
                ? '0 0 0 3px rgba(99, 102, 241, 0.25)'
                : '0 0 0 3px rgba(30, 34, 56, 0.1)',
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 14,
            fontWeight: 700,
            fontSize: '0.76rem',
            letterSpacing: '0.01em',
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 18,
            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.08)',
            backgroundColor: isDark ? 'rgba(22, 25, 46, 0.95)' : 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.12)',
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            margin: '2px 6px',
            padding: '8px 14px',
            fontSize: '0.85rem',
            fontWeight: 500,
            transition: 'all 0.15s ease',
            '&:hover': {
              backgroundColor: isDark ? 'rgba(99, 102, 241, 0.15)' : 'rgba(30, 34, 56, 0.06)',
            },
          },
        },
      },
    },
  });
};

export const theme = createAppTheme('light');
export default theme;
