import 'reflect-metadata';

process.env.NODE_ENV = 'test';
process.env.PORT = '3000';
process.env.SMTP_HOST = 'smtp.gmail.com';
process.env.SMTP_PORT = '587';
process.env.SMTP_SECURE = 'false';
process.env.SMTP_USER = 'info@ghgeneration.com';
process.env.SMTP_PASSWORD = 'test-smtp-password';
process.env.SMTP_FROM = 'info@ghgeneration.com';
process.env.CAMPAIGN_API_PASSWORD = 'test-campaign-password';
process.env.MAX_RECIPIENTS_PER_REQUEST = '3';
process.env.CORS_ORIGINS = '';
process.env.THROTTLE_TTL = '60000';
process.env.THROTTLE_LIMIT = '1000';
process.env.MAIL_THROTTLE_TTL = '60000';
process.env.MAIL_THROTTLE_LIMIT = '100';
process.env.TRUST_PROXY = 'false';
