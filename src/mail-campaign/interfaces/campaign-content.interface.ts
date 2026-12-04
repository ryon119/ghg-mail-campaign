export interface CampaignCapability {
  title: string;
  description: string;
}

export interface CampaignSaving {
  label: string;
  value: string;
  /** Renders as the large total under the comparison rows when true. */
  featured?: boolean;
}

export interface CampaignLink {
  label: string;
  url: string;
  /** Outline button. Filled when omitted or false. */
  secondary?: boolean;
}

/**
 * Replaceable copy for the campaign email. The renderer escapes every field
 * and replaces {{firstname}} with the recipient's given name.
 */
export interface CampaignContent {
  subject: string;
  preheader: string;
  productName: string;
  eyebrow: string;
  headline: string;
  heroSubtitle: string;
  /** Greeting line. Include the {{firstname}} token. */
  greeting: string;
  intro: string[];
  capabilitiesHeading: string;
  capabilitiesIntro: string;
  capabilities: CampaignCapability[];
  savingsHeading: string;
  savingsIntro: string;
  savings: CampaignSaving[];
  /** Bold lead-in of the hours sentence, for example "312 staff hours". */
  savingsHighlight: string;
  savingsNote: string;
  savingsDisclaimer: string;
  savingsTagline: string;
  closingHeading: string;
  closing: string[];
  links: CampaignLink[];
  closingLine: string;
  signoff: string;
  signature: string;
  footerLinks: CampaignLink[];
}
