import { Router, Response, NextFunction } from 'express';
import { InventoryService } from './inventory.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';

const router = Router();
router.use(authenticateJwt);

router.get('/', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const warehouseId = req.query.warehouseId as string;
    const search = req.query.search as string;

    const { items, meta } = await InventoryService.listInventory(page, limit, warehouseId, search);
    return ResponseUtil.success(res, items, 'Inventory records retrieved', 200, meta);
  } catch (err) {
    next(err);
  }
});

router.get('/alerts/low-stock', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const alerts = await InventoryService.getLowStockAlerts();
    return ResponseUtil.success(res, alerts, 'Low stock alerts retrieved');
  } catch (err) {
    next(err);
  }
});

router.post('/movements', requireRoles('SUPER_ADMIN', 'ADMIN', 'WAREHOUSE_MANAGER', 'LOGISTICS_OPERATOR'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await InventoryService.recordStockMovement({
      ...req.body,
      userId: req.user?.id,
    });
    return ResponseUtil.created(res, result, 'Stock movement recorded successfully');
  } catch (err) {
    next(err);
  }
});

export default router;

