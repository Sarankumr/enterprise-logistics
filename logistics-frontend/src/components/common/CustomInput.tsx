import React from 'react';
import { TextField, TextFieldProps, InputAdornment, useTheme } from '@mui/material';

export type CustomInputProps = TextFieldProps & {
  helperText?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
};

export const CustomInput: React.FC<CustomInputProps> = ({
  fullWidth = true,
  size = 'small',
  variant = 'outlined',
  startIcon,
  endIcon,
  InputProps,
  ...props
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <TextField
      fullWidth={fullWidth}
      size={size}
      variant={variant}
      InputLabelProps={{
        shrink: true,
        sx: {
          fontWeight: 700,
          color: isDark ? '#E2E8F0' : '#0F172A',
          fontSize: '0.84rem',
          mb: 0.75,
          position: 'static',
          transform: 'none',
        },
        ...props.InputLabelProps,
      }}
      InputProps={{
        ...InputProps,
        startAdornment: startIcon ? (
          <InputAdornment position="start" sx={{ color: 'text.secondary', ml: 0.5 }}>
            {startIcon}
          </InputAdornment>
        ) : (
          InputProps?.startAdornment
        ),
        endAdornment: endIcon ? (
          <InputAdornment position="end" sx={{ color: 'text.secondary', mr: 0.5 }}>
            {endIcon}
          </InputAdornment>
        ) : (
          InputProps?.endAdornment
        ),
      }}
      sx={{
        '& .MuiInputLabel-root': {
          position: 'static',
          transform: 'none',
          mb: 0.75,
          fontSize: '0.84rem',
          fontWeight: 700,
          color: isDark ? '#E2E8F0' : '#0F172A',
        },
        '& .MuiOutlinedInput-root': {
          borderRadius: '24px', // Full pill shape from design screenshot
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF',
          minHeight: 44,
          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          '& fieldset': {
            borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#E2E8F0',
            top: 0,
            '& legend': { display: 'none' },
          },
          '&:hover fieldset': {
            borderColor: isDark ? 'rgba(99, 102, 241, 0.5)' : '#94A3B8',
          },
          '&.Mui-focused': {
            boxShadow: isDark
              ? '0 0 0 3px rgba(99, 102, 241, 0.25)'
              : '0 0 0 3px rgba(99, 102, 241, 0.12)',
            '& fieldset': {
              borderColor: isDark ? '#818CF8' : '#6366F1',
              borderWidth: '1.5px',
            },
          },
          '& input': {
            py: 1.25,
            px: 2,
            fontSize: '0.875rem',
            color: isDark ? '#F8FAFC' : '#0F172A',
          },
        },
        ...props.sx,
      }}
      {...props}
    />
  );
};

export default CustomInput;
