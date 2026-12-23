import { Response, NextFunction } from 'express';
import { UsersService } from './users.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';

export class UsersController {
  public static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = (req.query.search as string) || '';
      const role = (req.query.role as string) || '';
      const status = (req.query.status as string) || '';

      const { users, meta } = await UsersService.listUsers(page, limit, search, role, status);
      return ResponseUtil.success(res, users, 'Users retrieved', 200, meta);
    } catch (err) {
      next(err);
    }
  }

  public static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await UsersService.getUserById(req.params.id);
      return ResponseUtil.success(res, user, 'User retrieved');
    } catch (err) {
      next(err);
    }
  }

  public static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const newUser = await UsersService.createUser(req.body, req.user?.id);
      return ResponseUtil.success(res, newUser, 'User created successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  public static async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const updatedUser = await UsersService.updateUser(req.params.id, req.body, req.user?.id);
      return ResponseUtil.success(res, updatedUser, 'User updated successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { status } = req.body;
      const updated = await UsersService.updateUserStatus(req.params.id, status, req.user?.id);
      return ResponseUtil.success(res, updated, 'User status updated');
    } catch (err) {
      next(err);
    }
  }

  public static async assignRole(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { role } = req.body;
      const result = await UsersService.assignRole(req.params.id, role, req.user?.id);
      return ResponseUtil.success(res, result, 'Role assigned successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async removeRole(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { role } = req.params;
      const result = await UsersService.removeRole(req.params.id, role, req.user?.id);
      return ResponseUtil.success(res, result, 'Role removed successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await UsersService.deleteUser(req.params.id, req.user?.id);
      return ResponseUtil.success(res, result, 'User deactivated successfully');
    } catch (err) {
      next(err);
    }
  }
}
