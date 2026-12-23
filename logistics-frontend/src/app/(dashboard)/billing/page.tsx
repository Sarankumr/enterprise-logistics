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
  CustomSelect,
  CustomBreadcrumbs,
  CustomLoader,
  CustomTable,
  ColumnDef,
} from '../../../components/common';
import {
  useGetInvoicesQuery,
  useRecordPaymentMutation,
} from '../../../services/api/billingApi';
import PaymentIcon from '@mui/icons-material/Payment';
import ReceiptIcon from '@mui/icons-material/Receipt';

export default function BillingPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { data, isLoading, refetch } = useGetInvoicesQuery({});
  const [recordPaymentMutation, { isLoading: isPaying }] = useRecordPaymentMutation();

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');

  const invoices = data?.data || [];

  const handleOpenPayment = (inv: any) => {
    setSelectedInvoice(inv);
    setPaymentAmount(Number(inv.totalAmount) - Number(inv.paidAmount || 0));
    setPaymentModalOpen(true);
  };

  const handleRecordPayment = async () => {
    if (!selectedInvoice) return;

    try {
      await recordPaymentMutation({
        id: selectedInvoice.id,
        amount: Number(paymentAmount),
        paymentMethod,
      }).unwrap();

      setPaymentModalOpen(false);
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const columns: ColumnDef<any>[] = [
    {
      id: 'invoiceNumber',
      label: 'INVOICE #',
      minWidth: 160,
      render: (inv) => (
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', color: 'text.primary' }}>
            {inv.invoiceNumber}
          </Typography>
          <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary', fontFamily: 'monospace' }}>
            {inv.id.slice(0, 12)}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'customer',
      label: 'CUSTOMER',
      minWidth: 200,
      render: (inv) => (
        <Typography sx={{ fontWeight: 700, fontSize: '0.84rem', color: 'text.primary' }}>
          {inv.customer?.companyName || 'Global Retail Corp'}
        </Typography>
      ),
    },
    {
      id: 'dueDate',
      label: 'DUE DATE',
      minWidth: 130,
      render: (inv) => (
        <Typography sx={{ color: 'text.secondary', fontSize: '0.825rem' }}>
          {new Date(inv.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
        </Typography>
      ),
    },
    {
      id: 'totalAmount',
      label: 'TOTAL AMOUNT',
      minWidth: 150,
      render: (inv) => (
        <Typography sx={{ fontWeight: 800, fontSize: '0.86rem', color: isDark ? '#F8FAFC' : '#0F172A' }}>
          ${Number(inv.totalAmount).toLocaleString()} {inv.currency}
        </Typography>
      ),
    },
    {
      id: 'paidAmount',
      label: 'PAID AMOUNT',
      minWidth: 140,
      render: (inv) => {
        const isFullyPaid = inv.status === 'PAID';
        return (
          <Typography sx={{ fontWeight: 700, fontSize: '0.84rem', color: isFullyPaid ? '#10B981' : '#F59E0B' }}>
            ${Number(inv.paidAmount || 0).toLocaleString()}
          </Typography>
        );
      },
    },
    {
      id: 'status',
      label: 'STATUS',
      minWidth: 140,
      render: (inv) => <CustomStatusChip status={inv.status} />,
    },
    {
      id: 'actions',
      label: 'ACTIONS',
      align: 'right',
      minWidth: 180,
      render: (inv) => {
        const isFullyPaid = inv.status === 'PAID';
        return (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            {!isFullyPaid && (
              <Button
                variant="contained"
                size="small"
                startIcon={<PaymentIcon sx={{ fontSize: 16 }} />}
                onClick={() => handleOpenPayment(inv)}
                sx={{
                  borderRadius: '20px',
                  px: 2,
                  py: 0.5,
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  backgroundColor: isDark ? '#6366F1' : '#0F172A',
                  color: '#FFFFFF',
                  textTransform: 'none',
                  boxShadow: 'none',
                  '&:hover': {
                    backgroundColor: isDark ? '#4F46E5' : '#1E293B',
                  },
                }}
              >
                Pay
              </Button>
            )}
            <Button
              variant="outlined"
              size="small"
              startIcon={<ReceiptIcon sx={{ fontSize: 16 }} />}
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
        );
      },
    },
  ];

  return (
    <AppLayout>
      <RoleGuard>
        <CustomBreadcrumbs
          items={[
            { label: 'Finance', href: '/dashboard' },
            { label: 'Invoices & Billing' },
          ]}
        />

        <Box sx={{ mb: 3.5 }}>
          <Typography variant="h4" fontWeight={800} color="text.primary" letterSpacing="-0.02em">
            Billing & Invoices
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            Customer freight charges, ocean line demurrage, customs duty settlements, and payment records
          </Typography>
        </Box>

        {isLoading ? (
          <CustomLoader message="Retrieving invoice ledgers..." />
        ) : (
          <CustomTable<any>
            columns={columns}
            data={invoices}
            emptyMessage="No invoices found"
            emptySubtitle="Freight billings and commercial duty settlements will appear here as consignments clear customs."
          />
        )}

        {/* Record Payment Modal */}
        <CustomModal
          open={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          title={`Record Payment for ${selectedInvoice?.invoiceNumber}`}
          actions={
            <>
              <Button onClick={() => setPaymentModalOpen(false)} sx={{ borderRadius: '20px', textTransform: 'none' }}>
                Cancel
              </Button>
              <CustomButton
                variant="contained"
                loading={isPaying}
                onClick={handleRecordPayment}
                sx={{ borderRadius: '24px', px: 3, backgroundColor: isDark ? '#6366F1' : '#0F172A' }}
              >
                Confirm Transaction
              </CustomButton>
            </>
          }
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <CustomSelect
              label="Payment Method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as string)}
              options={[
                { label: 'Bank Wire / SWIFT Transfer', value: 'BANK_TRANSFER' },
                { label: 'Corporate Credit Card', value: 'CREDIT_CARD' },
                { label: 'Letter of Credit (L/C)', value: 'LETTER_OF_CREDIT' },
                { label: 'Stripe Gateway', value: 'STRIPE' },
              ]}
            />

            <CustomInput
              label="Settlement Amount ($ USD)"
              type="number"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(Number(e.target.value))}
              required
            />
          </Box>
        </CustomModal>
      </RoleGuard>
    </AppLayout>
  );
}
