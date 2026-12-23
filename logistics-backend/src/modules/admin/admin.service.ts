import bcrypt from 'bcryptjs';
import { prisma } from '../../database/prisma.service';
import { config } from '../../config/environment';
import { AuditService } from '../../common/services/audit.service';
import { NotFoundError } from '../../common/errors';

export class AdminService {
  public static async getSummary() {
    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      totalVendors,
      pendingVendorsCount,
      approvedVendorsCount,
      rolesWithCounts,
      pendingVendors,
      recentAuditLogs,
      recentUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: 'ACTIVE' } }),
      prisma.user.count({ where: { status: { in: ['SUSPENDED', 'DEACTIVATED', 'BLOCKED'] } } }),
      prisma.vendor.count(),
      prisma.vendor.count({ where: { status: { in: ['PENDING_ONBOARDING', 'UNDER_REVIEW'] } } }),
      prisma.vendor.count({ where: { status: 'APPROVED' } }),
      prisma.role.findMany({
        select: {
          name: true,
          displayName: true,
          _count: { select: { userRoles: true } },
        },
      }),
      prisma.vendor.findMany({
        where: { status: { in: ['PENDING_ONBOARDING', 'UNDER_REVIEW'] } },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
        },
      }),
      prisma.auditLog.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.user.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          userRoles: { include: { role: true } },
        },
      }),
    ]);

    const memUsage = process.memoryUsage();
    const systemHealth = {
      status: 'OPERATIONAL',
      uptimeSeconds: Math.floor(process.uptime()),
      environment: config.env,
      nodeVersion: process.version,
      memoryRssMb: Math.round(memUsage.rss / (1024 * 1024)),
      memoryHeapMb: Math.round(memUsage.heapUsed / (1024 * 1024)),
      timestamp: new Date().toISOString(),
    };

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        suspended: suspendedUsers,
        roleBreakdown: rolesWithCounts.map((r) => ({
          role: r.name,
          displayName: r.displayName,
          count: r._count.userRoles,
        })),
        recent: recentUsers.map((u) => ({
          id: u.id,
          email: u.email,
          firstName: u.firstName,
          lastName: u.lastName,
          status: u.status,
          roles: u.userRoles.map((ur) => ur.role.name),
          createdAt: u.createdAt,
        })),
      },
      vendors: {
        total: totalVendors,
        pendingReview: pendingVendorsCount,
        approved: approvedVendorsCount,
        pendingList: pendingVendors,
      },
      audit: {
        recentLogs: recentAuditLogs,
      },
      health: systemHealth,
    };
  }

  public static async listUsers(query: { search?: string; role?: string; status?: string; page?: number; limit?: number }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.status) where.status = query.status;
    if (query.role) where.userRoles = { some: { role: { name: query.role } } };
    if (query.search) {
      where.OR = [
        { email: { contains: query.search, mode: 'insensitive' } },
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { userRoles: { include: { role: true } } },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      data: users.map((u) => ({
        id: u.id,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        phoneNumber: u.phoneNumber,
        status: u.status,
        roles: u.userRoles.map((ur) => ur.role.name),
        createdAt: u.createdAt,
      })),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  public static async updateUserStatus(userId: string, status: string, actorId?: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User account not found');

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { status: status as any },
    });

    await AuditService.log({
      userId: actorId,
      action: 'UPDATE_USER_STATUS',
      entityType: 'USER',
      entityId: userId,
      oldValues: { status: user.status },
      newValues: { status },
    }).catch(() => null);

    return updated;
  }

  public static async reviewVendor(vendorId: string, status: string, verificationNotes: string, actorId?: string) {
    const vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
    if (!vendor) throw new NotFoundError('Vendor profile not found');

    const updated = await prisma.vendor.update({
      where: { id: vendorId },
      data: {
        status: status as any,
        verificationNotes,
      },
    });

    await AuditService.log({
      userId: actorId,
      action: status === 'APPROVED' ? 'APPROVE_VENDOR' : 'REJECT_VENDOR',
      entityType: 'VENDOR',
      entityId: vendorId,
      oldValues: { status: vendor.status },
      newValues: { status, verificationNotes },
    }).catch(() => null);

    return updated;
  }
}
