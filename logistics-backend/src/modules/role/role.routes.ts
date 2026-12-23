import { Router } from 'express';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { RoleController } from './role.controller';

const router = Router();
router.use(authenticateJwt);

router.get('/metrics/:roleSlug', RoleController.getMetrics);
router.post('/action', RoleController.executeAction);

export default router;

