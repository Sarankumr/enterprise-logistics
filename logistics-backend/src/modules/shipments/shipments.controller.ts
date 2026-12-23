import { Response, NextFunction } from 'express';
import { ShipmentsService } from './shipments.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';

export class ShipmentsController {
  public static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const status = req.query.status as string;
      const shippingMethod = req.query.shippingMethod as string;
      const search = req.query.search as string;

      // Role scoped filters
      let customerId = req.query.customerId as string;
      let vendorId = req.query.vendorId as string;

      if (req.user?.roles.includes('CUSTOMER') && !req.user?.roles.includes('ADMIN')) {
        customerId = req.user.customerId!;
      } else if (req.user?.roles.includes('VENDOR') && !req.user?.roles.includes('ADMIN')) {
        vendorId = req.user.vendorId!;
      }

      const { shipments, meta } = await ShipmentsService.listShipments(page, limit, {
        status,
        shippingMethod,
        search,
        customerId,
        vendorId,
      });

      return ResponseUtil.success(res, shipments, 'Shipments retrieved', 200, meta);
    } catch (err) {
      next(err);
    }
  }

  public static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const shipment = await ShipmentsService.getShipmentById(req.params.id);
      return ResponseUtil.success(res, shipment, 'Shipment retrieved');
    } catch (err) {
      next(err);
    }
  }

  public static async getByTracking(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const shipment = await ShipmentsService.getShipmentByTrackingNumber(req.params.trackingNumber);
      return ResponseUtil.success(res, shipment, 'Shipment tracking information retrieved');
    } catch (err) {
      next(err);
    }
  }

  public static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const shipment = await ShipmentsService.createShipment(req.user?.id!, req.body);
      return ResponseUtil.created(res, shipment, 'Shipment booked successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { status, checkpoint } = req.body;
      const updated = await ShipmentsService.updateShipmentStatus(req.params.id, status, checkpoint);
      return ResponseUtil.success(res, updated, `Shipment status updated to ${status}`);
    } catch (err) {
      next(err);
    }
  }
}

