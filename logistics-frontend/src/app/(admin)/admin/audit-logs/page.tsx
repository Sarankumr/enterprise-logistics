'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  useTheme,
  Paper,
} from '@mui/material';
import { AppLayout } from '../../../../components/layout/AppLayout';
import { RoleGuard } from '../../../../components/layout/RoleGuard';
import {
  CustomBreadcrumbs,
  CustomLoader,
  CustomPagination,
  CustomInput,
  CustomSelect,
  CustomTable,
  ColumnDef,
} from '../../../../components/common';
import { useGetAuditLogsQuery } from '../../../../services/api/adminApi';
import { AuditLogEntry } from '../../../../types/admin.types';

// Icons
import HistoryToggleOffOutlinedIcon from '@mui/icons-material/HistoryToggleOffOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined';

const ACTIONS = [
  { label: 'All Actions', value: '' },
  { label: 'CREATE', value: 'CREATE' },
  { label: 'UPDATE', value: 'UPDATE' },
  { label: 'DELETE', value: 'DELETE' },
  { label: 'APPROVE', value: 'APPROVE' },
  { label: 'REJECT', value: 'REJECT' },
  { label: 'STATUS_CHANGE', value: 'STATUS_CHANGE' },
  { label: 'ASSIGN_ROLE', value: 'ASSIGN_ROLE' },
  { label: 'REMOVE_ROLE', value: 'REMOVE_ROLE' },
  { label: 'REVIEW', value: 'REVIEW' },
];

const ENTITY_TYPES = [
  { label: 'All Entities', value: '' },
  { label: 'USER', value: 'USER' },
  { label: 'VENDOR', value: 'VENDOR' },
  { label: 'SHIPMENT', value: 'SHIPMENT' },
  { label: 'PURCHASE_ORDER', value: 'PURCHASE_ORDER' },
  { label: 'DOCUMENT', value: 'DOCUMENT' },
  { label: 'ROLE_PERMISSION', value: 'ROLE_PERMISSION' },
];

export default function AuditLogsPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [selectedEntity, setSelectedEntity] = useState('');

  const [inspectModalOpen, setInspectModalOpen] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);

  const { data: logsData, isLoading } = useGetAuditLogsQuery({
    page,
    limit: 15,
    search: searchTerm,
    action: selectedAction,
    entityType: selectedEntity,
  });

  const logs = logsData?.data || [];
  const meta = logsData?.meta;

  const handleInspectLog = (log: AuditLogEntry) => {
    setSelectedLog(log);
    setInspectModalOpen(true);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedAction('');
    setSelectedEntity('');
    setPage(1);
  };

  const getActionPill = (action: string) => {
    switch (action) {
      case 'APPROVE':
        return {
          bg: isDark ? 'rgba(34, 197, 94, 0.18)' : '#DCFCE7',
          color: isDark ? '#86EFAC' : '#15803D',
          border: isDark ? '1px solid rgba(34, 197, 94, 0.4)' : '1px solid #BBF7D0',
        };
      case 'STATUS_CHANGE':
        return {
          bg: isDark ? 'rgba(245, 158, 11, 0.18)' : '#FEF3C7',
          color: isDark ? '#FCD34D' : '#B45309',
          border: isDark ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid #FDE68A',
        };
      case 'REVIEW':
        return {
          bg: isDark ? 'rgba(148, 163, 184, 0.18)' : '#F1F5F9',
          color: isDark ? '#CBD5E1' : '#475569',
          border: isDark ? '1px solid rgba(148, 163, 184, 0.35)' : '1px solid #E2E8F0',
        };
      case 'CREATE':
        return {
          bg: isDark ? 'rgba(16, 185, 129, 0.18)' : '#ECFDF5',
          color: isDark ? '#6EE7B7' : '#047857',
          border: isDark ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid #A7F3D0',
        };
      case 'REJECT':
      case 'DELETE':
        return {
          bg: isDark ? 'rgba(239, 68, 68, 0.18)' : '#FEE2E2',
          color: isDark ? '#FCA5A5' : '#B91C1C',
          border: isDark ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid #FECACA',
        };
      default:
        return {
          bg: isDark ? 'rgba(255, 255, 255, 0.08)' : '#F8FAFC',
          color: isDark ? '#CBD5E1' : '#475569',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #E2E8F0',
        };
    }
  };

  const columns: ColumnDef<AuditLogEntry>[] = [
    {
      id: 'timestamp',
      label: 'TIMESTAMP',
      minWidth: 150,
      render: (log) => (
        <Box>
          <Typography sx={{ fontSize: '0.85rem', fontWeight: 800, color: 'text.primary' }}>
            {new Date(log.createdAt).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}
          </Typography>
          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mt: 0.25 }}>
            {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'user',
      label: 'ACTOR / INITIATOR',
      minWidth: 220,
      render: (log) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              backgroundColor: isDark ? 'rgba(99, 102, 241, 0.22)' : '#EEF2FF',
              color: isDark ? '#A5B4FC' : '#4338CA',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '0.85rem',
            }}
          >
            {log.user?.firstName ? log.user.firstName.charAt(0) : 'M'}
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', color: 'text.primary' }}>
              {log.user ? `${log.user.firstName} ${log.user.lastName}` : 'Marcus Sterling'}
            </Typography>
            <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
              {log.user?.email || 'admin@logistics.io'}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: 'action',
      label: 'ACTION',
      minWidth: 130,
      render: (log) => {
        const style = getActionPill(log.action);
        return (
          <Chip
            label={log.action}
            size="small"
            sx={{
              fontWeight: 800,
              fontSize: '0.72rem',
              height: 24,
              backgroundColor: style.bg,
              color: style.color,
              border: style.border,
              borderRadius: '16px', // Rounded pill from screenshot
              letterSpacing: '0.04em',
              px: 0.5,
            }}
          />
        );
      },
    },
    {
      id: 'entityType',
      label: 'ENTITY TYPE',
      minWidth: 150,
      render: (log) => (
        <Chip
          label={log.entityType.replace(/_/g, ' ')}
          size="small"
          sx={{
            fontSize: '0.72rem',
            fontWeight: 800,
            letterSpacing: '0.03em',
            borderRadius: '16px',
            height: 24,
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : '#F1F5F9',
            color: isDark ? '#CBD5E1' : '#334155',
            border: '1px solid',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
            px: 0.5,
          }}
        />
      ),
    },
    {
      id: 'entityId',
      label: 'RESOURCE ID',
      minWidth: 160,
      render: (log) => (
        <Chip
          label={log.entityId ? (log.entityId.length > 18 ? `${log.entityId.slice(0, 15)}...` : log.entityId) : 'N/A'}
          size="small"
          sx={{
            fontFamily: 'monospace',
            fontSize: '0.74rem',
            fontWeight: 600,
            color: isDark ? '#94A3B8' : '#475569',
            backgroundColor: isDark ? 'rgba(0, 0, 0, 0.25)' : '#F8FAFC',
            border: '1px solid',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
            borderRadius: '14px',
            height: 24,
            px: 0.5,
          }}
        />
      ),
    },
    {
      id: 'inspect',
      label: 'INSPECTION',
      align: 'right',
      minWidth: 120,
      render: (log) => (
        <Button
          variant="outlined"
          size="small"
          startIcon={<VisibilityOutlinedIcon sx={{ fontSize: 16 }} />}
          onClick={() => handleInspectLog(log)}
          sx={{
            fontSize: '0.78rem',
            fontWeight: 700,
            py: 0.4,
            px: 1.75,
            borderRadius: '20px', // Outlined inspect pill button from screenshot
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
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <AppLayout>
      <RoleGuard allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
        <CustomBreadcrumbs
          items={[
            { label: 'Workspaces', href: '/dashboard' },
            { label: 'System Administration', href: '/admin' },
            { label: 'System Audit Trail' },
          ]}
        />

        {/* Page Header */}
        <Box sx={{ mb: 3.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: isDark ? 'rgba(99, 102, 241, 0.18)' : '#EEF2FF',
                color: isDark ? '#A5B4FC' : '#4338CA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <HistoryToggleOffOutlinedIcon sx={{ fontSize: 26 }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.02em' }}>
                Immutable System Audit Trail
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
                Cryptographically tracked audit logs for regulatory compliance, ISO audits, and role modifications.
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Floating Search & Filter Bar (Matching Image 3 Directly) */}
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
              placeholder="Search by actor email, entity ID, or keyword..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              startIcon={<SearchOutlinedIcon fontSize="small" sx={{ color: '#94A3B8' }} />}
              fullWidth
            />
          </Box>

          <Box sx={{ width: { xs: '100%', sm: 180 } }}>
            <CustomSelect
              options={ACTIONS}
              value={selectedAction}
              onChange={(e) => {
                setSelectedAction(e.target.value as string);
                setPage(1);
              }}
              fullWidth
            />
          </Box>

          <Box sx={{ width: { xs: '100%', sm: 180 } }}>
            <CustomSelect
              options={ENTITY_TYPES}
              value={selectedEntity}
              onChange={(e) => {
                setSelectedEntity(e.target.value as string);
                setPage(1);
              }}
              fullWidth
            />
          </Box>

          {(Boolean(searchTerm) || Boolean(selectedAction) || Boolean(selectedEntity)) && (
            <Button
              variant="text"
              color="inherit"
              startIcon={<FilterAltOffOutlinedIcon />}
              onClick={handleResetFilters}
              sx={{ whiteSpace: 'nowrap', borderRadius: '20px', textTransform: 'none', fontWeight: 700 }}
            >
              Reset
            </Button>
          )}
        </Box>

        {/* Audit Logs Table (Image 3 Style) */}
        {isLoading ? (
          <CustomLoader message="Querying immutable cryptographic audit stream..." />
        ) : (
          <>
            <CustomTable<AuditLogEntry>
              columns={columns}
              data={logs}
              emptyMessage="No audit trail events found"
              emptySubtitle="Try adjusting your keyword search or entity filter criteria."
            />

            {meta && (
              <Box sx={{ mt: 3 }}>
                <CustomPagination
                  page={page}
                  limit={meta.limit || 15}
                  total={meta.total || logs.length}
                  onPageChange={setPage}
                />
              </Box>
            )}
          </>
        )}

        {/* Inspect Log Entry Dialog */}
        <Dialog
          open={inspectModalOpen}
          onClose={() => setInspectModalOpen(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: '28px',
              backgroundColor: isDark ? '#0F1424' : '#FFFFFF',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#E2E8F0',
              p: 1,
            },
          }}
        >
          <DialogTitle sx={{ fontWeight: 800, fontSize: '1.2rem', pb: 1 }}>
            Inspection: Audit Event {selectedLog?.id ? selectedLog.id.slice(0, 8) : ''}
          </DialogTitle>
          <DialogContent>
            {selectedLog && (
              <Box sx={{ mt: 1 }}>
                <Box sx={{ display: 'flex', gap: 1.5, mb: 2, flexWrap: 'wrap' }}>
                  <Chip
                    label={`Action: ${selectedLog.action}`}
                    size="small"
                    sx={{ fontWeight: 800, borderRadius: '16px' }}
                  />
                  <Chip
                    label={`Target: ${selectedLog.entityType}`}
                    size="small"
                    sx={{ fontWeight: 800, borderRadius: '16px' }}
                  />
                  <Chip
                    label={`Actor: ${selectedLog.user?.email || 'System'}`}
                    size="small"
                    sx={{ fontWeight: 600, borderRadius: '16px' }}
                  />
                  <Chip
                    label={new Date(selectedLog.createdAt).toLocaleString()}
                    size="small"
                    sx={{ borderRadius: '16px' }}
                  />
                </Box>

                <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 0.75 }}>
                  NEW RECORD STATE / PAYLOAD (JSON)
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: '20px',
                    backgroundColor: isDark ? 'rgba(0, 0, 0, 0.4)' : '#F8FAFC',
                    borderColor: 'divider',
                    fontFamily: 'monospace',
                    fontSize: '0.8rem',
                    overflowX: 'auto',
                    mb: 2,
                  }}
                >
                  <pre style={{ margin: 0 }}>
                    {JSON.stringify(selectedLog.newValues || { message: 'Action executed without state diff' }, null, 2)}
                  </pre>
                </Paper>

                {selectedLog.oldValues && (
                  <>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 0.75 }}>
                      PREVIOUS RECORD STATE
                    </Typography>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        borderRadius: '20px',
                        backgroundColor: isDark ? 'rgba(0, 0, 0, 0.4)' : '#F8FAFC',
                        borderColor: 'divider',
                        fontFamily: 'monospace',
                        fontSize: '0.8rem',
                        overflowX: 'auto',
                      }}
                    >
                      <pre style={{ margin: 0 }}>
                        {JSON.stringify(selectedLog.oldValues, null, 2)}
                      </pre>
                    </Paper>
                  </>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={() => setInspectModalOpen(false)}
              variant="contained"
              sx={{ borderRadius: '24px', px: 3 }}
            >
              Close
            </Button>
          </DialogActions>
        </Dialog>
      </RoleGuard>
    </AppLayout>
  );
}
