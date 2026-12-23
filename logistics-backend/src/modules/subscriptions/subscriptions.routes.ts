import { Router, Response, NextFunction } from 'express';
import { prisma } from '../../database/prisma.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';
import { NotFoundError, ValidationError } from '../../common/errors';

const router = Router();

// Public/Authenticated: Get all available plans
router.get('/plans', async (req, res, next) => {
  try {
    const plans = await prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { monthlyPrice: 'asc' },
    });
    return ResponseUtil.success(res, plans, 'Subscription plans retrieved');
  } catch (err) {
    next(err);
  }
});

router.use(authenticateJwt);

// Get current vendor's subscription
router.get('/current', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const vendorId = req.user?.vendorId;
    if (!vendorId) {
      throw new NotFoundError('Vendor profile not associated with this user');
    }

    const subscription = await prisma.vendorSubscription.findUnique({
      where: { vendorId },
      include: {
        plan: true,
        invoices: { orderBy: { createdAt: 'desc' }, take: 12 },
      },
    });

    return ResponseUtil.success(res, subscription, 'Current subscription details');
  } catch (err) {
    next(err);
  }
});

// Upgrade / change subscription plan
router.post('/change-plan', requireRoles('VENDOR', 'SUPER_ADMIN', 'ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { planId, billingCycle } = req.body;
    const vendorId = req.user?.vendorId;
    if (!vendorId) throw new NotFoundError('Vendor profile required');

    const plan = await prisma.subscriptionPlan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundError('Selected subscription plan not found');

    const periodEnd = new Date();
    if (billingCycle === 'YEARLY') {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const sub = await tx.vendorSubscription.upsert({
        where: { vendorId },
        update: {
          planId: plan.id,
          billingCycle: billingCycle || 'MONTHLY',
          status: 'ACTIVE',
          currentPeriodStart: new Date(),
          currentPeriodEnd: periodEnd,
        },
        create: {
          vendorId,
          planId: plan.id,
          billingCycle: billingCycle || 'MONTHLY',
          status: 'ACTIVE',
          currentPeriodStart: new Date(),
          currentPeriodEnd: periodEnd,
        },
        include: { plan: true },
      });

      // Generate invoice
      const invoiceAmount = billingCycle === 'YEARLY' ? plan.yearlyPrice : plan.monthlyPrice;
      await tx.subscriptionInvoice.create({
        data: {
          subscriptionId: sub.id,
          invoiceNumber: `SUB-INV-${Date.now()}`,
          amount: invoiceAmount,
          currency: plan.currency,
          status: 'PAID',
          paidAt: new Date(),
          periodStart: new Date(),
          periodEnd,
        },
      });

      return sub;
    });

    return ResponseUtil.success(res, updated, 'Subscription successfully updated');
  } catch (err) {
    next(err);
  }
});

export default router;

