import React from 'react';
import { Card, CardHeader, CardProps, Typography, Box, useTheme } from '@mui/material';

export interface CustomCardProps extends Omit<CardProps, 'title'> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  noPadding?: boolean;
}

export const CustomCard: React.FC<CustomCardProps> = ({
  title,
  subtitle,
  action,
  children,
  noPadding = false,
  sx,
  ...props
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const hasHeader = Boolean(title || action);

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3.5,
        border: '1px solid',
        borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)',
        backgroundColor: 'background.paper',
        boxShadow: isDark
          ? '0 8px 30px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
          : '0 2px 10px rgba(15, 23, 42, 0.04)',
        animation: 'fadeInUp 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        transition: 'all 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
        '&:hover': {
          borderColor: isDark ? 'rgba(99, 102, 241, 0.4)' : 'rgba(79, 70, 229, 0.35)',
          transform: 'translateY(-3px)',
          boxShadow: isDark
            ? '0 16px 45px rgba(0, 0, 0, 0.7), 0 0 25px rgba(99, 102, 241, 0.16)'
            : '0 12px 28px rgba(15, 23, 42, 0.08)',
        },
        ...sx,
        p: 0,
      }}
      {...props}
    >
      {hasHeader && (
        <CardHeader
          title={
            typeof title === 'string' ? (
              <Typography sx={{ fontSize: '0.98rem', fontWeight: 800, color: 'text.primary', letterSpacing: '-0.01em' }}>
                {title}
              </Typography>
            ) : (
              title
            )
          }
          subheader={
            typeof subtitle === 'string' ? (
              <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', mt: 0.35 }}>
                {subtitle}
              </Typography>
            ) : (
              subtitle
            )
          }
          action={action}
          sx={{
            px: 2.75,
            py: 2,
            borderBottom: '1px solid',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)',
            '& .MuiCardHeader-action': { m: 0, alignSelf: 'center' },
          }}
        />
      )}
      <Box sx={{ p: noPadding ? 0 : 2.75 }}>
        {children}
      </Box>
    </Card>
  );
};

export default CustomCard;
