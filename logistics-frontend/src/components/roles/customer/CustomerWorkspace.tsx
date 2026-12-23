'use client';

import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Button,
  Chip,
  Paper,
  useTheme,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import {
  setCalculatorOrigin,
  setCalculatorDestination,
  setCalculatorMode,
  setCalculatorWeight,
  setCalculatorQuote,
  setTrackingSearchCode,
  setActiveTrackingResult,
} from '../../../store/slices/customerSlice';
import { CustomCard } from '../../common/CustomCard';
import { CustomTable } from '../../common/CustomTable';
import { CustomInput } from '../../common/CustomInput';
import { CustomSelect } from '../../common/CustomSelect';
import { CustomStatusChip } from '../../common/CustomStatusChip';

import CalculateOutlinedIcon from '@mui/icons-material/CalculateOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';

interface CustomerWorkspaceProps {
  data: any;
  onTriggerAction: (action: string, id: string, title: string, desc: string) => void;
}

export const CustomerWorkspace: React.FC<CustomerWorkspaceProps> = ({ data, onTriggerAction }) => {
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const dispatch = useDispatch();

  const customerState = useSelector((state: RootState) => state.customer);
  const { calculator, tracking } = customerState;

  const handleCalculateQuote = () => {
    const weightNum = calculator.weightKg || 1000;
    let baseRate = 0.85;
    let days = '18 - 22 Days';
    if (calculator.mode === 'AIR') {
      baseRate = 4.2;
      days = '2 - 4 Days';
    } else if (calculator.mode === 'PARCEL') {
      baseRate = 7.5;
      days = '24 - 48 Hours';
    }
    const cost = Math.round(weightNum * baseRate);
    dispatch(setCalculatorQuote({ cost, days }));
  };

  const handleTrackSearch = () => {
    if (!tracking.searchCode.trim()) return;
    const found = data?.shipments?.find(
      (s: any) => s.trackingNumber?.toLowerCase().includes(tracking.searchCode.trim().toLowerCase())
    );
    if (found) {
      dispatch(setActiveTrackingResult(found));
    } else {
      dispatch(
        setActiveTrackingResult({
          trackingNumber: tracking.searchCode.toUpperCase(),
          status: 'IN_TRANSIT',
          originAddress: 'Dispatched from Hub',
          destinationAddress: 'Customs Transit Gateway',
          shippingMethod: 'EXPRESS_FREIGHT',
          estimatedDelivery: '2026-11-08T18:00:00Z',
        })
      );
    }
  };

  return (
    <Box>
      {/* Customer KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Active Consignments
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'text.primary', mt: 0.5 }}>
              {data?.stats?.activeConsignments ?? 3}
            </Typography>
            <Chip label="2 Ocean • 1 Air" size="small" sx={{ mt: 1, fontSize: '0.7rem', fontWeight: 600 }} />
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Total Freight Spend
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'success.main', mt: 0.5 }}>
              ${(data?.stats?.totalFreightSpend ?? 18450).toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              YTD Volume: 32 metric tons
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              In-Transit Shipments
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'primary.main', mt: 0.5 }}>
              {data?.stats?.inTransitShipments ?? 2}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              All waypoints on schedule
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Pending Freight Invoices
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'warning.main', mt: 0.5 }}>
              {data?.stats?.pendingInvoices ?? 1}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Due within next 10 business days
            </Typography>
          </CustomCard>
        </Grid>
      </Grid>

      {/* Instant Freight Rate Estimator & Live Tracker */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={7}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3.5,
              backgroundColor: isDark ? 'rgba(17, 24, 39, 0.7)' : '#FFFFFF',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <CalculateOutlinedIcon sx={{ color: 'primary.main', fontSize: 26 }} />
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Instant Freight Quotation Calculator
              </Typography>
            </Box>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <CustomInput
                  label="Origin City / Port"
                  value={calculator.origin}
                  onChange={(e) => dispatch(setCalculatorOrigin(e.target.value))}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <CustomInput
                  label="Destination Gateway"
                  value={calculator.destination}
                  onChange={(e) => dispatch(setCalculatorDestination(e.target.value))}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <CustomSelect
                  label="Freight Transport Mode"
                  value={calculator.mode}
                  onChange={(e) => dispatch(setCalculatorMode(e.target.value as string))}
                  options={[
                    { value: 'FCL', label: 'Ocean Container (FCL)' },
                    { value: 'AIR', label: 'Priority Air Cargo (AWB)' },
                    { value: 'PARCEL', label: 'Cross-Border Express Parcel' },
                  ]}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <CustomInput
                  label="Est. Cargo Weight (kg)"
                  type="number"
                  value={calculator.weightKg}
                  onChange={(e) => dispatch(setCalculatorWeight(Number(e.target.value)))}
                />
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={handleCalculateQuote}
                sx={{ borderRadius: 2, px: 3 }}
              >
                Calculate Rate
              </Button>
              {calculator.estimatedCost !== null && (
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="caption" color="text.secondary">
                    Estimated Freight Charge
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: 'success.main' }}>
                    ${calculator.estimatedCost.toLocaleString()} USD
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Transit Window: {calculator.estimatedDays}
                  </Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Consignment Live Tracker Widget */}
        <Grid item xs={12} md={5}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3.5,
              backgroundColor: isDark ? 'rgba(17, 24, 39, 0.7)' : '#FFFFFF',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)',
              height: '100%',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <SearchOutlinedIcon sx={{ color: 'secondary.main', fontSize: 26 }} />
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Track Consignment Live
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5 }}>
              <CustomInput
                placeholder="e.g. TRK-OCEAN-8921"
                value={tracking.searchCode}
                onChange={(e) => dispatch(setTrackingSearchCode(e.target.value))}
              />
              <Button variant="outlined" onClick={handleTrackSearch} sx={{ borderRadius: 2 }}>
                Track
              </Button>
            </Box>

            {tracking.activeTrackingResult ? (
              <Paper
                variant="outlined"
                sx={{ p: 2, borderRadius: 2.5, backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC' }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 800 }}>
                    {tracking.activeTrackingResult.trackingNumber}
                  </Typography>
                  <CustomStatusChip status={tracking.activeTrackingResult.status} />
                </Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  Route: {tracking.activeTrackingResult.originAddress} → {tracking.activeTrackingResult.destinationAddress}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                  Estimated Arrival: {new Date(tracking.activeTrackingResult.estimatedDelivery).toLocaleDateString()}
                </Typography>
              </Paper>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                Enter any Bill of Lading, AWB, or tracking code above to view real-time waypoint telemetry.
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Active Consignments Table */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Active Customer Consignments
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'trackingNumber', label: 'TRACKING #', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.trackingNumber}</Typography> },
            { id: 'shippingMethod', label: 'METHOD', render: (row) => <Chip size="small" label={row.shippingMethod} sx={{ fontSize: '0.72rem' }} /> },
            { id: 'originAddress', label: 'ORIGIN / PORT', render: (row) => <Typography variant="body2" color="text.secondary">{row.originAddress}</Typography> },
            { id: 'destinationAddress', label: 'DESTINATION', render: (row) => <Typography variant="body2" color="text.secondary">{row.destinationAddress}</Typography> },
            { id: 'status', label: 'STATUS', render: (row) => <CustomStatusChip status={row.status} /> },
            {
              id: 'actions',
              label: 'ACTION',
              align: 'right',
              render: (row) => (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => router.push(`/shipments/tracking/${row.trackingNumber}`)}
                  sx={{ borderRadius: 2, fontSize: '0.75rem' }}
                >
                  Live Map
                </Button>
              ),
            },
          ]}
          data={data?.shipments || []}
        />
      </Box>
    </Box>
  );
};

