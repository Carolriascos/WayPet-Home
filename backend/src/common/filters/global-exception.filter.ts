import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { STATUS_CODES } from 'http';

type ApiErrorResponse = {
  statusCode: number;
  message: string;
  error: string;
  path: string;
  timestamp: string;
};

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    const statusCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      const details = exception.getResponse();

      if (typeof details === 'string') {
        message = details;
      } else if (
        typeof details === 'object' &&
        details !== null &&
        'message' in details
      ) {
        const rawMessage = details.message;

        if (typeof rawMessage === 'string') {
          message = rawMessage;
        } else if (Array.isArray(rawMessage)) {
          message = rawMessage
            .filter((item): item is string => typeof item === 'string')
            .join(', ');
        } else {
          message = exception.message;
        }
      } else {
        message = exception.message;
      }
    } else {
      this.logger.error(
        exception instanceof Error
          ? (exception.stack ?? exception.message)
          : String(exception),
      );
    }

    const body: ApiErrorResponse = {
      statusCode,
      message,
      error: STATUS_CODES[statusCode] ?? 'Error',
      path: request.originalUrl ?? request.url,
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(body);
  }
}
