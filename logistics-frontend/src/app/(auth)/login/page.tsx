'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Alert,
  IconButton,
  Grid,
  Chip,
  Link as MuiLink,
  useTheme,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import HubIcon from '@mui/icons-material/Hub';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../../store/slices/authSlice';
import { CustomButton, CustomInput, CustomCheckbox, LanguageSelector } from '../../../components/common';
import { useLoginMutation } from '../../../services/api/authApi';
import { useTranslation } from '../../../i18n';

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { t } = useTranslation();

  const [email, setEmail] = useState('admin@logistics.io');
  const [password, setPassword] = useState('LogisticsPass2026!');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [loginMutation, { isLoading }] = useLoginMutation();

  const setRoleCredentials = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('LogisticsPass2026!');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    setErrorMessage(null);
    try {
      const response = await loginMutation({ email, password }).unwrap();
      const { user, accessToken, refreshToken } = response.data;
      dispatch(setCredentials({ user, accessToken, refreshToken }));

      const primaryRole = user.roles?.[0] || 'CUSTOMER';
      const roleSlug = primaryRole.toLowerCase().replace(/_/g, '-');
      router.push(`/dashboard/${roleSlug}`);
    } catch (err: any) {
      setErrorMessage(
        err?.data?.message ||
          'Authentication failed. Please verify your credentials and try again.'
      );
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'background.default',
        backgroundImage: isDark
          ? `
            radial-gradient(at 0% 0%, rgba(99, 102, 241, 0.16) 0px, transparent 55%),
            radial-gradient(at 100% 100%, rgba(6, 182, 212, 0.12) 0px, transparent 55%)
          `
          : `
            radial-gradient(at 0% 0%, rgba(79, 70, 229, 0.08) 0px, transparent 50%),
            radial-gradient(at 100% 100%, rgba(8, 145, 178, 0.05) 0px, transparent 50%)
          `,
        p: { xs: 2, sm: 3 },
      }}
    >
      <Paper
        elevation={0}
        sx={{
          maxWidth: 480,
          width: '100%',
          p: { xs: 3.5, sm: 4.5 },
          borderRadius: 4,
          border: '1px solid',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)',
          backgroundColor: isDark ? 'rgba(14, 17, 28, 0.85)' : 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(24px)',
          boxShadow: isDark
            ? '0 25px 60px -10px rgba(0, 0, 0, 0.9), 0 0 30px rgba(99, 102, 241, 0.14)'
            : '0 20px 40px -5px rgba(15, 23, 42, 0.06)',
          position: 'relative',
          animation: 'fadeInUp 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Language selector in top-right corner */}
        <Box sx={{ position: 'absolute', top: 20, right: 20 }}>
          <LanguageSelector variant="compact" size="small" />
        </Box>

        <Box sx={{ mb: 3.5 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #06B6D4 100%)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: isDark
                ? '0 0 25px rgba(99, 102, 241, 0.55), 0 4px 10px rgba(0, 0, 0, 0.5)'
                : '0 4px 14px rgba(79, 70, 229, 0.35)',
              border: '1px solid rgba(255, 255, 255, 0.35)',
              mb: 2.25,
            }}
          >
            <HubIcon sx={{ fontSize: 26, color: '#FFFFFF' }} />
          </Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 900,
              color: 'text.primary',
              letterSpacing: '-0.025em',
            }}
          >
            {t('auth.loginTitle')}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              mt: 0.75,
              fontSize: '0.86rem',
              lineHeight: 1.5,
            }}
          >
            {t('auth.loginSubtitle')}
          </Typography>
        </Box>

        {errorMessage && (
          <Alert
            severity="error"
            sx={{
              mb: 3,
              borderRadius: 2.5,
              fontSize: '0.85rem',
            }}
          >
            {errorMessage}
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
            <CustomInput
              label={t('auth.email')}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              fullWidth
              required
              startIcon={<MailOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />}
            />

            <CustomInput
              label={t('auth.password')}
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              fullWidth
              required
              helperText="Demo Password: LogisticsPass2026!"
              startIcon={<LockOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />}
              endIcon={
                <IconButton
                  size="small"
                  onClick={() => setShowPassword(!showPassword)}
                  edge="end"
                  sx={{ color: 'text.secondary' }}
                >
                  {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                </IconButton>
              }
            />

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mt: 0.5,
              }}
            >
              <CustomCheckbox
                label={t('auth.rememberMe')}
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />

              <Box sx={{ textAlign: 'right' }}>
                <MuiLink
                  href="/forgot-password"
                  underline="hover"
                  sx={{
                    color: isDark ? '#A5B4FC' : 'primary.main',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                  }}
                >
                  {t('auth.forgotPassword')}
                </MuiLink>
              </Box>
            </Box>

            <CustomButton
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              loading={isLoading}
              fullWidth
              endIcon={!isLoading ? <ArrowForwardIcon fontSize="small" /> : undefined}
              sx={{
                py: 1.4,
                mt: 0.75,
                fontSize: '0.94rem',
                borderRadius: 2.75,
              }}
            >
              {t('auth.signInButton')}
            </CustomButton>
          </Box>
        </form>

        {/* Quick Demo Role Logins */}
        <Box
          sx={{
            mt: 3.5,
            pt: 2.5,
            borderTop: '1px solid',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'divider',
          }}
        >
          <Typography
            variant="caption"
            sx={{
              fontWeight: 800,
              color: isDark ? '#A5B4FC' : 'text.secondary',
              letterSpacing: '0.08em',
              display: 'block',
              mb: 1.5,
              fontSize: '0.67rem',
              textTransform: 'uppercase',
            }}
          >
            {t('auth.quickDemoLogins')}
          </Typography>
          <Grid container spacing={0.75}>
            {[
              { label: 'Super Admin', email: 'superadmin@logistics.io' },
              { label: 'Admin', email: 'admin@logistics.io' },
              { label: 'Customer', email: 'customer@logistics.io' },
              { label: 'Vendor', email: 'vendor@logistics.io' },
              { label: 'Supplier', email: 'supplier@logistics.io' },
              { label: 'Operator', email: 'operator@logistics.io' },
              { label: 'Warehouse', email: 'warehouse@logistics.io' },
              { label: 'Procurement', email: 'procurement@logistics.io' },
              { label: 'Finance', email: 'finance@logistics.io' },
              { label: 'Customs', email: 'customs@logistics.io' },
            ].map((r) => {
              const isActive = email === r.email;
              return (
                <Grid item key={r.email}>
                  <Chip
                    size="small"
                    label={r.label}
                    onClick={() => setRoleCredentials(r.email)}
                    sx={{
                      fontSize: '0.73rem',
                      fontWeight: isActive ? 800 : 600,
                      cursor: 'pointer',
                      borderRadius: 2,
                      backgroundColor: isActive
                        ? isDark
                          ? 'rgba(99, 102, 241, 0.22)'
                          : 'rgba(79, 70, 229, 0.12)'
                        : isDark
                        ? 'rgba(255, 255, 255, 0.04)'
                        : '#F8FAFC',
                      color: isActive
                        ? isDark
                          ? '#C7D2FE'
                          : '#4F46E5'
                        : 'text.secondary',
                      border: '1px solid',
                      borderColor: isActive
                        ? isDark
                          ? 'rgba(99, 102, 241, 0.5)'
                          : 'rgba(79, 70, 229, 0.4)'
                        : isDark
                        ? 'rgba(255, 255, 255, 0.08)'
                        : 'divider',
                      boxShadow: isActive && isDark ? '0 0 10px rgba(99, 102, 241, 0.25)' : 'none',
                      transition: 'all 0.18s ease',
                      '&:hover': {
                        backgroundColor: isDark
                          ? 'rgba(99, 102, 241, 0.15)'
                          : 'rgba(79, 70, 229, 0.08)',
                        transform: 'translateY(-1px)',
                      },
                    }}
                  />
                </Grid>
              );
            })}
          </Grid>
        </Box>

        <Box sx={{ textAlign: 'center', mt: 3, pt: 2, borderTop: '1px solid', borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'divider' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
            {t('auth.needAccount')}{' '}
            <MuiLink
              href="/register"
              underline="hover"
              sx={{ fontWeight: 800, color: isDark ? '#A5B4FC' : 'primary.main', cursor: 'pointer' }}
            >
              {t('auth.registerLink')}
            </MuiLink>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}
