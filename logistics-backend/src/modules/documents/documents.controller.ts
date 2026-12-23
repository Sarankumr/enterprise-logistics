import { Response, NextFunction } from 'express';
import { DocumentsService } from './documents.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';

export class DocumentsController {
  public static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const documentType = req.query.documentType as string;
      const documentStatus = req.query.documentStatus as string;
      const shipmentId = req.query.shipmentId as string;
      const purchaseOrderId = req.query.purchaseOrderId as string;

      const { documents, meta } = await DocumentsService.listDocuments(page, limit, {
        documentType,
        documentStatus,
        shipmentId,
        purchaseOrderId,
      });

      return ResponseUtil.success(res, documents, 'Documents retrieved', 200, meta);
    } catch (err) {
      next(err);
    }
  }

  public static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const doc = await DocumentsService.getDocumentById(req.params.id);
      return ResponseUtil.success(res, doc, 'Document details retrieved');
    } catch (err) {
      next(err);
    }
  }

  public static async upload(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const file = req.file;
      const body = req.body;

      const doc = await DocumentsService.createDocument({
        title: body.title || file?.originalname || 'Uploaded Document',
        documentType: body.documentType || 'COMMERCIAL_INVOICE',
        fileName: file ? file.originalname : (body.fileName || 'document.pdf'),
        fileUrl: file ? `/uploads/${file.filename}` : (body.fileUrl || '/uploads/sample-doc.pdf'),
        fileSize: file ? file.size : (body.fileSize || 102400),
        mimeType: file ? file.mimetype : 'application/pdf',
        shipmentId: body.shipmentId,
        purchaseOrderId: body.purchaseOrderId,
        vendorId: body.vendorId,
        supplierId: body.supplierId,
        customerId: body.customerId,
        expiryDate: body.expiryDate,
        userId: req.user?.id!,
      });

      return ResponseUtil.created(res, doc, 'Document uploaded and queued for review');
    } catch (err) {
      next(err);
    }
  }

  public static async review(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { status, rejectionReason } = req.body;
      const updated = await DocumentsService.reviewDocument(
        req.params.id,
        req.user?.id!,
        status,
        rejectionReason
      );
      return ResponseUtil.success(res, updated, `Document status updated to ${status}`);
    } catch (err) {
      next(err);
    }
  }
}

