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
    const list = await prisma.importDeclaration.findMany({
      include: {
        shipment: {
          include: { customer: true, documents: true },
        },
      },
      orderBy: { declarationDate: 'desc' },
    });
    return ResponseUtil.success(res, list, 'Import declarations retrieved');
  } catch (err) {
    next(err);
  }
});

router.post('/declarations', requireRoles('SUPER_ADMIN', 'ADMIN', 'IMPORT_EXPORT_MANAGER'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const data = req.body;
    const declaration = await prisma.importDeclaration.create({
      data: {
        shipmentId: data.shipmentId,
        entryNumber: data.entryNumber || `IMP-ENTRY-${Date.now().toString().slice(-8)}`,
        portOfEntry: data.portOfEntry,
        customsBrokerName: data.customsBrokerName,
        hsCodePrimary: data.hsCodePrimary || '8471.30.01',
        commercialValue: data.commercialValue,
        dutyPayable: data.dutyPayable,
        vatPayable: data.vatPayable,
        isClearanceGranted: data.isClearanceGranted || false,
      },
    });
    return ResponseUtil.created(res, declaration, 'Import customs declaration filed successfully');
  } catch (err) {
    next(err);
  }
});

router.patch('/declarations/:id/clearance', requireRoles('SUPER_ADMIN', 'ADMIN', 'IMPORT_EXPORT_MANAGER'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { isClearanceGranted } = req.body;
    const updated = await prisma.importDeclaration.update({
      where: { id: req.params.id },
      data: {
        isClearanceGranted,
        clearanceGrantedAt: isClearanceGranted ? new Date() : null,
      },
    });
    return ResponseUtil.success(res, updated, 'Customs clearance status updated');
  } catch (err) {
    next(err);
  }
});

export default router;

