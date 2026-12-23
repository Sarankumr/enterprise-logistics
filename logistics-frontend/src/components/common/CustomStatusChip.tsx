import React from 'react';
import { Chip, ChipProps, useTheme } from '@mui/material';

export interface CustomStatusChipProps extends Omit<ChipProps, 'color'> {
  status: string;
}

export const CustomStatusChip: React.FC<CustomStatusChipProps> = ({ status, ...props }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const getStatusColor = (
    val: string
  ): { bg: string; text: string; border: string; glow?: string } => {
    const s = (val || '').toUpperCase();

    // Approved / Delivered / Completed / Paid (Soft green pill from screenshot)
    if (['APPROVED', 'APPROVE', 'COMPLETED', 'DELIVERED', 'PAID', 'ACCEPTED'].includes(s)) {
      return isDark
        ? {
            bg: 'rgba(34, 197, 94, 0.18)',
            text: '#86EFAC',
            border: 'rgba(34, 197, 94, 0.4)',
          }
        : {
            bg: '#DCFCE7',
            text: '#15803D',
            border: '#BBF7D0',
          };
    }

    // Created / Active / Online (Soft mint emerald pill from screenshot)
    if (['CREATE', 'CREATED', 'ACTIVE', 'OPERATIONAL', 'INSPECTED_PASSED'].includes(s)) {
      return isDark
        ? {
            bg: 'rgba(16, 185, 129, 0.18)',
            text: '#6EE7B7',
            border: 'rgba(16, 185, 129, 0.4)',
          }
        : {
            bg: '#ECFDF5',
            text: '#047857',
            border: '#A7F3D0',
          };
    }

    // Status Change / In-Transit / Pending Approval / Prepared (Soft amber pill from screenshot)
    if (
      [
        'STATUS_CHANGE',
        'IN_TRANSIT',
        'IN-TRANSIT',
        'OUT_FOR_DELIVERY',
        'PREPARED',
        'PENDING',
        'PENDING_APPROVAL',
        'BOOKED',
        'PICKUP_SCHEDULED',
      ].includes(s)
    ) {
      return isDark
        ? {
            bg: 'rgba(245, 158, 11, 0.18)',
            text: '#FCD34D',
            border: 'rgba(245, 158, 11, 0.4)',
          }
        : {
            bg: '#FEF3C7',
            text: '#B45309',
            border: '#FDE68A',
          };
    }

    // Review / Under Review / Document Hold / Quarantine (Soft slate/blue pill from screenshot)
    if (
      [
        'REVIEW',
        'UNDER_REVIEW',
        'DOCUMENT_HOLD',
        'CUSTOMS_HOLD',
        'QUALITY_HOLD',
        'ISSUED',
        'ACKNOWLEDGED',
        'AWAITING_AMENDMENT',
      ].includes(s)
    ) {
      return isDark
        ? {
            bg: 'rgba(148, 163, 184, 0.18)',
            text: '#CBD5E1',
            border: 'rgba(148, 163, 184, 0.35)',
          }
        : {
            bg: '#F1F5F9',
            text: '#475569',
            border: '#E2E8F0',
          };
    }

    // Rejected / Failed / Suspended / Overdue (Soft pastel red pill)
    if (
      [
        'REJECT',
        'REJECTED',
        'FAILED',
        'SUSPENDED',
        'CANCELLED',
        'OVERDUE',
        'BLOCKED',
        'CRITICAL',
      ].includes(s)
    ) {
      return isDark
        ? {
            bg: 'rgba(239, 68, 68, 0.18)',
            text: '#FCA5A5',
            border: 'rgba(239, 68, 68, 0.4)',
          }
        : {
            bg: '#FEE2E2',
            text: '#B91C1C',
            border: '#FECACA',
          };
    }

    // Default Fallback
    return isDark
      ? {
          bg: 'rgba(255, 255, 255, 0.08)',
          text: '#94A3B8',
          border: 'rgba(255, 255, 255, 0.15)',
        }
      : {
          bg: '#F8FAFC',
          text: '#475569',
          border: '#E2E8F0',
        };
  };

  const colors = getStatusColor(status);

  return (
    <Chip
      size="small"
      label={status?.replace(/_/g, ' ') || 'UNKNOWN'}
      sx={{
        borderRadius: '20px', // Full pill shape from design screenshot
        fontWeight: 800,
        fontSize: '0.72rem',
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        backgroundColor: colors.bg,
        color: colors.text,
        border: `1px solid ${colors.border}`,
        boxShadow: colors.glow || 'none',
        height: 24,
        px: 0.75,
        ...props.sx,
      }}
      {...props}
    />
  );
};

export default CustomStatusChip;
