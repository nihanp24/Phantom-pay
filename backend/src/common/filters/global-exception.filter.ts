import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

/**
 * SECURE EXCEPTION FILTER
 * 
 * Catches ALL errors and returns safe responses.
 * Never leaks internal details like:
 * - Stack traces
 * - Database errors
 * - File paths
 * - Internal service names
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'An unexpected error occurred';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        message = (exceptionResponse as any).message || message;
      }
    }

    // Log the full error internally
    this.logger.error(
      `Error ${status}: ${message}`,
      exception instanceof Error ? exception.stack : 'No stack trace',
    );

    // Return safe response (no internal details)
    response.status(status).json({
      statusCode: status,
      message: this.isProduction() ? this.getSafeMessage(status) : message,
      timestamp: Date.now(),
    });
  }

  private isProduction(): boolean {
    return process.env.NODE_ENV === 'production';
  }

  /**
   * In production, return generic messages
   * Never reveal WHY something failed
   */
  private getSafeMessage(status: number): string {
    switch (status) {
      case 400: return 'Invalid request';
      case 401: return 'Authentication required';
      case 403: return 'Access denied';
      case 404: return 'Not found';
      case 429: return 'Too many requests';
      default: return 'An error occurred';
    }
  }
}