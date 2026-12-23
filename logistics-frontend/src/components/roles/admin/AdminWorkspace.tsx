'use client';

import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Button,
  Paper,
  useTheme,
} from '@mui/material';
import { useRouter } from 'next/navigation';

// Icons
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import HistoryToggleOffOutlinedIcon from '@mui/icons-material/HistoryToggleOffOutlined';

interface AdminWorkspaceProps {
  data?: any;
}

export const AdminWorkspace: React.FC<AdminWorkspaceProps> = () => {
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, md: 4 },
          mb: 3.5,
          borderRadius: '28px', // Ultra-curved luxury card from Image 2
          backgroundColor: isDark ? 'rgba(17, 24, 39, 0.75)' : '#FFFFFF',
          border: '1px solid',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
          boxShadow: isDark ? '0 8px 30px rgba(0, 0, 0, 0.4)' : '0 4px 20px rgba(0, 0, 0, 0.03)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: 2,
            mb: 3.5,
          }}
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.01em' }}>
              Administrative Governance & Systems Console
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              Centralized security administration, RBAC roles matrix, vendor verification dossiers, and audit trails.
            </Typography>
          </Box>
          <Button
            variant="contained"
            onClick={() => router.push('/admin')}
            sx={{
              backgroundColor: isDark ? '#6366F1' : '#0F172A',
              color: '#FFFFFF',
              borderRadius: '24px', // Full pill from Image 2
              px: 3.5,
              py: 1.25,
              fontWeight: 800,
              fontSize: '0.86rem',
              textTransform: 'none',
              boxShadow: '0 4px 14px rgba(15, 23, 42, 0.15)',
              '&:hover': {
                backgroundColor: isDark ? '#4F46E5' : '#1E293B',
              },
            }}
          >
            Launch Command Center
          </Button>
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => router.push('/admin/users')}
              startIcon={<PersonOutlineIcon sx={{ color: 'primary.main' }} />}
              sx={{
                py: 1.6,
                px: 2.5,
                borderRadius: '28px', // Full rounded pill from Image 2
                border: '1px solid',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.14)' : '#E2E8F0',
                backgroundColor: isDark ? 'transparent' : '#FFFFFF',
                color: 'text.primary',
                fontWeight: 700,
                fontSize: '0.84rem',
                textTransform: 'none',
                boxShadow: isDark ? 'none' : '0 2px 8px rgba(0, 0, 0, 0.02)',
                '&:hover': {
                  borderColor: isDark ? '#818CF8' : '#0F172A',
                  backgroundColor: isDark ? 'rgba(99, 102, 241, 0.08)' : '#F8FAFC',
                },
              }}
            >
              User Account Provisioning
            </Button>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => router.push('/admin/vendors')}
              startIcon={<BusinessOutlinedIcon sx={{ color: 'warning.main' }} />}
              sx={{
                py: 1.6,
                px: 2.5,
                borderRadius: '28px', // Full rounded pill from Image 2
                border: '1px solid',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.14)' : '#E2E8F0',
                backgroundColor: isDark ? 'transparent' : '#FFFFFF',
                color: 'text.primary',
                fontWeight: 700,
                fontSize: '0.84rem',
                textTransform: 'none',
                boxShadow: isDark ? 'none' : '0 2px 8px rgba(0, 0, 0, 0.02)',
                '&:hover': {
                  borderColor: isDark ? '#818CF8' : '#0F172A',
                  backgroundColor: isDark ? 'rgba(99, 102, 241, 0.08)' : '#F8FAFC',
                },
              }}
            >
              Vendor Verification Dossiers
            </Button>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => router.push('/admin/roles')}
              startIcon={<SecurityOutlinedIcon sx={{ color: 'secondary.main' }} />}
              sx={{
                py: 1.6,
                px: 2.5,
                borderRadius: '28px', // Full rounded pill from Image 2
                border: '1px solid',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.14)' : '#E2E8F0',
                backgroundColor: isDark ? 'transparent' : '#FFFFFF',
                color: 'text.primary',
                fontWeight: 700,
                fontSize: '0.84rem',
                textTransform: 'none',
                boxShadow: isDark ? 'none' : '0 2px 8px rgba(0, 0, 0, 0.02)',
                '&:hover': {
                  borderColor: isDark ? '#818CF8' : '#0F172A',
                  backgroundColor: isDark ? 'rgba(99, 102, 241, 0.08)' : '#F8FAFC',
                },
              }}
            >
              10-Role RBAC Matrix
            </Button>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => router.push('/admin/audit-logs')}
              startIcon={<HistoryToggleOffOutlinedIcon sx={{ color: 'info.main' }} />}
              sx={{
                py: 1.6,
                px: 2.5,
                borderRadius: '28px', // Full rounded pill from Image 2
                border: '1px solid',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.14)' : '#E2E8F0',
                backgroundColor: isDark ? 'transparent' : '#FFFFFF',
                color: 'text.primary',
                fontWeight: 700,
                fontSize: '0.84rem',
                textTransform: 'none',
                boxShadow: isDark ? 'none' : '0 2px 8px rgba(0, 0, 0, 0.02)',
                '&:hover': {
                  borderColor: isDark ? '#818CF8' : '#0F172A',
                  backgroundColor: isDark ? 'rgba(99, 102, 241, 0.08)' : '#F8FAFC',
                },
              }}
            >
              Immutable System Audit Logs
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};
