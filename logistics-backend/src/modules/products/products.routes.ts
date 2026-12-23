import { Router } from 'express';
import { ProductsController } from './products.controller';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';

const router = Router();
router.use(authenticateJwt);

router.get('/', ProductsController.list);
router.get('/:id', ProductsController.getById);
router.post('/', requireRoles('SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER', 'WAREHOUSE_MANAGER'), ProductsController.create);

export default router;

