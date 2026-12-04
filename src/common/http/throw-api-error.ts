import { HttpException, HttpStatus } from '@nestjs/common';
import { ApiErrorBody, PublicCampaignCounts } from './api-error-body';

export function throwApiError(
  statusCode: HttpStatus,
  message: string,
  extra?: { errors?: string[]; data?: PublicCampaignCounts },
): never {
  const body: ApiErrorBody = {
    status: 'error',
    message,
    ...extra,
  };
  throw new HttpException(body, statusCode);
}
