import { prisma } from '../../database/prisma.service';
import { NotFoundError, ValidationError } from '../../common/errors';
import { JobService } from '../../jobs/queues';

export class ProcurementService {
  public static async listPurchaseOrders(page = 1, limit = 20, status?: string, supplierId?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (status) where.status = status as any;
    if (supplierId) where.supplierId = supplierId;

    const [total, orders] = await Promise.all([
      prisma.purchaseOrder.count({ where }),
      prisma.purchaseOrder.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          supplier: true,
          createdByUser: { select: { id: true, firstName: true, lastName: true, email: true } },
          approvedByUser: { select: { id: true, firstName: true, lastName: true, email: true } },
          items: { include: { product: true } },
          goodsReceivedNotes: true,
        },
      }),
    ]);

    return {
      orders,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  public static async getPOById(id: string) {
    const po = await prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: true,
        createdByUser: { select: { id: true, firstName: true, lastName: true, email: true } },
        approvedByUser: { select: { id: true, firstName: true, lastName: true, email: true } },
        items: { include: { product: true } },
        goodsReceivedNotes: { include: { items: true } },
        documents: true,
        auditTrail: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!po) throw new NotFoundError('Purchase order not found');
    return po;
  }

  public static async createPurchaseOrder(userId: string, data: {
    supplierId: string;
    requisitionId?: string;
    expectedDeliveryDate: string;
    shippingAddress: string;
    billingAddress: string;
    paymentTerms?: string;
    notes?: string;
    items: Array<{ productId: string; quantityOrdered: number; unitPrice: number }>;
  }) {
    if (!data.items || data.items.length === 0) {
      throw new ValidationError('Purchase order must contain at least one line item');
    }

    const poNumber = `PO-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const subtotal = data.items.reduce((acc, it) => acc + (it.quantityOrdered * it.unitPrice), 0);
    const tax = subtotal * 0.05; // 5% default standard tax
    const total = subtotal + tax;

    return prisma.$transaction(async (tx) => {
      const po = await tx.purchaseOrder.create({
        data: {
          poNumber,
          supplierId: data.supplierId,
          requisitionId: data.requisitionId,
          createdByUserId: userId,
          expectedDeliveryDate: new Date(data.expectedDeliveryDate),
          shippingAddress: data.shippingAddress,
          billingAddress: data.billingAddress,
          paymentTerms: data.paymentTerms || 'Net 30',
          notes: data.notes,
          subtotalAmount: subtotal,
          taxAmount: tax,
          totalAmount: total,
          status: 'PENDING_APPROVAL',
          items: {
            create: data.items.map((i) => ({
              productId: i.productId,
              quantityOrdered: i.quantityOrdered,
              unitPrice: i.unitPrice,
              totalPrice: i.quantityOrdered * i.unitPrice,
            })),
          },
        },
        include: { items: true, supplier: true },
      });

      await tx.purchaseOrderAudit.create({
        data: {
          purchaseOrderId: po.id,
          action: 'CREATED',
          performedByUserId: userId,
          newStatus: 'PENDING_APPROVAL',
          comment: 'Initial PO generation submitted for manager approval',
        },
      });

      return po;
    });
  }

  public static async updatePOStatus(
    poId: string,
    newStatus: any,
    userId: string,
    comment?: string
  ) {
    const po = await prisma.purchaseOrder.findUnique({ where: { id: poId }, include: { supplier: true } });
    if (!po) throw new NotFoundError('Purchase order not found');

    const previousStatus = po.status;

    const updated = await prisma.$transaction(async (tx) => {
      const order = await tx.purchaseOrder.update({
        where: { id: poId },
        data: {
          status: newStatus,
          approvedByUserId: newStatus === 'APPROVED' ? userId : po.approvedByUserId,
        },
        include: { items: true, supplier: true },
      });

      await tx.purchaseOrderAudit.create({
        data: {
          purchaseOrderId: poId,
          action: `STATUS_CHANGE_TO_${newStatus}`,
          performedByUserId: userId,
          previousStatus,
          newStatus,
          comment: comment || `Status transitioned from ${previousStatus} to ${newStatus}`,
        },
      });

      return order;
    });

    if (newStatus === 'APPROVED' && po.supplier?.contactEmail) {
      JobService.dispatchEmail({
        to: po.supplier.contactEmail,
        subject: `New Approved Purchase Order ${po.poNumber}`,
        template: 'po-approved',
        context: { poNumber: po.poNumber, totalAmount: po.totalAmount },
      });
    }

    return updated;
  }

  public static async createGRN(userId: string, data: {
    purchaseOrderId: string;
    warehouseId: string;
    deliveryChallanNumber?: string;
    inspectedBy: string;
    notes?: string;
    items: Array<{
      productId: string;
      quantityReceived: number;
      quantityAccepted: number;
      quantityRejected?: number;
      rejectionReason?: string;
      batchNumber?: string;
    }>;
  }) {
    const po = await prisma.purchaseOrder.findUnique({
      where: { id: data.purchaseOrderId },
      include: { items: true },
    });

    if (!po) throw new NotFoundError('Purchase order not found');

    const grnNumber = `GRN-${Date.now().toString().slice(-8)}`;

    return prisma.$transaction(async (tx) => {
      const grn = await tx.goodsReceivedNote.create({
        data: {
          grnNumber,
          purchaseOrderId: data.purchaseOrderId,
          warehouseId: data.warehouseId,
          deliveryChallanNumber: data.deliveryChallanNumber,
          inspectedBy: data.inspectedBy,
          notes: data.notes,
          items: {
            create: data.items.map((i) => ({
              productId: i.productId,
              quantityReceived: i.quantityReceived,
              quantityAccepted: i.quantityAccepted,
              quantityRejected: i.quantityRejected || 0,
              rejectionReason: i.rejectionReason,
              batchNumber: i.batchNumber,
            })),
          },
        },
        include: { items: true },
      });

      // Update PO items quantityReceived & Inventory items
      for (const item of data.items) {
        await tx.purchaseOrderItem.updateMany({
          where: { purchaseOrderId: data.purchaseOrderId, productId: item.productId },
          data: { quantityReceived: { increment: item.quantityAccepted } },
        });

        // Add to warehouse inventory
        const existingInv = await tx.inventoryItem.findFirst({
          where: { warehouseId: data.warehouseId, productId: item.productId },
        });

        if (existingInv) {
          await tx.inventoryItem.update({
            where: { id: existingInv.id },
            data: {
              quantityOnHand: { increment: item.quantityAccepted },
              quantityAvailable: { increment: item.quantityAccepted },
              lastRestockedAt: new Date(),
            },
          });
        } else {
          await tx.inventoryItem.create({
            data: {
              warehouseId: data.warehouseId,
              productId: item.productId,
              quantityOnHand: item.quantityAccepted,
              quantityAvailable: item.quantityAccepted,
              batchNumber: item.batchNumber,
              lastRestockedAt: new Date(),
            },
          });
        }
      }

      // Check if fully received
      await tx.purchaseOrder.update({
        where: { id: data.purchaseOrderId },
        data: { status: 'FULLY_DELIVERED' },
      });

      return grn;
    });
  }

  // Requisitions
  public static async listRequisitions() {
    return prisma.purchaseRequisition.findMany({
      orderBy: { createdAt: 'desc' },
      include: { purchaseOrders: true },
    });
  }

  public static async createRequisition(userId: string, data: any) {
    const prNumber = `PR-${Date.now().toString().slice(-6)}`;
    return prisma.purchaseRequisition.create({
      data: {
        prNumber,
        requestedByUserId: userId,
        department: data.department || 'Operations',
        totalEstimatedCost: data.totalEstimatedCost,
        currency: data.currency || 'USD',
        urgency: data.urgency || 'NORMAL',
        requiredDate: new Date(data.requiredDate || Date.now() + 14 * 24 * 60 * 60 * 1000),
      },
    });
  }
}

