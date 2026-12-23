import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../common/types';
import { ResponseUtil } from '../../common/response';
import { RoleService } from './role.service';

export class RoleController {
  public static async getMetrics(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const roleSlug = req.params.roleSlug || 'customer';
      const result = await RoleService.getMetricsForRole(roleSlug);
      return ResponseUtil.success(res, result, `${roleSlug} workspace telemetry retrieved successfully`);
    } catch (err) {
      next(err);
    }
  }

  public static async executeAction(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { action, id, notes } = req.body;
      const result = await RoleService.executeAction(action, id, notes, req.user?.id, req.ip);
      return ResponseUtil.success(res, result, `Action ${action} executed successfully`);
    } catch (err) {
      next(err);
    }
  }
}

