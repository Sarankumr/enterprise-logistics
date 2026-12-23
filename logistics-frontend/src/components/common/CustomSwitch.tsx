import React from 'react';
import { FormControlLabel, Switch, SwitchProps } from '@mui/material';

export interface CustomSwitchProps extends SwitchProps {
  label: string;
}

export const CustomSwitch: React.FC<CustomSwitchProps> = ({
  label,
  checked,
  onChange,
  color = 'primary',
  ...props
}) => {
  return (
    <FormControlLabel
      control={<Switch checked={checked} onChange={onChange} color={color} {...props} />}
      label={label}
      sx={{ '& .MuiTypography-root': { fontSize: '0.875rem', fontWeight: 500 } }}
    />
  );
};

