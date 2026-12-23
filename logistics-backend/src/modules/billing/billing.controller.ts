import { Response, NextFunction } from 'express';
import { BillingService } from './billing.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';

export class BillingController {
  public static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const status = req.query.status as string;
      const customerId = req.query.customerId as string;

      const { invoices, meta } = await BillingService.listInvoices(page, limit, status, customerId);
      return ResponseUtil.success(res, invoices, 'Invoices retrieved', 200, meta);
    } catch (err) {
      next(err);
    }
  }

  public static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const invoice = await BillingService.getInvoiceById(req.params.id);
      return ResponseUtil.success(res, invoice, 'Invoice retrieved');
    } catch (err) {
      next(err);
    }
  }

  public static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const invoice = await BillingService.createInvoice(req.body);
      return ResponseUtil.created(res, invoice, 'Invoice generated successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async recordPayment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const payment = await BillingService.recordPayment(req.params.id, req.body);
      return ResponseUtil.created(res, payment, 'Payment recorded successfully');
    } catch (err) {
      next(err);
    }
  }
}

