'use client';

import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  LinearProgress,
  useTheme,
} from '@mui/material';
import { AppLayout } from '../../../components/layout/AppLayout';
import { RoleGuard } from '../../../components/layout/RoleGuard';
import { CustomBreadcrumbs, CustomCard, CustomLoader } from '../../../components/common';
import { useGetDashboardMetricsQuery } from '../../../services/api/analyticsApi';
import { StatisticsChartsSection } from '../../../components/dashboard/StatisticsChartsSection';
import { GlobalCoverageMap } from '../../../components/dashboard/GlobalCoverageMap';

export default function AnalyticsPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { data, isLoading } = useGetDashboardMetricsQuery();
  const metrics = data?.data;

  if (isLoading) {
    return (
      <AppLayout>
        <CustomLoader message="Aggregating supply chain business intelligence..." />
      </AppLayout>
    );
  }

  const monthlyTrends = [
    { month: 'Jan', revenue: 78500, shipments: 34 },
    { month: 'Feb', revenue: 89200, shipments: 41 },
    { month: 'Mar', revenue: 104500, shipments: 49 },
    { month: 'Apr', revenue: 95400, shipments: 43 },
    { month: 'May', revenue: 112000, shipments: 52 },
    { month: 'Jun', revenue: 128400, shipments: 61 },
  ];

  return (
    <AppLayout>
      <RoleGuard allowedRoles={['SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER']}>
        <CustomBreadcrumbs
          items={[
            { label: 'Executive Operations', href: '/dashboard' },
            { label: 'Analytics & Reporting Engine' },
          ]}
        />

        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" fontWeight={800} color="text.primary">
            Logistics Intelligence & Analytics
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Global freight throughput, carrier performance, and multi-modal revenue insights
          </Typography>
        </Box>

        {/* Executive Sells & Statistics Dashboard (Phoenix Design Reference) */}
        <Box sx={{ mb: 4 }}>
          <StatisticsChartsSection />
        </Box>

        {/* Global Distribution & Territory Coverage Map */}
        <Box sx={{ mb: 4 }}>
          <GlobalCoverageMap />
        </Box>

        {/* Monthly Revenue Performance Bars */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} lg={8}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: '28px',
                border: '1px solid',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
                backgroundColor: isDark ? 'rgba(17, 24, 39, 0.75)' : '#FFFFFF',
                boxShadow: isDark ? '0 8px 30px rgba(0, 0, 0, 0.4)' : '0 4px 20px rgba(0, 0, 0, 0.03)',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.01em' }}>
                Monthly Freight Turnover & Shipments
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 3 }}>
                Revenue trajectory over the past 6 operational cycles
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.75 }}>
                {monthlyTrends.map((t: any) => {
                  const percent = Math.min(100, Math.round((t.revenue / 130000) * 100));
                  return (
                    <Box key={t.month}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                          {t.month} • {t.shipments} consignments
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                          ${t.revenue.toLocaleString()} USD
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={percent}
                        sx={{
                          height: 7,
                          borderRadius: '10px',
                          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#EEF2F6',
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: isDark ? '#818CF8' : '#7C3AED',
                            borderRadius: '10px',
                          },
                        }}
                      />
                    </Box>
                  );
                })}
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} lg={4}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, md: 4 },
                height: '100%',
                borderRadius: '28px',
                border: '1px solid',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
                backgroundColor: isDark ? 'rgba(17, 24, 39, 0.75)' : '#FFFFFF',
                boxShadow: isDark ? '0 8px 30px rgba(0, 0, 0, 0.4)' : '0 4px 20px rgba(0, 0, 0, 0.03)',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.01em' }}>
                Consignment Mode Share
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 3 }}>
                Volume proportion across transportation channels
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: '20px',
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
                  }}
                >
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, letterSpacing: '0.04em' }}>
                    OCEAN CONTAINER (FCL/LCL)
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', my: 0.5 }}>
                    {metrics?.shipments?.byMethod?.containers ?? 1} Active
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Represents 58% of overall metric tonnage
                  </Typography>
                </Paper>

                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: '20px',
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
                  }}
                >
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, letterSpacing: '0.04em' }}>
                    INTERNATIONAL AIR CARGO
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: '#F59E0B', my: 0.5 }}>
                    {metrics?.shipments?.byMethod?.airCargo ?? 1} Active
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Average transit delivery time: 38 hours
                  </Typography>
                </Paper>

                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: '20px',
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
                  }}
                >
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, letterSpacing: '0.04em' }}>
                    PARCEL COURIER CONSIGNMENTS
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: '#10B981', my: 0.5 }}>
                    {metrics?.shipments?.byMethod?.parcels ?? 1} Active
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    99.4% on-time last-mile SLA delivery rate
                  </Typography>
                </Paper>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </RoleGuard>
    </AppLayout>
  );
}
