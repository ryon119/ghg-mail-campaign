export interface CampaignCapability {
  title: string;
  description: string;
}

export interface CampaignSaving {
  label: string;
  value: string;
  /** Renders as the highlighted total when true. */
  featured?: boolean;
}

export interface CampaignLink {
  label: string;
  url: string;
}

/**
 * Replaceable copy for the campaign email. The renderer escapes every field
 * and replaces {{firstname}} with the recipient's given name.
 */
export interface CampaignContent {
  subject: string;
  preheader: string;
  eyebrow: string;
  headline: string;
  /** Greeting line. Include the {{firstname}} token. */
  greeting: string;
  intro: string[];
  capabilitiesIntro: string;
  capabilities: CampaignCapability[];
  savingsHeading: string;
  savingsIntro: string;
  savings: CampaignSaving[];
  savingsNote: string;
  savingsTagline: string;
  closing: string[];
  links: CampaignLink[];
  closingLine: string;
  signoff: string;
  signature: string;
}
