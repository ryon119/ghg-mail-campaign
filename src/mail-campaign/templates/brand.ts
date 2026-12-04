/**
 * Visual tokens from https://ghgeneration.com.
 *
 * Light surfaces come from the site's :root schema: page wash #f4f4f5,
 * card #ffffff, text #18181b, muted text #52525b, border #e4e4e7.
 * The hero and primary button use the site's primary pair, #0a0a0a with
 * #fafafa type. The hero's secondary type uses the site's ring, #a1a1a1.
 * The site has no chromatic accent.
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
    background: '#f4f4f5',
    card: '#ffffff',
    foreground: '#18181b',
    body: '#18181b',
    muted: '#f4f4f5',
    mutedForeground: '#52525b',
    border: '#e4e4e7',
    hero: '#0a0a0a',
    heroText: '#fafafa',
    heroMuted: '#a1a1a1',
    button: '#0a0a0a',
    buttonText: '#fafafa',
  },
} as const;
