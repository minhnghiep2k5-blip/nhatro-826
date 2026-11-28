import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { ERROR_CODES } from '../constants/error-codes';
import { AppException } from '../exceptions/app.exception';
import { ApiErrorResponse } from '../types';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof AppException) {
      const status = exception.getStatus();
      const body: ApiErrorResponse = {
        success: false,
        error: {
          code: exception.code,
          message: exception.message,
          ...(exception.details ? { details: exception.details } : {}),
        },
      };
      response.status(status).json(body);
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const res = exception.getResponse();
      const message =
        typeof res === 'string'
          ? res
          : ((res as { message?: string | string[] }).message ??
            exception.message);

      let code: string = ERROR_CODES.SYS_001;
      if (status === Number(HttpStatus.NOT_FOUND)) code = ERROR_CODES.SYS_003;
      else if (status === Number(HttpStatus.TOO_MANY_REQUESTS))
        code = ERROR_CODES.SYS_004;
      else if (status === Number(HttpStatus.UNAUTHORIZED))
        code = ERROR_CODES.AUTH_003;
      else if (status === Number(HttpStatus.FORBIDDEN))
        code = ERROR_CODES.AUTH_004;
      else if (status === Number(HttpStatus.BAD_REQUEST))
        code = ERROR_CODES.SYS_002;

      const body: ApiErrorResponse = {
        success: false,
        error: {
          code,
          message: Array.isArray(message) ? message.join(', ') : message,
        },
      };
      response.status(status).json(body);
      return;
    }

    this.logger.error('Unhandled exception', exception);
    const body: ApiErrorResponse = {
      success: false,
      error: {
        code: ERROR_CODES.SYS_001,
        message: 'Lỗi hệ thống, vui lòng thử lại sau',
      },
    };
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json(body);
  }
}
