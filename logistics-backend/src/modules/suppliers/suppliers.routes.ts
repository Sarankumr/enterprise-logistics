import { Router } from 'express';
import { SuppliersController } from './suppliers.controller';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';

const router = Router();
router.use(authenticateJwt);

router.get('/', requireRoles('SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER', 'FINANCE_MANAGER', 'SUPPLIER'), SuppliersController.list);
router.get('/:id', requireRoles('SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER', 'SUPPLIER'), SuppliersController.getById);
router.post('/', requireRoles('SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER'), SuppliersController.create);
router.post('/:id/products', requireRoles('SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER', 'SUPPLIER'), SuppliersController.addProduct);
router.post('/:id/quotations', requireRoles('SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER', 'SUPPLIER'), SuppliersController.submitQuotation);

export default router;

