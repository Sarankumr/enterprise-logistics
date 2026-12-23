'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Chip,
  ToggleButtonGroup,
  ToggleButton,
  useTheme,
} from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { AppLayout } from '../../../components/layout/AppLayout';
import { RoleGuard } from '../../../components/layout/RoleGuard';
import { CustomBreadcrumbs, CustomButton, CustomLoader } from '../../../components/common';
import {
  useGetPlansQuery,
  useGetCurrentSubscriptionQuery,
  useChangePlanMutation,
} from '../../../services/api/subscriptionsApi';
import { useDispatch } from 'react-redux';
import { showToast } from '../../../store/slices/uiSlice';
import { useTranslation } from '../../../i18n';

export default function SubscriptionsPage() {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { t } = useTranslation();
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');

  const { data: plansData, isLoading: plansLoading } = useGetPlansQuery();
  const { data: subData, isLoading: subLoading } = useGetCurrentSubscriptionQuery();
  const [changePlan, { isLoading: isChanging }] = useChangePlanMutation();

  const plans = plansData?.data || [];
  const currentSub = subData?.data;

  const handlePlanUpgrade = async (planId: string) => {
    try {
      await changePlan({ planId, billingCycle }).unwrap();
      dispatch(
        showToast({
          message: 'Subscription successfully upgraded to your new plan tier!',
          severity: 'success',
        })
      );
    } catch (err: any) {
      dispatch(
        showToast({
          message: err.data?.message || 'Failed to update subscription tier.',
          severity: 'error',
        })
      );
    }
  };

  if (plansLoading || subLoading) {
    return (
      <AppLayout>
        <CustomLoader message="Retrieving subscription tiers and quota limits..." />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <RoleGuard allowedRoles={['SUPER_ADMIN', 'ADMIN', 'CUSTOMER', 'VENDOR', 'SUPPLIER']}>
        <CustomBreadcrumbs
          items={[
            { label: 'Carrier Services', href: '/dashboard' },
            { label: t('nav.subscriptionPlans') },
          ]}
        />

        <Box sx={{ textAlign: 'center', mb: 5, mt: 1 }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: 'text.primary',
              letterSpacing: '-0.025em',
            }}
          >
            {t('subscriptions.title')}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: 'text.secondary',
              mt: 1,
              maxWidth: 620,
              mx: 'auto',
              fontSize: '0.95rem',
            }}
          >
            {t('subscriptions.subtitle')}
          </Typography>

          <Box sx={{ mt: 3.5, display: 'inline-flex' }}>
            <ToggleButtonGroup
              value={billingCycle}
              exclusive
              onChange={(_, val) => val && setBillingCycle(val)}
              sx={{
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : '#F1F5F9',
                p: 0.5,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                '& .MuiToggleButtonGroup-grouped': {
                  border: 0,
                  borderRadius: 2.5,
                  mx: 0.25,
                  px: 2.5,
                  py: 0.8,
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  textTransform: 'none',
                  color: 'text.secondary',
                  '&.Mui-selected': {
                    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                    color: 'text.primary',
                    boxShadow: '0 2px 6px -1px rgba(0, 0, 0, 0.12)',
                  },
                },
              }}
            >
              <ToggleButton value="MONTHLY">
                {t('subscriptions.monthlyBilling')}
              </ToggleButton>
              <ToggleButton value="YEARLY">
                {t('subscriptions.annualBilling')}
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Box>

        {/* Plan Cards Grid */}
        <Grid container spacing={3} alignItems="stretch">
          {plans.map((p: any) => {
            const isCurrent = currentSub?.planId === p.id;
            const price = billingCycle === 'YEARLY' ? p.yearlyPrice : p.monthlyPrice;

            return (
              <Grid item xs={12} sm={6} lg={3} key={p.id}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3.5,
                    borderRadius: 4,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    border: isCurrent
                      ? '2px solid'
                      : p.isPopular
                      ? '2px solid'
                      : '1px solid',
                    borderColor: isCurrent
                      ? 'primary.main'
                      : p.isPopular
                      ? 'secondary.main'
                      : 'divider',
                    backgroundColor: isCurrent
                      ? isDark
                        ? 'rgba(99, 102, 241, 0.08)'
                        : 'rgba(79, 70, 229, 0.03)'
                      : 'background.paper',
                    position: 'relative',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: p.isPopular
                      ? isDark
                        ? '0 10px 30px -5px rgba(124, 58, 237, 0.3)'
                        : '0 10px 25px -5px rgba(79, 70, 229, 0.15)'
                      : isDark
                      ? '0 4px 20px 0 rgba(0, 0, 0, 0.4)'
                      : '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
                    '&:hover': {
                      transform: 'translateY(-3px)',
                      boxShadow: isDark
                        ? '0 14px 35px -4px rgba(0, 0, 0, 0.6)'
                        : '0 12px 28px -4px rgba(0, 0, 0, 0.09)',
                    },
                  }}
                >
                  {p.isPopular && !isCurrent && (
                    <Chip
                      icon={<AutoAwesomeIcon sx={{ fontSize: 13, color: '#FFFFFF !important' }} />}
                      label={t('subscriptions.mostPopular')}
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: -12,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: 'linear-gradient(135deg, #7C3AED 0%, #A855F7 100%)',
                        color: '#FFFFFF',
                        fontWeight: 800,
                        fontSize: '0.68rem',
                        boxShadow: '0 2px 6px rgba(124, 58, 237, 0.35)',
                        px: 0.5,
                      }}
                    />
                  )}
                  {isCurrent && (
                    <Chip
                      label={t('subscriptions.currentPlan')}
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: -12,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        backgroundColor: 'success.main',
                        color: '#FFFFFF',
                        fontWeight: 800,
                        fontSize: '0.68rem',
                        boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)',
                        px: 0.5,
                      }}
                    />
                  )}

                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.01em' }}>
                      {p.name}
                    </Typography>

                    <Box sx={{ my: 2.5, display: 'flex', alignItems: 'baseline' }}>
                      <Typography variant="h3" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.03em' }}>
                        ${Number(price).toLocaleString()}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary', ml: 1, fontWeight: 500 }}>
                        / {billingCycle === 'YEARLY' ? 'year' : 'month'}
                      </Typography>
                    </Box>

                    <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 2.5, mb: 3 }}>
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          color: 'text.secondary',
                          letterSpacing: '0.06em',
                          display: 'block',
                          mb: 1.5,
                          fontSize: '0.68rem',
                        }}
                      >
                        {t('subscriptions.planCapacity')}
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 1, color: 'text.primary' }}>
                        • <strong>{p.maxShipmentsPerMonth}</strong> {t('subscriptions.shipmentsPerMonth')}
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 1, color: 'text.primary' }}>
                        • <strong>{p.maxUsers}</strong> {t('subscriptions.teamSeats')}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.primary' }}>
                        • <strong>{p.maxStorageGb} GB</strong> {t('subscriptions.cloudVault')}
                      </Typography>
                    </Box>

                    <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 2.5 }}>
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          color: 'text.secondary',
                          letterSpacing: '0.06em',
                          display: 'block',
                          mb: 1.5,
                          fontSize: '0.68rem',
                        }}
                      >
                        {t('subscriptions.includedFeatures')}
                      </Typography>
                      {Array.isArray(p.features) &&
                        p.features.map((feat: string) => (
                          <Box key={feat} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.2 }}>
                            <CheckCircleRoundedIcon sx={{ color: 'success.main', fontSize: 16 }} />
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: '0.78rem' }}>
                              {feat.replace(/_/g, ' ')}
                            </Typography>
                          </Box>
                        ))}
                    </Box>
                  </Box>

                  <Box sx={{ mt: 3.5 }}>
                    <CustomButton
                      variant={isCurrent ? 'outlined' : 'contained'}
                      color={p.isPopular ? 'secondary' : 'primary'}
                      fullWidth
                      disabled={isCurrent}
                      loading={isChanging}
                      onClick={() => handlePlanUpgrade(p.id)}
                      sx={{
                        py: 1.25,
                        borderRadius: 2.5,
                      }}
                    >
                      {isCurrent ? t('subscriptions.activePlan') : t('subscriptions.selectPlan')}
                    </CustomButton>
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      </RoleGuard>
    </AppLayout>
  );
}
