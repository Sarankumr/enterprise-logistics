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

interface CustomsWorkspaceProps {
  data: any;
  onTriggerAction: (action: string, id: string, title: string, desc: string) => void;
}

export const CustomsWorkspace: React.FC<CustomsWorkspaceProps> = ({ data, onTriggerAction }) => {
  return (
    <Box>
      {/* Customs KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Pending Declarations
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'text.primary', mt: 0.5 }}>
              {data?.stats?.pendingClearances ?? 6}
            </Typography>
            <Chip label="Bill of Entry / Shipping Bills" size="small" sx={{ mt: 1, fontSize: '0.7rem' }} />
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Active Port Customs Holds
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'error.main', mt: 0.5 }}>
              {data?.stats?.activePortHolds ?? 3}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Workflow 4 Quarantine inspections
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Duty Assessed Today
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'success.main', mt: 0.5 }}>
              ${(data?.stats?.dutyAssessedToday ?? 28950).toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Harmonized tariff collections
            </Typography>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
              Compliance Pass Rate
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: 'primary.main', mt: 0.5 }}>
              {data?.stats?.compliancePassRate ?? '98.6%'}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Zero contraband incidents
            </Typography>
          </CustomCard>
        </Grid>
      </Grid>

      {/* Import/Export Declarations Table */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Cross-Border Customs Declarations (Bill of Entry / Shipping Bills)
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'declarationNumber', label: 'DECLARATION #', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.declarationNumber}</Typography> },
            { id: 'consigneeName', label: 'CONSIGNEE', render: (row) => <Typography variant="body2">{row.consigneeName}</Typography> },
            { id: 'portOfEntry', label: 'PORT OF ENTRY', render: (row) => <Typography variant="body2" color="text.secondary">{row.portOfEntry}</Typography> },
            { id: 'hsCode', label: 'HS TARIFF CODE', render: (row) => <Chip size="small" label={row.hsCode} sx={{ fontSize: '0.72rem' }} /> },
            { id: 'assessedDuty', label: 'DUTY ASSESSED', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>${row.assessedDuty.toLocaleString()}</Typography> },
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
                      'RELEASE_CUSTOMS_HOLD',
                      row.id,
                      'Issue Customs Clearance',
                      `Authorize cross-border entry release for ${row.declarationNumber}.`
                    )
                  }
                  sx={{ borderRadius: 2, fontSize: '0.75rem' }}
                >
                  Issue Clearance
                </Button>
              ),
            },
          ]}
          data={data?.declarations || []}
        />
      </Box>

      {/* Workflow 4: Port Quarantine & Document Holds */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Workflow 4: Port Quarantine & Document Holds
        </Typography>
        <CustomTable<any>
          columns={[
            { id: 'containerNumber', label: 'CONTAINER #', render: (row) => <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.containerNumber}</Typography> },
            { id: 'vesselName', label: 'VESSEL / VOYAGE', render: (row) => <Typography variant="body2">{row.vesselName}</Typography> },
            { id: 'holdReason', label: 'HOLD REASON', render: (row) => <Typography variant="body2" sx={{ color: 'error.main', fontWeight: 600 }}>{row.holdReason}</Typography> },
            { id: 'portLocation', label: 'PORT BERTH', render: (row) => <Typography variant="body2" color="text.secondary">{row.portLocation}</Typography> },
            { id: 'status', label: 'STATUS', render: (row) => <Chip size="small" label={row.status} color="error" sx={{ fontSize: '0.7rem', fontWeight: 700 }} /> },
          ]}
          data={data?.portHolds || []}
        />
      </Box>
    </Box>
  );
};

