import configuration from '../src/config/configuration';
import { validateEnv } from '../src/config/env.validation';

const validEnv = {
  NODE_ENV: 'production',
  PORT: '3000',
  SMTP_HOST: 'smtp.gmail.com',
  SMTP_PORT: '587',
  SMTP_SECURE: 'false',
  SMTP_USER: 'info@ghgeneration.com',
  SMTP_PASSWORD: 'app-password-value',
  SMTP_FROM: 'info@ghgeneration.com',
  CAMPAIGN_API_PASSWORD: 'campaign-secret-value',
  MAX_RECIPIENTS_PER_REQUEST: '50',
  TRUST_PROXY: 'false',
};

describe('validateEnv', () => {
  it('accepts the Gmail STARTTLS configuration', () => {
    expect(() => validateEnv(validEnv)).not.toThrow();
  });

  it('rejects a missing SMTP password without echoing other secrets', () => {
    expect(() => validateEnv({ ...validEnv, SMTP_PASSWORD: '' })).toThrow(/SMTP_PASSWORD/);
    try {
      validateEnv({ ...validEnv, SMTP_PASSWORD: '' });
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).not.toContain('campaign-secret-value');
    }
  });

  it('rejects a campaign password shorter than 12 characters', () => {
    expect(() => validateEnv({ ...validEnv, CAMPAIGN_API_PASSWORD: 'short-pass' })).toThrow(
      /CAMPAIGN_API_PASSWORD/,
    );
  });

  it('rejects an invalid from address', () => {
    expect(() => validateEnv({ ...validEnv, SMTP_FROM: 'not-an-email' })).toThrow(/SMTP_FROM/);
  });

  it('rejects a wildcard CORS origin in production', () => {
    expect(() => validateEnv({ ...validEnv, CORS_ORIGINS: '*' })).toThrow(/CORS_ORIGINS/);
  });
});

describe('configuration', () => {
  const previous = {
    SMTP_SECURE: process.env.SMTP_SECURE,
    SMTP_PORT: process.env.SMTP_PORT,
    MAX_RECIPIENTS_PER_REQUEST: process.env.MAX_RECIPIENTS_PER_REQUEST,
  };

  afterEach(() => {
    restore('SMTP_SECURE', previous.SMTP_SECURE);
    restore('SMTP_PORT', previous.SMTP_PORT);
    restore('MAX_RECIPIENTS_PER_REQUEST', previous.MAX_RECIPIENTS_PER_REQUEST);
  });

  it('keeps SMTP_SECURE=false as STARTTLS and applies numeric defaults', () => {
    process.env.SMTP_SECURE = 'false';
    process.env.SMTP_PORT = '587';
    delete process.env.MAX_RECIPIENTS_PER_REQUEST;

    const config = configuration();

    expect(config.smtp.secure).toBe(false);
    expect(config.smtp.port).toBe(587);
    expect(config.campaign.maxRecipients).toBe(50);
  });
});

function restore(key: string, value: string | undefined): void {
  if (value === undefined) {
    delete process.env[key];
    return;
  }
  process.env[key] = value;
}
