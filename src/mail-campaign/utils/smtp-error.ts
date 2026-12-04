export type SmtpErrorCategory = 'auth' | 'connection' | 'recipient' | 'unknown';

const CONNECTION_CODES = new Set([
  'ECONNECTION',
  'ESOCKET',
  'ETIMEDOUT',
  'ECONNREFUSED',
  'ECONNRESET',
  'ENOTFOUND',
  'EAI_AGAIN',
  'EDNS',
  'EHOSTUNREACH',
  'EPIPE',
]);

/**
 * Groups SMTP failures so the API can stop on authentication or connectivity
 * problems and continue when a single recipient is rejected. The original
 * server text is never returned to the caller.
 */
export function classifySmtpError(error: unknown): SmtpErrorCategory {
  const code = readCode(error);
  const responseCode = readResponseCode(error);

  if (code === 'EAUTH' || responseCode === 454 || responseCode === 534 || responseCode === 535) {
    return 'auth';
  }

  if (CONNECTION_CODES.has(code) || responseCode === 421) {
    return 'connection';
  }

  if (
    code === 'EENVELOPE' ||
    (responseCode !== undefined && responseCode >= 450 && responseCode <= 452) ||
    (responseCode !== undefined && responseCode >= 550 && responseCode <= 559)
  ) {
    return 'recipient';
  }

  return 'unknown';
}

function readCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code: unknown }).code;
    return typeof code === 'string' ? code.toUpperCase() : '';
  }
  return '';
}

function readResponseCode(error: unknown): number | undefined {
  if (typeof error === 'object' && error !== null && 'responseCode' in error) {
    const responseCode = (error as { responseCode: unknown }).responseCode;
    if (typeof responseCode === 'number' && Number.isFinite(responseCode)) {
      return responseCode;
    }
    if (typeof responseCode === 'string' && responseCode.trim() !== '') {
      const parsed = Number.parseInt(responseCode, 10);
      return Number.isNaN(parsed) ? undefined : parsed;
    }
  }
  return undefined;
}
