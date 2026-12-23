'use client';

import React from 'react';
import { Provider, useSelector } from 'react-redux';
import { store, RootState } from '../store';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { createAppTheme } from '../theme/theme';

function ThemeConsumer({ children }: { children: React.ReactNode }) {
  const themeMode = useSelector((state: RootState) => state.ui.themeMode);
  const theme = React.useMemo(() => createAppTheme(themeMode), [themeMode]);

  React.useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', themeMode);
      document.documentElement.style.colorScheme = themeMode;
    }
  }, [themeMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <ThemeConsumer>{children}</ThemeConsumer>
    </Provider>
  );
}
