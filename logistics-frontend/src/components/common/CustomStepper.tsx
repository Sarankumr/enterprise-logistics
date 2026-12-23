import React from 'react';
import { Stepper, Step, StepLabel, Box, Paper, useTheme } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';

export interface CustomStepperProps {
  steps: string[];
  activeStep: number;
}

export const CustomStepper: React.FC<CustomStepperProps> = ({ steps, activeStep }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Paper
      elevation={0}
      sx={{
        width: '100%',
        py: 3,
        px: { xs: 2, sm: 4 },
        borderRadius: '28px', // Ultra-curved stepper card from design screenshot
        border: '1px solid',
        borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
        backgroundColor: isDark ? 'rgba(17, 24, 39, 0.75)' : '#FFFFFF',
        mb: 3.5,
      }}
    >
      <Stepper activeStep={activeStep} alternativeLabel>
        {steps.map((label, index) => {
          const isCompleted = index < activeStep;
          const isActive = index === activeStep;

          return (
            <Step key={label} completed={isCompleted}>
              <StepLabel
                StepIconComponent={() => (
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      backgroundColor: isCompleted || isActive ? (isDark ? '#818CF8' : '#0F172A') : (isDark ? 'rgba(255, 255, 255, 0.12)' : '#E2E8F0'),
                      color: isCompleted || isActive ? '#FFFFFF' : (isDark ? '#94A3B8' : '#64748B'),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '0.85rem',
                      transition: 'all 0.25s ease',
                      boxShadow: isActive ? '0 0 0 4px rgba(15, 23, 42, 0.1)' : 'none',
                    }}
                  >
                    {isCompleted ? <CheckIcon sx={{ fontSize: 18 }} /> : index + 1}
                  </Box>
                )}
                sx={{
                  '& .MuiStepLabel-label': {
                    mt: 1,
                    fontSize: '0.84rem',
                    fontWeight: isActive || isCompleted ? 700 : 500,
                    color: isActive || isCompleted ? (isDark ? '#F8FAFC' : '#0F172A') : 'text.secondary',
                  },
                }}
              >
                {label}
              </StepLabel>
            </Step>
          );
        })}
      </Stepper>
    </Paper>
  );
};

export default CustomStepper;
