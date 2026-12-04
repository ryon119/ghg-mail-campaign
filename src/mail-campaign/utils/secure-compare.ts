import { createHash, timingSafeEqual } from 'crypto';

/**
 * Compares two strings without leaking which one is longer and without a
 * direct early-exit character compare. SHA-256 digests are fixed length, so
 * timingSafeEqual is always safe to call.
 */
export function secureCompare(supplied: string, expected: string): boolean {
  const suppliedDigest = createHash('sha256').update(supplied).digest();
  const expectedDigest = createHash('sha256').update(expected).digest();
  return timingSafeEqual(suppliedDigest, expectedDigest);
}
