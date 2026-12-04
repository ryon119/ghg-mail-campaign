import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';
import { CampaignRecipient } from '../src/mail-campaign/interfaces/campaign-recipient.interface';
import {
  CampaignTransport,
  OutboundMail,
} from '../src/mail-campaign/interfaces/campaign-transport.interface';
import { NodemailerFactory } from '../src/mail-campaign/nodemailer.factory';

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
    expect(spec.body.paths['/mail-campaign'].post.responses['401']).toBeUndefined();
    expect(spec.body.components.schemas.CampaignRecipientDto.required).toEqual(
      expect.arrayContaining(['firstname', 'lastname', 'email']),
    );
    expect(spec.body.components.schemas.SendMailCampaignDto.properties.password).toBeUndefined();
    expect(JSON.stringify(spec.body)).not.toContain('CAMPAIGN_API_PASSWORD');

    const ui = await request(app.getHttpServer()).get('/api-docs/');
    expect(ui.status).toBe(200);
    expect(ui.text.toLowerCase()).toContain('swagger');
  });

  it('POST /mail-campaign sends a personalized message to each recipient', async () => {
    const response = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({
        emailAddresses: [
          recipient('John', 'Smith', 'john@example.com'),
          recipient('Jane', 'Doe', 'jane@example.com'),
        ],
      });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'success',
      message: 'Mail campaign processing completed.',
      data: { totalRecipients: 2, successful: 2, failed: 0 },
    });

    const messages = transport.sendMail.mock.calls.map((call) => call[0]);
    expect(messages).toHaveLength(2);
    expect(messages.map((message) => message.to)).toEqual(['john@example.com', 'jane@example.com']);
    expect(messages[0]?.subject).toBe(
      'How Much Could Your Restaurant Save with AI-Powered Marketing?',
    );
    expect(messages[0]?.html).toContain('Hi John,');
    expect(messages[0]?.text).toContain('Hi John,');
    expect(messages[0]?.html).not.toContain('jane@example.com');
    expect(messages[0]?.html).not.toContain('Hi Jane,');
    expect(messages[0]?.html).not.toContain('{{firstname}}');
    expect(messages[1]?.html).toContain('Hi Jane,');
    expect(messages[1]?.html).not.toContain('john@example.com');
    expect(messages[0]).not.toHaveProperty('cc');
    expect(messages[0]).not.toHaveProperty('bcc');
  });

  it('keeps the first recipient when email addresses duplicate', async () => {
    const response = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({
        emailAddresses: [
          recipient('Ada', 'Lovelace', 'Ada@Example.com'),
          recipient('Other', 'Byron', 'ada@example.com'),
        ],
      });

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ totalRecipients: 1, successful: 1, failed: 0 });
    expect(transport.sendMail).toHaveBeenCalledTimes(1);
    expect(transport.sendMail.mock.calls[0]?.[0].to).toBe('ada@example.com');
    expect(transport.sendMail.mock.calls[0]?.[0].html).toContain('Hi Ada,');
    expect(transport.sendMail.mock.calls[0]?.[0].html).not.toContain('Hi Other,');
  });

  it('continues after one recipient is rejected', async () => {
    transport.sendMail
      .mockResolvedValueOnce({ accepted: ['john@example.com'], rejected: [] })
      .mockRejectedValueOnce(
        Object.assign(new Error('550 mailbox unavailable'), {
          responseCode: 550,
          code: 'EENVELOPE',
        }),
      );

    const response = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({
        emailAddresses: [
          recipient('John', 'Smith', 'john@example.com'),
          recipient('Jane', 'Doe', 'jane@example.com'),
        ],
      });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'partial',
      message:
        'Mail campaign processing completed. Some messages were not accepted by the mail server.',
      data: { totalRecipients: 2, successful: 1, failed: 1 },
    });
    expect(transport.sendMail).toHaveBeenCalledTimes(2);
  });

  it('rejects invalid recipients without echoing secrets', async () => {
    const response = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({
        emailAddresses: [{ firstname: 'John', lastname: 'Smith', email: 'not-an-email', extra: 1 }],
        extra: true,
      });

    expect(response.status).toBe(400);
    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Request validation failed.');
    expect(response.body.errors.join(' ')).toContain('valid email address');
    expect(JSON.stringify(response.body)).not.toContain('test-smtp-password');
    expect(transport.sendMail).not.toHaveBeenCalled();
  });

  it('rejects a missing name, an empty list, and the old string address format', async () => {
    const missingName = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({
        emailAddresses: [{ lastname: 'Smith', email: 'john@example.com' }],
      });
    expect(missingName.status).toBe(400);
    expect(missingName.body.errors.join(' ')).toContain('firstname is required.');

    const empty = await request(app.getHttpServer()).post('/mail-campaign').send({
      emailAddresses: [],
    });
    expect(empty.status).toBe(400);
    expect(empty.body.errors.join(' ')).toContain('at least one recipient');

    const strings = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({ emailAddresses: ['john@example.com'] });
    expect(strings.status).toBe(400);
    expect(strings.body.errors.join(' ')).toContain('recipient object');
    expect(transport.sendMail).not.toHaveBeenCalled();
  });

  it('rejects a password field', async () => {
    const response = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({
        password: 'not-used-anymore',
        emailAddresses: [recipient('John', 'Smith', 'john@example.com')],
      });

    expect(response.status).toBe(400);
    expect(response.body.errors.join(' ')).toContain('password');
    expect(JSON.stringify(response.body)).not.toContain('not-used-anymore');
    expect(transport.verify).not.toHaveBeenCalled();
  });

  it('rejects more unique recipients than the configured maximum', async () => {
    const response = await request(app.getHttpServer())
      .post('/mail-campaign')
      .send({
        emailAddresses: [
          recipient('John', 'Smith', 'a@example.com'),
          recipient('Jane', 'Doe', 'b@example.com'),
          recipient('Alex', 'Rivera', 'c@example.com'),
          recipient('Sam', 'Lee', 'd@example.com'),
        ],
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('A maximum of 3 recipients is allowed per request.');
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
        emailAddresses: [recipient('John', 'Smith', 'a@example.com')],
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
            emailAddresses: [recipient('John', 'Smith', 'one@example.com')],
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

function recipient(firstname: string, lastname: string, email: string): CampaignRecipient {
  return { firstname, lastname, email };
}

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
