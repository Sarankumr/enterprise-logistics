import { Router } from 'express';
import { ShipmentsController } from './shipments.controller';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';

const router = Router();

// Public tracking endpoint by tracking number
router.get('/tracking/:trackingNumber', ShipmentsController.getByTracking);

// Protected routes
router.use(authenticateJwt);

router.get('/', ShipmentsController.list);
router.get('/:id', ShipmentsController.getById);
router.post('/', requireRoles('SUPER_ADMIN', 'ADMIN', 'LOGISTICS_OPERATOR', 'CUSTOMER', 'VENDOR'), ShipmentsController.create);
router.patch('/:id/status', requireRoles('SUPER_ADMIN', 'ADMIN', 'LOGISTICS_OPERATOR', 'WAREHOUSE_MANAGER'), ShipmentsController.updateStatus);

export default router;

