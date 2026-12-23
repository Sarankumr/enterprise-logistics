'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Alert,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { useParams, useRouter } from 'next/navigation';
import { AppLayout } from '../../../../components/layout/AppLayout';
import { RoleGuard } from '../../../../components/layout/RoleGuard';
import {
  CustomButton,
  CustomBreadcrumbs,
  CustomLoader,
} from '../../../../components/common';
import {
  useGetDashboardMetricsQuery,
  useGetRoleMetricsQuery,
  useExecuteRoleActionMutation,
} from '../../../../services/api/analyticsApi';
import { UserRole } from '../../../../types/auth.types';

// Icons
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import DirectionsBoatOutlinedIcon from '@mui/icons-material/DirectionsBoatOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import AddIcon from '@mui/icons-material/Add';
import WarehouseOutlinedIcon from '@mui/icons-material/WarehouseOutlined';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import DashboardCustomizeOutlinedIcon from '@mui/icons-material/DashboardCustomizeOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import SpeedOutlinedIcon from '@mui/icons-material/SpeedOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';

// Cross-console feature tabs
import { FleetDeliveryDashboard } from '../../../../components/dashboard/FleetDeliveryDashboard';
import { GlobalCoverageMap } from '../../../../components/dashboard/GlobalCoverageMap';
import { StatisticsChartsSection } from '../../../../components/dashboard/StatisticsChartsSection';

// Modular Role Workspaces (separated per role)
import {
  CustomerWorkspace,
  VendorWorkspace,
  SupplierWorkspace,
  WarehouseWorkspace,
  ProcurementWorkspace,
  FinanceWorkspace,
  CustomsWorkspace,
  OperatorWorkspace,
  AdminWorkspace,
} from '../../../../components/roles';

export default function RoleDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const roleSlug = (params?.role as string) || 'customer';

  // Navigation / View Tabs
  const [activeConsole, setActiveConsole] = useState<'workspace' | 'fleet' | 'map' | 'analytics'>('workspace');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Action Dialog State
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    action: string;
    id: string;
    title: string;
    description: string;
  }>({
    open: false,
    action: '',
    id: '',
    title: '',
    description: '',
  });

  // Queries & Mutations
  const { data: generalMetricsData, isLoading: genLoading } = useGetDashboardMetricsQuery();
  const { data: roleMetricsData, isLoading: roleLoading, refetch: refetchRole } = useGetRoleMetricsQuery(roleSlug);
  const [executeActionMutation, { isLoading: isExecuting }] = useExecuteRoleActionMutation();

  const roleData = roleMetricsData?.data;

  const roleTitleMap: Record<string, string> = {
    'super-admin': 'Super Administrator Command Center',
    'admin': 'Enterprise Operations & Systems Console',
    'customer': 'Customer Freight & Consignment Portal',
    'vendor': 'Carrier & Freight Partner Hub',
    'supplier': 'Vendor & Supplier Order Fulfillment Station',
    'operator': 'Fleet & Cargo Dispatch Console',
    'warehouse-manager': 'Warehouse & Stock Fulfillment Center',
    'procurement-officer': 'Procurement & Purchase Order Workspace',
    'finance-officer': 'Financial Settlements & Invoicing Portal',
    'customs-officer': 'Customs Compliance & Cross-Border Registry',
  };

  const currentRoleTitle = roleData?.roleTitle || roleTitleMap[roleSlug] || 'Enterprise Logistics Dashboard';

  const roleRequiredMap: Record<string, UserRole[]> = {
    'super-admin': ['SUPER_ADMIN'],
    'admin': ['SUPER_ADMIN', 'ADMIN'],
    'customer': ['SUPER_ADMIN', 'ADMIN', 'CUSTOMER'],
    'vendor': ['SUPER_ADMIN', 'ADMIN', 'VENDOR'],
    'supplier': ['SUPER_ADMIN', 'ADMIN', 'SUPPLIER'],
    'operator': ['SUPER_ADMIN', 'ADMIN', 'LOGISTICS_OPERATOR'],
    'warehouse-manager': ['SUPER_ADMIN', 'ADMIN', 'WAREHOUSE_MANAGER'],
    'procurement-officer': ['SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER'],
    'finance-officer': ['SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER'],
    'customs-officer': ['SUPER_ADMIN', 'ADMIN', 'IMPORT_EXPORT_MANAGER'],
  };

  const requiredRoles: UserRole[] = roleRequiredMap[roleSlug] || ['CUSTOMER'];

  const handleTriggerAction = (action: string, id: string, title: string, description: string) => {
    setActionDialog({ open: true, action, id, title, description });
  };

  const handleConfirmAction = async () => {
    try {
      await executeActionMutation({
        action: actionDialog.action,
        id: actionDialog.id,
        notes: `Executed via ${currentRoleTitle}`,
      }).unwrap();
      setNotification({
        message: `${actionDialog.title} completed successfully.`,
        type: 'success',
      });
      setActionDialog((prev) => ({ ...prev, open: false }));
      refetchRole();
    } catch (err: any) {
      setNotification({
        message: err?.data?.message || 'Failed to complete workflow action.',
        type: 'error',
      });
    }
  };

  if (genLoading && roleLoading) {
    return (
      <AppLayout>
        <CustomLoader message="Loading dedicated operational console..." />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <RoleGuard allowedRoles={requiredRoles}>
        <CustomBreadcrumbs
          items={[
            { label: 'Workspaces', href: '/dashboard' },
            { label: currentRoleTitle },
          ]}
        />

        {notification && (
          <Alert
            severity={notification.type}
            onClose={() => setNotification(null)}
            sx={{ mb: 3, borderRadius: 2 }}
          >
            {notification.message}
          </Alert>
        )}

        {/* Top Header & Role Workspace Title */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            gap: 2,
            mb: 3.5,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              {roleSlug === 'customer' && <LocalShippingOutlinedIcon sx={{ fontSize: 30, color: 'primary.main' }} />}
              {roleSlug === 'vendor' && <DirectionsBoatOutlinedIcon sx={{ fontSize: 30, color: 'secondary.main' }} />}
              {roleSlug === 'supplier' && <Inventory2OutlinedIcon sx={{ fontSize: 30, color: 'info.main' }} />}
              {roleSlug === 'warehouse-manager' && <WarehouseOutlinedIcon sx={{ fontSize: 30, color: 'warning.main' }} />}
              {roleSlug === 'procurement-officer' && <ShoppingBagOutlinedIcon sx={{ fontSize: 30, color: 'success.main' }} />}
              {roleSlug === 'finance-officer' && <AccountBalanceWalletOutlinedIcon sx={{ fontSize: 30, color: 'success.main' }} />}
              {roleSlug === 'customs-officer' && <ShieldOutlinedIcon sx={{ fontSize: 30, color: 'secondary.main' }} />}
              {roleSlug === 'operator' && <SpeedOutlinedIcon sx={{ fontSize: 30, color: 'primary.main' }} />}
              {(roleSlug === 'admin' || roleSlug === 'super-admin') && <AdminPanelSettingsOutlinedIcon sx={{ fontSize: 30, color: 'primary.main' }} />}

              <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.02em' }}>
                {currentRoleTitle}
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              Specialized operational telemetry, real-time dispatches, and role-governed task workflows.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            {(roleSlug === 'admin' || roleSlug === 'super-admin') && (
              <CustomButton
                variant="outlined"
                color="primary"
                startIcon={<AdminPanelSettingsOutlinedIcon />}
                onClick={() => router.push('/admin')}
              >
                Admin Command Center
              </CustomButton>
            )}
            {roleSlug === 'customer' && (
              <CustomButton
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={() => router.push('/shipments/new')}
              >
                Book Consignment
              </CustomButton>
            )}
            {roleSlug === 'procurement-officer' && (
              <CustomButton
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={() => router.push('/procurement')}
              >
                Create Purchase Order
              </CustomButton>
            )}
            {roleSlug === 'operator' && (
              <CustomButton
                variant="contained"
                color="primary"
                startIcon={<LocalShippingOutlinedIcon />}
                onClick={() => router.push('/shipments')}
              >
                Dispatch Queue
              </CustomButton>
            )}
          </Box>
        </Box>

        {/* Console Switcher Navigation Pill Bar */}
        <Paper
          elevation={0}
          sx={{
            p: 0.75,
            mb: 3.5,
            borderRadius: 3.5,
            backgroundColor: isDark ? 'rgba(30, 34, 56, 0.75)' : '#F1F5F9',
            backdropFilter: 'blur(16px)',
            border: '1px solid',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
            display: 'flex',
            gap: 1,
            overflowX: 'auto',
          }}
        >
          {[
            { id: 'workspace', label: `⚡ ${currentRoleTitle.split(' ')[0]} Workspace`, icon: <DashboardCustomizeOutlinedIcon sx={{ fontSize: 18 }} /> },
            { id: 'fleet', label: '🚚 Fleet & Telematics (Image 1)', icon: <LocalShippingOutlinedIcon sx={{ fontSize: 18 }} /> },
            { id: 'map', label: '🌐 Global Territory Coverage (Image 2)', icon: <PublicOutlinedIcon sx={{ fontSize: 18 }} /> },
            { id: 'analytics', label: '📊 Revenue & Sells Analytics (Image 3)', icon: <InsightsOutlinedIcon sx={{ fontSize: 18 }} /> },
          ].map((tab) => {
            const isSelected = activeConsole === tab.id;
            return (
              <Button
                key={tab.id}
                onClick={() => setActiveConsole(tab.id as any)}
                startIcon={tab.icon}
                sx={{
                  py: 1,
                  px: 2.25,
                  borderRadius: 2.5,
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  textTransform: 'none',
                  backgroundColor: isSelected
                    ? (isDark ? 'rgba(132, 204, 22, 0.2)' : '#FFFFFF')
                    : 'transparent',
                  color: isSelected
                    ? (isDark ? '#A3E635' : '#0F172A')
                    : 'text.secondary',
                  boxShadow: isSelected
                    ? (isDark ? '0 0 16px rgba(163, 230, 53, 0.25)' : '0 2px 10px rgba(0, 0, 0, 0.08)')
                    : 'none',
                  border: isSelected
                    ? (isDark ? '1px solid rgba(163, 230, 53, 0.4)' : '1px solid rgba(0, 0, 0, 0.06)')
                    : '1px solid transparent',
                  '&:hover': {
                    backgroundColor: isSelected
                      ? (isDark ? 'rgba(132, 204, 22, 0.25)' : '#FFFFFF')
                      : (isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)'),
                  },
                }}
              >
                {tab.label}
              </Button>
            );
          })}
        </Paper>

        {/* Global Components when tabs selected */}
        {activeConsole === 'fleet' && (
          <Box sx={{ mb: 4 }}>
            <FleetDeliveryDashboard />
          </Box>
        )}
        {activeConsole === 'map' && (
          <Box sx={{ mb: 4 }}>
            <GlobalCoverageMap />
          </Box>
        )}
        {activeConsole === 'analytics' && (
          <Box sx={{ mb: 4 }}>
            <StatisticsChartsSection />
          </Box>
        )}

        {/* DEDICATED ROLE WORKSPACES (Modular per role) */}
        {activeConsole === 'workspace' && (
          <>
            {roleSlug === 'customer' && (
              <CustomerWorkspace data={roleData} onTriggerAction={handleTriggerAction} />
            )}
            {roleSlug === 'vendor' && (
              <VendorWorkspace data={roleData} onTriggerAction={handleTriggerAction} />
            )}
            {roleSlug === 'supplier' && (
              <SupplierWorkspace data={roleData} onTriggerAction={handleTriggerAction} />
            )}
            {roleSlug === 'warehouse-manager' && (
              <WarehouseWorkspace data={roleData} onTriggerAction={handleTriggerAction} />
            )}
            {roleSlug === 'procurement-officer' && (
              <ProcurementWorkspace data={roleData} onTriggerAction={handleTriggerAction} />
            )}
            {roleSlug === 'finance-officer' && (
              <FinanceWorkspace data={roleData} onTriggerAction={handleTriggerAction} />
            )}
            {roleSlug === 'customs-officer' && (
              <CustomsWorkspace data={roleData} onTriggerAction={handleTriggerAction} />
            )}
            {roleSlug === 'operator' && (
              <OperatorWorkspace data={roleData} onTriggerAction={handleTriggerAction} />
            )}
            {(roleSlug === 'admin' || roleSlug === 'super-admin') && (
              <AdminWorkspace data={roleData} />
            )}
          </>
        )}

        {/* Operational Workflow Action Confirmation Dialog */}
        <Dialog
          open={actionDialog.open}
          onClose={() => setActionDialog((prev) => ({ ...prev, open: false }))}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3.5,
              backgroundColor: isDark ? '#0F1424' : '#FFFFFF',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
              p: 1,
            },
          }}
        >
          <DialogTitle sx={{ fontWeight: 800, fontSize: '1.2rem' }}>
            {actionDialog.title}
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
              {actionDialog.description}
            </Typography>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                mt: 2,
                borderRadius: 2.5,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
              }}
            >
              <Typography variant="caption" color="text.secondary" display="block">
                Target Entity ID: {actionDialog.id}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                Authorized Operational Role: {currentRoleTitle}
              </Typography>
            </Paper>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setActionDialog((prev) => ({ ...prev, open: false }))} color="inherit">
              Cancel
            </Button>
            <CustomButton
              variant="contained"
              color="primary"
              onClick={handleConfirmAction}
              loading={isExecuting}
            >
              Execute Action
            </CustomButton>
          </DialogActions>
        </Dialog>
      </RoleGuard>
    </AppLayout>
  );
}
