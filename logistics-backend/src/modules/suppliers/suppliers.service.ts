import { prisma } from '../../database/prisma.service';
import { NotFoundError } from '../../common/errors';

export class SuppliersService {
  public static async listSuppliers(page = 1, limit = 20, search?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.OR = [
        { companyName: { contains: search, mode: 'insensitive' } },
        { contactEmail: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, suppliers] = await Promise.all([
      prisma.supplier.count({ where }),
      prisma.supplier.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          products: { include: { product: true } },
          _count: { select: { purchaseOrders: true, quotations: true, documents: true } },
        },
      }),
    ]);

    return {
      suppliers,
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

  public static async getSupplierById(id: string) {
    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: {
        products: { include: { product: true } },
        purchaseOrders: { take: 10, orderBy: { createdAt: 'desc' } },
        quotations: { take: 10, orderBy: { createdAt: 'desc' } },
        documents: true,
      },
    });

    if (!supplier) throw new NotFoundError('Supplier not found');
    return supplier;
  }

  public static async createSupplier(data: any) {
    return prisma.supplier.create({
      data: {
        companyName: data.companyName,
        taxRegistrationNumber: data.taxRegistrationNumber,
        countryCode: data.countryCode || 'US',
        city: data.city,
        address: data.address,
        contactName: data.contactName,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        category: data.category,
        paymentTermsDays: data.paymentTermsDays || 30,
        currency: data.currency || 'USD',
      },
    });
  }

  public static async addSupplierProduct(supplierId: string, data: any) {
    return prisma.supplierProduct.create({
      data: {
        supplierId,
        productId: data.productId,
        supplierSku: data.supplierSku,
        unitPrice: data.unitPrice,
        currency: data.currency || 'USD',
        minimumOrderQuantity: data.minimumOrderQuantity || 1,
        leadTimeDays: data.leadTimeDays || 7,
      },
      include: { product: true },
    });
  }

  public static async submitQuotation(supplierId: string, data: any) {
    const quotationNumber = `QUO-${Date.now().toString().slice(-6)}`;
    return prisma.supplierQuotation.create({
      data: {
        supplierId,
        rfqId: data.rfqId,
        quotationNumber,
        validUntil: new Date(data.validUntil || Date.now() + 30 * 24 * 60 * 60 * 1000),
        totalAmount: data.totalAmount,
        currency: data.currency || 'USD',
        termsAndConditions: data.termsAndConditions,
      },
    });
  }
}

