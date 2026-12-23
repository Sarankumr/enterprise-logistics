import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import { ForbiddenError, UnauthorizedError } from '../errors';

export const requireRoles = (...allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('User is not authenticated'));
    }

    const userRoles = req.user.roles || [];
    const hasRole = userRoles.some(
      (role) => role === 'SUPER_ADMIN' || role === 'ADMIN' || allowedRoles.includes(role)
    );

    if (!hasRole) {
      return next(
        new ForbiddenError(
          `Access forbidden. Requires one of roles: [${allowedRoles.join(', ')}]`
        )
      );
    }

    next();
  };
};

