import React, { useRef } from 'react';
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  useTheme,
} from '@mui/material';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';

export interface CustomDatePickerProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  minDate?: string;
  maxDate?: string;
  fullWidth?: boolean;
}

export const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  label,
  value,
  onChange,
  error,
  helperText,
  disabled = false,
  required = false,
  minDate,
  maxDate,
  fullWidth = true,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const inputRef = useRef<HTMLInputElement>(null);

  const handleOpenPicker = () => {
    if (inputRef.current) {
      if (typeof (inputRef.current as any).showPicker === 'function') {
        (inputRef.current as any).showPicker();
      } else {
        inputRef.current.focus();
      }
    }
  };

  return (
    <Box sx={{ width: fullWidth ? '100%' : 'auto' }}>
      {label && (
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            fontWeight: 700,
            fontSize: '0.84rem',
            color: isDark ? '#E2E8F0' : '#0F172A',
            letterSpacing: '0.01em',
            mb: 0.75,
          }}
        >
          {label} {required && '*'}
        </Typography>
      )}
      <TextField
        inputRef={inputRef}
        type="date"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        error={error}
        helperText={helperText}
        disabled={disabled}
        required={required}
        fullWidth={fullWidth}
        size="small"
        inputProps={{
          min: minDate,
          max: maxDate,
        }}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                size="small"
                onClick={handleOpenPicker}
                edge="end"
                sx={{
                  color: isDark ? '#94A3B8' : '#0F172A',
                  p: 0.5,
                  mr: 0.25,
                  '&:hover': {
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.06)',
                  },
                }}
              >
                <CalendarTodayOutlinedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: '24px', // Full pill shape from screenshot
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
              fontWeight: 500,
              '&::-webkit-calendar-picker-indicator': {
                opacity: 0,
                position: 'absolute',
                right: 14,
                width: 24,
                height: 24,
                cursor: 'pointer',
              },
            },
          },
        }}
      />
    </Box>
  );
};

export default CustomDatePicker;
