import { HttpException, HttpStatus } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { API_MESSAGES } from '../messages/api-messages';

export function validationExceptionFactory(errors: ValidationError[]): HttpException {
  const messages = collectValidationMessages(errors);
  return new HttpException(
    {
      status: 'error',
      message: API_MESSAGES.validationFailed,
      errors: messages.length > 0 ? messages : [API_MESSAGES.validationFailed],
    },
    HttpStatus.BAD_REQUEST,
  );
}

export function collectValidationMessages(errors: ValidationError[]): string[] {
  const messages: string[] = [];
  for (const error of errors) {
    if (error.constraints) {
      messages.push(...Object.values(error.constraints));
    }
    if (error.children && error.children.length > 0) {
      messages.push(...collectValidationMessages(error.children));
    }
  }
  return [...new Set(messages)];
}
