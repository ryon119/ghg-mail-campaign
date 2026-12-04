/**
 * Stable response copy. Success text matches the public API contract.
 * SMTP acceptance is intentionally not described as inbox delivery.
 */
export const API_MESSAGES = {
  health: 'GHG Mail Campaign API is running.',
  campaignCompleted: 'Mail campaign processing completed.',
  campaignPartial:
    'Mail campaign processing completed. Some messages were not accepted by the mail server.',
  invalidPassword: 'Invalid authorization password.',
  validationFailed: 'Request validation failed.',
  recipientsRequired: 'At least one valid email address is required.',
  smtpAuth: 'Email service authentication failed.',
  smtpUnavailable: 'Email service is temporarily unavailable.',
  noneAccepted: 'The mail server did not accept any campaign messages.',
  unexpected: 'An unexpected error occurred.',
  tooManyRequests: 'Too many requests. Please try again later.',
  notFound: 'Resource not found.',
} as const;

export function recipientsLimitMessage(maxRecipients: number): string {
  return `A maximum of ${maxRecipients} recipients is allowed per request.`;
}
