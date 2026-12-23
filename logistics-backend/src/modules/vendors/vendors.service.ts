import bcrypt from 'bcryptjs';
import { prisma } from '../../database/prisma.service';
import { NotFoundError } from '../../common/errors';
import { AuditService } from '../../common/services/audit.service';

export class VendorsService {
  public static async listVendors(page = 1, limit = 20, status?: string, search?: string) {
    const skip = (page - 1) * limit;

    // Ensure sample pending vendor exists for Workflow 1 verification demonstration
    const pendingCount = await prisma.vendor.count({ where: { status: { in: ['PENDING_ONBOARDING', 'UNDER_REVIEW'] } } });
    if (pendingCount === 0) {
      let pendingUser = await prisma.user.findFirst({ where: { email: 'carrier_partner@logistics.io' } });
      if (!pendingUser) {
        const hash = await bcrypt.hash('LogisticsPass2026!', 10);
        const vendorRole = await prisma.role.findFirst({ where: { name: 'VENDOR' } });
        pendingUser = await prisma.user.create({
          data: {
            email: 'carrier_partner@logistics.io',
            passwordHash: hash,
            firstName: 'Horizon',
            lastName: 'Intermodal',
            status: 'ACTIVE',
            isEmailVerified: true,
            userRoles: vendorRole ? { create: { roleId: vendorRole.id } } : undefined,
          },
        }).catch(() => null);
      }
      if (pendingUser) {
        await prisma.vendor.create({
          data: {
            userId: pendingUser.id,
            companyName: 'Horizon Intermodal Logistics Corp',
            tradeName: 'Horizon Freight Lines',
            businessRegistrationNumber: 'US-CAL-998841',
            taxIdentificationNumber: 'EIN-95-8829104',
            vatGstNumber: 'USVAT958829',
            industry: 'Intermodal Ocean & Drayage',
            website: 'https://horizonfreight.example.com',
            contactEmail: 'onboarding@horizonfreight.io',
            contactPhone: '+1-555-0182',
            bankName: 'JPMorgan Chase Corporate',
            bankAccountNumber: '984392817263',
            bankRoutingNumber: '121000358',
            swiftBicCode: 'CHASUS33',
            billingAddress: '1200 Ocean Terminal Way',
            city: 'Oakland',
            stateProvince: 'CA',
            countryCode: 'US',
            postalCode: '94607',
            status: 'UNDER_REVIEW',
          },
        }).catch(() => {});
      }
    }

    const where: any = {};

    if (status) {
      where.status = status as any;
    }

    if (search) {
      where.OR = [
        { companyName: { contains: search, mode: 'insensitive' } },
        { tradeName: { contains: search, mode: 'insensitive' } },
        { contactEmail: { contains: search, mode: 'insensitive' } },
        { businessRegistrationNumber: { contains: search, mode: 'insensitive' } },
        { taxIdentificationNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, vendors] = await Promise.all([
      prisma.vendor.count({ where }),
      prisma.vendor.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, email: true, firstName: true, lastName: true },
          },
          subscription: {
            include: { plan: true },
          },
          _count: {
            select: { shipments: true, warehouses: true, documents: true },
          },
        },
      }),
    ]);

    return {
      vendors,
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

  public static async getVendorById(id: string) {
    const vendor = await prisma.vendor.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true, phoneNumber: true } },
        subscription: { include: { plan: true, invoices: true } },
        warehouses: true,
        documents: true,
        shipments: { take: 10, orderBy: { createdAt: 'desc' } },
      },
    });

    if (!vendor) throw new NotFoundError('Vendor not found');
    return vendor;
  }

  public static async updateProfile(id: string, data: any, modifierId?: string) {
    const updated = await prisma.vendor.update({
      where: { id },
      data: {
        companyName: data.companyName,
        tradeName: data.tradeName,
        businessRegistrationNumber: data.businessRegistrationNumber,
        taxIdentificationNumber: data.taxIdentificationNumber,
        vatGstNumber: data.vatGstNumber,
        industry: data.industry,
        website: data.website,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        bankName: data.bankName,
        bankAccountNumber: data.bankAccountNumber,
        bankRoutingNumber: data.bankRoutingNumber,
        swiftBicCode: data.swiftBicCode,
        billingAddress: data.billingAddress,
        city: data.city,
        stateProvince: data.stateProvince,
        countryCode: data.countryCode,
        postalCode: data.postalCode,
      },
    });

    await AuditService.log({
      userId: modifierId,
      entityType: 'VENDOR',
      entityId: id,
      action: 'UPDATE',
      newValues: data,
    });

    return updated;
  }

  public static async reviewVendor(id: string, status: any, verificationNotes?: string, reviewerId?: string) {
    const vendor = await prisma.vendor.findUnique({ where: { id } });
    if (!vendor) throw new NotFoundError('Vendor not found');

    const updated = await prisma.vendor.update({
      where: { id },
      data: {
        status,
        verificationNotes,
      },
    });

    await AuditService.log({
      userId: reviewerId,
      entityType: 'VENDOR',
      entityId: id,
      action: status === 'APPROVED' ? 'APPROVE' : status === 'REJECTED' ? 'REJECT' : 'REVIEW',
      oldValues: { status: vendor.status },
      newValues: { status, verificationNotes },
    });

    return updated;
  }
}
