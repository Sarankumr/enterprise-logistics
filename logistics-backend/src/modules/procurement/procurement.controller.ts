import { Response, NextFunction } from 'express';
import { ProcurementService } from './procurement.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';

export class ProcurementController {
  public static async listOrders(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const status = req.query.status as string;
      const supplierId = req.query.supplierId as string;

      const { orders, meta } = await ProcurementService.listPurchaseOrders(page, limit, status, supplierId);
      return ResponseUtil.success(res, orders, 'Purchase orders retrieved', 200, meta);
    } catch (err) {
      next(err);
    }
  }

  public static async getOrderById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const po = await ProcurementService.getPOById(req.params.id);
      return ResponseUtil.success(res, po, 'Purchase order details retrieved');
    } catch (err) {
      next(err);
    }
  }

  public static async createOrder(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const po = await ProcurementService.createPurchaseOrder(req.user?.id!, req.body);
      return ResponseUtil.created(res, po, 'Purchase order generated successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { status, comment } = req.body;
      const updated = await ProcurementService.updatePOStatus(req.params.id, status, req.user?.id!, comment);
      return ResponseUtil.success(res, updated, `Purchase order status updated to ${status}`);
    } catch (err) {
      next(err);
    }
  }

  public static async createGRN(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const grn = await ProcurementService.createGRN(req.user?.id!, req.body);
      return ResponseUtil.created(res, grn, 'Goods Received Note registered successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async listRequisitions(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const prs = await ProcurementService.listRequisitions();
      return ResponseUtil.success(res, prs, 'Purchase requisitions retrieved');
    } catch (err) {
      next(err);
    }
  }

  public static async createRequisition(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const pr = await ProcurementService.createRequisition(req.user?.id!, req.body);
      return ResponseUtil.created(res, pr, 'Purchase requisition created');
    } catch (err) {
      next(err);
    }
  }
}

