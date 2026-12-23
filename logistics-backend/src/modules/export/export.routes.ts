import { Router, Response, NextFunction } from 'express';
import { prisma } from '../../database/prisma.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';

const router = Router();
router.use(authenticateJwt);

router.get('/declarations', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const list = await prisma.exportDeclaration.findMany({
      include: {
        shipment: {
          include: { customer: true, documents: true },
        },
      },
      orderBy: { id: 'desc' },
    });
    return ResponseUtil.success(res, list, 'Export declarations retrieved');
  } catch (err) {
    next(err);
  }
});

router.post('/declarations', requireRoles('SUPER_ADMIN', 'ADMIN', 'IMPORT_EXPORT_MANAGER'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const data = req.body;
    const declaration = await prisma.exportDeclaration.create({
      data: {
        shipmentId: data.shipmentId,
        shippingBillNumber: data.shippingBillNumber || `EXP-SB-${Date.now().toString().slice(-8)}`,
        portOfExit: data.portOfExit,
        destinationCountry: data.destinationCountry,
        exporterEoriNumber: data.exporterEoriNumber,
        certificateOfOriginNo: data.certificateOfOriginNo || `COO-${Date.now().toString().slice(-6)}`,
        isCustomsCleared: data.isCustomsCleared || false,
      },
    });
    return ResponseUtil.created(res, declaration, 'Export declaration & Shipping Bill registered successfully');
  } catch (err) {
    next(err);
  }
});

router.patch('/declarations/:id/clearance', requireRoles('SUPER_ADMIN', 'ADMIN', 'IMPORT_EXPORT_MANAGER'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { isCustomsCleared } = req.body;
    const updated = await prisma.exportDeclaration.update({
      where: { id: req.params.id },
      data: {
        isCustomsCleared,
        clearedAt: isCustomsCleared ? new Date() : null,
      },
    });
    return ResponseUtil.success(res, updated, 'Export clearance status updated');
  } catch (err) {
    next(err);
  }
});

export default router;

