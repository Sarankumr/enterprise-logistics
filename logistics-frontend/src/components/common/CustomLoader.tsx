import React from 'react';
import { Box, CircularProgress, Typography, useTheme } from '@mui/material';
import HubIcon from '@mui/icons-material/Hub';

export interface CustomLoaderProps {
  message?: string;
  size?: number;
  minHeight?: number | string;
}

export const CustomLoader: React.FC<CustomLoaderProps> = ({
  message = 'Synchronizing real-time telemetry and ledger...',
  size = 54,
  minHeight = 260,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight,
        gap: 2.5,
        width: '100%',
        animation: 'fadeInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress
          size={size}
          thickness={3.2}
          sx={{
            color: '#6366F1',
            filter: isDark ? 'drop-shadow(0 0 12px rgba(99, 102, 241, 0.65))' : 'none',
          }}
        />
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'radarPulse 2.5s infinite',
          }}
        >
          <HubIcon
            sx={{
              fontSize: size * 0.42,
              color: isDark ? '#22D3EE' : '#4F46E5',
            }}
          />
        </Box>
      </Box>

      {message && (
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            fontWeight: 700,
            letterSpacing: '0.04em',
            fontSize: '0.84rem',
            textAlign: 'center',
            maxWidth: 420,
          }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );
};

export default CustomLoader;
