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
  IconButton,
  Tooltip,
  useTheme,
} from '@mui/material';
import { useSearchParams } from 'next/navigation';
import { AppLayout } from '../../../../components/layout/AppLayout';
import { RoleGuard } from '../../../../components/layout/RoleGuard';
import {
  CustomButton,
  CustomInput,
  CustomSelect,
  CustomStatusChip,
  CustomBreadcrumbs,
  CustomLoader,
  CustomPagination,
  CustomTable,
  ColumnDef,
} from '../../../../components/common';
import {
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useUpdateUserStatusMutation,
  useAssignRoleMutation,
  useDeleteUserMutation,
} from '../../../../services/api/adminApi';
import { AdminUser, CreateUserRequest } from '../../../../types/admin.types';
import { UserRole } from '../../../../types/auth.types';

// Icons
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';

const ALL_ROLES: { value: string; label: string }[] = [
  { value: '', label: 'All Roles (10)' },
  { value: 'SUPER_ADMIN', label: 'Super Administrator' },
  { value: 'ADMIN', label: 'System Administrator' },
  { value: 'VENDOR', label: 'Logistics Vendor (3PL)' },
  { value: 'SUPPLIER', label: 'Material Supplier' },
  { value: 'CUSTOMER', label: 'Customer / Shipper' },
  { value: 'LOGISTICS_OPERATOR', label: 'Logistics Dispatcher' },
  { value: 'WAREHOUSE_MANAGER', label: 'Warehouse Manager' },
  { value: 'PROCUREMENT_MANAGER', label: 'Procurement Officer' },
  { value: 'FINANCE_MANAGER', label: 'Finance Manager' },
  { value: 'IMPORT_EXPORT_MANAGER', label: 'Customs Compliance' },
];

const ALL_STATUSES = [
  { value: '', label: 'All Statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'SUSPENDED', label: 'Suspended' },
  { value: 'DEACTIVATED', label: 'Deactivated' },
  { value: 'BLOCKED', label: 'Blocked' },
  { value: 'PENDING_VERIFICATION', label: 'Pending Verification' },
];

function UsersManagementContent() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const searchParams = useSearchParams();

  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  const { data: usersData, isLoading, refetch } = useGetUsersQuery({
    page,
    limit: 15,
    search: searchTerm,
    role: selectedRole,
    status: selectedStatus,
  });

  const [createUserMutation, { isLoading: isCreating }] = useCreateUserMutation();
  const [updateUserMutation, { isLoading: isUpdating }] = useUpdateUserMutation();
  const [updateUserStatusMutation] = useUpdateUserStatusMutation();
  const [assignRoleMutation] = useAssignRoleMutation();
  const [deleteUserMutation] = useDeleteUserMutation();

  const [createModalOpen, setCreateModalOpen] = useState(searchParams.get('action') === 'create');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const [formData, setFormData] = useState<CreateUserRequest>({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    role: 'CUSTOMER',
    status: 'ACTIVE',
  });

  const [editFormData, setEditFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    status: 'ACTIVE',
  });

  const [assignRoleValue, setAssignRoleValue] = useState<UserRole>('CUSTOMER');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const users = usersData?.data || [];
  const meta = usersData?.meta;

  const handleOpenCreate = () => {
    setFormData({
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      phoneNumber: '',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    });
    setCreateModalOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.firstName || !formData.lastName) {
      setNotification({ message: 'First name, last name, and email are required.', type: 'error' });
      return;
    }

    try {
      await createUserMutation(formData).unwrap();
      setNotification({ message: `User ${formData.email} created successfully.`, type: 'success' });
      setCreateModalOpen(false);
      refetch();
    } catch (err: any) {
      setNotification({
        message: err?.data?.message || 'Failed to create user account.',
        type: 'error',
      });
    }
  };

  const handleOpenEdit = (user: AdminUser) => {
    setSelectedUser(user);
    setEditFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber || '',
      status: user.status,
    });
    setEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    try {
      await updateUserMutation({ id: selectedUser.id, data: editFormData }).unwrap();
      setNotification({ message: `User ${selectedUser.email} updated successfully.`, type: 'success' });
      setEditModalOpen(false);
      refetch();
    } catch (err: any) {
      setNotification({ message: err?.data?.message || 'Failed to update user.', type: 'error' });
    }
  };

  const handleOpenRoleAssign = (user: AdminUser) => {
    setSelectedUser(user);
    setAssignRoleValue(user.roles[0] || 'CUSTOMER');
    setRoleModalOpen(true);
  };

  const handleAssignRoleSubmit = async () => {
    if (!selectedUser) return;
    try {
      await assignRoleMutation({ id: selectedUser.id, role: assignRoleValue }).unwrap();
      setNotification({
        message: `Role ${assignRoleValue} assigned to ${selectedUser.email}.`,
        type: 'success',
      });
      setRoleModalOpen(false);
      refetch();
    } catch (err: any) {
      setNotification({ message: err?.data?.message || 'Failed to assign role.', type: 'error' });
    }
  };

  const handleToggleStatus = async (user: AdminUser) => {
    const nextStatus = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await updateUserStatusMutation({ id: user.id, status: nextStatus }).unwrap();
      setNotification({
        message: `User ${user.email} status set to ${nextStatus}.`,
        type: 'success',
      });
      refetch();
    } catch (err: any) {
      setNotification({ message: err?.data?.message || 'Failed to update status.', type: 'error' });
    }
  };

  const handleDeleteUser = async (user: AdminUser) => {
    if (!window.confirm(`Are you sure you want to deactivate account for ${user.email}?`)) return;
    try {
      await deleteUserMutation(user.id).unwrap();
      setNotification({
        message: `User ${user.email} deactivated successfully.`,
        type: 'success',
      });
      refetch();
    } catch (err: any) {
      setNotification({ message: err?.data?.message || 'Failed to deactivate user.', type: 'error' });
    }
  };

  const columns: ColumnDef<AdminUser>[] = [
    {
      id: 'name',
      label: 'NAME & EMAIL',
      minWidth: 220,
      render: (u) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              backgroundColor: isDark ? 'rgba(99, 102, 241, 0.2)' : 'rgba(79, 70, 229, 0.1)',
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '0.8rem',
            }}
          >
            {u.firstName ? u.firstName.charAt(0) : 'U'}
          </Box>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 800, color: 'text.primary' }}>
              {u.firstName} {u.lastName}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              {u.email}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: 'roles',
      label: 'ASSIGNED ROLES',
      minWidth: 180,
      render: (u) => (
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
          {u.roles.map((role) => (
            <Chip
              key={role}
              label={role.replace(/_/g, ' ')}
              size="small"
              sx={{
                fontSize: '0.68rem',
                fontWeight: 800,
                backgroundColor: isDark ? 'rgba(99, 102, 241, 0.18)' : '#EEF2FF',
                color: 'primary.main',
                borderRadius: 1.5,
              }}
            />
          ))}
        </Box>
      ),
    },
    {
      id: 'phone',
      label: 'PHONE CONTACT',
      minWidth: 140,
      render: (u) => (
        <Typography sx={{ color: 'text.secondary', fontSize: '0.825rem' }}>
          {u.phoneNumber || '—'}
        </Typography>
      ),
    },
    {
      id: 'status',
      label: 'STATUS',
      minWidth: 130,
      render: (u) => <CustomStatusChip status={u.status} />,
    },
    {
      id: 'created',
      label: 'JOINED DATE',
      minWidth: 130,
      render: (u) => (
        <Typography sx={{ color: 'text.secondary', fontSize: '0.825rem' }}>
          {new Date(u.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
        </Typography>
      ),
    },
    {
      id: 'actions',
      label: 'ACTIONS',
      align: 'right',
      minWidth: 150,
      render: (u) => (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
          <Tooltip title="Edit Profile Details">
            <IconButton size="small" onClick={() => handleOpenEdit(u)}>
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Assign / Change Role">
            <IconButton size="small" color="primary" onClick={() => handleOpenRoleAssign(u)}>
              <SecurityOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title={u.status === 'ACTIVE' ? 'Suspend Account' : 'Activate Account'}>
            <IconButton
              size="small"
              color={u.status === 'ACTIVE' ? 'warning' : 'success'}
              onClick={() => handleToggleStatus(u)}
            >
              {u.status === 'ACTIVE' ? (
                <BlockOutlinedIcon fontSize="small" />
              ) : (
                <CheckCircleOutlineIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>

          <Tooltip title="Deactivate User">
            <IconButton size="small" color="error" onClick={() => handleDeleteUser(u)}>
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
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
            { label: 'User Management' },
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
              <PeopleAltOutlinedIcon sx={{ fontSize: 26 }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.02em' }}>
                User Accounts & RBAC Provisioning
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
                Directory of enterprise accounts across all 10 specialized operational roles.
              </Typography>
            </Box>
          </Box>

          <CustomButton
            variant="contained"
            color="primary"
            startIcon={<PersonAddOutlinedIcon />}
            onClick={handleOpenCreate}
          >
            Provision New User
          </CustomButton>
        </Box>

        {/* Floating Search & Filter Bar (Matching Image 3 Directly) */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2,
            alignItems: 'center',
            mb: 3.5,
          }}
        >
          <Box sx={{ flex: 1, width: '100%' }}>
            <CustomInput
              placeholder="Search by user name or email address..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              startIcon={<SearchOutlinedIcon fontSize="small" sx={{ color: '#94A3B8' }} />}
              fullWidth
            />
          </Box>

          <Box sx={{ width: { xs: '100%', md: 220 } }}>
            <CustomSelect
              options={ALL_ROLES}
              value={selectedRole}
              onChange={(e) => {
                setSelectedRole(e.target.value as string);
                setPage(1);
              }}
              fullWidth
            />
          </Box>

          <Box sx={{ width: { xs: '100%', md: 200 } }}>
            <CustomSelect
              options={ALL_STATUSES}
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value as string);
                setPage(1);
              }}
              fullWidth
            />
          </Box>
        </Box>

        {/* Users Data Table */}
        {isLoading ? (
          <Box sx={{ py: 8 }}>
            <CustomLoader message="Loading enterprise user directory..." />
          </Box>
        ) : (
          <>
            <CustomTable
              columns={columns}
              data={users}
              emptyMessage="No user accounts found"
              emptySubtitle="Try refining your search keyword or selected role/status filters."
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

        {/* Modal 1: Create New User */}
        <Dialog open={createModalOpen} onClose={() => setCreateModalOpen(false)} maxWidth="sm" fullWidth>
          <form onSubmit={handleCreateSubmit}>
            <DialogTitle sx={{ fontWeight: 800 }}>Provision Enterprise Account</DialogTitle>
            <DialogContent dividers sx={{ backgroundColor: isDark ? '#0A0D18' : '#FAFAFA' }}>
              <Grid container spacing={2} sx={{ mt: 0.5 }}>
                <Grid item xs={12} sm={6}>
                  <CustomInput
                    fullWidth
                    label="First Name"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <CustomInput
                    fullWidth
                    label="Last Name"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <CustomInput
                    fullWidth
                    type="email"
                    label="Email Address"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <CustomInput
                    fullWidth
                    label="Phone Number"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <CustomSelect
                    label="Account Role"
                    options={ALL_ROLES.filter((r) => r.value !== '')}
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <CustomInput
                    fullWidth
                    type="password"
                    label="Temporary Password"
                    helperText="Leave empty to use default: LogisticsPass2026!"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button onClick={() => setCreateModalOpen(false)} color="inherit">
                Cancel
              </Button>
              <CustomButton type="submit" variant="contained" color="primary" loading={isCreating}>
                Provision Account
              </CustomButton>
            </DialogActions>
          </form>
        </Dialog>

        {/* Modal 2: Edit User Profile */}
        <Dialog open={editModalOpen} onClose={() => setEditModalOpen(false)} maxWidth="sm" fullWidth>
          <form onSubmit={handleEditSubmit}>
            <DialogTitle sx={{ fontWeight: 800 }}>Edit User Details</DialogTitle>
            <DialogContent dividers sx={{ backgroundColor: isDark ? '#0A0D18' : '#FAFAFA' }}>
              {selectedUser && (
                <Grid container spacing={2} sx={{ mt: 0.5 }}>
                  <Grid item xs={12} sm={6}>
                    <CustomInput
                      fullWidth
                      label="First Name"
                      value={editFormData.firstName}
                      onChange={(e) => setEditFormData({ ...editFormData, firstName: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <CustomInput
                      fullWidth
                      label="Last Name"
                      value={editFormData.lastName}
                      onChange={(e) => setEditFormData({ ...editFormData, lastName: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <CustomInput
                      fullWidth
                      label="Phone Number"
                      value={editFormData.phoneNumber}
                      onChange={(e) => setEditFormData({ ...editFormData, phoneNumber: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <CustomSelect
                      label="Account Status"
                      options={ALL_STATUSES.filter((s) => s.value !== '')}
                      value={editFormData.status}
                      onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as string })}
                    />
                  </Grid>
                </Grid>
              )}
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button onClick={() => setEditModalOpen(false)} color="inherit">
                Cancel
              </Button>
              <CustomButton type="submit" variant="contained" color="primary" loading={isUpdating}>
                Save Changes
              </CustomButton>
            </DialogActions>
          </form>
        </Dialog>

        {/* Modal 3: Assign / Change Role */}
        <Dialog open={roleModalOpen} onClose={() => setRoleModalOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ fontWeight: 800 }}>Assign Operational Role</DialogTitle>
          <DialogContent dividers sx={{ backgroundColor: isDark ? '#0A0D18' : '#FAFAFA' }}>
            {selectedUser && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  Assigning operational role to <strong>{selectedUser.email}</strong>:
                </Typography>
                <CustomSelect
                  options={ALL_ROLES.filter((r) => r.value !== '')}
                  value={assignRoleValue}
                  onChange={(e) => setAssignRoleValue(e.target.value as UserRole)}
                  fullWidth
                />
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setRoleModalOpen(false)} color="inherit">
              Cancel
            </Button>
            <CustomButton variant="contained" color="primary" onClick={handleAssignRoleSubmit}>
              Assign Role
            </CustomButton>
          </DialogActions>
        </Dialog>
      </RoleGuard>
    </AppLayout>
  );
}

export default function UsersManagementPage() {
  return (
    <React.Suspense fallback={<CustomLoader message="Loading user directory..." />}>
      <UsersManagementContent />
    </React.Suspense>
  );
}
