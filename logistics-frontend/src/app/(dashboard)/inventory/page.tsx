'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  useTheme,
} from '@mui/material';
import { AppLayout } from '../../../components/layout/AppLayout';
import { RoleGuard } from '../../../components/layout/RoleGuard';
import {
  CustomButton,
  CustomModal,
  CustomInput,
  CustomSelect,
  CustomBreadcrumbs,
  CustomLoader,
  CustomTable,
  ColumnDef,
} from '../../../components/common';
import {
  useGetInventoryQuery,
  useRecordMovementMutation,
} from '../../../services/api/inventoryApi';
import SwapVertIcon from '@mui/icons-material/SwapVert';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

export default function InventoryPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { data, isLoading, refetch } = useGetInventoryQuery({});
  const [recordMovementMutation, { isLoading: isRecording }] = useRecordMovementMutation();

  const [movementModalOpen, setMovementModalOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [movementType, setMovementType] = useState<'STOCK_IN' | 'STOCK_OUT' | 'ADJUSTMENT'>('STOCK_IN');
  const [quantity, setQuantity] = useState(10);
  const [notes, setNotes] = useState('');

  const items = data?.data || [];

  const handleRecordMovement = async () => {
    try {
      await recordMovementMutation({
        inventoryItemId: selectedItemId || items[0]?.id,
        movementType,
        quantity: Number(quantity),
        notes,
      }).unwrap();

      setMovementModalOpen(false);
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const columns: ColumnDef<any>[] = [
    {
      id: 'product',
      label: 'SKU / PRODUCT',
      minWidth: 240,
      render: (it) => (
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', color: 'text.primary' }}>
            {it.product?.name || 'Logistics IoT GPS Telemetry Gateway'}
          </Typography>
          <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary', fontFamily: 'monospace' }}>
            SKU: {it.product?.sku || 'SKU-IOT-01'}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'warehouse',
      label: 'WAREHOUSE',
      minWidth: 180,
      render: (it) => (
        <Typography sx={{ fontWeight: 700, fontSize: '0.84rem', color: 'text.primary' }}>
          {it.warehouse?.name || 'JFK Air Terminal Hub'}
        </Typography>
      ),
    },
    {
      id: 'location',
      label: 'AISLE / LOCATION',
      minWidth: 140,
      render: (it) => (
        <Typography sx={{ color: 'text.secondary', fontSize: '0.825rem' }}>
          {it.aisleLocation || 'A-12-04'}
        </Typography>
      ),
    },
    {
      id: 'batch',
      label: 'BATCH #',
      minWidth: 130,
      render: (it) => (
        <Typography sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'text.secondary' }}>
          {it.batchNumber || 'LOT-2026-B1'}
        </Typography>
      ),
    },
    {
      id: 'onHand',
      label: 'ON HAND',
      minWidth: 110,
      render: (it) => (
        <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: 'text.primary' }}>
          {it.quantityOnHand}
        </Typography>
      ),
    },
    {
      id: 'available',
      label: 'AVAILABLE',
      minWidth: 120,
      render: (it) => {
        const isLow = it.quantityAvailable <= it.reorderThreshold;
        return (
          <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', color: isLow ? '#EF4444' : '#10B981' }}>
            {it.quantityAvailable}
          </Typography>
        );
      },
    },
    {
      id: 'status',
      label: 'STATUS',
      minWidth: 140,
      render: (it) => {
        const isLow = it.quantityAvailable <= it.reorderThreshold;
        return isLow ? (
          <Chip
            size="small"
            icon={<WarningAmberIcon sx={{ fontSize: 14, color: '#B91C1C !important' }} />}
            label="Low Stock Alert"
            sx={{
              fontWeight: 800,
              fontSize: '0.72rem',
              backgroundColor: isDark ? 'rgba(239, 68, 68, 0.18)' : '#FEE2E2',
              color: isDark ? '#FCA5A5' : '#B91C1C',
              border: isDark ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid #FECACA',
              borderRadius: '16px',
            }}
          />
        ) : (
          <Chip
            size="small"
            label="Sufficient"
            sx={{
              fontWeight: 800,
              fontSize: '0.72rem',
              backgroundColor: isDark ? 'rgba(34, 197, 94, 0.18)' : '#DCFCE7',
              color: isDark ? '#86EFAC' : '#15803D',
              border: isDark ? '1px solid rgba(34, 197, 94, 0.4)' : '1px solid #BBF7D0',
              borderRadius: '16px',
            }}
          />
        );
      },
    },
  ];

  return (
    <AppLayout>
      <RoleGuard>
        <CustomBreadcrumbs
          items={[
            { label: 'Supply Chain', href: '/dashboard' },
            { label: 'Warehouse & Inventory' },
          ]}
        />

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 3.5 }}>
          <Box>
            <Typography variant="h4" fontWeight={800} color="text.primary" letterSpacing="-0.02em">
              Warehouse & Stock Management
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              Real-time multi-warehouse stock visibility, batch tracking, and inventory adjustments
            </Typography>
          </Box>

          <CustomButton
            variant="contained"
            color="primary"
            startIcon={<SwapVertIcon />}
            onClick={() => setMovementModalOpen(true)}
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
            Record Stock Movement
          </CustomButton>
        </Box>

        {isLoading ? (
          <CustomLoader message="Querying warehouse stock catalogs..." />
        ) : (
          <CustomTable<any>
            columns={columns}
            data={items}
            emptyMessage="No inventory records found"
            emptySubtitle="Add products to warehouse locations to view live physical counts and replenishment levels."
          />
        )}

        {/* Stock Movement Modal */}
        <CustomModal
          open={movementModalOpen}
          onClose={() => setMovementModalOpen(false)}
          title="Record Warehouse Stock Movement"
          actions={
            <>
              <Button onClick={() => setMovementModalOpen(false)} sx={{ borderRadius: '20px', textTransform: 'none' }}>
                Cancel
              </Button>
              <CustomButton
                variant="contained"
                loading={isRecording}
                onClick={handleRecordMovement}
                sx={{ borderRadius: '24px', px: 3, backgroundColor: isDark ? '#6366F1' : '#0F172A' }}
              >
                Confirm Movement
              </CustomButton>
            </>
          }
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <CustomSelect
              label="Movement Operation"
              value={movementType}
              onChange={(e) => setMovementType(e.target.value as any)}
              options={[
                { label: 'Stock In (Receiving / Restock)', value: 'STOCK_IN' },
                { label: 'Stock Out (Picking / Dispatch)', value: 'STOCK_OUT' },
                { label: 'Stock Adjustment (Physical Count Audit)', value: 'ADJUSTMENT' },
              ]}
            />

            <CustomInput
              label="Quantity to Move / Adjust"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              required
            />

            <CustomInput
              label="Movement Audit Notes / Ref #"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. GRN-99120 restock batch receiving"
              multiline
              rows={2}
            />
          </Box>
        </CustomModal>
      </RoleGuard>
    </AppLayout>
  );
}
