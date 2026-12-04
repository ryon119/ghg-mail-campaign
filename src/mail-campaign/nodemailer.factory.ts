import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport } from 'nodemailer';
import {
  CampaignTransport,
  OutboundMail,
  SentMailInfo,
} from './interfaces/campaign-transport.interface';

@Injectable()
export class NodemailerFactory {
  constructor(private readonly configService: ConfigService) {}

  /**
   * Builds a transporter from environment configuration. Debug and transaction
   * logs stay off so SMTP credentials and message bodies are not written out.
   * Port 587 (SMTP_SECURE=false) requires STARTTLS before authentication.
   */
  create(): CampaignTransport {
    const host = this.configService.getOrThrow<string>('smtp.host');
    const port = this.configService.getOrThrow<number>('smtp.port');
    const secure = this.configService.getOrThrow<boolean>('smtp.secure');
    const user = this.configService.getOrThrow<string>('smtp.user');
    const pass = this.configService.getOrThrow<string>('smtp.password');

    const transporter = createTransport({
      host,
      port,
      secure,
      requireTLS: !secure,
      auth: { user, pass },
      connectionTimeout: 15_000,
      greetingTimeout: 15_000,
      socketTimeout: 30_000,
      logger: false,
      debug: false,
      transactionLog: false,
      tls: { minVersion: 'TLSv1.2' },
    });

    return {
      verify: () => transporter.verify(),
      sendMail: async (message: OutboundMail): Promise<SentMailInfo> => {
        const info = await transporter.sendMail(message);
        return {
          accepted: normalizeAddressList(info.accepted),
          rejected: normalizeAddressList(info.rejected),
        };
      },
      close: () => {
        transporter.close();
      },
    };
  }
}

function normalizeAddressList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((entry: unknown) => {
      if (typeof entry === 'string') {
        return entry;
      }
      if (typeof entry === 'object' && entry !== null && 'address' in entry) {
        const address = (entry as { address: unknown }).address;
        return typeof address === 'string' ? address : '';
      }
      return '';
    })
    .filter((address) => address.length > 0);
}
