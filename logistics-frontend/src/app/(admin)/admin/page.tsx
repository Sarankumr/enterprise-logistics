'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Button,
  Chip,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  useTheme,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { AppLayout } from '../../../components/layout/AppLayout';
import { RoleGuard } from '../../../components/layout/RoleGuard';
import {
  CustomCard,
  CustomButton,
  CustomStatusChip,
  CustomBreadcrumbs,
  CustomLoader,
} from '../../../components/common';
import { CustomTable, ColumnDef } from '../../../components/common/CustomTable';
import { CustomInput } from '../../../components/common/CustomInput';
import {
  useGetAdminSummaryQuery,
  useReviewVendorMutation,
  useUpdateUserStatusMutation,
} from '../../../services/api/adminApi';
import { AdminVendor, AdminUser } from '../../../types/admin.types';

// Icons
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import HistoryToggleOffOutlinedIcon from '@mui/icons-material/HistoryToggleOffOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import DnsOutlinedIcon from '@mui/icons-material/DnsOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';

export default function AdminDashboardPage() {
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const { data: summaryData, isLoading, refetch } = useGetAdminSummaryQuery();
  const [reviewVendorMutation, { isLoading: isReviewing }] = useReviewVendorMutation();
  const [updateUserStatusMutation] = useUpdateUserStatusMutation();

  // Review Modal State
  const [selectedVendor, setSelectedVendor] = useState<AdminVendor | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewAction, setReviewAction] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const summary = summaryData?.data;

  const handleOpenReview = (vendor: AdminVendor, action: 'APPROVED' | 'REJECTED') => {
    setSelectedVendor(vendor);
    setReviewAction(action);
    setReviewNotes('');
    setDialogOpen(true);
  };

  const handleConfirmReview = async () => {
    if (!selectedVendor) return;
    try {
      await reviewVendorMutation({
        id: selectedVendor.id,
        data: {
          status: reviewAction,
          verificationNotes: reviewNotes || (reviewAction === 'APPROVED' ? 'Verified by Admin' : 'Rejected during compliance check'),
        },
      }).unwrap();
      setNotification({
        message: `Vendor ${selectedVendor.companyName} has been ${reviewAction.toLowerCase()} successfully.`,
        type: 'success',
      });
      setDialogOpen(false);
      refetch();
    } catch (err: any) {
      setNotification({
        message: err?.data?.message || 'Failed to update vendor status.',
        type: 'error',
      });
    }
  };

  const handleToggleUserStatus = async (user: AdminUser) => {
    const newStatus = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await updateUserStatusMutation({ id: user.id, status: newStatus }).unwrap();
      setNotification({
        message: `User ${user.email} status updated to ${newStatus}.`,
        type: 'success',
      });
      refetch();
    } catch (err: any) {
      setNotification({
        message: err?.data?.message || 'Failed to update user status.',
        type: 'error',
      });
    }
  };

  const vendorColumns: ColumnDef<AdminVendor>[] = [
    {
      id: 'company',
      label: 'Company / Trade Name',
      render: (vendor) => (
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
            {vendor.companyName}
          </Typography>
          {vendor.tradeName && (
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              DBA: {vendor.tradeName}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: 'tax',
      label: 'Reg # / Tax ID',
      render: (vendor) => (
        <Box>
          <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'text.primary' }}>
            {vendor.businessRegistrationNumber || 'N/A'}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Tax: {vendor.taxIdentificationNumber || 'N/A'}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'contact',
      label: 'Contact Email',
      render: (vendor) => (
        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
          {vendor.contactEmail}
        </Typography>
      ),
    },
    {
      id: 'industry',
      label: 'Industry',
      render: (vendor) => (
        <Chip
          size="small"
          label={vendor.industry || 'Freight 3PL'}
          sx={{
            fontSize: '0.72rem',
            fontWeight: 600,
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9',
            color: 'text.secondary',
          }}
        />
      ),
    },
    {
      id: 'status',
      label: 'Status',
      render: (vendor) => <CustomStatusChip status={vendor.status} />,
    },
    {
      id: 'actions',
      label: 'Actions',
      align: 'right',
      render: (vendor) => (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button
            variant="contained"
            color="success"
            size="small"
            startIcon={<CheckCircleOutlineIcon />}
            onClick={() => handleOpenReview(vendor, 'APPROVED')}
            sx={{ fontSize: '0.75rem', py: 0.3, px: 1.25, borderRadius: 2 }}
          >
            Approve
          </Button>
          <Button
            variant="outlined"
            color="error"
            size="small"
            startIcon={<HighlightOffIcon />}
            onClick={() => handleOpenReview(vendor, 'REJECTED')}
            sx={{ fontSize: '0.75rem', py: 0.3, px: 1.25, borderRadius: 2 }}
          >
            Reject
          </Button>
        </Box>
      ),
    },
  ];

  const userColumns: ColumnDef<AdminUser>[] = [
    {
      id: 'name',
      label: 'User Account',
      render: (user) => (
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
            {user.firstName} {user.lastName}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
            {user.email}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'roles',
      label: 'Assigned Roles',
      render: (user) => (
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
          {user.roles.map((r) => (
            <Chip
              key={r}
              label={r.replace(/_/g, ' ')}
              size="small"
              sx={{
                fontSize: '0.68rem',
                height: 20,
                fontWeight: 600,
                backgroundColor: isDark ? 'rgba(99, 102, 241, 0.15)' : '#EEF2FF',
                color: 'primary.main',
              }}
            />
          ))}
        </Box>
      ),
    },
    {
      id: 'status',
      label: 'Status',
      render: (user) => <CustomStatusChip status={user.status} />,
    },
    {
      id: 'actions',
      label: 'Quick Action',
      align: 'right',
      render: (user) => (
        <Button
          variant="text"
          size="small"
          color={user.status === 'ACTIVE' ? 'warning' : 'success'}
          onClick={() => handleToggleUserStatus(user)}
          sx={{ fontSize: '0.75rem', fontWeight: 700 }}
        >
          {user.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
        </Button>
      ),
    },
  ];

  if (isLoading) {
    return (
      <AppLayout>
        <CustomLoader message="Loading administrative command center telemetry..." />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <RoleGuard allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
        <CustomBreadcrumbs
          items={[
            { label: 'Workspaces', href: '/dashboard' },
            { label: 'System Administration' },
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

        {/* Header & Quick Action Buttons */}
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
              <AdminPanelSettingsOutlinedIcon sx={{ fontSize: 32, color: 'primary.main' }} />
              <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.02em' }}>
                Admin Command Center
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              Full RBAC oversight, vendor verification dossiers, user account provisioning, and system audit logs.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            <CustomButton
              variant="contained"
              color="primary"
              startIcon={<PersonAddOutlinedIcon />}
              onClick={() => router.push('/admin/users?action=create')}
            >
              Provision User
            </CustomButton>
            <CustomButton
              variant="outlined"
              startIcon={<VerifiedUserOutlinedIcon />}
              onClick={() => router.push('/admin/vendors')}
            >
              Vendor Review Desk
            </CustomButton>
            <CustomButton
              variant="outlined"
              startIcon={<SecurityOutlinedIcon />}
              onClick={() => router.push('/admin/roles')}
            >
              RBAC Matrix
            </CustomButton>
          </Box>
        </Box>

        {/* Top KPI Cards */}
        <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
          {/* Card 1: Total Users */}
          <Grid item xs={12} sm={6} md={3}>
            <CustomCard sx={{ height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
                  Enterprise Users
                </Typography>
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: 2,
                    backgroundColor: isDark ? 'rgba(99, 102, 241, 0.18)' : 'rgba(79, 70, 229, 0.1)',
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <PeopleAltOutlinedIcon sx={{ fontSize: 22 }} />
                </Box>
              </Box>
              <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'text.primary', lineHeight: 1.1 }}>
                {summary?.users?.total ?? 10}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5 }}>
                <Chip
                  size="small"
                  label={`${summary?.users?.active ?? 10} Active`}
                  sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700, backgroundColor: isDark ? 'rgba(16, 185, 129, 0.18)' : '#ECFDF5', color: 'success.main' }}
                />
                {Boolean(summary?.users?.suspended) && (
                  <Chip
                    size="small"
                    label={`${summary?.users?.suspended} Suspended`}
                    sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700, backgroundColor: isDark ? 'rgba(239, 68, 68, 0.18)' : '#FEF2F2', color: 'error.main' }}
                  />
                )}
              </Box>
            </CustomCard>
          </Grid>

          {/* Card 2: Pending Vendor Onboarding */}
          <Grid item xs={12} sm={6} md={3}>
            <CustomCard sx={{ height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
                  Pending Verifications
                </Typography>
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: 2,
                    backgroundColor: isDark ? 'rgba(245, 158, 11, 0.18)' : '#FFFBEB',
                    color: 'warning.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <VerifiedUserOutlinedIcon sx={{ fontSize: 22 }} />
                </Box>
              </Box>
              <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: summary?.vendors?.pendingReview ? 'warning.main' : 'text.primary', lineHeight: 1.1 }}>
                {summary?.vendors?.pendingReview ?? 0}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5 }}>
                <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                  {summary?.vendors?.approved ?? 1} carriers approved & active
                </Typography>
              </Box>
            </CustomCard>
          </Grid>

          {/* Card 3: Total Partners & Carriers */}
          <Grid item xs={12} sm={6} md={3}>
            <CustomCard sx={{ height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
                  Total 3PL Carriers
                </Typography>
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: 2,
                    backgroundColor: isDark ? 'rgba(16, 185, 129, 0.18)' : '#ECFDF5',
                    color: 'success.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <BusinessOutlinedIcon sx={{ fontSize: 22 }} />
                </Box>
              </Box>
              <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'text.primary', lineHeight: 1.1 }}>
                {summary?.vendors?.total ?? 1}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5 }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'success.main' }} />
                <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                  Workflow 1 verification pipeline
                </Typography>
              </Box>
            </CustomCard>
          </Grid>

          {/* Card 4: System Health & Uptime */}
          <Grid item xs={12} sm={6} md={3}>
            <CustomCard sx={{ height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
                  System Health & Uptime
                </Typography>
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: 2,
                    backgroundColor: isDark ? 'rgba(59, 130, 246, 0.18)' : '#EFF6FF',
                    color: 'info.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <DnsOutlinedIcon sx={{ fontSize: 22 }} />
                </Box>
              </Box>
              <Typography sx={{ fontSize: '1.4rem', fontWeight: 800, color: 'success.main', lineHeight: 1.1, py: 0.4 }}>
                {summary?.health?.status ?? 'OPERATIONAL'}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5 }}>
                <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                  Uptime: {Math.floor((summary?.health?.uptimeSeconds || 360) / 60)}m • Node {summary?.health?.nodeVersion || 'v20'}
                </Typography>
              </Box>
            </CustomCard>
          </Grid>
        </Grid>

        {/* Section 1: Pending Vendor Approvals (Workflow 1) */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.01em' }}>
                Pending Vendor Onboarding & Verification Dossiers
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Logistics vendor applications awaiting administrative tax, GST, and license authorization (Workflow 1)
              </Typography>
            </Box>
            <Button
              variant="outlined"
              size="small"
              onClick={() => router.push('/admin/vendors')}
              endIcon={<ArrowForwardIcon />}
              sx={{ borderRadius: 2 }}
            >
              View All Vendors
            </Button>
          </Box>
          <CustomTable
            columns={vendorColumns}
            data={summary?.vendors?.pendingList || []}
            emptyMessage="No vendors currently pending review"
            emptySubtitle="All carrier applications have been thoroughly verified and approved."
          />
        </Box>

        {/* Section 2: Recent User Accounts & System Audit Log Stream */}
        <Grid container spacing={3}>
          {/* Recent Users Snapshot */}
          <Grid item xs={12} lg={7}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.01em' }}>
                  Recent User Registrations & Accounts
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Recently created enterprise accounts across all 10 operational roles
                </Typography>
              </Box>
              <Button
                variant="outlined"
                size="small"
                onClick={() => router.push('/admin/users')}
                endIcon={<ArrowForwardIcon />}
                sx={{ borderRadius: 2 }}
              >
                Manage All Users
              </Button>
            </Box>
            <CustomTable
              columns={userColumns}
              data={summary?.users?.recent || []}
              emptyMessage="No recent users found"
              emptySubtitle="No user registrations recorded in this operational window."
            />
          </Grid>

          {/* System Audit Stream */}
          <Grid item xs={12} lg={5}>
            <CustomCard
              title="System Audit Trail Stream"
              subtitle="Immutable event logs of administrative & compliance actions"
              action={
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => router.push('/admin/audit-logs')}
                  endIcon={<ArrowForwardIcon />}
                  sx={{ borderRadius: 2 }}
                >
                  Full Trail
                </Button>
              }
              noPadding
            >
              <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {summary?.audit?.recentLogs?.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                    No audit logs recorded yet.
                  </Typography>
                ) : (
                  summary?.audit?.recentLogs?.map((log) => (
                    <Paper
                      key={log.id}
                      elevation={0}
                      sx={{
                        p: 1.5,
                        borderRadius: 2.5,
                        border: '1px solid',
                        borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)',
                        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : '#FAFAFA',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Chip
                            label={log.action}
                            size="small"
                            color={
                              log.action === 'APPROVE'
                                ? 'success'
                                : log.action === 'REJECT'
                                ? 'error'
                                : log.action === 'CREATE'
                                ? 'primary'
                                : 'default'
                            }
                            sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700 }}
                          />
                          <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                            {log.entityType}
                          </Typography>
                        </Box>
                        <Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'text.primary' }}>
                          Actor: {log.user?.email || 'System / Automated'}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Typography>
                    </Paper>
                  ))
                )}
              </Box>
            </CustomCard>
          </Grid>
        </Grid>

        {/* Verification Review Confirmation Dialog */}
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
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
            {reviewAction === 'APPROVED' ? 'Authorize & Approve Vendor' : 'Reject Vendor Application'}
          </DialogTitle>
          <DialogContent>
            {selectedVendor && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
                  You are evaluating the onboarding dossier for <strong style={{ color: theme.palette.text.primary }}>{selectedVendor.companyName}</strong>.
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    mb: 2.5,
                    borderRadius: 2.5,
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
                    borderColor: 'divider',
                  }}
                >
                  <Typography variant="caption" color="text.secondary" display="block">
                    Registration Number: {selectedVendor.businessRegistrationNumber || 'N/A'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Tax ID (EIN/VAT): {selectedVendor.taxIdentificationNumber || 'N/A'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Contact: {selectedVendor.contactEmail} ({selectedVendor.contactPhone || 'No phone'})
                  </Typography>
                </Paper>
                <CustomInput
                  fullWidth
                  multiline
                  rows={3}
                  label="Verification Notes & Compliance Comments"
                  placeholder="Enter audit rationale, verified certificates, or rejection reasons..."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                />
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setDialogOpen(false)} color="inherit">
              Cancel
            </Button>
            <CustomButton
              variant="contained"
              color={reviewAction === 'APPROVED' ? 'success' : 'error'}
              onClick={handleConfirmReview}
              loading={isReviewing}
            >
              Confirm {reviewAction === 'APPROVED' ? 'Approval' : 'Rejection'}
            </CustomButton>
          </DialogActions>
        </Dialog>
      </RoleGuard>
    </AppLayout>
  );
}
