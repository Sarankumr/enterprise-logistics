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

interface SupplierWorkspaceProps {
  data: any;
  onTriggerAction: (action: string, id: string, title: string, desc: string) => void;
}

export const SupplierWorkspace: React.FC<SupplierWorkspaceProps> = ({ data, onTriggerAction }) => {
  return (
    <Box>
      {/* Supplier KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Received POs
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'text.primary', mt: 0.5 }}>
              {data?.stats?.receivedOrders ?? 4}
            </Typography>
            <Chip label="2 awaiting dispatch ASN" size="small" sx={{ mt: 1, fontSize: '0.7rem' }} />
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Pending ASN Notices
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'warning.main', mt: 0.5 }}>
              {data?.stats?.pendingASN ?? 2}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Ready for packing slips
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Active Catalog SKUs
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'primary.main', mt: 0.5 }}>
              {data?.stats?.catalogSKUs ?? 28}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Inventory synchronizing
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Open RFQ Tenders
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'info.main', mt: 0.5 }}>
              {data?.stats?.activeRFQs ?? 3}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Quotes closing this week
            </Typography>
          </CustomCard>
        </Grid>
      </Grid>

      {/* Purchase Orders Table */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Purchase Orders Requiring ASN & Dispatch
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'poNumber', label: 'PO NUMBER', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.poNumber}</Typography> },
            { id: 'buyerName', label: 'BUYER', render: (row) => <Typography variant="body2">{row.buyerName}</Typography> },
            { id: 'itemDescription', label: 'ITEMS / DESCRIPTION', render: (row) => <Typography variant="body2" color="text.secondary">{row.itemDescription}</Typography> },
            { id: 'totalAmount', label: 'VALUE', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>${row.totalAmount.toLocaleString()}</Typography> },
            { id: 'status', label: 'STATUS', render: (row) => <CustomStatusChip status={row.status} /> },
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
                      'ISSUE_ASN',
                      row.id,
                      'Issue Advance Shipping Notice (ASN)',
                      `Issue ASN and generate shipping manifest barcode for ${row.poNumber}.`
                    )
                  }
                  sx={{ borderRadius: 2, fontSize: '0.75rem' }}
                >
                  Issue Dispatch ASN
                </Button>
              ),
            },
          ]}
          data={data?.orders || []}
        />
      </Box>

      {/* Active RFQ Tenders Table */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Active RFQ Tenders Awaiting Supplier Quotations
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'rfqNumber', label: 'RFQ #', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.rfqNumber}</Typography> },
            { id: 'requestedItem', label: 'MATERIAL / COMMODITY', render: (row) => <Typography variant="body2">{row.requestedItem}</Typography> },
            { id: 'quantity', label: 'QUANTITY', render: (row) => <Typography variant="body2">{row.quantity} units</Typography> },
            { id: 'targetPrice', label: 'TARGET PRICE', render: (row) => <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main' }}>${row.targetPrice}</Typography> },
            { id: 'status', label: 'BID STATUS', render: (row) => <Chip size="small" label={row.status} color="info" sx={{ fontSize: '0.72rem', fontWeight: 700 }} /> },
            {
              id: 'actions',
              label: 'ACTION',
              align: 'right',
              render: (row) => (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() =>
                    onTriggerAction(
                      'SUBMIT_RFQ_BID',
                      row.id,
                      'Submit Supplier Bid',
                      `Submit price quote and lead time tender for ${row.rfqNumber}.`
                    )
                  }
                  sx={{ borderRadius: 2, fontSize: '0.75rem' }}
                >
                  Submit Bid
                </Button>
              ),
            },
          ]}
          data={data?.rfqs || []}
        />
      </Box>
    </Box>
  );
};

