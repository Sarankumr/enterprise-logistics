import { prisma } from '../../database/prisma.service';
import { NotFoundError, ValidationError } from '../../common/errors';

export class InventoryService {
  public static async listInventory(page = 1, limit = 20, warehouseId?: string, search?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (warehouseId) where.warehouseId = warehouseId;
    if (search) {
      where.product = {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { sku: { contains: search, mode: 'insensitive' } },
        ],
      };
    }

    const [total, items] = await Promise.all([
      prisma.inventoryItem.count({ where }),
      prisma.inventoryItem.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        include: {
          product: true,
          warehouse: true,
        },
      }),
    ]);

    return {
      items,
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

  public static async recordStockMovement(data: {
    inventoryItemId: string;
    movementType: 'STOCK_IN' | 'STOCK_OUT' | 'TRANSFER' | 'ADJUSTMENT';
    quantity: number;
    toWarehouseId?: string;
    referenceType?: string;
    referenceId?: string;
    notes?: string;
    userId?: string;
  }) {
    const item = await prisma.inventoryItem.findUnique({
      where: { id: data.inventoryItemId },
    });

    if (!item) throw new NotFoundError('Inventory item not found');

    if (data.movementType === 'STOCK_OUT' && item.quantityAvailable < data.quantity) {
      throw new ValidationError(`Insufficient stock. Available: ${item.quantityAvailable}, Requested: ${data.quantity}`);
    }

    return prisma.$transaction(async (tx) => {
      let newOnHand = item.quantityOnHand;
      let newAvailable = item.quantityAvailable;

      if (data.movementType === 'STOCK_IN') {
        newOnHand += data.quantity;
        newAvailable += data.quantity;
      } else if (data.movementType === 'STOCK_OUT') {
        newOnHand -= data.quantity;
        newAvailable -= data.quantity;
      } else if (data.movementType === 'ADJUSTMENT') {
        newOnHand = data.quantity;
        newAvailable = data.quantity - item.quantityReserved;
      }

      const updatedItem = await tx.inventoryItem.update({
        where: { id: item.id },
        data: {
          quantityOnHand: newOnHand,
          quantityAvailable: newAvailable,
          lastRestockedAt: data.movementType === 'STOCK_IN' ? new Date() : undefined,
        },
      });

      const movement = await tx.stockMovement.create({
        data: {
          inventoryItemId: item.id,
          fromWarehouseId: item.warehouseId,
          toWarehouseId: data.toWarehouseId,
          movementType: data.movementType as any,
          quantity: data.quantity,
          referenceType: data.referenceType,
          referenceId: data.referenceId,
          notes: data.notes,
          performedByUserId: data.userId,
        },
      });

      return { item: updatedItem, movement };
    });
  }

  public static async getLowStockAlerts() {
    return prisma.inventoryItem.findMany({
      where: {
        quantityAvailable: {
          lte: prisma.inventoryItem.fields.reorderThreshold as any,
        },
      },
      include: {
        product: true,
        warehouse: true,
      },
    });
  }
}

