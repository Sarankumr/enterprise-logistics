import { Router } from 'express';
import { UsersController } from './users.controller';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';

const router = Router();

router.use(authenticateJwt);

router.get('/', requireRoles('SUPER_ADMIN', 'ADMIN'), UsersController.list);
router.post('/', requireRoles('SUPER_ADMIN', 'ADMIN'), UsersController.create);
router.get('/:id', requireRoles('SUPER_ADMIN', 'ADMIN'), UsersController.getById);
router.put('/:id', requireRoles('SUPER_ADMIN', 'ADMIN'), UsersController.update);
router.patch('/:id/status', requireRoles('SUPER_ADMIN', 'ADMIN'), UsersController.updateStatus);
router.post('/:id/roles', requireRoles('SUPER_ADMIN', 'ADMIN'), UsersController.assignRole);
router.delete('/:id/roles/:role', requireRoles('SUPER_ADMIN', 'ADMIN'), UsersController.removeRole);
router.delete('/:id', requireRoles('SUPER_ADMIN', 'ADMIN'), UsersController.delete);

export default router;
