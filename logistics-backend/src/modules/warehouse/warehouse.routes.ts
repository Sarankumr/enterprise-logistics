import { Router, Response, NextFunction } from 'express';
import { WarehouseService } from './warehouse.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';

const router = Router();
router.use(authenticateJwt);

router.get('/', async (req, res, next) => {
  try {
    const list = await WarehouseService.listWarehouses();
    return ResponseUtil.success(res, list, 'Warehouses retrieved');
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const wh = await WarehouseService.getWarehouseById(req.params.id);
    return ResponseUtil.success(res, wh, 'Warehouse retrieved');
  } catch (err) {
    next(err);
  }
});

router.post('/', requireRoles('SUPER_ADMIN', 'ADMIN', 'WAREHOUSE_MANAGER'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const created = await WarehouseService.createWarehouse(req.body);
    return ResponseUtil.created(res, created, 'Warehouse created successfully');
  } catch (err) {
    next(err);
  }
});

export default router;

