import { CampaignRecipient } from '../interfaces/campaign-recipient.interface';

/**
 * Trims names, lowercases email addresses, drops incomplete entries, and keeps
 * the first object for each email address.
 */
export function normalizeRecipients(recipients: readonly CampaignRecipient[]): CampaignRecipient[] {
  const seen = new Set<string>();
  const unique: CampaignRecipient[] = [];

  for (const recipient of recipients) {
    const email = recipient.email.trim().toLowerCase();
    const firstname = recipient.firstname.trim();
    const lastname = recipient.lastname.trim();
    if (email.length === 0 || firstname.length === 0 || lastname.length === 0 || seen.has(email)) {
      continue;
    }
    seen.add(email);
    unique.push({ firstname, lastname, email });
  }

  return unique;
}
