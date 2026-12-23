import { Router, Response, NextFunction } from 'express';
import { prisma } from '../../database/prisma.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';
import { AuditService } from '../../common/services/audit.service';
import { NotFoundError } from '../../common/errors';

const router = Router();
router.use(authenticateJwt);

router.get('/', requireRoles('SUPER_ADMIN', 'ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const roles = await prisma.role.findMany({
      include: {
        rolePermissions: {
          include: { permission: true },
        },
        _count: {
          select: { userRoles: true },
        },
      },
      orderBy: { name: 'asc' },
    });
    return ResponseUtil.success(res, roles, 'Roles retrieved');
  } catch (err) {
    next(err);
  }
});

router.get('/permissions', requireRoles('SUPER_ADMIN', 'ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const permissions = await prisma.permission.findMany({
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
    });
    return ResponseUtil.success(res, permissions, 'Permissions catalog retrieved');
  } catch (err) {
    next(err);
  }
});

router.post('/:id/permissions', requireRoles('SUPER_ADMIN', 'ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { permissionId } = req.body;
    const role = await prisma.role.findUnique({ where: { id: req.params.id } });
    if (!role) throw new NotFoundError('Role not found');

    const perm = await prisma.permission.findUnique({ where: { id: permissionId } });
    if (!perm) throw new NotFoundError('Permission not found');

    const rolePerm = await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: role.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: role.id,
        permissionId: perm.id,
      },
    });

    await AuditService.log({
      userId: req.user?.id,
      entityType: 'ROLE_PERMISSION',
      entityId: rolePerm.id,
      action: 'ASSIGN_PERMISSION',
      newValues: { role: role.name, permission: `${perm.resource}:${perm.action}` },
    });

    return ResponseUtil.success(res, rolePerm, 'Permission granted to role successfully');
  } catch (err) {
    next(err);
  }
});

router.delete('/:id/permissions/:permissionId', requireRoles('SUPER_ADMIN', 'ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const role = await prisma.role.findUnique({ where: { id: req.params.id } });
    if (!role) throw new NotFoundError('Role not found');

    await prisma.rolePermission.deleteMany({
      where: {
        roleId: role.id,
        permissionId: req.params.permissionId,
      },
    });

    await AuditService.log({
      userId: req.user?.id,
      entityType: 'ROLE_PERMISSION',
      entityId: `${role.id}_${req.params.permissionId}`,
      action: 'REVOKE_PERMISSION',
      newValues: { roleId: role.id, permissionId: req.params.permissionId },
    });

    return ResponseUtil.success(res, null, 'Permission revoked from role successfully');
  } catch (err) {
    next(err);
  }
});

export default router;
