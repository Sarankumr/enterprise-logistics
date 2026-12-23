'use client';

import React, { useState } from 'react';
import { Box, Typography, Paper, Link as MuiLink, Alert, useTheme } from '@mui/material';
import { CustomInput, CustomButton } from '../../../components/common';

export default function ForgotPasswordPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'background.default',
        backgroundImage: isDark
          ? `
            radial-gradient(at 0% 0%, rgba(99, 102, 241, 0.15) 0px, transparent 55%),
            radial-gradient(at 100% 100%, rgba(168, 85, 247, 0.12) 0px, transparent 55%)
          `
          : `
            radial-gradient(at 0% 0%, rgba(79, 70, 229, 0.08) 0px, transparent 50%),
            radial-gradient(at 100% 0%, rgba(124, 58, 237, 0.06) 0px, transparent 50%)
          `,
        p: 2,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          maxWidth: 440,
          width: '100%',
          p: { xs: 3, sm: 4 },
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          boxShadow: isDark
            ? '0 20px 40px -10px rgba(0, 0, 0, 0.6)'
            : '0 20px 25px -5px rgba(0, 0, 0, 0.05)',
        }}
      >
        <Typography variant="h5" fontWeight={800} color="text.primary" gutterBottom>
          Reset Password
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Enter your registered work email to receive password reset instructions and OTP.
        </Typography>

        {submitted ? (
          <Alert severity="success" sx={{ mb: 3, borderRadius: 2.5 }}>
            If an account exists with {email}, a password reset verification code has been dispatched.
          </Alert>
        ) : (
          <form onSubmit={handleSubmit}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <CustomInput
                label="Email Address"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <CustomButton type="submit" variant="contained" fullWidth size="large">
                Send Reset Code
              </CustomButton>
            </Box>
          </form>
        )}

        <Box sx={{ textAlign: 'center', mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <MuiLink href="/login" underline="hover" fontWeight={600} color="primary.main">
            Return to Sign In
          </MuiLink>
        </Box>
      </Paper>
    </Box>
  );
}
