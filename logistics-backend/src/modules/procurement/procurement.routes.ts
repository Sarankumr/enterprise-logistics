import { Router } from 'express';
import { ProcurementController } from './procurement.controller';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';

const router = Router();
router.use(authenticateJwt);

router.get('/orders', requireRoles('SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER', 'FINANCE_MANAGER', 'SUPPLIER', 'WAREHOUSE_MANAGER'), ProcurementController.listOrders);
router.get('/orders/:id', requireRoles('SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER', 'FINANCE_MANAGER', 'SUPPLIER', 'WAREHOUSE_MANAGER'), ProcurementController.getOrderById);
router.post('/orders', requireRoles('SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER'), ProcurementController.createOrder);
router.patch('/orders/:id/status', requireRoles('SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER', 'SUPPLIER'), ProcurementController.updateStatus);
router.post('/orders/:id/grn', requireRoles('SUPER_ADMIN', 'ADMIN', 'WAREHOUSE_MANAGER', 'PROCUREMENT_MANAGER'), ProcurementController.createGRN);

router.get('/requisitions', ProcurementController.listRequisitions);
router.post('/requisitions', ProcurementController.createRequisition);

export default router;

