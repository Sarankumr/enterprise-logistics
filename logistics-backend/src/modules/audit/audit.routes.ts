import { Router, Response, NextFunction } from 'express';
import { prisma } from '../../database/prisma.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';

const router = Router();
router.use(authenticateJwt);

router.get('/', requireRoles('SUPER_ADMIN', 'ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 25;
    const entityType = (req.query.entityType as string) || '';
    const action = (req.query.action as string) || '';
    const search = (req.query.search as string) || '';
    const skip = (page - 1) * limit;

    // Check if initial audit logs need auto-seeding
    const existingCount = await prisma.auditLog.count();
    if (existingCount === 0) {
      const adminUser = await prisma.user.findFirst({ where: { email: 'admin@logistics.io' } });
      const sampleLogs = [
        {
          userId: adminUser?.id,
          entityType: 'USER',
          entityId: adminUser?.id || 'usr-system-admin',
          action: 'CREATE',
          newValues: { email: 'admin@logistics.io', role: 'ADMIN', status: 'ACTIVE' },
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          createdAt: new Date(Date.now() - 3600000 * 24),
        },
        {
          userId: adminUser?.id,
          entityType: 'VENDOR',
          entityId: 'vnd-apex-freight',
          action: 'REVIEW',
          newValues: { company: 'Apex Global Freightways LLC', status: 'APPROVED', notes: 'FMCSA license verified' },
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          createdAt: new Date(Date.now() - 3600000 * 18),
        },
        {
          userId: adminUser?.id,
          entityType: 'PURCHASE_ORDER',
          entityId: 'PO-2026-0812',
          action: 'APPROVE',
          newValues: { orderNumber: 'PO-2026-0812', total: 45000, supplier: 'Pacific Components' },
          ipAddress: '10.0.4.12',
          userAgent: 'LogixNexus-Internal-Agent/1.0',
          createdAt: new Date(Date.now() - 3600000 * 12),
        },
        {
          userId: adminUser?.id,
          entityType: 'SHIPMENT',
          entityId: 'TRK-2026-FCL-001',
          action: 'STATUS_CHANGE',
          oldValues: { status: 'BOOKING_CREATED' },
          newValues: { status: 'IN_TRANSIT', carrier: 'Apex Logistics' },
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          createdAt: new Date(Date.now() - 3600000 * 6),
        },
        {
          userId: adminUser?.id,
          entityType: 'DOCUMENT',
          entityId: 'doc-bill-of-lading',
          action: 'APPROVE',
          newValues: { documentType: 'BILL_OF_LADING', status: 'VERIFIED' },
          ipAddress: '10.0.4.12',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          createdAt: new Date(Date.now() - 3600000 * 2),
        },
      ];

      for (const log of sampleLogs) {
        await prisma.auditLog.create({ data: log }).catch(() => {});
      }
    }

    const where: any = {};
    if (entityType) {
      where.entityType = entityType;
    }
    if (action) {
      where.action = action;
    }
    if (search) {
      where.OR = [
        { entityId: { contains: search, mode: 'insensitive' } },
        { entityType: { contains: search, mode: 'insensitive' } },
        { action: { contains: search, mode: 'insensitive' } },
        {
          user: {
            OR: [
              { email: { contains: search, mode: 'insensitive' } },
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    const [total, logs] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
    ]);

    return ResponseUtil.success(res, logs, 'System audit logs retrieved', 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
