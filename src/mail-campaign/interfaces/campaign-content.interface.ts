export interface CampaignHighlight {
  title: string;
  description: string;
}

export interface CampaignStat {
  value: string;
  label: string;
}

/**
 * Replaceable copy for the campaign email. All interpolated fields are escaped
 * before they are placed in HTML.
 */
export interface CampaignContent {
  subject: string;
  preheader: string;
  eyebrow: string;
  headline: string;
  intro: string;
  stats: CampaignStat[];
  highlights: CampaignHighlight[];
  ctaLabel: string;
  ctaUrl: string;
  closing: string;
}
