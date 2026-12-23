import { Response } from 'express';
import { ApiResponse, PaginationMeta } from './types';

export class ResponseUtil {
  public static success<T>(
    res: Response,
    data: T,
    message: string = 'Operation successful',
    statusCode: number = 200,
    meta?: PaginationMeta
  ): Response {
    const payload: ApiResponse<T> = {
      success: true,
      message,
      data,
      meta,
      timestamp: new Date().toISOString(),
    };
    return res.status(statusCode).json(payload);
  }

  public static created<T>(res: Response, data: T, message: string = 'Resource created successfully'): Response {
    return ResponseUtil.success(res, data, message, 201);
  }

  public static error(
    res: Response,
    message: string,
    code: string = 'BAD_REQUEST',
    statusCode: number = 400,
    details?: any
  ): Response {
    const payload: ApiResponse = {
      success: false,
      error: {
        code,
        message,
        details,
      },
      timestamp: new Date().toISOString(),
    };
    return res.status(statusCode).json(payload);
  }
}

