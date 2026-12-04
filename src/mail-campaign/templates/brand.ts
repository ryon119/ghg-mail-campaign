/**
 * Visual tokens taken from the live GH Generation site (dark theme), which is
 * the default presentation at https://ghgeneration.com.
 *
 * background #09090b, foreground #fafafa, card #18181b, muted #27272a,
 * muted foreground #9f9fa9, primary button #fafafa on #0a0a0a text.
 * The wordmark is a light "GH" tile plus "GH GENERATION".
 */
export const GHG_BRAND = {
  name: 'GH Generation',
  legalName: 'GH Generation (GHG) Consultancy',
  wordmark: 'GH GENERATION',
  mark: 'GH',
  tagline: 'Global Remote Staffing & Talent',
  websiteUrl: 'https://ghgeneration.com',
  websiteLabel: 'ghgeneration.com',
  email: 'info@ghgeneration.com',
  phoneDisplay: '+1 (425) 780-6459',
  phoneHref: '+14257806459',
  colors: {
    background: '#09090b',
    foreground: '#fafafa',
    body: '#e4e4e7',
    card: '#18181b',
    muted: '#27272a',
    mutedForeground: '#9f9fa9',
    border: '#3f3f46',
    button: '#fafafa',
    buttonText: '#0a0a0a',
  },
} as const;
