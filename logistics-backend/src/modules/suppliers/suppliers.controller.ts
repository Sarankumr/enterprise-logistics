import { Response, NextFunction } from 'express';
import { SuppliersService } from './suppliers.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';

export class SuppliersController {
  public static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = req.query.search as string;

      const { suppliers, meta } = await SuppliersService.listSuppliers(page, limit, search);
      return ResponseUtil.success(res, suppliers, 'Suppliers retrieved', 200, meta);
    } catch (err) {
      next(err);
    }
  }

  public static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const supplier = await SuppliersService.getSupplierById(req.params.id);
      return ResponseUtil.success(res, supplier, 'Supplier retrieved');
    } catch (err) {
      next(err);
    }
  }

  public static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const supplier = await SuppliersService.createSupplier(req.body);
      return ResponseUtil.created(res, supplier, 'Supplier created successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async addProduct(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const sp = await SuppliersService.addSupplierProduct(req.params.id, req.body);
      return ResponseUtil.created(res, sp, 'Product linked to supplier successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async submitQuotation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const quote = await SuppliersService.submitQuotation(req.params.id, req.body);
      return ResponseUtil.created(res, quote, 'Supplier quotation submitted');
    } catch (err) {
      next(err);
    }
  }
}

