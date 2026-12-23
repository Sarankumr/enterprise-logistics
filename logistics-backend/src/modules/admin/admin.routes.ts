import { Router } from 'express';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';
import { AdminController } from './admin.controller';

const router = Router();
router.use(authenticateJwt);
router.use(requireRoles('SUPER_ADMIN', 'ADMIN'));

router.get('/summary', AdminController.getSummary);
router.get('/users', AdminController.listUsers);
router.patch('/users/:id/status', AdminController.updateUserStatus);
router.patch('/vendors/:id/review', AdminController.reviewVendor);

export default router;

