'use client';

import React from 'react';
import { Box, Toolbar, Snackbar, Alert, useTheme } from '@mui/material';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { clearToast } from '../../store/slices/uiSlice';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { sidebarOpen, activeNotification } = useSelector((state: RootState) => state.ui);

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: 'background.default',
        backgroundImage: isDark
          ? 'radial-gradient(ellipse at 20% 10%, rgba(99, 102, 241, 0.07) 0%, transparent 50%), radial-gradient(ellipse at 85% 85%, rgba(6, 182, 212, 0.05) 0%, transparent 50%)'
          : 'radial-gradient(ellipse at 20% 10%, rgba(79, 70, 229, 0.03) 0%, transparent 50%)',
      }}
    >
      <Header />
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 2.5, md: 3 },
          width: { sm: `calc(100% - ${sidebarOpen ? 268 : 0}px)` },
          maxWidth: '100%',
          overflowX: 'hidden',
          transition: (theme) =>
            theme.transitions.create(['width', 'margin'], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
        }}
      >
        <Toolbar sx={{ minHeight: 66 }} />
        {children}
      </Box>

      {/* Centralized Global Toast Alert */}
      {activeNotification && (
        <Snackbar
          open={Boolean(activeNotification)}
          autoHideDuration={4000}
          onClose={() => dispatch(clearToast())}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={() => dispatch(clearToast())}
            severity={activeNotification.severity}
            sx={{
              width: '100%',
              borderRadius: 3,
              boxShadow: isDark
                ? '0 12px 30px rgba(0, 0, 0, 0.6), 0 0 15px rgba(99, 102, 241, 0.2)'
                : '0 8px 24px rgba(15, 23, 42, 0.1)',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.08)',
              backdropFilter: 'blur(16px)',
            }}
          >
            {activeNotification.message}
          </Alert>
        </Snackbar>
      )}
    </Box>
  );
};

export default AppLayout;
