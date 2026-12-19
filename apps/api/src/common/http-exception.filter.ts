import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { ApiError } from '@hotel-asset/contracts';
import type { Response } from 'express';

interface Resolved {
  status: number;
  body: ApiError;
}

const STATUS_CODES: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  429: 'TOO_MANY_REQUESTS',
};

/** Turns every error into the `{ code, message, details }` contract. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const { status, body } = this.resolve(exception);
    response.status(status).json(body);
  }

  private resolve(exception: unknown): Resolved {
    if (exception instanceof HttpException) {
      return this.fromHttpException(exception);
    }
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      const mapped = this.fromPrisma(exception);
      if (mapped) return mapped;
    }
    this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      body: { code: 'INTERNAL_ERROR', message: 'Unexpected server error' },
    };
  }

  private fromHttpException(exception: HttpException): Resolved {
    const status = exception.getStatus();
    const payload = exception.getResponse();
    const fallbackCode = STATUS_CODES[status] ?? 'ERROR';
    if (typeof payload === 'string') {
      return { status, body: { code: fallbackCode, message: payload } };
    }
    const obj = payload as { code?: string; message?: string | string[]; details?: unknown };
    const message = Array.isArray(obj.message) ? obj.message.join('; ') : (obj.message ?? exception.message);
    return { status, body: { code: obj.code ?? fallbackCode, message, details: obj.details } };
  }

  private fromPrisma(error: Prisma.PrismaClientKnownRequestError): Resolved | null {
    switch (error.code) {
      case 'P2002':
        return {
          status: HttpStatus.CONFLICT,
          body: { code: 'ALREADY_EXISTS', message: 'A record with these values already exists' },
        };
      case 'P2003':
        return {
          status: HttpStatus.CONFLICT,
          body: {
            code: 'REFERENCE_ERROR',
            message: 'Referenced record does not exist, or the record is still in use',
          },
        };
      case 'P2025':
        return { status: HttpStatus.NOT_FOUND, body: { code: 'NOT_FOUND', message: 'Record not found' } };
      default:
        return null;
    }
  }
}
