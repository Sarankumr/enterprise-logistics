import { prisma } from '../../database/prisma.service';
import { NotFoundError } from '../../common/errors';
import { JobService } from '../../jobs/queues';

export class DocumentsService {
  public static async listDocuments(
    page = 1,
    limit = 20,
    filters?: {
      documentType?: string;
      documentStatus?: string;
      shipmentId?: string;
      purchaseOrderId?: string;
      vendorId?: string;
    }
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (filters?.documentType) where.documentType = filters.documentType as any;
    if (filters?.documentStatus) where.documentStatus = filters.documentStatus as any;
    if (filters?.shipmentId) where.shipmentId = filters.shipmentId;
    if (filters?.purchaseOrderId) where.purchaseOrderId = filters.purchaseOrderId;
    if (filters?.vendorId) where.vendorId = filters.vendorId;

    const [total, documents] = await Promise.all([
      prisma.document.count({ where }),
      prisma.document.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        include: {
          reviewedByUser: { select: { id: true, firstName: true, lastName: true, email: true } },
          shipment: { select: { id: true, trackingNumber: true, shippingMethod: true } },
          versions: true,
        },
      }),
    ]);

    return {
      documents,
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

  public static async getDocumentById(id: string) {
    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        versions: { orderBy: { versionNumber: 'desc' } },
        reviewedByUser: { select: { id: true, firstName: true, lastName: true, email: true } },
        shipment: true,
        purchaseOrder: true,
        vendor: true,
        supplier: true,
        customer: true,
      },
    });

    if (!document) throw new NotFoundError('Document not found');
    return document;
  }

  public static async createDocument(data: {
    title: string;
    documentType: any;
    fileName: string;
    fileUrl: string;
    fileSize: number;
    mimeType?: string;
    shipmentId?: string;
    purchaseOrderId?: string;
    vendorId?: string;
    supplierId?: string;
    customerId?: string;
    expiryDate?: string;
    userId: string;
  }) {
    const documentNumber = `DOC-${Date.now().toString().slice(-8)}`;

    const document = await prisma.document.create({
      data: {
        documentNumber,
        title: data.title,
        documentType: data.documentType,
        documentStatus: 'UNDER_REVIEW',
        fileName: data.fileName,
        fileUrl: data.fileUrl,
        fileSize: data.fileSize,
        mimeType: data.mimeType || 'application/pdf',
        version: 1,
        shipmentId: data.shipmentId,
        purchaseOrderId: data.purchaseOrderId,
        vendorId: data.vendorId,
        supplierId: data.supplierId,
        customerId: data.customerId,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined,
        versions: {
          create: {
            versionNumber: 1,
            fileUrl: data.fileUrl,
            fileSize: data.fileSize,
            uploadedByUserId: data.userId,
            changeNotes: 'Initial document upload',
          },
        },
      },
      include: { versions: true },
    });

    JobService.dispatchDocumentOcr({ documentId: document.id, fileUrl: data.fileUrl });

    return document;
  }

  public static async reviewDocument(
    documentId: string,
    reviewerUserId: string,
    status: 'APPROVED' | 'REJECTED' | 'RESUBMISSION_REQUIRED',
    rejectionReason?: string
  ) {
    const doc = await prisma.document.findUnique({ where: { id: documentId } });
    if (!doc) throw new NotFoundError('Document not found');

    return prisma.document.update({
      where: { id: documentId },
      data: {
        documentStatus: status as any,
        reviewedByUserId: reviewerUserId,
        reviewedAt: new Date(),
        rejectionReason: status !== 'APPROVED' ? rejectionReason : null,
      },
    });
  }
}

