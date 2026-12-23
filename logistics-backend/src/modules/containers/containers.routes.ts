import { Router, Response, NextFunction } from 'express';
import { prisma } from '../../database/prisma.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';
import { authenticateJwt } from '../../common/middleware/auth.middleware';

const router = Router();
router.use(authenticateJwt);

router.get('/', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const containers = await prisma.containerShipment.findMany({
      include: {
        shipment: {
          include: { customer: true, vendor: true },
        },
      },
      orderBy: { id: 'desc' },
    });
    return ResponseUtil.success(res, containers, 'Container shipments retrieved');
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const container = await prisma.containerShipment.findUnique({
      where: { id: req.params.id },
      include: { shipment: { include: { checkpoints: true } } },
    });
    return ResponseUtil.success(res, container, 'Container details retrieved');
  } catch (err) {
    next(err);
  }
});

export default router;

