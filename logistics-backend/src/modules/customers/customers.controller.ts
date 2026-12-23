import { Response, NextFunction } from 'express';
import { CustomersService } from './customers.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';

export class CustomersController {
  public static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = req.query.search as string;

      const { customers, meta } = await CustomersService.listCustomers(page, limit, search);
      return ResponseUtil.success(res, customers, 'Customers retrieved', 200, meta);
    } catch (err) {
      next(err);
    }
  }

  public static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const customer = await CustomersService.getCustomerById(req.params.id);
      return ResponseUtil.success(res, customer, 'Customer retrieved');
    } catch (err) {
      next(err);
    }
  }

  public static async addAddress(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const address = await CustomersService.addAddress(req.params.id, req.body);
      return ResponseUtil.created(res, address, 'Address added successfully');
    } catch (err) {
      next(err);
    }
  }

  public static async createTicket(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const ticket = await CustomersService.createTicket(req.params.id, req.body);
      return ResponseUtil.created(res, ticket, 'Support ticket created');
    } catch (err) {
      next(err);
    }
  }
}

