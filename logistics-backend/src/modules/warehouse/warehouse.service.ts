import { prisma } from '../../database/prisma.service';
import { NotFoundError } from '../../common/errors';

export class WarehouseService {
  public static async listWarehouses() {
    return prisma.warehouse.findMany({
      orderBy: { name: 'asc' },
      include: {
        vendor: { select: { id: true, companyName: true } },
        _count: { select: { inventoryItems: true, goodsReceivedNotes: true } },
      },
    });
  }

  public static async getWarehouseById(id: string) {
    const warehouse = await prisma.warehouse.findUnique({
      where: { id },
      include: {
        inventoryItems: { include: { product: true } },
        goodsReceivedNotes: { take: 5, orderBy: { receivedDate: 'desc' } },
      },
    });
    if (!warehouse) throw new NotFoundError('Warehouse not found');
    return warehouse;
  }

  public static async createWarehouse(data: any) {
    return prisma.warehouse.create({
      data: {
        code: data.code,
        name: data.name,
        type: data.type || 'CENTRAL_HUB',
        addressLine: data.addressLine,
        city: data.city,
        stateProvince: data.stateProvince,
        countryCode: data.countryCode || 'US',
        postalCode: data.postalCode,
        totalCapacityCbm: data.totalCapacityCbm || 50000.0,
        utilizedCapacityCbm: data.utilizedCapacityCbm || 0.0,
        vendorId: data.vendorId,
      },
    });
  }
}

