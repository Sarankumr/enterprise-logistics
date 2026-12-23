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

interface WarehouseWorkspaceProps {
  data: any;
  onTriggerAction: (action: string, id: string, title: string, desc: string) => void;
}

export const WarehouseWorkspace: React.FC<WarehouseWorkspaceProps> = ({ data, onTriggerAction }) => {
  return (
    <Box>
      {/* Warehouse KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Warehouse Facilities
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'text.primary', mt: 0.5 }}>
              {data?.stats?.totalWarehouses ?? 3}
            </Typography>
            <Chip label="Superhub + Rail + Cold" size="small" sx={{ mt: 1, fontSize: '0.7rem' }} />
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              CBM Volumetric Utilization
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'primary.main', mt: 0.5 }}>
              {data?.stats?.overallCbmCapacityPercent ?? 81.4}%
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              20,700 / 25,500 CBM allocated
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Pending GRN Inspections
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'warning.main', mt: 0.5 }}>
              {data?.stats?.pendingGrnInspections ?? 5}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Inward dock staging queue
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Safety Stock Alerts
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'error.main', mt: 0.5 }}>
              {data?.stats?.lowStockAlertCount ?? 4}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Items below reorder threshold
            </Typography>
          </CustomCard>
        </Grid>
      </Grid>

      {/* Workflow 3: Inward GRN Inspection Station Table */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Workflow 3: Inward GRN Inspection & Gate Station
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'inwardNoticeNumber', label: 'INWARD GRN #', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.inwardNoticeNumber}</Typography> },
            { id: 'poReference', label: 'PO REF', render: (row) => <Chip size="small" label={row.poReference} sx={{ fontSize: '0.72rem' }} /> },
            { id: 'supplier', label: 'SUPPLIER', render: (row) => <Typography variant="body2">{row.supplier}</Typography> },
            { id: 'palletCount', label: 'PALLETS', render: (row) => <Typography variant="body2">{row.palletCount} Pallets</Typography> },
            { id: 'assignedDock', label: 'DOCK BAY', render: (row) => <Typography variant="body2" color="text.secondary">{row.assignedDock}</Typography> },
            { id: 'qualityStatus', label: 'QUALITY STATUS', render: (row) => <CustomStatusChip status={row.qualityStatus} /> },
            {
              id: 'actions',
              label: 'ACTION',
              align: 'right',
              render: (row) => (
                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  onClick={() =>
                    onTriggerAction(
                      'ACCEPT_GRN',
                      row.id,
                      'Approve GRN Inward Receipt',
                      `Verify barcodes and record stock into warehouse rack bays for ${row.inwardNoticeNumber}.`
                    )
                  }
                  sx={{ borderRadius: 2, fontSize: '0.75rem' }}
                >
                  Accept & Log GRN
                </Button>
              ),
            },
          ]}
          data={data?.grnQueue || []}
        />
      </Box>

      {/* Low Stock Safety Threshold Alerts */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Low-Stock Safety Threshold Alerts
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'sku', label: 'SKU', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.sku}</Typography> },
            { id: 'name', label: 'ITEM DESCRIPTION', render: (row) => <Typography variant="body2">{row.name}</Typography> },
            { id: 'bayLocation', label: 'BAY LOCATION', render: (row) => <Typography variant="body2" color="text.secondary">{row.bayLocation}</Typography> },
            { id: 'currentQuantity', label: 'CURRENT UNITS', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800, color: 'error.main' }}>{row.currentQuantity} units</Typography> },
            { id: 'minSafetyStock', label: 'MIN THRESHOLD', render: (row) => <Typography variant="body2">{row.minSafetyStock} units</Typography> },
            { id: 'urgency', label: 'URGENCY', render: (row) => <Chip size="small" label={row.urgency} color={row.urgency === 'CRITICAL' ? 'error' : 'warning'} sx={{ fontSize: '0.7rem', fontWeight: 700 }} /> },
          ]}
          data={data?.lowStockItems || []}
        />
      </Box>
    </Box>
  );
};

