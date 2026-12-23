'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  useTheme,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { AppLayout } from '../../../components/layout/AppLayout';
import { RoleGuard } from '../../../components/layout/RoleGuard';
import {
  CustomButton,
  CustomInput,
  CustomSelect,
  CustomStatusChip,
  CustomPagination,
  CustomBreadcrumbs,
  CustomLoader,
  CustomTable,
  ColumnDef,
} from '../../../components/common';
import { useGetShipmentsQuery } from '../../../services/api/shipmentsApi';
import AddIcon from '@mui/icons-material/Add';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import DirectionsBoatIcon from '@mui/icons-material/DirectionsBoat';
import FlightIcon from '@mui/icons-material/Flight';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';

const METHOD_OPTIONS = [
  { label: 'All Shipping Modes', value: '' },
  { label: 'Ocean FCL Container', value: 'CONTAINER_FCL' },
  { label: 'Ocean LCL Cargo', value: 'CONTAINER_LCL' },
  { label: 'Air Cargo', value: 'AIR_CARGO' },
  { label: 'Parcel Courier', value: 'PARCEL_COURIER' },
];

const STATUS_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'Booking Created', value: 'BOOKING_CREATED' },
  { label: 'In Transit', value: 'IN_TRANSIT' },
  { label: 'Customs Clearance', value: 'CUSTOMS_CLEARANCE' },
  { label: 'Out for Delivery', value: 'OUT_FOR_DELIVERY' },
  { label: 'Delivered', value: 'DELIVERED' },
];

export default function ShipmentsListPage() {
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');

  const { data, isLoading } = useGetShipmentsQuery({
    page,
    limit,
    search,
    status: statusFilter || undefined,
    shippingMethod: methodFilter || undefined,
  });

  const shipments = data?.data || [];
  const meta = data?.meta || { total: 0 };

  const getMethodIcon = (method: string) => {
    if (method?.includes('CONTAINER')) return <DirectionsBoatIcon sx={{ color: 'primary.main', fontSize: 18 }} />;
    if (method?.includes('AIR')) return <FlightIcon sx={{ color: 'info.main', fontSize: 18 }} />;
    return <LocalShippingIcon sx={{ color: 'success.main', fontSize: 18 }} />;
  };

  const columns: ColumnDef<any>[] = [
    {
      id: 'trackingNumber',
      label: 'TRACKING #',
      minWidth: 170,
      render: (s) => (
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', color: 'text.primary' }}>
            {s.trackingNumber}
          </Typography>
          <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary', fontFamily: 'monospace' }}>
            Ref: {s.bookingReference}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'shippingMethod',
      label: 'MODE',
      minWidth: 160,
      render: (s) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {getMethodIcon(s.shippingMethod)}
          <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'text.primary' }}>
            {s.shippingMethod?.replace(/_/g, ' ')}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'origin',
      label: 'ORIGIN',
      minWidth: 140,
      render: (s) => (
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: '0.84rem', color: 'text.primary' }}>
            {s.originCity}
          </Typography>
          <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
            {s.originCountry}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'destination',
      label: 'DESTINATION',
      minWidth: 140,
      render: (s) => (
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: '0.84rem', color: 'text.primary' }}>
            {s.destinationCity}
          </Typography>
          <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
            {s.destinationCountry}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'cargo',
      label: 'WEIGHT / VOL',
      minWidth: 130,
      render: (s) => (
        <Box>
          <Typography sx={{ fontWeight: 600, fontSize: '0.82rem', color: 'text.primary' }}>
            {s.totalWeightKg} kg
          </Typography>
          <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
            {s.totalVolumeCbm} CBM
          </Typography>
        </Box>
      ),
    },
    {
      id: 'status',
      label: 'STATUS',
      minWidth: 140,
      render: (s) => <CustomStatusChip status={s.status} />,
    },
    {
      id: 'actions',
      label: 'ACTION',
      align: 'right',
      minWidth: 140,
      render: (s) => (
        <Button
          variant="outlined"
          size="small"
          startIcon={<VisibilityOutlinedIcon sx={{ fontSize: 16 }} />}
          onClick={() => router.push(`/shipments/tracking/${s.trackingNumber}`)}
          sx={{
            fontSize: '0.78rem',
            fontWeight: 700,
            py: 0.5,
            px: 2,
            borderRadius: '20px', // Outlined pill button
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
          Live Tracking
        </Button>
      ),
    },
  ];

  return (
    <AppLayout>
      <RoleGuard>
        <CustomBreadcrumbs
          items={[
            { label: 'Operations', href: '/dashboard' },
            { label: 'Shipments & Freight' },
          ]}
        />

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 3.5 }}>
          <Box>
            <Typography variant="h4" fontWeight={800} color="text.primary" letterSpacing="-0.02em">
              Shipment Management
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              Ocean containers (FCL/LCL), air cargo, parcel couriers, and international consignments
            </Typography>
          </Box>

          <CustomButton
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => router.push('/shipments/new')}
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
            Book New Shipment
          </CustomButton>
        </Box>

        {/* Floating Search & Filter Bar */}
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
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search tracking #, booking ref, origin or destination..."
              startIcon={<SearchOutlinedIcon fontSize="small" sx={{ color: '#94A3B8' }} />}
              fullWidth
            />
          </Box>

          <Box sx={{ width: { xs: '100%', sm: 200 } }}>
            <CustomSelect
              options={METHOD_OPTIONS}
              value={methodFilter}
              onChange={(e) => {
                setMethodFilter(e.target.value as string);
                setPage(1);
              }}
              fullWidth
            />
          </Box>

          <Box sx={{ width: { xs: '100%', sm: 180 } }}>
            <CustomSelect
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as string);
                setPage(1);
              }}
              fullWidth
            />
          </Box>

          {(Boolean(search) || Boolean(statusFilter) || Boolean(methodFilter)) && (
            <Button
              variant="text"
              color="inherit"
              startIcon={<FilterAltOffOutlinedIcon />}
              onClick={() => {
                setSearch('');
                setStatusFilter('');
                setMethodFilter('');
                setPage(1);
              }}
              sx={{
                borderRadius: '20px',
                textTransform: 'none',
                fontWeight: 700,
                color: 'text.secondary',
              }}
            >
              Reset
            </Button>
          )}
        </Box>

        {/* Shipments Table */}
        {isLoading ? (
          <CustomLoader message="Fetching shipments..." />
        ) : (
          <>
            <CustomTable<any>
              columns={columns}
              data={shipments}
              emptyMessage="No shipments found"
              emptySubtitle="No consignments match your current filter parameters or search terms."
            />

            <Box sx={{ mt: 3 }}>
              <CustomPagination
                page={page}
                limit={limit}
                total={meta.total || shipments.length}
                onPageChange={setPage}
                onLimitChange={setLimit}
              />
            </Box>
          </>
        )}
      </RoleGuard>
    </AppLayout>
  );
}
