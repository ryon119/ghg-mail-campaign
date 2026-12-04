import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';
import {
  CampaignTransport,
  OutboundMail,
} from '../src/mail-campaign/interfaces/campaign-transport.interface';
import { NodemailerFactory } from '../src/mail-campaign/nodemailer.factory';

const PASSWORD = 'test-campaign-password';

describe('GHG Mail Campaign API (e2e)', () => {
  let app: INestApplication;
  let transport: jest.Mocked<CampaignTransport>;

  beforeAll(async () => {
    transport = createTransport();
    app = await boot(transport);
  });

  beforeEach(() => {
    transport.verify.mockReset().mockResolvedValue(true);
    transport.sendMail.mockReset().mockImplementation(async (message) => ({
      accepted: [message.to],
      rejected: [],
    }));
    transport.close.mockReset();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('GET /health-check returns process health', async () => {
    const response = await request(app.getHttpServer()).get('/health-check');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('success');
    expect(response.body.message).toBe('GHG Mail Campaign API is running.');
    expect(response.body.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('serves Swagger UI and the OpenAPI document', async () => {
    const spec = await request(app.getHttpServer()).get('/api-docs-json');
    expect(spec.status).toBe(200);
    expect(spec.body.info.title).toBe('GHG Mail Campaign API');
    expect(spec.body.paths['/health-check'].get).toBeDefined();
    expect(spec.body.paths['/mail-campaign'].post).toBeDefined();
    expect(JSON.stringify(spec.body)).toContain('CAMPAIGN_API_PASSWORD');

    const ui = await request(app.getHttpServer()).get('/api-docs/');
    expect(ui.status).toBe(200);
    expect(ui.text.toLowerCase()).toContain('swagger');
  });

  it('POST /mail-campaign accepts a valid batch', async () => {
    const response = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({
        password: PASSWORD,
        emailAddresses: [
          'recipient1@example.com',
          'recipient2@example.com',
          'recipient3@example.com',
        ],
      });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'success',
      message: 'Mail campaign processing completed.',
      data: { totalRecipients: 3, successful: 3, failed: 0 },
    });
    expect(transport.sendMail).toHaveBeenCalledTimes(3);
  });

  it('collapses duplicate addresses', async () => {
    const response = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({
        password: PASSWORD,
        emailAddresses: ['Ada@Example.com', 'ada@example.com'],
      });

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ totalRecipients: 1, successful: 1, failed: 0 });
    expect(transport.sendMail).toHaveBeenCalledTimes(1);
    expect(transport.sendMail.mock.calls[0]?.[0].to).toBe('ada@example.com');
  });

  it('rejects invalid input without echoing the password', async () => {
    const response = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({
        password: PASSWORD,
        emailAddresses: ['not-an-email'],
        extra: true,
      });

    expect(response.status).toBe(400);
    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Request validation failed.');
    expect(response.body.errors.join(' ')).toContain('valid email address');
    expect(JSON.stringify(response.body)).not.toContain(PASSWORD);
    expect(JSON.stringify(response.body)).not.toContain('test-smtp-password');
    expect(transport.sendMail).not.toHaveBeenCalled();
  });

  it('rejects an empty address list', async () => {
    const response = await request(app.getHttpServer()).post('/mail-campaign').send({
      password: PASSWORD,
      emailAddresses: [],
    });

    expect(response.status).toBe(400);
    expect(response.body.errors.join(' ')).toContain('at least one email address');
  });

  it('rejects more unique recipients than the configured maximum', async () => {
    const response = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({
        password: PASSWORD,
        emailAddresses: ['a@example.com', 'b@example.com', 'c@example.com', 'd@example.com'],
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('A maximum of 3 recipients is allowed per request.');
    expect(transport.verify).not.toHaveBeenCalled();
  });

  it('rejects the wrong authorization password', async () => {
    const response = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({
        password: 'not-the-campaign-password',
        emailAddresses: ['a@example.com'],
      });

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({
      status: 'error',
      message: 'Invalid authorization password.',
    });
    expect(response.body.timestamp).toEqual(expect.any(String));
    expect(JSON.stringify(response.body)).not.toContain('not-the-campaign-password');
    expect(transport.verify).not.toHaveBeenCalled();
  });

  it('hides SMTP authentication errors', async () => {
    transport.verify.mockRejectedValueOnce(
      Object.assign(new Error('535 Username and Password not accepted'), {
        code: 'EAUTH',
        responseCode: 535,
      }),
    );

    const response = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({
        password: PASSWORD,
        emailAddresses: ['a@example.com'],
      });

    expect(response.status).toBe(502);
    expect(response.body.message).toBe('Email service authentication failed.');
    expect(JSON.stringify(response.body)).not.toContain('Username');
    expect(JSON.stringify(response.body)).not.toContain('test-smtp-password');
  });

  it('returns a consistent not-found response', async () => {
    const response = await request(app.getHttpServer()).get('/missing');

    expect(response.status).toBe(404);
    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Resource not found.');
  });

  it('rate limits campaign requests', async () => {
    process.env.MAIL_THROTTLE_LIMIT = '2';
    const limitedTransport = createTransport();
    const limitedApp = await boot(limitedTransport);

    try {
      const send = () =>
        request(limitedApp.getHttpServer())
          .post('/mail-campaign')
          .send({
            password: PASSWORD,
            emailAddresses: ['one@example.com'],
          });

      expect((await send()).status).toBe(200);
      expect((await send()).status).toBe(200);
      const blocked = await send();
      expect(blocked.status).toBe(429);
      expect(blocked.body.message).toBe('Too many requests. Please try again later.');
    } finally {
      process.env.MAIL_THROTTLE_LIMIT = '100';
      await limitedApp.close();
    }
  });
});

function createTransport(): jest.Mocked<CampaignTransport> {
  return {
    verify: jest.fn().mockResolvedValue(true),
    sendMail: jest.fn(async (message: OutboundMail) => ({
      accepted: [message.to],
      rejected: [] as string[],
    })),
    close: jest.fn(),
  };
}

async function boot(transport: CampaignTransport): Promise<INestApplication> {
  const moduleFixture = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(NodemailerFactory)
    .useValue({ create: () => transport })
    .compile();

  const application = moduleFixture.createNestApplication({ bodyParser: false });
  configureApp(application);
  await application.init();
  return application;
}
