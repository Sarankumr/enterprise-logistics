import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';
import {
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
  VerifyOtpDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './auth.dto';

export class AuthController {
  public static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = RegisterDto.parse(req.body);
      const result = await AuthService.register(validated);
      return ResponseUtil.created(res, result, 'User registered successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = LoginDto.parse(req.body);
      const result = await AuthService.login(email, password);
      return ResponseUtil.success(res, result, 'Login successful');
    } catch (err) {
      next(err);
    }
  }

  public static async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = RefreshTokenDto.parse(req.body);
      const result = await AuthService.refreshToken(refreshToken);
      return ResponseUtil.success(res, result, 'Token refreshed successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async logout(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id!;
      const result = await AuthService.logout(userId);
      return ResponseUtil.success(res, result, 'Logged out successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async me(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id!;
      const result = await AuthService.getMe(userId);
      return ResponseUtil.success(res, result, 'User profile retrieved');
    } catch (err) {
      next(err);
    }
  }

  public static async sendOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, type } = req.body;
      const result = await AuthService.sendOtp(email, type || 'EMAIL_VERIFICATION');
      return ResponseUtil.success(res, result, result.message);
    } catch (err) {
      next(err);
    }
  }

  public static async verifyOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, otpCode, type } = VerifyOtpDto.parse(req.body);
      const result = await AuthService.verifyOtp(email, otpCode, type);
      return ResponseUtil.success(res, result, result.message);
    } catch (err) {
      next(err);
    }
  }

  public static async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = ForgotPasswordDto.parse(req.body);
      const result = await AuthService.sendOtp(email, 'PASSWORD_RESET');
      return ResponseUtil.success(res, result, 'Password reset instructions sent');
    } catch (err) {
      next(err);
    }
  }

  public static async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, otpCode, newPassword } = ResetPasswordDto.parse(req.body);
      const result = await AuthService.resetPassword(email, otpCode, newPassword);
      return ResponseUtil.success(res, result, result.message);
    } catch (err) {
      next(err);
    }
  }
}

