import { secureCompare } from '../src/mail-campaign/utils/secure-compare';

describe('secureCompare', () => {
  it('matches identical strings and rejects different lengths and values', () => {
    expect(secureCompare('test-campaign-password', 'test-campaign-password')).toBe(true);
    expect(secureCompare('test-campaign-password', 'test-campaign-passworD')).toBe(false);
    expect(secureCompare('short', 'test-campaign-password')).toBe(false);
    expect(secureCompare('', '')).toBe(true);
  });
});
