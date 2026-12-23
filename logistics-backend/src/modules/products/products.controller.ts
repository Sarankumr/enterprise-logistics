import { Response, NextFunction } from 'express';
import { ProductsService } from './products.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';

export class ProductsController {
  public static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = req.query.search as string;
      const categoryId = req.query.categoryId as string;

      const { products, meta } = await ProductsService.listProducts(page, limit, search, categoryId);
      return ResponseUtil.success(res, products, 'Products retrieved', 200, meta);
    } catch (err) {
      next(err);
    }
  }

  public static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const product = await ProductsService.getProductById(req.params.id);
      return ResponseUtil.success(res, product, 'Product retrieved');
    } catch (err) {
      next(err);
    }
  }

  public static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const product = await ProductsService.createProduct(req.body);
      return ResponseUtil.created(res, product, 'Product created successfully');
    } catch (err) {
      next(err);
    }
  }
}

