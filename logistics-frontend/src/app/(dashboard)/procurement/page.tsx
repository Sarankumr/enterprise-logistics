'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  useTheme,
} from '@mui/material';
import { AppLayout } from '../../../components/layout/AppLayout';
import { RoleGuard } from '../../../components/layout/RoleGuard';
import {
  CustomButton,
  CustomStatusChip,
  CustomModal,
  CustomInput,
  CustomBreadcrumbs,
  CustomLoader,
  CustomTable,
  ColumnDef,
} from '../../../components/common';
import {
  useGetPurchaseOrdersQuery,
  useUpdatePOStatusMutation,
  useCreatePurchaseOrderMutation,
} from '../../../services/api/procurementApi';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';

export default function ProcurementPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { data, isLoading, refetch } = useGetPurchaseOrdersQuery({});
  const [updateStatusMutation] = useUpdatePOStatusMutation();
  const [createPOMutation, { isLoading: isCreating }] = useCreatePurchaseOrderMutation();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newPO, setNewPO] = useState({
    supplierId: '',
    expectedDeliveryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    shippingAddress: '145 Cargo Area North, JFK Airport, NY',
    billingAddress: '450 Maritime Boulevard, Jersey City, NJ',
    notes: 'Restock order for container tracking units',
    items: [
      { productId: 'mock-prod-1', quantityOrdered: 100, unitPrice: 45.0 },
    ],
  });

  const orders = data?.data || [];

  const handleApprove = async (id: string) => {
    try {
      await updateStatusMutation({
        id,
        status: 'APPROVED',
        comment: 'Approved by Procurement Executive',
      }).unwrap();
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreatePO = async () => {
    try {
      await createPOMutation(newPO).unwrap();
      setCreateModalOpen(false);
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const columns: ColumnDef<any>[] = [
    {
      id: 'poNumber',
      label: 'PO NUMBER',
      minWidth: 160,
      render: (po) => (
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', color: 'text.primary' }}>
            {po.poNumber}
          </Typography>
          <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary', fontFamily: 'monospace' }}>
            {po.id.slice(0, 12)}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'supplier',
      label: 'SUPPLIER',
      minWidth: 200,
      render: (po) => (
        <Typography sx={{ fontWeight: 700, fontSize: '0.84rem', color: 'text.primary' }}>
          {po.supplier?.companyName || 'Pacific Components Ltd.'}
        </Typography>
      ),
    },
    {
      id: 'expectedDeliveryDate',
      label: 'EXPECTED DATE',
      minWidth: 140,
      render: (po) => (
        <Typography sx={{ color: 'text.secondary', fontSize: '0.825rem' }}>
          {new Date(po.expectedDeliveryDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
        </Typography>
      ),
    },
    {
      id: 'totalAmount',
      label: 'TOTAL AMOUNT',
      minWidth: 150,
      render: (po) => (
        <Typography sx={{ fontWeight: 800, fontSize: '0.86rem', color: isDark ? '#F8FAFC' : '#0F172A' }}>
          ${Number(po.totalAmount).toLocaleString()} {po.currency}
        </Typography>
      ),
    },
    {
      id: 'status',
      label: 'STATUS',
      minWidth: 140,
      render: (po) => <CustomStatusChip status={po.status} />,
    },
    {
      id: 'actions',
      label: 'WORKFLOW ACTIONS',
      align: 'right',
      minWidth: 200,
      render: (po) => (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          {po.status === 'PENDING_APPROVAL' && (
            <Button
              variant="contained"
              size="small"
              startIcon={<CheckCircleOutlineIcon sx={{ fontSize: 16 }} />}
              onClick={() => handleApprove(po.id)}
              sx={{
                borderRadius: '20px',
                px: 2,
                py: 0.5,
                fontSize: '0.76rem',
                fontWeight: 700,
                backgroundColor: isDark ? '#10B981' : '#059669',
                textTransform: 'none',
                boxShadow: 'none',
                '&:hover': {
                  backgroundColor: isDark ? '#059669' : '#047857',
                },
              }}
            >
              Approve PO
            </Button>
          )}
          <Button
            variant="outlined"
            size="small"
            startIcon={<VisibilityOutlinedIcon sx={{ fontSize: 16 }} />}
            sx={{
              borderRadius: '20px',
              px: 2,
              py: 0.5,
              fontSize: '0.76rem',
              fontWeight: 700,
              textTransform: 'none',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.16)' : '#E2E8F0',
              backgroundColor: isDark ? 'transparent' : '#FFFFFF',
              color: isDark ? '#F8FAFC' : '#0F172A',
              '&:hover': {
                borderColor: isDark ? '#818CF8' : '#CBD5E1',
                backgroundColor: isDark ? 'rgba(99, 102, 241, 0.12)' : '#F8FAFC',
              },
            }}
          >
            View PDF
          </Button>
        </Box>
      ),
    },
  ];

  return (
    <AppLayout>
      <RoleGuard>
        <CustomBreadcrumbs
          items={[
            { label: 'Supply Chain', href: '/dashboard' },
            { label: 'Procurement & Purchase Orders' },
          ]}
        />

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 3.5 }}>
          <Box>
            <Typography variant="h4" fontWeight={800} color="text.primary" letterSpacing="-0.02em">
              Procurement & Purchase Orders
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              End-to-end purchase requisitions, supplier PO approvals, and GRN matching
            </Typography>
          </Box>

          <CustomButton
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setCreateModalOpen(true)}
            sx={{
              borderRadius: '24px',
              px: 3,
              py: 1.1,
              backgroundColor: isDark ? '#6366F1' : '#0F172A',
              '&:hover': {
                backgroundColor: isDark ? '#4F46E5' : '#1E293B',
              },
            }}
          >
            Create Purchase Order
          </CustomButton>
        </Box>

        {isLoading ? (
          <CustomLoader message="Loading purchase order records..." />
        ) : (
          <CustomTable<any>
            columns={columns}
            data={orders}
            emptyMessage="No purchase orders recorded yet"
            emptySubtitle="Issue purchase requisitions to begin replenishment cycles with suppliers."
          />
        )}

        {/* Create PO Modal */}
        <CustomModal
          open={createModalOpen}
          onClose={() => setCreateModalOpen(false)}
          title="Issue New Purchase Order"
          actions={
            <>
              <Button onClick={() => setCreateModalOpen(false)} sx={{ borderRadius: '20px', textTransform: 'none' }}>
                Cancel
              </Button>
              <CustomButton
                variant="contained"
                loading={isCreating}
                onClick={handleCreatePO}
                sx={{ borderRadius: '24px', px: 3, backgroundColor: isDark ? '#6366F1' : '#0F172A' }}
              >
                Submit for Approval
              </CustomButton>
            </>
          }
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <CustomInput
              label="Delivery Shipping Address"
              value={newPO.shippingAddress}
              onChange={(e) => setNewPO({ ...newPO, shippingAddress: e.target.value })}
              required
            />
            <CustomInput
              label="Billing Address"
              value={newPO.billingAddress}
              onChange={(e) => setNewPO({ ...newPO, billingAddress: e.target.value })}
              required
            />
            <CustomInput
              label="Order Notes / Terms"
              value={newPO.notes}
              onChange={(e) => setNewPO({ ...newPO, notes: e.target.value })}
              multiline
              rows={2}
            />
          </Box>
        </CustomModal>
      </RoleGuard>
    </AppLayout>
  );
}
