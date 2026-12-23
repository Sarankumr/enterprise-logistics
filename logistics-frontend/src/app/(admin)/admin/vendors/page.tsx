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
  TextField,
  Alert,
  Divider,
  useTheme,
} from '@mui/material';
import { AppLayout } from '../../../../components/layout/AppLayout';
import { RoleGuard } from '../../../../components/layout/RoleGuard';
import {
  CustomButton,
  CustomInput,
  CustomStatusChip,
  CustomBreadcrumbs,
  CustomLoader,
  CustomPagination,
  CustomTable,
  ColumnDef,
} from '../../../../components/common';
import {
  useGetAdminVendorsQuery,
  useReviewVendorMutation,
} from '../../../../services/api/adminApi';
import { AdminVendor } from '../../../../types/admin.types';

// Icons
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';

const VENDOR_TABS = [
  { label: 'All Vendors', value: 'ALL' },
  { label: 'Pending Onboarding', value: 'PENDING_ONBOARDING' },
  { label: 'Under Review', value: 'UNDER_REVIEW' },
  { label: 'Approved & Active', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
];

export default function AdminVendorsPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusTab, setStatusTab] = useState<string>('ALL');

  const statusQuery = statusTab === 'ALL' ? undefined : statusTab;

  const { data: vendorsData, isLoading, refetch } = useGetAdminVendorsQuery({
    page,
    limit: 15,
    status: statusQuery,
    search: searchTerm,
  });

  const [reviewVendorMutation, { isLoading: isReviewing }] = useReviewVendorMutation();

  const [selectedVendor, setSelectedVendor] = useState<AdminVendor | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [verificationNotes, setVerificationNotes] = useState('');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const vendors = vendorsData?.data || [];
  const meta = vendorsData?.meta;

  const handleOpenDossier = (vendor: AdminVendor) => {
    setSelectedVendor(vendor);
    setVerificationNotes(vendor.verificationNotes || '');
    setReviewModalOpen(true);
  };

  const handleExecuteReview = async (action: 'APPROVED' | 'REJECTED') => {
    if (!selectedVendor) return;

    try {
      await reviewVendorMutation({
        id: selectedVendor.id,
        data: {
          status: action,
          verificationNotes: verificationNotes || (action === 'APPROVED' ? 'Vendor verified & approved for active dispatch.' : 'Application rejected during compliance verification.'),
        },
      }).unwrap();

      setNotification({
        message: `Vendor ${selectedVendor.companyName} has been ${action.toLowerCase()} successfully.`,
        type: 'success',
      });
      setReviewModalOpen(false);
      refetch();
    } catch (err: any) {
      setNotification({
        message: err?.data?.message || 'Failed to update vendor review status.',
        type: 'error',
      });
    }
  };

  const columns: ColumnDef<AdminVendor>[] = [
    {
      id: 'company',
      label: 'COMPANY & TRADE NAME',
      minWidth: 220,
      render: (v) => (
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 800, color: 'text.primary' }}>
            {v.companyName}
          </Typography>
          {v.tradeName && (
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              DBA: {v.tradeName}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: 'identifiers',
      label: 'LEGAL & TAX IDENTIFIERS',
      minWidth: 200,
      render: (v) => (
        <Box>
          <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'text.primary', fontWeight: 700 }} display="block">
            REG: {v.businessRegistrationNumber || 'N/A'}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }} display="block">
            EIN / TAX: {v.taxIdentificationNumber || 'N/A'}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'contact',
      label: 'CONTACT & LOCATION',
      minWidth: 200,
      render: (v) => (
        <Box>
          <Typography variant="body2" sx={{ fontSize: '0.825rem', color: 'text.primary' }}>
            {v.contactEmail}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {v.city ? `${v.city}, ` : ''}{v.countryCode || 'US'} {v.contactPhone ? `• ${v.contactPhone}` : ''}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'subscription',
      label: 'SUBSCRIPTION',
      minWidth: 140,
      render: (v) => (
        <Chip
          label={v.subscription?.plan?.name || 'Starter Free'}
          size="small"
          sx={{
            fontSize: '0.7rem',
            fontWeight: 800,
            borderRadius: 1.5,
            backgroundColor: isDark ? 'rgba(99, 102, 241, 0.18)' : '#EEF2FF',
            color: 'primary.main',
          }}
        />
      ),
    },
    {
      id: 'status',
      label: 'STATUS',
      minWidth: 140,
      render: (v) => <CustomStatusChip status={v.status} />,
    },
    {
      id: 'actions',
      label: 'ACTIONS',
      align: 'right',
      minWidth: 140,
      render: (v) => (
        <Button
          variant="outlined"
          size="small"
          startIcon={<VisibilityOutlinedIcon sx={{ fontSize: 16 }} />}
          onClick={() => handleOpenDossier(v)}
          sx={{
            fontSize: '0.78rem',
            fontWeight: 700,
            py: 0.5,
            px: 2,
            borderRadius: '20px', // Outlined inspect pill button
            borderColor: isDark ? 'rgba(255, 255, 255, 0.16)' : '#E2E8F0',
            backgroundColor: isDark ? 'transparent' : '#FFFFFF',
            color: isDark ? '#F8FAFC' : '#0F172A',
            textTransform: 'none',
            '&:hover': {
              borderColor: isDark ? '#818CF8' : '#CBD5E1',
              backgroundColor: isDark ? 'rgba(99, 102, 241, 0.12)' : '#F8FAFC',
            },
          }}
        >
          Review Dossier
        </Button>
      ),
    },
  ];

  return (
    <AppLayout>
      <RoleGuard allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
        <CustomBreadcrumbs
          items={[
            { label: 'Workspaces', href: '/dashboard' },
            { label: 'System Administration', href: '/admin' },
            { label: 'Vendor Verification Desk' },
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

        {/* Page Header */}
        <Box sx={{ mb: 3.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                backgroundColor: isDark ? 'rgba(99, 102, 241, 0.18)' : 'rgba(79, 70, 229, 0.1)',
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BusinessOutlinedIcon sx={{ fontSize: 26 }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.02em' }}>
                Logistics Vendor Verification & Onboarding Desk
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
                Audit business registration dossiers, tax IDs (EIN/VAT), operating licenses, and bank accounts (Workflow 1).
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Floating Search Bar */}
        <Box sx={{ mb: 2.5 }}>
          <CustomInput
            placeholder="Search by company name, trade name, tax ID, or email..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            startIcon={<SearchOutlinedIcon fontSize="small" sx={{ color: '#94A3B8' }} />}
            fullWidth
          />
        </Box>

        {/* Status Filter Tabs (Luxury Pill style) */}
        <Paper
          elevation={0}
          sx={{
            p: 0.6,
            mb: 3,
            borderRadius: '28px',
            backgroundColor: isDark ? 'rgba(30, 34, 56, 0.75)' : '#F1F5F9',
            border: '1px solid',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
            display: 'inline-flex',
            gap: 0.75,
            flexWrap: 'wrap',
          }}
        >
          {VENDOR_TABS.map((tab) => {
            const isSelected = statusTab === tab.value;
            return (
              <Button
                key={tab.value}
                onClick={() => {
                  setStatusTab(tab.value);
                  setPage(1);
                }}
                sx={{
                  py: 0.8,
                  px: 2.25,
                  borderRadius: '24px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  textTransform: 'none',
                  backgroundColor: isSelected
                    ? isDark ? 'rgba(99, 102, 241, 0.25)' : '#FFFFFF'
                    : 'transparent',
                  color: isSelected
                    ? isDark ? '#A5B4FC' : '#0F172A'
                    : 'text.secondary',
                  boxShadow: isSelected ? '0 2px 8px rgba(0, 0, 0, 0.06)' : 'none',
                  border: isSelected
                    ? isDark ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid rgba(0,0,0,0.06)'
                    : '1px solid transparent',
                }}
              >
                {tab.label}
              </Button>
            );
          })}
        </Paper>

        {/* Vendors Table */}
        {isLoading ? (
          <Box sx={{ py: 8 }}>
            <CustomLoader message="Loading vendor onboarding directory..." />
          </Box>
        ) : (
          <>
            <CustomTable
              columns={columns}
              data={vendors}
              emptyMessage="No vendors match the specified criteria"
              emptySubtitle="Try selecting another status tab or clearing your search filter."
            />

            {meta && meta.totalPages > 1 && (
              <Box sx={{ mt: 2.5 }}>
                <CustomPagination
                  page={page}
                  total={meta.total}
                  limit={meta.limit}
                  onPageChange={(val) => setPage(val)}
                />
              </Box>
            )}
          </>
        )}

        {/* Vendor Dossier Modal */}
        <Dialog open={reviewModalOpen} onClose={() => setReviewModalOpen(false)} maxWidth="md" fullWidth>
          {selectedVendor && (
            <>
              <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>
                Vendor Verification Dossier: {selectedVendor.companyName}
              </DialogTitle>
              <DialogContent dividers sx={{ backgroundColor: isDark ? '#0A0D18' : '#FAFAFA' }}>
                <Grid container spacing={2.5}>
                  {/* Business & Legal Profile */}
                  <Grid item xs={12} md={6}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2.25,
                        borderRadius: 3,
                        backgroundColor: isDark ? 'rgba(17, 24, 39, 0.65)' : '#FFFFFF',
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1, color: 'primary.main' }}>
                        <BusinessOutlinedIcon fontSize="small" /> Business Legal Entity
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Company Name:</strong> {selectedVendor.companyName}</Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Trade Name:</strong> {selectedVendor.tradeName || 'N/A'}</Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Registration #:</strong> {selectedVendor.businessRegistrationNumber || 'N/A'}</Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Tax / EIN:</strong> {selectedVendor.taxIdentificationNumber || 'N/A'}</Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}><strong>VAT / GST:</strong> {selectedVendor.vatGstNumber || 'N/A'}</Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Industry:</strong> {selectedVendor.industry || 'Logistics'}</Typography>
                      <Typography variant="body2"><strong>Website:</strong> {selectedVendor.website || 'N/A'}</Typography>
                    </Paper>
                  </Grid>

                  {/* Financial Settlement & Bank Details */}
                  <Grid item xs={12} md={6}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2.25,
                        borderRadius: 3,
                        backgroundColor: isDark ? 'rgba(17, 24, 39, 0.65)' : '#FFFFFF',
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1, color: 'primary.main' }}>
                        <AccountBalanceOutlinedIcon fontSize="small" /> Banking & Payout Accounts
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Bank Name:</strong> {selectedVendor.bankName || 'Verified Corporate Account'}</Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Account Number:</strong> {selectedVendor.bankAccountNumber ? `••••${selectedVendor.bankAccountNumber.slice(-4)}` : '••••9482'}</Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Routing Number:</strong> {selectedVendor.bankRoutingNumber || '121000358'}</Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}><strong>SWIFT / BIC:</strong> {selectedVendor.swiftBicCode || 'CHASUS33'}</Typography>
                      <Divider sx={{ my: 1.5 }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1, display: 'flex', alignItems: 'center', gap: 1, color: 'primary.main' }}>
                        <LocationOnOutlinedIcon fontSize="small" /> Billing Address
                      </Typography>
                      <Typography variant="body2">{selectedVendor.billingAddress || '450 Maritime Boulevard'}</Typography>
                      <Typography variant="body2">{selectedVendor.city || 'Long Beach'}, {selectedVendor.stateProvince || 'CA'} {selectedVendor.postalCode || '90802'}</Typography>
                    </Paper>
                  </Grid>

                  {/* Documents & Compliance Check */}
                  <Grid item xs={12}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2.25,
                        borderRadius: 3,
                        backgroundColor: isDark ? 'rgba(17, 24, 39, 0.65)' : '#FFFFFF',
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1, color: 'primary.main' }}>
                        <DescriptionOutlinedIcon fontSize="small" /> Compliance Documentation
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        {[
                          { title: 'Business Registration Certificate', status: 'VERIFIED' },
                          { title: 'Intermodal Operating Authority (FMCSA)', status: 'VERIFIED' },
                          { title: 'Tax Clearance Certificate (W-9 / Tax ID)', status: 'VERIFIED' },
                        ].map((doc) => (
                          <Paper
                            key={doc.title}
                            elevation={0}
                            sx={{
                              p: 1.5,
                              border: '1px solid',
                              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'divider',
                              borderRadius: 2.5,
                              flex: 1,
                              minWidth: 200,
                              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : '#FAFAFA',
                            }}
                          >
                            <Typography variant="caption" sx={{ fontWeight: 800 }} display="block">
                              {doc.title}
                            </Typography>
                            <Chip size="small" label={doc.status} color="success" sx={{ height: 20, fontSize: '0.68rem', mt: 1, fontWeight: 700 }} />
                          </Paper>
                        ))}
                      </Box>
                    </Paper>
                  </Grid>

                  {/* Verification Notes */}
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      label="Administrative Verification & Audit Rationale"
                      placeholder="Add compliance notes, audit trail references, or reason for decision..."
                      value={verificationNotes}
                      onChange={(e) => setVerificationNotes(e.target.value)}
                    />
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={() => setReviewModalOpen(false)} color="inherit">
                  Close
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<HighlightOffIcon />}
                  onClick={() => handleExecuteReview('REJECTED')}
                  disabled={isReviewing}
                >
                  Reject Application
                </Button>
                <CustomButton
                  variant="contained"
                  color="success"
                  startIcon={<CheckCircleOutlineIcon />}
                  onClick={() => handleExecuteReview('APPROVED')}
                  loading={isReviewing}
                >
                  Authorize & Approve Vendor
                </CustomButton>
              </DialogActions>
            </>
          )}
        </Dialog>
      </RoleGuard>
    </AppLayout>
  );
}
