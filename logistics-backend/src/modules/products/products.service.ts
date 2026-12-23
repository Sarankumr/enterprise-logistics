import { prisma } from '../../database/prisma.service';
import { NotFoundError } from '../../common/errors';

export class ProductsService {
  public static async listProducts(page = 1, limit = 20, search?: string, categoryId?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search, mode: 'insensitive' } },
        { hsCode: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryId) where.categoryId = categoryId;

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: true,
          inventoryItems: { include: { warehouse: true } },
        },
      }),
    ]);

    return {
      products,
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

  public static async getProductById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        inventoryItems: { include: { warehouse: true } },
        supplierProducts: { include: { supplier: true } },
      },
    });

    if (!product) throw new NotFoundError('Product not found');
    return product;
  }

  public static async createProduct(data: any) {
    return prisma.product.create({
      data: {
        name: data.name,
        sku: data.sku,
        description: data.description,
        barcode: data.barcode || `BAR-${Date.now()}`,
        hsCode: data.hsCode || '8471.30.01',
        weightKg: data.weightKg || 1.0,
        lengthCm: data.lengthCm || 10,
        widthCm: data.widthCm || 10,
        heightCm: data.heightCm || 10,
        unitOfMeasure: data.unitOfMeasure || 'PCS',
        costPrice: data.costPrice,
        sellingPrice: data.sellingPrice,
        isHazardous: data.isHazardous || false,
        categoryId: data.categoryId,
      },
    });
  }
}

