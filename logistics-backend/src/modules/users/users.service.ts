import bcrypt from 'bcryptjs';
import { prisma } from '../../database/prisma.service';
import { NotFoundError, ConflictError } from '../../common/errors';
import { AuditService } from '../../common/services/audit.service';

export interface CreateUserInput {
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  role?: string;
  status?: any;
}

export interface UpdateUserInput {
  email?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  status?: any;
}

export class UsersService {
  public static async listUsers(page = 1, limit = 20, search = '', role = '', status = '') {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (role) {
      where.userRoles = {
        some: {
          role: {
            name: role as any,
          },
        },
      };
    }

    if (status) {
      where.status = status as any;
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          userRoles: {
            include: {
              role: true,
            },
          },
          vendorProfile: true,
          customerProfile: true,
          supplierProfile: true,
        },
      }),
    ]);

    const sanitized = users.map((u) => ({
      id: u.id,
      email: u.email,
      firstName: u.firstName,
      lastName: u.lastName,
      phoneNumber: u.phoneNumber,
      status: u.status,
      roles: u.userRoles.map((ur) => ur.role.name),
      isEmailVerified: u.isEmailVerified,
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt,
    }));

    return {
      users: sanitized,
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

  public static async getUserById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        userRoles: { include: { role: true } },
        vendorProfile: true,
        customerProfile: true,
        supplierProfile: true,
      },
    });

    if (!user) throw new NotFoundError('User not found');

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      status: user.status,
      roles: user.userRoles.map((ur) => ur.role.name),
      vendor: user.vendorProfile,
      customer: user.customerProfile,
      supplier: user.supplierProfile,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
    };
  }

  public static async createUser(input: CreateUserInput, creatorId?: string) {
    const existing = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
    if (existing) {
      throw new ConflictError('A user with this email address already exists.');
    }

    const passwordHash = await bcrypt.hash(input.password || 'LogisticsPass2026!', 10);
    const targetRole = input.role || 'CUSTOMER';

    const roleRecord = await prisma.role.findUnique({ where: { name: targetRole as any } });
    if (!roleRecord) {
      throw new NotFoundError(`Specified role ${targetRole} was not found.`);
    }

    const user = await prisma.user.create({
      data: {
        email: input.email.toLowerCase(),
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        phoneNumber: input.phoneNumber,
        status: input.status || 'ACTIVE',
        isEmailVerified: true,
        userRoles: {
          create: {
            roleId: roleRecord.id,
          },
        },
      },
      include: {
        userRoles: { include: { role: true } },
      },
    });

    await AuditService.log({
      userId: creatorId,
      entityType: 'USER',
      entityId: user.id,
      action: 'CREATE',
      newValues: {
        email: user.email,
        role: targetRole,
        status: user.status,
      },
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      status: user.status,
      roles: user.userRoles.map((r) => r.role.name),
      createdAt: user.createdAt,
    };
  }

  public static async updateUser(id: string, input: UpdateUserInput, modifierId?: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('User not found');

    const updated = await prisma.user.update({
      where: { id },
      data: {
        firstName: input.firstName !== undefined ? input.firstName : undefined,
        lastName: input.lastName !== undefined ? input.lastName : undefined,
        phoneNumber: input.phoneNumber !== undefined ? input.phoneNumber : undefined,
        status: input.status !== undefined ? input.status : undefined,
      },
      include: {
        userRoles: { include: { role: true } },
      },
    });

    await AuditService.log({
      userId: modifierId,
      entityType: 'USER',
      entityId: id,
      action: 'UPDATE',
      oldValues: { firstName: user.firstName, lastName: user.lastName, status: user.status },
      newValues: input,
    });

    return {
      id: updated.id,
      email: updated.email,
      firstName: updated.firstName,
      lastName: updated.lastName,
      phoneNumber: updated.phoneNumber,
      status: updated.status,
      roles: updated.userRoles.map((r) => r.role.name),
      createdAt: updated.createdAt,
    };
  }

  public static async updateUserStatus(id: string, status: any, modifierId?: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('User not found');

    const updated = await prisma.user.update({
      where: { id },
      data: { status },
      include: {
        userRoles: { include: { role: true } },
      },
    });

    await AuditService.log({
      userId: modifierId,
      entityType: 'USER',
      entityId: id,
      action: 'STATUS_CHANGE',
      oldValues: { status: user.status },
      newValues: { status },
    });

    return {
      id: updated.id,
      email: updated.email,
      firstName: updated.firstName,
      lastName: updated.lastName,
      status: updated.status,
      roles: updated.userRoles.map((r) => r.role.name),
    };
  }

  public static async assignRole(userId: string, roleName: any, modifierId?: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    const role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) throw new NotFoundError(`Role ${roleName} not found`);

    const result = await prisma.userRole.upsert({
      where: {
        userId_roleId: { userId, roleId: role.id },
      },
      update: {},
      create: { userId, roleId: role.id },
    });

    await AuditService.log({
      userId: modifierId,
      entityType: 'USER',
      entityId: userId,
      action: 'ASSIGN_ROLE',
      newValues: { role: roleName },
    });

    return result;
  }

  public static async removeRole(userId: string, roleName: any, modifierId?: string) {
    const role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) throw new NotFoundError(`Role ${roleName} not found`);

    await prisma.userRole.deleteMany({
      where: {
        userId,
        roleId: role.id,
      },
    });

    await AuditService.log({
      userId: modifierId,
      entityType: 'USER',
      entityId: userId,
      action: 'REMOVE_ROLE',
      newValues: { role: roleName },
    });

    return { success: true, message: `Role ${roleName} removed from user.` };
  }

  public static async deleteUser(userId: string, modifierId?: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    // Soft delete by setting status to DEACTIVATED
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { status: 'DEACTIVATED' },
    });

    await AuditService.log({
      userId: modifierId,
      entityType: 'USER',
      entityId: userId,
      action: 'DELETE',
      newValues: { status: 'DEACTIVATED' },
    });

    return { success: true, message: 'User account deactivated successfully.', user: updated };
  }
}
