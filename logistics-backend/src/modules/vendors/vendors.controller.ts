import { Response, NextFunction } from 'express';
import { VendorsService } from './vendors.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';

export class VendorsController {
  public static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const status = req.query.status as string;
      const search = req.query.search as string;

      const { vendors, meta } = await VendorsService.listVendors(page, limit, status, search);
      return ResponseUtil.success(res, vendors, 'Vendors retrieved', 200, meta);
    } catch (err) {
      next(err);
    }
  }

  public static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const vendor = await VendorsService.getVendorById(req.params.id);
      return ResponseUtil.success(res, vendor, 'Vendor retrieved');
    } catch (err) {
      next(err);
    }
  }

  public static async updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const vendorId = req.params.id;
      const updated = await VendorsService.updateProfile(vendorId, req.body, req.user?.id);
      return ResponseUtil.success(res, updated, 'Vendor profile updated successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async review(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { status, verificationNotes } = req.body;
      const result = await VendorsService.reviewVendor(req.params.id, status, verificationNotes, req.user?.id);
      return ResponseUtil.success(res, result, `Vendor status updated to ${status}`);
    } catch (err) {
      next(err);
    }
  }
}
