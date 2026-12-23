import React from 'react';
import { FormControlLabel, Checkbox, CheckboxProps } from '@mui/material';

export interface CustomCheckboxProps extends CheckboxProps {
  label: string;
}

export const CustomCheckbox: React.FC<CustomCheckboxProps> = ({
  label,
  checked,
  onChange,
  color = 'primary',
  ...props
}) => {
  return (
    <FormControlLabel
      control={<Checkbox checked={checked} onChange={onChange} color={color} {...props} />}
      label={label}
      sx={{ '& .MuiTypography-root': { fontSize: '0.875rem', fontWeight: 500 } }}
    />
  );
};

