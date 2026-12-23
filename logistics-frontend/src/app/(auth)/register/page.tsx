'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Alert,
  IconButton,
  Grid,
  Link as MuiLink,
  useTheme,
} from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import HubIcon from '@mui/icons-material/Hub';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../../store/slices/authSlice';
import { CustomButton, CustomInput, CustomSelect, LanguageSelector } from '../../../components/common';
import { useRegisterMutation } from '../../../services/api/authApi';
import { UserRole } from '../../../types/auth.types';
import { useTranslation } from '../../../i18n';

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { t } = useTranslation();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    companyName: '',
    role: 'CUSTOMER',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [registerMutation, { isLoading }] = useRegisterMutation();

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
      setErrorMessage('Please fill in all required registration fields.');
      return;
    }

    setErrorMessage(null);
    try {
      const response = await registerMutation({
        ...formData,
        role: formData.role as UserRole,
      }).unwrap();

      const { user, accessToken, refreshToken } = response.data;
      dispatch(setCredentials({ user, accessToken, refreshToken }));

      const primaryRole = user.roles?.[0] || 'CUSTOMER';
      const roleSlug = primaryRole.toLowerCase().replace(/_/g, '-');
      router.push(`/dashboard/${roleSlug}`);
    } catch (err: any) {
      setErrorMessage(
        err?.data?.message ||
          'Registration failed. Please check your information and try again.'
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
          maxWidth: 560,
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
            {t('auth.registerTitle')}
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
            {t('auth.registerSubtitle')}
          </Typography>
        </Box>

        {errorMessage && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5, fontSize: '0.85rem' }}>
            {errorMessage}
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <CustomInput
                label={t('auth.firstName')}
                placeholder="Jane"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                required
                fullWidth
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <CustomInput
                label={t('auth.lastName')}
                placeholder="Doe"
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                required
                fullWidth
              />
            </Grid>

            <Grid item xs={12}>
              <CustomInput
                label={t('auth.workEmail')}
                type="email"
                placeholder="jane@company.com"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                required
                fullWidth
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <CustomInput
                label={t('auth.companyName')}
                placeholder="Acme Global Logistics"
                value={formData.companyName}
                onChange={(e) => handleChange('companyName', e.target.value)}
                required
                fullWidth
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <CustomSelect
                label={t('auth.operationalRole')}
                value={formData.role}
                onChange={(e) => handleChange('role', e.target.value as string)}
                options={[
                  { label: 'Customer / Shipper', value: 'CUSTOMER' },
                  { label: 'Carrier / Vendor', value: 'VENDOR' },
                  { label: 'Supplier', value: 'SUPPLIER' },
                  { label: 'Fleet Operator', value: 'LOGISTICS_OPERATOR' },
                  { label: 'Warehouse Manager', value: 'WAREHOUSE_MANAGER' },
                  { label: 'Procurement Specialist', value: 'PROCUREMENT_MANAGER' },
                ]}
              />
            </Grid>

            <Grid item xs={12}>
              <CustomInput
                label={t('auth.password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••••••"
                value={formData.password}
                onChange={(e) => handleChange('password', e.target.value)}
                required
                fullWidth
                endIcon={
                  <IconButton
                    size="small"
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                    sx={{ color: 'text.secondary' }}
                  >
                    {showPassword ? (
                      <VisibilityOffOutlinedIcon fontSize="small" />
                    ) : (
                      <VisibilityOutlinedIcon fontSize="small" />
                    )}
                  </IconButton>
                }
              />
            </Grid>

            <Grid item xs={12}>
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
                  mt: 1,
                  fontSize: '0.94rem',
                  borderRadius: 2.75,
                }}
              >
                {t('auth.registerButton')}
              </CustomButton>
            </Grid>
          </Grid>
        </form>

        <Box sx={{ textAlign: 'center', mt: 3, pt: 2, borderTop: '1px solid', borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'divider' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
            {t('auth.alreadyHaveAccount')}{' '}
            <MuiLink
              href="/login"
              underline="hover"
              sx={{ fontWeight: 800, color: isDark ? '#A5B4FC' : 'primary.main', cursor: 'pointer' }}
            >
              {t('auth.signInLink')}
            </MuiLink>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}
