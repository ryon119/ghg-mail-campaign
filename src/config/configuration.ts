export interface AppConfig {
  nodeEnv: string;
  port: number;
  trustProxy: boolean;
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    password: string;
    from: string;
  };
  campaign: {
    apiPassword: string;
    maxRecipients: number;
  };
  cors: {
    origins: string[];
  };
  throttle: {
    ttl: number;
    limit: number;
    mailTtl: number;
    mailLimit: number;
  };
}

export default function configuration(): AppConfig {
  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: parseInteger(process.env.PORT, 3000),
    trustProxy: process.env.TRUST_PROXY === 'true',
    smtp: {
      host: requiredString(process.env.SMTP_HOST),
      port: parseInteger(process.env.SMTP_PORT, 587),
      secure: process.env.SMTP_SECURE === 'true',
      user: requiredString(process.env.SMTP_USER),
      password: requiredString(process.env.SMTP_PASSWORD),
      from: requiredString(process.env.SMTP_FROM),
    },
    campaign: {
      apiPassword: requiredString(process.env.CAMPAIGN_API_PASSWORD),
      maxRecipients: parseInteger(process.env.MAX_RECIPIENTS_PER_REQUEST, 50),
    },
    cors: {
      origins: (process.env.CORS_ORIGINS ?? '')
        .split(',')
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0),
    },
    throttle: {
      ttl: parseInteger(process.env.THROTTLE_TTL, 60_000),
      limit: parseInteger(process.env.THROTTLE_LIMIT, 60),
      mailTtl: parseInteger(process.env.MAIL_THROTTLE_TTL, 60_000),
      mailLimit: parseInteger(process.env.MAIL_THROTTLE_LIMIT, 5),
    },
  };
}

function requiredString(value: string | undefined): string {
  return value ?? '';
}

function parseInteger(value: string | undefined, fallback: number): number {
  if (value === undefined || value.trim() === '') {
    return fallback;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}
