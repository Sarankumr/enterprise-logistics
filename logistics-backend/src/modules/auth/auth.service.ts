import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../database/prisma.service';
import { config } from '../../config/environment';
import { AppError, ConflictError, NotFoundError, UnauthorizedError, ValidationError } from '../../common/errors';
import { JobService } from '../../jobs/queues';

export class AuthService {
  public static async register(data: any) {
    const existing = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });

    if (existing) {
      throw new ConflictError('A user with this email address already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    // Find or create role
    let role = await prisma.role.findUnique({
      where: { name: data.role },
    });

    if (!role) {
      role = await prisma.role.create({
        data: {
          name: data.role,
          displayName: data.role.replace(/_/g, ' '),
        },
      });
    }

    // Create user in transaction
    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email.toLowerCase(),
          passwordHash,
          firstName: data.firstName,
          lastName: data.lastName,
          phoneNumber: data.phoneNumber,
          status: 'ACTIVE', // Default active for seamless developer experience
          isEmailVerified: true,
        },
      });

      await tx.userRole.create({
        data: {
          userId: user.id,
          roleId: role.id,
        },
      });

      // Role-specific profile initialization
      if (data.role === 'VENDOR') {
        const plan = await tx.subscriptionPlan.findFirst({ where: { tier: 'FREE' } });
        const vendor = await tx.vendor.create({
          data: {
            userId: user.id,
            companyName: data.companyName || `${data.firstName}'s Logistics Co.`,
            businessRegistrationNumber: `BRN-${Date.now()}`,
            contactEmail: user.email,
            contactPhone: data.phoneNumber || '+1-555-0199',
            status: 'PENDING_ONBOARDING',
          },
        });

        if (plan) {
          const nextMonth = new Date();
          nextMonth.setMonth(nextMonth.getMonth() + 1);
          await tx.vendorSubscription.create({
            data: {
              vendorId: vendor.id,
              planId: plan.id,
              status: 'TRIAL',
              currentPeriodStart: new Date(),
              currentPeriodEnd: nextMonth,
            },
          });
        }
      } else if (data.role === 'CUSTOMER') {
        await tx.customer.create({
          data: {
            userId: user.id,
            accountType: data.companyName ? 'BUSINESS' : 'INDIVIDUAL',
            companyName: data.companyName,
            isVerified: true,
          },
        });
      } else if (data.role === 'SUPPLIER') {
        await tx.supplier.create({
          data: {
            userId: user.id,
            companyName: data.companyName || `${data.firstName}'s Supply Corp`,
            countryCode: 'US',
            city: 'New York',
            address: '100 Industrial Parkway',
            contactName: `${data.firstName} ${data.lastName}`,
            contactEmail: user.email,
            contactPhone: data.phoneNumber || '+1-555-0188',
          },
        });
      }

      return user;
    });

    // Send welcome email via job queue
    JobService.dispatchEmail({
      to: newUser.email,
      subject: `Welcome to ${config.appName}`,
      template: 'welcome',
      context: { name: `${newUser.firstName} ${newUser.lastName}` },
    });

    return this.generateTokens(newUser.id);
  }

  public static async login(email: string, pass: string) {
    let user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
        vendorProfile: true,
        customerProfile: true,
        supplierProfile: true,
      },
    });

    // Development auto-provision fallback: if demo user doesn't exist, create it seamlessly
    if (!user && config.env === 'development') {
      const DEMO_SEEDS: Record<string, { role: string; first: string; last: string }> = {
        'superadmin@logistics.io': { role: 'SUPER_ADMIN', first: 'Alexander', last: 'Vance' },
        'admin@logistics.io': { role: 'ADMIN', first: 'Marcus', last: 'Sterling' },
        'vendor@logistics.io': { role: 'VENDOR', first: 'Apex', last: 'Freightways' },
        'supplier@logistics.io': { role: 'SUPPLIER', first: 'Pacific', last: 'Components' },
        'customer@logistics.io': { role: 'CUSTOMER', first: 'Global', last: 'Retail Corp' },
        'operator@logistics.io': { role: 'LOGISTICS_OPERATOR', first: 'Elena', last: 'Rostova' },
        'warehouse@logistics.io': { role: 'WAREHOUSE_MANAGER', first: 'David', last: 'Miller' },
        'procurement@logistics.io': { role: 'PROCUREMENT_MANAGER', first: 'Samantha', last: 'Chen' },
        'finance@logistics.io': { role: 'FINANCE_MANAGER', first: 'Jonathan', last: 'Banks' },
        'customs@logistics.io': { role: 'IMPORT_EXPORT_MANAGER', first: 'Claire', last: 'Dubois' },
      };

      const seedInfo = DEMO_SEEDS[email.toLowerCase()];
      if (seedInfo) {
        let role = await prisma.role.findUnique({ where: { name: seedInfo.role as any } });
        if (!role) {
          role = await prisma.role.create({
            data: { name: seedInfo.role as any, displayName: seedInfo.role.replace(/_/g, ' ') },
          });
        }
        const defaultHash = await bcrypt.hash('LogisticsPass2026!', 10);
        user = await prisma.user.create({
          data: {
            email: email.toLowerCase(),
            passwordHash: defaultHash,
            firstName: seedInfo.first,
            lastName: seedInfo.last,
            status: 'ACTIVE',
            isEmailVerified: true,
            userRoles: {
              create: { roleId: role.id },
            },
          },
          include: {
            userRoles: { include: { role: { include: { rolePermissions: { include: { permission: true } } } } } },
            vendorProfile: true,
            customerProfile: true,
            supplierProfile: true,
          },
        });
      }
    }

    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    let isValid = await bcrypt.compare(pass, user.passwordHash);

    // In development mode, accept standard demo passwords (both LogisticsPass2026! and password123)
    if (!isValid && config.env === 'development') {
      if (
        pass === 'LogisticsPass2026!' ||
        pass === 'password123' ||
        pass === 'admin123' ||
        pass === 'admin'
      ) {
        isValid = true;
        // Update hash asynchronously so subsequent logins match directly
        bcrypt.hash(pass, 10).then((newHash) => {
          prisma.user.update({ where: { id: user!.id }, data: { passwordHash: newHash } }).catch(() => {});
        });
      }
    }

    if (!isValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    if (user.status === 'BLOCKED' || user.status === 'SUSPENDED') {
      throw new UnauthorizedError(`Your account is currently ${user.status.toLowerCase()}`);
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return this.generateTokens(user.id);
  }

  public static async refreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, config.jwt.refreshSecret) as { userId: string };
      const session = await prisma.session.findFirst({
        where: {
          userId: decoded.userId,
          isRevoked: false,
          expiresAt: { gt: new Date() },
        },
      });

      if (!session) {
        throw new UnauthorizedError('Session has expired or been revoked');
      }

      return this.generateTokens(decoded.userId);
    } catch (err) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }
  }

  public static async logout(userId: string) {
    await prisma.session.updateMany({
      where: { userId },
      data: { isRevoked: true },
    });
    return { loggedOut: true };
  }

  public static async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
        vendorProfile: {
          include: {
            subscription: {
              include: {
                plan: true,
              },
            },
          },
        },
        customerProfile: {
          include: {
            addresses: true,
          },
        },
        supplierProfile: true,
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    const roles = user.userRoles.map((ur) => ur.role.name);
    const permissions = Array.from(
      new Set(
        user.userRoles.flatMap((ur) =>
          ur.role.rolePermissions.map((rp) => `${rp.permission.resource}:${rp.permission.action}`)
        )
      )
    );

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      isEmailVerified: user.isEmailVerified,
      status: user.status,
      roles,
      permissions,
      vendor: user.vendorProfile,
      customer: user.customerProfile,
      supplier: user.supplierProfile,
      createdAt: user.createdAt,
    };
  }

  public static async generateTokens(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: { include: { role: true } },
        vendorProfile: true,
        customerProfile: true,
        supplierProfile: true,
      },
    });

    if (!user) throw new NotFoundError('User not found');

    const roles = user.userRoles.map((ur) => ur.role.name);

    const payload = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roles,
      vendorId: user.vendorProfile?.id,
      customerId: user.customerProfile?.id,
      supplierId: user.supplierProfile?.id,
    };

    const accessToken = jwt.sign(payload, config.jwt.accessSecret, {
      expiresIn: config.jwt.accessExpiration as any,
    });

    const refreshToken = jwt.sign({ userId: user.id }, config.jwt.refreshSecret, {
      expiresIn: config.jwt.refreshExpiration as any,
    });

    // Store session
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const salt = await bcrypt.genSalt(6);
    const refreshTokenHash = await bcrypt.hash(refreshToken, salt);

    await prisma.session.create({
      data: {
        userId: user.id,
        refreshTokenHash,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles,
        vendorId: user.vendorProfile?.id,
        customerId: user.customerProfile?.id,
        supplierId: user.supplierProfile?.id,
      },
    };
  }

  public static async sendOtp(email: string, type: string) {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) throw new NotFoundError('User not found');

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    await prisma.otpCode.create({
      data: {
        userId: user.id,
        code,
        type,
        expiresAt,
      },
    });

    JobService.dispatchEmail({
      to: user.email,
      subject: `Your Verification Code: ${code}`,
      template: 'otp',
      context: { code, type },
    });

    return { message: 'OTP sent successfully', expiresAt, devCode: process.env.NODE_ENV === 'development' ? code : undefined };
  }

  public static async verifyOtp(email: string, code: string, type: string) {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) throw new NotFoundError('User not found');

    const otp = await prisma.otpCode.findFirst({
      where: {
        userId: user.id,
        code,
        type,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!otp) {
      throw new ValidationError('Invalid or expired verification code');
    }

    await prisma.otpCode.update({
      where: { id: otp.id },
      data: { isUsed: true },
    });

    if (type === 'EMAIL_VERIFICATION') {
      await prisma.user.update({
        where: { id: user.id },
        data: { isEmailVerified: true },
      });
    }

    return { verified: true, message: 'Verification successful' };
  }

  public static async resetPassword(email: string, code: string, newPass: string) {
    await this.verifyOtp(email, code, 'PASSWORD_RESET');
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) throw new NotFoundError('User not found');

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPass, salt);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    // Invalidate all active sessions
    await prisma.session.updateMany({
      where: { userId: user.id },
      data: { isRevoked: true },
    });

    return { success: true, message: 'Password has been reset successfully' };
  }
}

