export interface OutboundMail {
  from: { name: string; address: string };
  to: string;
  replyTo: { name: string; address: string };
  subject: string;
  html: string;
  text: string;
}

export interface SentMailInfo {
  accepted: string[];
  rejected: string[];
}

/**
 * Narrow mail transport used by the campaign service so tests can substitute
 * a fake without opening a network connection.
 */
export interface CampaignTransport {
  verify(): Promise<true>;
  sendMail(message: OutboundMail): Promise<SentMailInfo>;
  close(): void;
}
