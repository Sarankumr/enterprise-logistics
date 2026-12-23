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

interface OperatorWorkspaceProps {
  data: any;
  onTriggerAction: (action: string, id: string, title: string, desc: string) => void;
}

export const OperatorWorkspace: React.FC<OperatorWorkspaceProps> = ({ data, onTriggerAction }) => {
  return (
    <Box>
      {/* Operator KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Unassigned Bookings
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'warning.main', mt: 0.5 }}>
              {data?.stats?.unassignedCargo ?? 4}
            </Typography>
            <Chip label="Awaiting dispatch routing" size="small" sx={{ mt: 1, fontSize: '0.7rem' }} />
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Active In-Transit Waypoints
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'primary.main', mt: 0.5 }}>
              {data?.stats?.inTransitWaypoints ?? 9}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Live GPS tracking active
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Active Carriers on Road
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'success.main', mt: 0.5 }}>
              {data?.stats?.activeVehiclesOnRoad ?? 18}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Across all linehaul sectors
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Manifest Discrepancies
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'error.main', mt: 0.5 }}>
              {data?.stats?.manifestExceptions ?? 2}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Weather and crane adjustments
            </Typography>
          </CustomCard>
        </Grid>
      </Grid>

      {/* Cargo Dispatch Queue Table */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Multi-Modal Cargo Dispatch Queue
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'trackingNumber', label: 'CONSIGNMENT #', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.trackingNumber}</Typography> },
            { id: 'shippingMethod', label: 'METHOD', render: (row) => <Chip size="small" label={row.shippingMethod} sx={{ fontSize: '0.72rem' }} /> },
            { id: 'origin', label: 'ORIGIN', render: (row) => <Typography variant="body2" color="text.secondary">{row.origin}</Typography> },
            { id: 'destination', label: 'DESTINATION', render: (row) => <Typography variant="body2" color="text.secondary">{row.destination}</Typography> },
            { id: 'assignedCarrier', label: 'ASSIGNED CARRIER', render: (row) => <Typography variant="body2">{row.assignedCarrier}</Typography> },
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
                      'ASSIGN_DISPATCH_CARRIER',
                      row.id,
                      'Dispatch Consignment',
                      `Assign carrier and activate GPS telematics route for ${row.trackingNumber}.`
                    )
                  }
                  sx={{ borderRadius: 2, fontSize: '0.75rem' }}
                >
                  Assign & Dispatch
                </Button>
              ),
            },
          ]}
          data={data?.dispatchQueue || []}
        />
      </Box>

      {/* Live Telematics & GPS Waypoints Table */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Live GPS Telematics & Checkpoints
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'trackingNumber', label: 'TRACKING #', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.trackingNumber}</Typography> },
            { id: 'vesselVehicle', label: 'VESSEL / TRUCK UNIT', render: (row) => <Typography variant="body2">{row.vesselVehicle}</Typography> },
            { id: 'currentCoordinates', label: 'CURRENT TELEMETRY POSITION', render: (row) => <Typography variant="body2" color="text.secondary">{row.currentCoordinates}</Typography> },
            { id: 'speedTelemetry', label: 'SPEED', render: (row) => <Typography variant="body2">{row.speedTelemetry}</Typography> },
            { id: 'lastPing', label: 'LAST PING', render: (row) => <Typography variant="caption" color="text.secondary">{row.lastPing}</Typography> },
            { id: 'status', label: 'STATUS', render: (row) => <Chip size="small" label={row.status} color="primary" sx={{ fontSize: '0.7rem', fontWeight: 700 }} /> },
          ]}
          data={data?.liveTelematics || []}
        />
      </Box>
    </Box>
  );
};

