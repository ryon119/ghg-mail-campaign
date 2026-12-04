import { HttpException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { API_MESSAGES } from '../src/common/messages/api-messages';
import { SendMailCampaignDto } from '../src/mail-campaign/dto/send-mail-campaign.dto';
import { CampaignRecipient } from '../src/mail-campaign/interfaces/campaign-recipient.interface';
import {
  CampaignTransport,
  OutboundMail,
} from '../src/mail-campaign/interfaces/campaign-transport.interface';
import { MailCampaignService } from '../src/mail-campaign/mail-campaign.service';
import { NodemailerFactory } from '../src/mail-campaign/nodemailer.factory';
import { defaultCampaignContent } from '../src/mail-campaign/templates/default-campaign.content';

const NAMES = [
  { firstname: 'John', lastname: 'Smith' },
  { firstname: 'Jane', lastname: 'Doe' },
  { firstname: 'Alex', lastname: 'Rivera' },
  { firstname: 'Sam', lastname: 'Lee' },
];

describe('MailCampaignService', () => {
  let service: MailCampaignService;
  let transport: jest.Mocked<CampaignTransport>;
  let factory: { create: jest.Mock };

  beforeEach(() => {
    transport = {
      verify: jest.fn().mockResolvedValue(true),
      sendMail: jest.fn(async (message: OutboundMail) => ({
        accepted: [message.to],
        rejected: [] as string[],
      })),
      close: jest.fn(),
    };
    factory = { create: jest.fn(() => transport) };
    service = new MailCampaignService(configService(), factory as unknown as NodemailerFactory);
  });

  it('sends each unique recipient a personalized message', async () => {
    const result = await service.sendCampaign(
      dto(['a@example.com', 'b@example.com', 'c@example.com']),
    );

    expect(result).toEqual({
      status: 'success',
      message: API_MESSAGES.campaignCompleted,
      data: { totalRecipients: 3, successful: 3, failed: 0 },
    });
    expect(transport.sendMail).toHaveBeenCalledTimes(3);
    expect(transport.close).toHaveBeenCalledTimes(1);

    const messages = transport.sendMail.mock.calls.map((call) => call[0]);
    expect(messages.map((message) => message.to)).toEqual([
      'a@example.com',
      'b@example.com',
      'c@example.com',
    ]);
    expect(messages[0]).toEqual(
      expect.objectContaining({
        to: 'a@example.com',
        subject: defaultCampaignContent.subject,
        from: { name: 'GH Generation', address: 'info@ghgeneration.com' },
      }),
    );
    expect(messages[0]?.html).toContain('Hi John,');
    expect(messages[0]?.text).toContain('Hi John,');
    expect(messages[0]?.html).not.toContain('Hi Jane,');
    expect(messages[0]?.html).not.toContain('b@example.com');
    expect(messages[1]?.html).toContain('Hi Jane,');
    expect(messages[1]?.html).not.toContain('a@example.com');
    expect(messages[0]).not.toHaveProperty('cc');
    expect(messages[0]).not.toHaveProperty('bcc');
  });

  it('removes duplicate addresses and keeps the first name', async () => {
    const result = await service.sendCampaign({
      emailAddresses: [
        { firstname: 'Ada', lastname: 'Lovelace', email: 'Ada@Example.com' },
        { firstname: 'Other', lastname: 'Byron', email: 'ada@example.com' },
        { firstname: 'Bea', lastname: 'Knuth', email: 'bea@example.com' },
      ],
    });

    expect(result.data).toEqual({ totalRecipients: 2, successful: 2, failed: 0 });
    const messages = transport.sendMail.mock.calls.map((call) => call[0]);
    expect(messages.map((message) => message.to)).toEqual(['ada@example.com', 'bea@example.com']);
    expect(messages[0]?.html).toContain('Hi Ada,');
    expect(messages[0]?.html).not.toContain('Hi Other,');
  });

  it('rejects an empty recipient list and a list over the configured maximum', async () => {
    const empty = await capture(service.sendCampaign(dto(['   '])));
    expect(empty.getStatus()).toBe(400);
    expect(factory.create).not.toHaveBeenCalled();

    const tooMany = await capture(
      service.sendCampaign(
        dto(['a@example.com', 'b@example.com', 'c@example.com', 'd@example.com']),
      ),
    );
    expect(tooMany.getStatus()).toBe(400);
    expect(tooMany.getResponse()).toEqual({
      status: 'error',
      message: 'A maximum of 3 recipients is allowed per request.',
    });
  });

  it('continues after a single recipient rejection', async () => {
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    transport.sendMail
      .mockResolvedValueOnce({ accepted: ['a@example.com'], rejected: [] })
      .mockResolvedValueOnce({ accepted: [], rejected: ['b@example.com'] })
      .mockResolvedValueOnce({ accepted: ['c@example.com'], rejected: [] });

    const result = await service.sendCampaign(
      dto(['a@example.com', 'b@example.com', 'c@example.com']),
    );

    expect(result.status).toBe('partial');
    expect(result.data).toEqual({ totalRecipients: 3, successful: 2, failed: 1 });
    const logged = warn.mock.calls.flat().join(' ');
    expect(logged).not.toContain('@example.com');
    warn.mockRestore();
  });

  it('continues after a recipient-level SMTP error', async () => {
    transport.sendMail
      .mockResolvedValueOnce({ accepted: ['a@example.com'], rejected: [] })
      .mockRejectedValueOnce(
        Object.assign(new Error('550 mailbox unavailable'), {
          responseCode: 550,
          code: 'EENVELOPE',
        }),
      )
      .mockResolvedValueOnce({ accepted: ['c@example.com'], rejected: [] });

    const result = await service.sendCampaign(
      dto(['a@example.com', 'b@example.com', 'c@example.com']),
    );

    expect(transport.sendMail).toHaveBeenCalledTimes(3);
    expect(result).toEqual({
      status: 'partial',
      message: API_MESSAGES.campaignPartial,
      data: { totalRecipients: 3, successful: 2, failed: 1 },
    });
  });

  it('stops the remaining batch when the connection drops', async () => {
    transport.sendMail
      .mockResolvedValueOnce({ accepted: ['a@example.com'], rejected: [] })
      .mockRejectedValueOnce(Object.assign(new Error('socket hang up'), { code: 'ECONNECTION' }));

    const result = await service.sendCampaign(
      dto(['a@example.com', 'b@example.com', 'c@example.com']),
    );

    expect(transport.sendMail).toHaveBeenCalledTimes(2);
    expect(result).toEqual({
      status: 'partial',
      message: API_MESSAGES.campaignPartial,
      data: { totalRecipients: 3, successful: 1, failed: 2 },
    });
    expect(transport.close).toHaveBeenCalledTimes(1);
  });

  it('maps SMTP authentication failure without exposing the server response', async () => {
    transport.verify.mockRejectedValueOnce(
      Object.assign(new Error('535 Username and Password not accepted'), {
        code: 'EAUTH',
        responseCode: 535,
      }),
    );

    const error = await capture(service.sendCampaign(dto(['a@example.com'])));

    expect(error.getStatus()).toBe(502);
    expect(error.getResponse()).toEqual({ status: 'error', message: API_MESSAGES.smtpAuth });
    expect(JSON.stringify(error.getResponse())).not.toContain('Username');
    expect(JSON.stringify(error.getResponse())).not.toContain('test-smtp-password');
    expect(transport.sendMail).not.toHaveBeenCalled();
    expect(transport.close).toHaveBeenCalledTimes(1);
  });

  it('reports a connection failure before any message is attempted', async () => {
    transport.verify.mockRejectedValueOnce(
      Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' }),
    );

    const error = await capture(service.sendCampaign(dto(['a@example.com'])));

    expect(error.getStatus()).toBe(503);
    expect(error.getResponse()).toEqual({
      status: 'error',
      message: API_MESSAGES.smtpUnavailable,
    });
  });

  it('returns a bad gateway when the server rejects every recipient', async () => {
    transport.sendMail.mockImplementation(async (message: { to: string }) => ({
      accepted: [],
      rejected: [message.to],
    }));

    const error = await capture(service.sendCampaign(dto(['a@example.com', 'b@example.com'])));

    expect(error.getStatus()).toBe(502);
    expect(error.getResponse()).toEqual({
      status: 'error',
      message: API_MESSAGES.noneAccepted,
      data: { totalRecipients: 2, successful: 0, failed: 2 },
    });
  });
});

function configService(): ConfigService {
  const values: Record<string, unknown> = {
    'smtp.host': 'smtp.gmail.com',
    'smtp.port': 587,
    'smtp.from': 'info@ghgeneration.com',
    'campaign.maxRecipients': 3,
  };
  return {
    getOrThrow: (key: string) => {
      if (!(key in values)) {
        throw new Error(`Missing config ${key}`);
      }
      return values[key];
    },
  } as unknown as ConfigService;
}

function dto(emails: string[]): SendMailCampaignDto {
  return {
    emailAddresses: emails.map((email, index) => recipient(email, index)),
  };
}

function recipient(email: string, index: number): CampaignRecipient {
  return {
    firstname: NAMES[index]?.firstname ?? `Name${index}`,
    lastname: NAMES[index]?.lastname ?? 'Recipient',
    email,
  };
}

async function capture(promise: Promise<unknown>): Promise<HttpException> {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(HttpException);
    return error as HttpException;
  }
  throw new Error('Expected the call to fail');
}
