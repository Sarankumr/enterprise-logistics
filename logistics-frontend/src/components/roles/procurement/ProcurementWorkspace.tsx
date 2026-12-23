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

interface ProcurementWorkspaceProps {
  data: any;
  onTriggerAction: (action: string, id: string, title: string, desc: string) => void;
}

export const ProcurementWorkspace: React.FC<ProcurementWorkspaceProps> = ({ data, onTriggerAction }) => {
  return (
    <Box>
      {/* Procurement KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Pending PO Approvals
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'warning.main', mt: 0.5 }}>
              {data?.stats?.pendingPOApprovals ?? 3}
            </Typography>
            <Chip label="Workflow 3 Review" size="small" sx={{ mt: 1, fontSize: '0.7rem' }} />
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Open Requisitions
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'primary.main', mt: 0.5 }}>
              {data?.stats?.openRequisitions ?? 7}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Across all departmental units
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Active Suppliers
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'success.main', mt: 0.5 }}>
              {data?.stats?.activeSuppliers ?? 18}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              99.1% SLA compliance
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Monthly Spend (YTD)
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'text.primary', mt: 0.5 }}>
              ${(data?.stats?.monthlyProcurementSpend ?? 248500).toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Under budget by 4.2%
            </Typography>
          </CustomCard>
        </Grid>
      </Grid>

      {/* Workflow 3: PO Approval Desk */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Workflow 3: Purchase Order Multi-Tier Approval Desk
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'poNumber', label: 'PO NUMBER', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.poNumber}</Typography> },
            { id: 'supplierName', label: 'SUPPLIER', render: (row) => <Typography variant="body2">{row.supplierName}</Typography> },
            { id: 'requisitioner', label: 'REQUESTED BY', render: (row) => <Typography variant="body2" color="text.secondary">{row.requisitioner}</Typography> },
            { id: 'budgetCode', label: 'BUDGET CODE', render: (row) => <Chip size="small" label={row.budgetCode} sx={{ fontSize: '0.7rem' }} /> },
            { id: 'orderAmount', label: 'AMOUNT', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800, color: 'primary.main' }}>${row.orderAmount.toLocaleString()}</Typography> },
            { id: 'status', label: 'STATUS', render: (row) => <CustomStatusChip status={row.status} /> },
            {
              id: 'actions',
              label: 'ACTION',
              align: 'right',
              render: (row) => (
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                  <Button
                    size="small"
                    variant="contained"
                    color="success"
                    onClick={() =>
                      onTriggerAction(
                        'APPROVE_PO',
                        row.id,
                        'Authorize Purchase Order',
                        `Execute management signoff and disburse PO ${row.poNumber}.`
                      )
                    }
                    sx={{ borderRadius: 2, fontSize: '0.75rem' }}
                  >
                    Approve PO
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    onClick={() =>
                      onTriggerAction(
                        'REJECT_PO',
                        row.id,
                        'Reject Purchase Order',
                        `Return PO ${row.poNumber} to requisitioner for budget revision.`
                      )
                    }
                    sx={{ borderRadius: 2, fontSize: '0.75rem' }}
                  >
                    Reject
                  </Button>
                </Box>
              ),
            },
          ]}
          data={data?.pendingApprovals || []}
        />
      </Box>
    </Box>
  );
};

