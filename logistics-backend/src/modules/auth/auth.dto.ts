import { z } from 'zod';

export const RegisterDto = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phoneNumber: z.string().optional(),
  role: z.enum([
    'SUPER_ADMIN',
    'ADMIN',
    'VENDOR',
    'SUPPLIER',
    'CUSTOMER',
    'LOGISTICS_OPERATOR',
    'WAREHOUSE_MANAGER',
    'PROCUREMENT_MANAGER',
    'FINANCE_MANAGER',
    'IMPORT_EXPORT_MANAGER',
  ]).default('CUSTOMER'),
  companyName: z.string().optional(),
});

export const LoginDto = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const RefreshTokenDto = z.object({
  refreshToken: z.string().min(1),
});

export const VerifyOtpDto = z.object({
  email: z.string().email(),
  otpCode: z.string().length(6),
  type: z.enum(['EMAIL_VERIFICATION', 'PHONE_VERIFICATION', 'PASSWORD_RESET']),
});

export const ForgotPasswordDto = z.object({
  email: z.string().email(),
});

export const ResetPasswordDto = z.object({
  email: z.string().email(),
  otpCode: z.string().length(6),
  newPassword: z.string().min(8),
});

export const ChangePasswordDto = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

