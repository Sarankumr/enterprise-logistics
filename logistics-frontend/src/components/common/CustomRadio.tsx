import React from 'react';
import {
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  RadioGroupProps,
} from '@mui/material';

export interface RadioOption {
  label: string;
  value: string;
}

export interface CustomRadioProps extends RadioGroupProps {
  label?: string;
  options: RadioOption[];
}

export const CustomRadio: React.FC<CustomRadioProps> = ({
  label,
  options,
  value,
  onChange,
  ...props
}) => {
  return (
    <FormControl component="fieldset">
      {label && (
        <FormLabel component="legend" sx={{ fontSize: '0.8125rem', fontWeight: 600, mb: 0.5 }}>
          {label}
        </FormLabel>
      )}
      <RadioGroup value={value} onChange={onChange} {...props}>
        {options.map((opt) => (
          <FormControlLabel
            key={opt.value}
            value={opt.value}
            control={<Radio size="small" />}
            label={opt.label}
            sx={{ '& .MuiTypography-root': { fontSize: '0.875rem' } }}
          />
        ))}
      </RadioGroup>
    </FormControl>
  );
};

