import { prisma } from '../../database/prisma.service';
import { NotFoundError } from '../../common/errors';

export class CustomersService {
  public static async listCustomers(page = 1, limit = 20, search?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.OR = [
        { companyName: { contains: search, mode: 'insensitive' } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { user: { firstName: { contains: search, mode: 'insensitive' } } },
        { user: { lastName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [total, customers] = await Promise.all([
      prisma.customer.count({ where }),
      prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true, phoneNumber: true } },
          addresses: true,
          _count: { select: { shipments: true, invoices: true, tickets: true } },
        },
      }),
    ]);

    return {
      customers,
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

  public static async getCustomerById(id: string) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true, phoneNumber: true } },
        addresses: true,
        shipments: { take: 10, orderBy: { createdAt: 'desc' } },
        invoices: { take: 10, orderBy: { createdAt: 'desc' } },
        tickets: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!customer) throw new NotFoundError('Customer not found');
    return customer;
  }

  public static async addAddress(customerId: string, data: any) {
    if (data.isDefault) {
      await prisma.customerAddress.updateMany({
        where: { customerId },
        data: { isDefault: false },
      });
    }

    return prisma.customerAddress.create({
      data: {
        customerId,
        label: data.label || 'Primary Address',
        addressType: data.addressType || 'BOTH',
        contactPerson: data.contactPerson,
        contactPhone: data.contactPhone,
        streetLine1: data.streetLine1,
        streetLine2: data.streetLine2,
        city: data.city,
        stateProvince: data.stateProvince,
        countryCode: data.countryCode,
        postalCode: data.postalCode,
        isDefault: data.isDefault || false,
      },
    });
  }

  public static async createTicket(customerId: string, data: any) {
    const ticketNumber = `TKT-${Date.now().toString().slice(-6)}`;
    return prisma.customerTicket.create({
      data: {
        customerId,
        ticketNumber,
        subject: data.subject,
        description: data.description,
        priority: data.priority || 'MEDIUM',
        shipmentTrackingNumber: data.shipmentTrackingNumber,
      },
    });
  }
}

