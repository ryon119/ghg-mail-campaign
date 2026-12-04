import { CampaignContent } from '../interfaces/campaign-content.interface';

/**
 * Sample employer introduction. Replace this object for a future campaign.
 * Keep ctaUrl on https. The renderer escapes every field.
 */
export const defaultCampaignContent: CampaignContent = {
  subject: 'Scale your team with world-class remote talent',
  preheader:
    'Pre-screened engineers, data specialists, and technical PMs. Shortlists within 24 business hours.',
  eyebrow: 'GLOBAL REMOTE STAFFING',
  headline: 'Scale your team with world-class remote talent. Matched in 24 hours.',
  intro:
    'GH Generation (GHG) connects ambitious companies with pre-screened remote specialists across software engineering, data operations, and technical project management. When a role cannot wait through a months-long search, our active talent pool is built to move faster.',
  stats: [
    { value: '4', label: 'Continents' },
    { value: '<24h', label: 'Shortlist speed' },
    { value: '98.8%', label: 'Client retention' },
    { value: '500+', label: 'Vetted specialists' },
  ],
  highlights: [
    {
      title: '24-Hour Candidate Match',
      description:
        'Skip a months-long search. An active, pre-vetted pool delivers a tailored shortlist within 24 business hours.',
    },
    {
      title: 'Top 2% Vetted Specialists',
      description:
        'Every specialist is reviewed for English communication, domain skill, a real-world project build, and references.',
    },
    {
      title: '14-Day Zero-Risk Trial',
      description:
        'Place talent directly in your workflow. If they are not a fit within 14 days, we replace them at no cost or refund you.',
    },
  ],
  ctaLabel: 'Hire Remote Talent',
  ctaUrl: 'https://ghgeneration.com',
  closing:
    'Tell us the roles, stack, and timezones you need covered. A senior GHG talent consultant will follow up with a practical staffing plan.',
};
