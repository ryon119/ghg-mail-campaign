import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { API_MESSAGES } from '../messages/api-messages';

interface ErrorPayload {
  status: 'error';
  message: string;
  timestamp: string;
  errors?: string[];
  data?: Record<string, unknown>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringList(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const messages = value.filter((item): item is string => typeof item === 'string');
  return messages.length > 0 ? messages : undefined;
}

function campaignData(value: unknown): Record<string, unknown> | undefined {
  if (!isRecord(value)) {
    return undefined;
  }
  const { totalRecipients, successful, failed } = value;
  if (
    typeof totalRecipients !== 'number' ||
    typeof successful !== 'number' ||
    typeof failed !== 'number'
  ) {
    return undefined;
  }
  return { totalRecipients, successful, failed };
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<Request>();
    const payload = this.toPayload(exception);

    if (!(exception instanceof HttpException)) {
      const stack = exception instanceof Error ? exception.stack : undefined;
      this.logger.error(`${request.method} ${request.path} failed`, stack);
    } else if (payload.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${request.method} ${request.path} failed (${payload.statusCode}): ${payload.message}`,
      );
    } else {
      this.logger.warn(`${request.method} ${request.path} rejected (${payload.statusCode})`);
    }

    const body: ErrorPayload = {
      status: 'error',
      message: payload.message,
      timestamp: new Date().toISOString(),
    };
    if (payload.errors) {
      body.errors = payload.errors;
    }
    if (payload.data) {
      body.data = payload.data;
    }

    response.status(payload.statusCode).json(body);
  }

  private toPayload(exception: unknown): {
    statusCode: number;
    message: string;
    errors?: string[];
    data?: Record<string, unknown>;
  } {
    if (!(exception instanceof HttpException)) {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: API_MESSAGES.unexpected,
      };
    }

    const statusCode = exception.getStatus();
    if (statusCode === HttpStatus.TOO_MANY_REQUESTS) {
      return { statusCode, message: API_MESSAGES.tooManyRequests };
    }
    if (statusCode === HttpStatus.NOT_FOUND) {
      return { statusCode, message: API_MESSAGES.notFound };
    }

    const exceptionBody = exception.getResponse();
    if (typeof exceptionBody === 'string') {
      return { statusCode, message: exceptionBody };
    }

    if (isRecord(exceptionBody)) {
      const data = campaignData(exceptionBody.data);
      const explicitErrors = stringList(exceptionBody.errors);
      if (exceptionBody.status === 'error' && typeof exceptionBody.message === 'string') {
        return {
          statusCode,
          message: exceptionBody.message,
          ...(explicitErrors ? { errors: explicitErrors } : {}),
          ...(data ? { data } : {}),
        };
      }

      const nested = stringList(exceptionBody.message);
      if (nested) {
        return {
          statusCode,
          message: API_MESSAGES.validationFailed,
          errors: nested,
        };
      }

      if (typeof exceptionBody.message === 'string') {
        return { statusCode, message: exceptionBody.message, ...(data ? { data } : {}) };
      }
    }

    return { statusCode, message: API_MESSAGES.unexpected };
  }
}
