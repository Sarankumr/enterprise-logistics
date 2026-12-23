import React from 'react';
import {
  FormControl,
  Select,
  MenuItem,
  FormHelperText,
  SelectProps,
  useTheme,
  Typography,
} from '@mui/material';

export interface SelectOption {
  label: string;
  value: string | number;
}

export interface CustomSelectProps extends Omit<SelectProps, 'error'> {
  label?: string;
  options: SelectOption[];
  error?: boolean;
  helperText?: string;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  label,
  options,
  error,
  helperText,
  size = 'small',
  fullWidth = true,
  value,
  onChange,
  sx,
  ...props
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const labelId = label ? `${label.toLowerCase().replace(/\s+/g, '-')}-label` : undefined;

  return (
    <FormControl fullWidth={fullWidth} size={size} error={error} sx={{ minWidth: 160 }}>
      {label && (
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            fontSize: '0.84rem',
            color: isDark ? '#E2E8F0' : '#0F172A',
            letterSpacing: '0.02em',
            mb: 0.75,
          }}
        >
          {label}
        </Typography>
      )}
      <Select
        labelId={labelId}
        value={value ?? ''}
        onChange={onChange}
        displayEmpty
        MenuProps={{
          PaperProps: {
            sx: {
              backgroundColor: isDark ? '#0D111E' : '#FFFFFF',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#E2E8F0',
              borderRadius: '20px', // Ultra-curved popover menu
              boxShadow: isDark
                ? '0 16px 40px rgba(0, 0, 0, 0.7)'
                : '0 12px 32px rgba(0, 0, 0, 0.08)',
              mt: 1,
              p: 0.5,
              '& .MuiMenuItem-root': {
                fontSize: '0.84rem',
                fontWeight: 600,
                py: 1,
                px: 2,
                borderRadius: '12px',
                mx: 0.5,
                my: 0.25,
                color: isDark ? '#F8FAFC' : '#0F172A',
                transition: 'all 0.15s ease',
                '&:hover': {
                  backgroundColor: isDark ? 'rgba(99, 102, 241, 0.18)' : '#F5F3FF',
                  color: isDark ? '#A5B4FC' : '#4F46E5',
                },
                '&.Mui-selected': {
                  backgroundColor: isDark ? 'rgba(99, 102, 241, 0.28)' : '#EEF2FF',
                  color: isDark ? '#C7D2FE' : '#4F46E5',
                  fontWeight: 700,
                },
              },
            },
          },
        }}
        sx={{
          borderRadius: '24px', // Full pill shape from screenshot
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF',
          fontSize: '0.86rem',
          fontWeight: 600,
          color: isDark ? '#F8FAFC' : '#0F172A',
          height: 44,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#E2E8F0',
            transition: 'border-color 0.18s ease',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: isDark ? 'rgba(99, 102, 241, 0.5)' : '#94A3B8',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: isDark ? '#818CF8' : '#6366F1',
            borderWidth: '1.5px',
          },
          '&.Mui-focused': {
            boxShadow: isDark
              ? '0 0 0 3px rgba(99, 102, 241, 0.25)'
              : '0 0 0 3px rgba(99, 102, 241, 0.12)',
          },
          '& .MuiSvgIcon-root': {
            color: 'text.secondary',
          },
          ...sx,
        }}
        {...props}
      >
        {options.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>
            {opt.label}
          </MenuItem>
        ))}
      </Select>
      {helperText && <FormHelperText sx={{ mx: 1 }}>{helperText}</FormHelperText>}
    </FormControl>
  );
};

export default CustomSelect;
