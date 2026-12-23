import React from 'react';
import { Box, Typography, Paper, useTheme } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonCheckedIcon from '@mui/icons-material/RadioButtonChecked';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { CustomStatusChip } from './CustomStatusChip';

export interface TimelineCheckpoint {
  status: string;
  location: string;
  countryCode?: string;
  description: string;
  timestamp: string | Date;
  coordinates?: { lat: number; lng: number } | null;
}

export interface CustomTimelineProps {
  checkpoints: TimelineCheckpoint[];
}

export const CustomTimeline: React.FC<CustomTimelineProps> = ({ checkpoints }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  if (!checkpoints || checkpoints.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No tracking events recorded yet.
      </Typography>
    );
  }

  return (
    <Box sx={{ position: 'relative', pl: 3 }}>
      {/* Vertical Track Line */}
      <Box
        sx={{
          position: 'absolute',
          top: 12,
          bottom: 12,
          left: 11,
          width: 2,
          backgroundColor: 'divider',
        }}
      />

      {checkpoints.map((cp, idx) => {
        const isLatest = idx === 0;
        const formattedDate = new Date(cp.timestamp).toLocaleString();

        return (
          <Box key={idx} sx={{ position: 'relative', mb: 3, '&:last-child': { mb: 0 } }}>
            {/* Indicator Dot */}
            <Box
              sx={{
                position: 'absolute',
                left: -24,
                top: 2,
                width: 20,
                height: 20,
                borderRadius: '50%',
                backgroundColor: isLatest ? 'primary.main' : 'success.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                boxShadow: isLatest
                  ? isDark
                    ? '0 0 0 4px rgba(99, 102, 241, 0.3)'
                    : '0 0 0 4px rgba(79, 70, 229, 0.2)'
                  : 'none',
              }}
            >
              {isLatest ? (
                <RadioButtonCheckedIcon sx={{ fontSize: 14 }} />
              ) : (
                <CheckCircleIcon sx={{ fontSize: 14 }} />
              )}
            </Box>

            {/* Event Content */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2.5,
                backgroundColor: isLatest
                  ? isDark
                    ? 'rgba(99, 102, 241, 0.08)'
                    : 'rgba(79, 70, 229, 0.03)'
                  : 'background.paper',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <CustomStatusChip status={cp.status} />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                  <AccessTimeIcon sx={{ fontSize: 14 }} />
                  <Typography variant="caption">{formattedDate}</Typography>
                </Box>
              </Box>

              <Typography variant="body2" fontWeight={600} color="text.primary">
                {cp.description}
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5, color: 'text.secondary' }}>
                <LocationOnIcon sx={{ fontSize: 16, color: '#F59E0B' }} />
                <Typography variant="caption">
                  {cp.location} {cp.countryCode ? `(${cp.countryCode})` : ''}
                </Typography>
              </Box>
            </Paper>
          </Box>
        );
      })}
    </Box>
  );
};

export default CustomTimeline;
