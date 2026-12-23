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

interface FinanceWorkspaceProps {
  data: any;
  onTriggerAction: (action: string, id: string, title: string, desc: string) => void;
}

export const FinanceWorkspace: React.FC<FinanceWorkspaceProps> = ({ data, onTriggerAction }) => {
  return (
    <Box>
      {/* Finance KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Accounts Receivable (AR)
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'text.primary', mt: 0.5 }}>
              ${(data?.stats?.totalReceivables ?? 92400).toLocaleString()}
            </Typography>
            <Chip label="74% within 30 days" size="small" sx={{ mt: 1, fontSize: '0.7rem' }} />
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Customs Duty Payable
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'warning.main', mt: 0.5 }}>
              ${(data?.stats?.customsDutyPending ?? 14200).toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Port duty tax settlements
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Carrier Freight Disbursals
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'primary.main', mt: 0.5 }}>
              ${(data?.stats?.carrierPayables ?? 48600).toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Weekly 3PL linehaul payouts
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Net Operating Margin
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'success.main', mt: 0.5 }}>
              {data?.stats?.netOperatingMargin ?? '24.8%'}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Gross profit margin
            </Typography>
          </CustomCard>
        </Grid>
      </Grid>

      {/* Freight Invoices Table */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Accounts Receivable Aging & Freight Invoices
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'invoiceNumber', label: 'INVOICE #', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.invoiceNumber}</Typography> },
            { id: 'customerName', label: 'BILL-TO CUSTOMER', render: (row) => <Typography variant="body2">{row.customerName}</Typography> },
            { id: 'totalAmount', label: 'AMOUNT', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>${row.totalAmount.toLocaleString()}</Typography> },
            { id: 'agingDays', label: 'AGING', render: (row) => <Typography variant="body2" color="text.secondary">{row.agingDays} Days</Typography> },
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
                      'RECORD_PAYMENT',
                      row.id,
                      'Record Payment Receipt',
                      `Reconcile payment for invoice ${row.invoiceNumber}.`
                    )
                  }
                  sx={{ borderRadius: 2, fontSize: '0.75rem' }}
                >
                  Record Payment
                </Button>
              ),
            },
          ]}
          data={data?.invoices || []}
        />
      </Box>

      {/* Customs Duty Payables Table */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Customs & Port Tax Assessment Slips
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'slipNumber', label: 'DUTY SLIP #', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.slipNumber}</Typography> },
            { id: 'portName', label: 'PORT DESK', render: (row) => <Typography variant="body2">{row.portName}</Typography> },
            { id: 'tariffDescription', label: 'TARIFF DESCRIPTION', render: (row) => <Typography variant="body2" color="text.secondary">{row.tariffDescription}</Typography> },
            { id: 'amount', label: 'AMOUNT', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>${row.amount.toLocaleString()}</Typography> },
            { id: 'status', label: 'STATUS', render: (row) => <CustomStatusChip status={row.status} /> },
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
                      'DISBURSE_DUTY',
                      row.id,
                      'Disburse Customs Duty',
                      `Disburse port customs duty payment for ${row.slipNumber}.`
                    )
                  }
                  sx={{ borderRadius: 2, fontSize: '0.75rem' }}
                >
                  Disburse Duty
                </Button>
              ),
            },
          ]}
          data={data?.customsDutyPayables || []}
        />
      </Box>
    </Box>
  );
};

