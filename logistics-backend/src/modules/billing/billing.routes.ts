import { Router } from 'express';
import { BillingController } from './billing.controller';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';

const router = Router();
router.use(authenticateJwt);

router.get('/', BillingController.list);
router.get('/:id', BillingController.getById);
router.post('/', requireRoles('SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER'), BillingController.create);
router.post('/:id/payments', requireRoles('SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER', 'CUSTOMER'), BillingController.recordPayment);

export default router;

