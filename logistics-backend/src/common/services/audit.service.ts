import { prisma } from '../../database/prisma.service';

export interface CreateAuditLogParams {
  userId?: string;
  entityType: string;
  entityId: string;
  action: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string;
  userAgent?: string;
}

export class AuditService {
  public static async log(params: CreateAuditLogParams): Promise<void> {
    try {
      await prisma.auditLog.create({
        data: {
          userId: params.userId,
          entityType: params.entityType,
          entityId: params.entityId,
          action: params.action,
          oldValues: params.oldValues ? JSON.parse(JSON.stringify(params.oldValues)) : undefined,
          newValues: params.newValues ? JSON.parse(JSON.stringify(params.newValues)) : undefined,
          ipAddress: params.ipAddress,
          userAgent: params.userAgent,
        },
      });
    } catch (error) {
      console.error('Failed to write audit log:', error);
    }
  }
}

