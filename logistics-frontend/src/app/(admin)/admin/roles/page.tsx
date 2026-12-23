'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  useTheme,
} from '@mui/material';
import { AppLayout } from '../../../../components/layout/AppLayout';
import { RoleGuard } from '../../../../components/layout/RoleGuard';
import {
  CustomCard,
  CustomBreadcrumbs,
  CustomLoader,
  CustomInput,
  CustomTable,
  ColumnDef,
} from '../../../../components/common';
import {
  useGetRolesQuery,
  useGetPermissionsQuery,
} from '../../../../services/api/adminApi';
import { PermissionItem } from '../../../../types/admin.types';

// Icons
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';

const RBAC_MODULES = [
  { module: 'Users & Roles', superAdmin: 'Full CRUD', admin: 'Full CRUD', vendor: 'Self', supplier: 'Self', customer: 'Self', operator: 'View Self', whManager: 'View Self', procManager: 'View Self', finManager: 'View Self', imExManager: 'View Self' },
  { module: 'Vendor Onboarding', superAdmin: 'Approve/Reject', admin: 'Approve/Reject', vendor: 'Edit Own', supplier: '—', customer: '—', operator: 'View', whManager: '—', procManager: '—', finManager: 'View', imExManager: '—' },
  { module: 'Subscription Plans', superAdmin: 'Manage Plans', admin: 'View Plans', vendor: 'Upgrade/Downgrade', supplier: '—', customer: '—', operator: '—', whManager: '—', procManager: '—', finManager: 'View Billing', imExManager: '—' },
  { module: 'Shipments (FCL/LCL)', superAdmin: 'Full CRUD', admin: 'Full CRUD', vendor: 'Manage Fleet', supplier: 'View Linked', customer: 'Create / Track', operator: 'Dispatch & Edit', whManager: 'Receive/Inspect', procManager: 'View Linked', finManager: 'View Charges', imExManager: 'Customs Check' },
  { module: 'Air Cargo (AWB)', superAdmin: 'Full CRUD', admin: 'Full CRUD', vendor: 'Manage', supplier: '—', customer: 'Book / Track', operator: 'Flight Manifest', whManager: 'Ground Hold', procManager: '—', finManager: 'View Rates', imExManager: 'Air Customs' },
  { module: 'Parcel Courier', superAdmin: 'Full CRUD', admin: 'Full CRUD', vendor: 'Manage', supplier: '—', customer: 'Book / Track', operator: 'Dispatch / Route', whManager: 'Sorting Scan', procManager: '—', finManager: 'View Rates', imExManager: '—' },
  { module: 'Import / Export', superAdmin: 'Full CRUD', admin: 'Full CRUD', vendor: 'View Docs', supplier: 'View Linked', customer: 'View Customs', operator: '—', whManager: 'Bonded Hold', procManager: '—', finManager: 'Settle Duties', imExManager: 'Full Customs CRUD' },
  { module: 'Purchase Orders', superAdmin: 'Full CRUD', admin: 'Full CRUD', vendor: '—', supplier: 'Accept / Ship', customer: '—', operator: '—', whManager: 'GRN Inspection', procManager: 'Create & Approve', finManager: 'Settle Invoices', imExManager: '—' },
  { module: 'Warehouse Inventory', superAdmin: 'Full CRUD', admin: 'Full CRUD', vendor: 'Own WH', supplier: '—', customer: '—', operator: 'View Stock', whManager: 'Full CRUD (Movements)', procManager: 'View Stock', finManager: 'Valuation', imExManager: 'Bonded Audit' },
  { module: 'Documents Vault', superAdmin: 'Full CRUD', admin: 'Full CRUD', vendor: 'Upload/View', supplier: 'Upload Quotes', customer: 'Upload Consignee', operator: 'View Manifests', whManager: 'View Challans', procManager: 'PO Contracts', finManager: 'Invoices', imExManager: 'Customs Filings' },
  { module: 'Billing & Payments', superAdmin: 'Full CRUD', admin: 'Full CRUD', vendor: 'Payouts', supplier: 'Invoices', customer: 'Pay Invoices', operator: '—', whManager: '—', procManager: 'Approve Spend', finManager: 'Full CRUD', imExManager: 'Duty Records' },
  { module: 'Analytics & KPIs', superAdmin: 'Global', admin: 'Executive', vendor: 'Fleet Metrics', supplier: 'Supplier Score', customer: 'Shipment Stats', operator: 'Operational Board', whManager: 'Warehouse Util', procManager: 'Spend Matrix', finManager: 'Financial P&L', imExManager: 'Duty Reports' },
];

export default function RolesPermissionsPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [activeTab, setActiveTab] = useState<'matrix' | 'catalog'>('matrix');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: rolesData, isLoading: isRolesLoading } = useGetRolesQuery();
  const { data: permissionsData, isLoading: isPermsLoading } = useGetPermissionsQuery();

  const roles = rolesData?.data || [];
  const permissions = permissionsData?.data || [];

  const filteredPermissions = permissions.filter((p) =>
    p.resource.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getBadgeStyle = (val: string) => {
    if (val.includes('Full CRUD') || val.includes('Global')) {
      return {
        bg: isDark ? 'rgba(99, 102, 241, 0.22)' : '#EEF2FF',
        color: isDark ? '#A5B4FC' : '#4F46E5',
        border: isDark ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid #C7D2FE',
      };
    }
    if (val.includes('Approve') || val.includes('Manage')) {
      return {
        bg: isDark ? 'rgba(16, 185, 129, 0.2)' : '#ECFDF5',
        color: isDark ? '#34D399' : '#059669',
        border: isDark ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid #A7F3D0',
      };
    }
    if (val === '—') {
      return {
        bg: 'transparent',
        color: 'text.disabled',
        border: '1px solid transparent',
      };
    }
    return {
      bg: isDark ? 'rgba(255, 255, 255, 0.05)' : '#F1F5F9',
      color: 'text.secondary',
      border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
    };
  };

  const catalogColumns: ColumnDef<PermissionItem>[] = [
    {
      id: 'resource',
      label: 'DOMAIN RESOURCE',
      minWidth: 150,
      render: (p) => (
        <Chip
          label={p.resource}
          size="small"
          sx={{
            fontWeight: 700,
            fontSize: '0.72rem',
            backgroundColor: isDark ? 'rgba(99, 102, 241, 0.18)' : '#EEF2FF',
            color: 'primary.main',
          }}
        />
      ),
    },
    {
      id: 'action',
      label: 'ACTION TYPE',
      minWidth: 120,
      render: (p) => (
        <Chip
          label={p.action}
          size="small"
          sx={{
            fontWeight: 800,
            fontSize: '0.68rem',
            height: 22,
            backgroundColor:
              p.action === 'CREATE'
                ? isDark ? 'rgba(16, 185, 129, 0.2)' : '#ECFDF5'
                : p.action === 'DELETE'
                ? isDark ? 'rgba(239, 68, 68, 0.2)' : '#FEF2F2'
                : isDark ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9',
            color:
              p.action === 'CREATE'
                ? 'success.main'
                : p.action === 'DELETE'
                ? 'error.main'
                : 'text.secondary',
          }}
        />
      ),
    },
    {
      id: 'name',
      label: 'SCOPE IDENTIFIER',
      minWidth: 200,
      render: (p) => (
        <Typography sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: isDark ? '#94A3B8' : '#334155' }}>
          {p.name}
        </Typography>
      ),
    },
    {
      id: 'description',
      label: 'SECURITY DESCRIPTION',
      minWidth: 280,
      render: (p) => (
        <Typography sx={{ fontSize: '0.825rem', color: 'text.secondary' }}>
          {p.description || 'Allows user to execute authorized operation on this resource domain'}
        </Typography>
      ),
    },
  ];

  if (isRolesLoading || isPermsLoading) {
    return (
      <AppLayout>
        <CustomLoader message="Loading security RBAC matrix..." />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <RoleGuard allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
        <CustomBreadcrumbs
          items={[
            { label: 'Workspaces', href: '/dashboard' },
            { label: 'System Administration', href: '/admin' },
            { label: 'Roles & RBAC Matrix' },
          ]}
        />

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
              <SecurityOutlinedIcon sx={{ fontSize: 26 }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.02em' }}>
                Role-Based Access Control (RBAC) Matrix
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
                Security permissions and functional capabilities mapped across 10 specialized operational roles.
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Roles Cards */}
        <Grid container spacing={2} sx={{ mb: 3.5 }}>
          {roles.map((r) => (
            <Grid item xs={12} sm={6} md={2.4} key={r.id}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)',
                  backgroundColor: isDark ? 'rgba(17, 24, 39, 0.65)' : '#FFFFFF',
                  backdropFilter: 'blur(16px)',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: 'primary.main',
                    transform: 'translateY(-2px)',
                    boxShadow: isDark
                      ? '0 8px 24px rgba(99, 102, 241, 0.15)'
                      : '0 4px 16px rgba(0, 0, 0, 0.06)',
                  },
                }}
              >
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Chip
                      label={r.name}
                      size="small"
                      sx={{
                        fontSize: '0.67rem',
                        fontWeight: 800,
                        backgroundColor: isDark ? 'rgba(99, 102, 241, 0.2)' : '#EEF2FF',
                        color: 'primary.main',
                        borderRadius: 1.5,
                      }}
                    />
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>
                      {r._count?.userRoles ?? 0} Users
                    </Typography>
                  </Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'text.primary', mt: 0.5 }}>
                    {r.displayName}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      mt: 0.5,
                      lineHeight: 1.4,
                    }}
                  >
                    {r.description || 'System access role'}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* View Switcher Tabs (Luxury Pill Switcher) */}
        <Paper
          elevation={0}
          sx={{
            p: 0.6,
            mb: 3.5,
            borderRadius: '28px',
            backgroundColor: isDark ? 'rgba(30, 34, 56, 0.75)' : '#F1F5F9',
            border: '1px solid',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
            display: 'inline-flex',
            gap: 0.75,
          }}
        >
          <Button
            onClick={() => setActiveTab('matrix')}
            startIcon={<TableChartOutlinedIcon sx={{ fontSize: 18 }} />}
            sx={{
              py: 0.9,
              px: 2.75,
              borderRadius: '24px',
              fontSize: '0.84rem',
              fontWeight: 700,
              textTransform: 'none',
              backgroundColor: activeTab === 'matrix' ? (isDark ? 'rgba(99, 102, 241, 0.25)' : '#FFFFFF') : 'transparent',
              color: activeTab === 'matrix' ? (isDark ? '#A5B4FC' : '#0F172A') : 'text.secondary',
              boxShadow: activeTab === 'matrix' ? '0 2px 8px rgba(0, 0, 0, 0.06)' : 'none',
              border: activeTab === 'matrix' ? (isDark ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid rgba(0,0,0,0.06)') : '1px solid transparent',
            }}
          >
            RBAC Operational Matrix (10 Roles)
          </Button>

          <Button
            onClick={() => setActiveTab('catalog')}
            startIcon={<ListAltOutlinedIcon sx={{ fontSize: 18 }} />}
            sx={{
              py: 0.9,
              px: 2.75,
              borderRadius: '24px',
              fontSize: '0.84rem',
              fontWeight: 700,
              textTransform: 'none',
              backgroundColor: activeTab === 'catalog' ? (isDark ? 'rgba(99, 102, 241, 0.25)' : '#FFFFFF') : 'transparent',
              color: activeTab === 'catalog' ? (isDark ? '#A5B4FC' : '#0F172A') : 'text.secondary',
              boxShadow: activeTab === 'catalog' ? '0 2px 8px rgba(0, 0, 0, 0.06)' : 'none',
              border: activeTab === 'catalog' ? (isDark ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid rgba(0,0,0,0.06)') : '1px solid transparent',
            }}
          >
            Granular Permissions Catalog ({permissions.length})
          </Button>
        </Paper>

        {activeTab === 'matrix' ? (
          /* Matrix Table with Luxury Styling */
          <Paper
            elevation={0}
            sx={{
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
              borderRadius: '28px',
              backgroundColor: isDark ? 'rgba(17, 24, 39, 0.75)' : '#FFFFFF',
              overflow: 'hidden',
              boxShadow: isDark
                ? '0 8px 30px rgba(0, 0, 0, 0.4)'
                : '0 4px 20px rgba(0, 0, 0, 0.03)',
            }}
          >
            <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#E2E8F0' }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary' }}>
                Operational Role & Permission Matrix
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
                Cross-cutting capability mapping as defined in the platform technical specification
              </Typography>
            </Box>

            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow
                    sx={{
                      backgroundColor: isDark ? 'rgba(30, 41, 59, 0.45)' : '#FFFFFF',
                      borderBottom: '1px solid',
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
                    }}
                  >
                    <TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', color: isDark ? '#E2E8F0' : '#475569', letterSpacing: '0.06em', position: 'sticky', left: 0, backgroundColor: isDark ? '#0D111E' : '#FFFFFF', zIndex: 2, py: 2, px: 2.5 }}>
                      MODULE / RESOURCE
                    </TableCell>
                    {['SUPER ADMIN', 'ADMIN', 'VENDOR', 'SUPPLIER', 'CUSTOMER', 'OPERATOR', 'WH MGR', 'PROC MGR', 'FIN MGR', 'CUSTOMS'].map((header) => (
                      <TableCell key={header} sx={{ fontWeight: 800, fontSize: '0.7rem', color: isDark ? '#E2E8F0' : '#475569', letterSpacing: '0.06em', py: 2, px: 1.5, textAlign: 'center' }}>
                        {header}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {RBAC_MODULES.map((row) => (
                    <TableRow
                      key={row.module}
                      hover
                      sx={{
                        borderBottom: '1px solid',
                        borderColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F1F5F9',
                        '&:hover': {
                          backgroundColor: isDark ? 'rgba(99, 102, 241, 0.06) !important' : '#F8FAFC !important',
                        },
                      }}
                    >
                      <TableCell sx={{ fontWeight: 700, fontSize: '0.82rem', position: 'sticky', left: 0, backgroundColor: isDark ? '#0D111E' : '#FFFFFF', zIndex: 1, py: 1.6, px: 2.5 }}>
                        {row.module}
                      </TableCell>

                      {[row.superAdmin, row.admin, row.vendor, row.supplier, row.customer, row.operator, row.whManager, row.procManager, row.finManager, row.imExManager].map((val, idx) => {
                        const style = getBadgeStyle(val);
                        return (
                          <TableCell key={idx} sx={{ textAlign: 'center', py: 1.6, px: 1 }}>
                            {val === '—' ? (
                              <Typography sx={{ color: 'text.disabled', fontSize: '0.78rem' }}>—</Typography>
                            ) : (
                              <Chip
                                label={val}
                                size="small"
                                sx={{
                                  fontSize: '0.7rem',
                                  fontWeight: 800,
                                  height: 24,
                                  backgroundColor: style.bg,
                                  color: style.color,
                                  border: style.border,
                                  borderRadius: '16px',
                                  px: 0.5,
                                }}
                              />
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        ) : (
          /* Permissions Catalog */
          <Box>
            <Box sx={{ mb: 3 }}>
              <CustomInput
                placeholder="Search permissions by resource, action, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                startIcon={<SearchOutlinedIcon fontSize="small" sx={{ color: '#94A3B8' }} />}
                fullWidth
              />
            </Box>

            <CustomTable<any>
              columns={catalogColumns}
              data={filteredPermissions}
              emptyMessage="No permissions match your search query"
            />
          </Box>
        )}
      </RoleGuard>
    </AppLayout>
  );
}
