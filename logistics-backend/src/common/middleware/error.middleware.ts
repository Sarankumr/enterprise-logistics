import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors';
import { ResponseUtil } from '../response';

export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(`[Error] ${req.method} ${req.url}:`, err);

  if (err instanceof AppError) {
    return ResponseUtil.error(
      res,
      err.message,
      err.code,
      err.statusCode,
      err.details
    );
  }

  // Handle Prisma Known Request Errors
  if (err.code === 'P2002') {
    return ResponseUtil.error(
      res,
      'A record with this unique identifier already exists',
      'UNIQUE_CONSTRAINT_VIOLATION',
      409,
      err.meta
    );
  }

  if (err.code === 'P2025') {
    return ResponseUtil.error(
      res,
      'Record not found for the requested operation',
      'RECORD_NOT_FOUND',
      404
    );
  }

  // Generic Internal Server Error
  return ResponseUtil.error(
    res,
    process.env.NODE_ENV === 'production'
      ? 'An unexpected internal server error occurred'
      : err.message || 'Internal server error',
    'INTERNAL_SERVER_ERROR',
    500
  );
};

