'use client';

import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Button,
  Chip,
} from '@mui/material';
import { CustomCard } from '../../common/CustomCard';
import { CustomTable } from '../../common/CustomTable';
import { CustomStatusChip } from '../../common/CustomStatusChip';

interface VendorWorkspaceProps {
  data: any;
  onTriggerAction: (action: string, id: string, title: string, desc: string) => void;
}

export const VendorWorkspace: React.FC<VendorWorkspaceProps> = ({ data, onTriggerAction }) => {
  return (
    <Box>
      {/* Vendor KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Assigned Loads
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'text.primary', mt: 0.5 }}>
              {data?.stats?.assignedLoads ?? 6}
            </Typography>
            <Chip label="Ready for linehaul" size="small" sx={{ mt: 1, fontSize: '0.7rem' }} />
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Active Fleet Units
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'primary.main', mt: 0.5 }}>
              {data?.stats?.activeFleet ?? 14}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Trucks, Dry Vans & Reefers
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              On-Time Delivery SLA
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'success.main', mt: 0.5 }}>
              {data?.stats?.onTimeRate ?? '99.4%'}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Top tier carrier rating
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Pending Payout Settlement
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'warning.main', mt: 0.5 }}>
              ${(data?.stats?.pendingPayoutBalance ?? 16800).toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Disbursal cycle: Friday
            </Typography>
          </CustomCard>
        </Grid>
      </Grid>

      {/* Assigned Dispatches Table */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Assigned Dispatches & Load Tenders
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'loadNumber', label: 'LOAD #', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.loadNumber}</Typography> },
            { id: 'origin', label: 'ORIGIN DOCK', render: (row) => <Typography variant="body2" color="text.secondary">{row.origin}</Typography> },
            { id: 'destination', label: 'DESTINATION', render: (row) => <Typography variant="body2" color="text.secondary">{row.destination}</Typography> },
            { id: 'cargoType', label: 'EQUIPMENT / CARGO', render: (row) => <Chip size="small" label={row.cargoType} sx={{ fontSize: '0.72rem' }} /> },
            { id: 'payoutAmount', label: 'CARRIER PAYOUT', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800, color: 'success.main' }}>${row.payoutAmount.toLocaleString()}</Typography> },
            { id: 'status', label: 'STATUS', render: (row) => <CustomStatusChip status={row.status} /> },
            {
              id: 'actions',
              label: 'ACTION',
              align: 'right',
              render: (row) => (
                <Button
                  size="small"
                  variant="contained"
                  color="primary"
                  onClick={() =>
                    onTriggerAction(
                      'ACCEPT_LOAD_TENDER',
                      row.id,
                      'Accept Load Tender',
                      `Confirm linehaul driver assignment for ${row.loadNumber}.`
                    )
                  }
                  sx={{ borderRadius: 2, fontSize: '0.75rem' }}
                >
                  Accept & Dispatch
                </Button>
              ),
            },
          ]}
          data={data?.dispatches || []}
        />
      </Box>

      {/* Live Fleet Telematics Table */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Carrier Fleet Assets & Driver Telematics
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'unitNumber', label: 'VEHICLE / CONTAINER', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.unitNumber}</Typography> },
            { id: 'driverName', label: 'DRIVER', render: (row) => <Typography variant="body2">{row.driverName}</Typography> },
            { id: 'currentGps', label: 'CURRENT GPS WAYPOINT', render: (row) => <Typography variant="body2" color="text.secondary">{row.currentGps}</Typography> },
            { id: 'speedMph', label: 'SPEED', render: (row) => <Typography variant="body2">{row.speedMph} mph</Typography> },
            { id: 'telematicsStatus', label: 'STATUS', render: (row) => <Chip size="small" label={row.telematicsStatus} color="primary" sx={{ fontSize: '0.72rem', fontWeight: 700 }} /> },
          ]}
          data={data?.fleet || []}
        />
      </Box>
    </Box>
  );
};

