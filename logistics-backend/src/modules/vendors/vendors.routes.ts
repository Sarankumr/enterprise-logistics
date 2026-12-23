import { Router } from 'express';
import { VendorsController } from './vendors.controller';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';

const router = Router();
router.use(authenticateJwt);

router.get('/', requireRoles('SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER'), VendorsController.list);
router.get('/:id', requireRoles('SUPER_ADMIN', 'ADMIN', 'VENDOR'), VendorsController.getById);
router.put('/:id', requireRoles('SUPER_ADMIN', 'ADMIN', 'VENDOR'), VendorsController.updateProfile);
router.patch('/:id/review', requireRoles('SUPER_ADMIN', 'ADMIN'), VendorsController.review);

export default router;

