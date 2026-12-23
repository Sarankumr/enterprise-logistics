import React from 'react';
import { Button, ButtonProps, CircularProgress } from '@mui/material';

export interface CustomButtonProps extends ButtonProps {
  loading?: boolean;
}

export const CustomButton: React.FC<CustomButtonProps> = ({
  children,
  loading = false,
  disabled,
  startIcon,
  variant = 'contained',
  color = 'primary',
  sx,
  ...props
}) => {
  return (
    <Button
      variant={variant}
      color={color}
      disabled={disabled || loading}
      startIcon={loading ? <CircularProgress size={16} color="inherit" thickness={4} /> : startIcon}
      sx={{
        textTransform: 'none',
        fontWeight: 700,
        borderRadius: 2.75,
        px: 2.75,
        py: 1.15,
        letterSpacing: '0.01em',
        transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        '&:hover': {
          transform: 'translateY(-2px)',
        },
        '&:active': {
          transform: 'translateY(0) scale(0.97)',
        },
        ...sx,
      }}
      {...props}
    >
      {children}
    </Button>
  );
};

export default CustomButton;
