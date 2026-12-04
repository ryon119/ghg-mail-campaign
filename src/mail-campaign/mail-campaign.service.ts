import { HttpStatus, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { throwApiError } from '../common/http/throw-api-error';
import { API_MESSAGES, recipientsLimitMessage } from '../common/messages/api-messages';
import { SendMailCampaignDto } from './dto/send-mail-campaign.dto';
import { MailCampaignResponse } from './interfaces/mail-campaign-response.interface';
import { SentMailInfo } from './interfaces/campaign-transport.interface';
import { NodemailerFactory } from './nodemailer.factory';
import { defaultCampaignContent } from './templates/default-campaign.content';
import { renderCampaignEmail, renderCampaignText } from './templates/campaign-email.template';
import { GHG_BRAND } from './templates/brand';
import { normalizeRecipients } from './utils/normalize-recipients';
import { secureCompare } from './utils/secure-compare';
import { classifySmtpError } from './utils/smtp-error';

@Injectable()
export class MailCampaignService implements OnModuleInit {
  private readonly logger = new Logger(MailCampaignService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly mailerFactory: NodemailerFactory,
  ) {}

  onModuleInit(): void {
    const host = this.configService.getOrThrow<string>('smtp.host');
    const port = this.configService.getOrThrow<number>('smtp.port');
    this.logger.log(`SMTP client configured for ${host}:${port}`);
  }

  async sendCampaign(dto: SendMailCampaignDto): Promise<MailCampaignResponse> {
    this.assertAuthorized(dto.password);

    const recipients = normalizeRecipients(dto.emailAddresses);
    const maxRecipients = this.configService.getOrThrow<number>('campaign.maxRecipients');
    if (recipients.length === 0) {
      throwApiError(HttpStatus.BAD_REQUEST, API_MESSAGES.recipientsRequired);
    }
    if (recipients.length > maxRecipients) {
      throwApiError(HttpStatus.BAD_REQUEST, recipientsLimitMessage(maxRecipients));
    }

    const transport = this.mailerFactory.create();
    try {
      try {
        await transport.verify();
      } catch (error) {
        const category = classifySmtpError(error);
        this.logger.warn(`SMTP verification failed (${category})`);
        if (category === 'auth') {
          throwApiError(HttpStatus.BAD_GATEWAY, API_MESSAGES.smtpAuth);
        }
        throwApiError(HttpStatus.SERVICE_UNAVAILABLE, API_MESSAGES.smtpUnavailable);
      }

      const html = renderCampaignEmail(defaultCampaignContent);
      const text = renderCampaignText(defaultCampaignContent);
      const from = {
        name: GHG_BRAND.name,
        address: this.configService.getOrThrow<string>('smtp.from'),
      };

      let successful = 0;
      let failed = 0;

      // One connection, one recipient at a time. A single rejection does not
      // cancel the rest. Authentication and connection failures stop the batch
      // so we do not keep submitting credentials or writing into a dead socket.
      for (let index = 0; index < recipients.length; index += 1) {
        const recipient = recipients[index];
        if (recipient === undefined) {
          continue;
        }
        try {
          const info = await transport.sendMail({
            from,
            to: recipient,
            replyTo: from,
            subject: defaultCampaignContent.subject,
            html,
            text,
          });
          if (this.wasAccepted(info, recipient)) {
            successful += 1;
          } else {
            failed += 1;
            this.logger.warn('SMTP session stayed open but did not accept a recipient');
          }
        } catch (error) {
          const category = classifySmtpError(error);
          this.logger.warn(`Campaign message was not accepted (${category})`);
          if (category === 'auth' && successful === 0) {
            throwApiError(HttpStatus.BAD_GATEWAY, API_MESSAGES.smtpAuth);
          }
          if (category === 'connection' && successful === 0) {
            throwApiError(HttpStatus.SERVICE_UNAVAILABLE, API_MESSAGES.smtpUnavailable);
          }
          if (category === 'auth' || category === 'connection') {
            failed += recipients.length - index;
            break;
          }
          failed += 1;
        }
      }

      const data = {
        totalRecipients: recipients.length,
        successful,
        failed,
      };

      if (successful === 0) {
        throwApiError(HttpStatus.BAD_GATEWAY, API_MESSAGES.noneAccepted, { data });
      }

      const partial = failed > 0;
      this.logger.log(
        `Campaign finished with ${successful} accepted and ${failed} not accepted out of ${recipients.length}`,
      );

      return {
        status: partial ? 'partial' : 'success',
        message: partial ? API_MESSAGES.campaignPartial : API_MESSAGES.campaignCompleted,
        data,
      };
    } finally {
      transport.close();
    }
  }

  private assertAuthorized(suppliedPassword: string): void {
    const expectedPassword = this.configService.getOrThrow<string>('campaign.apiPassword');
    if (!secureCompare(suppliedPassword, expectedPassword)) {
      this.logger.warn('Mail campaign request rejected: authorization password did not match');
      throwApiError(HttpStatus.UNAUTHORIZED, API_MESSAGES.invalidPassword);
    }
  }

  /**
   * Counts a recipient only when the SMTP server listed that address as accepted.
   * Acceptance means the server took responsibility for the message, not that
   * it reached an inbox.
   */
  private wasAccepted(info: SentMailInfo, recipient: string): boolean {
    const normalized = recipient.toLowerCase();
    const rejected = info.rejected.map((address) => address.toLowerCase());
    if (rejected.includes(normalized)) {
      return false;
    }
    const accepted = info.accepted.map((address) => address.toLowerCase());
    return accepted.includes(normalized);
  }
}
