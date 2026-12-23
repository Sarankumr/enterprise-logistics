import { Router } from 'express';
import { CustomersController } from './customers.controller';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';

const router = Router();
router.use(authenticateJwt);

router.get('/', requireRoles('SUPER_ADMIN', 'ADMIN', 'LOGISTICS_OPERATOR', 'FINANCE_MANAGER'), CustomersController.list);
router.get('/:id', requireRoles('SUPER_ADMIN', 'ADMIN', 'CUSTOMER'), CustomersController.getById);
router.post('/:id/addresses', requireRoles('SUPER_ADMIN', 'ADMIN', 'CUSTOMER'), CustomersController.addAddress);
router.post('/:id/tickets', requireRoles('SUPER_ADMIN', 'ADMIN', 'CUSTOMER'), CustomersController.createTicket);

export default router;

