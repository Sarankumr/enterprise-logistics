import React from 'react';
import { TextField, InputAdornment, IconButton, useTheme } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';

export interface CustomSearchProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  onSearch?: () => void;
}

export const CustomSearch: React.FC<CustomSearchProps> = ({
  value,
  onChange,
  placeholder = 'Search by actor email, entity ID, or keyword...',
  onSearch,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <TextField
      size="small"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && onSearch) onSearch();
      }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start" sx={{ ml: 1 }}>
            <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
          </InputAdornment>
        ),
        endAdornment: value ? (
          <InputAdornment position="end" sx={{ mr: 0.5 }}>
            <IconButton size="small" onClick={() => onChange('')}>
              <ClearIcon fontSize="small" sx={{ color: 'text.secondary' }} />
            </IconButton>
          </InputAdornment>
        ) : null,
      }}
      sx={{
        width: { xs: '100%', sm: 380, md: 540 },
        '& .MuiOutlinedInput-root': {
          borderRadius: '28px', // Ultra-curved search pill from design screenshot
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF',
          minHeight: 44,
          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          '& fieldset': {
            borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#E2E8F0',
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
            px: 1.5,
            fontSize: '0.875rem',
            color: isDark ? '#F8FAFC' : '#0F172A',
          },
        },
      }}
    />
  );
};

export default CustomSearch;
