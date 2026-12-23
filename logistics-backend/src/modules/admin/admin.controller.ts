import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { ResponseUtil } from '../../common/response';
import { AdminService } from './admin.service';

export class AdminController {
  public static async getSummary(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const summary = await AdminService.getSummary();
      return ResponseUtil.success(res, summary, 'Admin executive telemetry retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async listUsers(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await AdminService.listUsers(req.query as any);
      return ResponseUtil.success(res, result.data, 'Users retrieved successfully', 200, result.meta);
    } catch (err) {
      next(err);
    }
  }

  public static async updateUserStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { status } = req.body;
      const updated = await AdminService.updateUserStatus(req.params.id, status, req.user?.id);
      return ResponseUtil.success(res, updated, 'User status updated successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async reviewVendor(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { status, verificationNotes } = req.body;
      const updated = await AdminService.reviewVendor(req.params.id, status, verificationNotes, req.user?.id);
      return ResponseUtil.success(res, updated, `Vendor ${status.toLowerCase()} successfully`);
    } catch (err) {
      next(err);
    }
  }
}

