import React from 'react';
import { Autocomplete, TextField, AutocompleteProps } from '@mui/material';

export interface CustomAutocompleteProps<T>
  extends Omit<AutocompleteProps<T, false, false, false>, 'renderInput'> {
  label: string;
  error?: boolean;
  helperText?: string;
  placeholder?: string;
}

export function CustomAutocomplete<T>({
  label,
  error,
  helperText,
  placeholder,
  ...props
}: CustomAutocompleteProps<T>) {
  return (
    <Autocomplete
      size="small"
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          error={error}
          helperText={helperText}
          placeholder={placeholder}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
        />
      )}
      {...props}
    />
  );
}

