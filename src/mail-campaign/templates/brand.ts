/**
 * Visual tokens from https://foodorq-demo.netlify.app/overview.
 *
 * Light values are the site's :root palette and are inlined so clients that
 * cannot detect a color scheme stay on the light theme. Dark values keep the
 * site's slate and mint hues, with a darker page, a lighter panel, and white
 * type so text and surfaces stay distinct.
 *
 * The hero band uses the overview banner green (#113c33). The mark uses the
 * mint primary from the dark palette so it stays distinct on that green.
 * Corner radius is 10px, a step inside the 14px Book a Call control on
 * https://ghgeneration.com.
 */
export interface BrandColors {
  background: string;
  card: string;
  foreground: string;
  body: string;
  muted: string;
  panel: string;
  mutedForeground: string;
  border: string;
  hero: string;
  heroText: string;
  heroMuted: string;
  primary: string;
  primaryForeground: string;
  mark: string;
  markText: string;
}

const lightColors: BrandColors = {
  background: '#f8faf9',
  card: '#ffffff',
  foreground: '#1c252e',
  body: '#1c252e',
  muted: '#edf3f0',
  panel: '#edf3f0',
  mutedForeground: '#586760',
  border: '#e2e9e5',
  hero: '#113c33',
  heroText: '#ffffff',
  heroMuted: '#d7ebe4',
  primary: '#007867',
  primaryForeground: '#ffffff',
  mark: '#67ddbc',
  markText: '#092e25',
};

const darkColors: BrandColors = {
  background: '#050807',
  card: '#17342e',
  foreground: '#ffffff',
  body: '#ffffff',
  muted: '#1e453c',
  panel: '#2f5c52',
  mutedForeground: '#e9f7f2',
  border: '#7fb8ac',
  hero: '#0e5946',
  heroText: '#ffffff',
  heroMuted: '#e6faf3',
  primary: '#67ddbc',
  primaryForeground: '#04241c',
  mark: '#67ddbc',
  markText: '#04241c',
};

export const GHG_BRAND = {
  name: 'Foodorq',
  legalName: 'GH Generation (GHG) Consultancy',
  wordmark: 'GH GENERATION',
  mark: 'GH',
  tagline: 'Global Remote Staffing & Talent',
  websiteUrl: 'https://ghgeneration.com',
  websiteLabel: 'ghgeneration.com',
  email: 'info@ghgeneration.com',
  phoneDisplay: '+1 (425) 780-6459',
  phoneHref: '+14257806459',
  /** Slightly tighter than the 14px Book a Call control on ghgeneration.com. */
  radius: '10px',
  /**
   * VML arcsize for a 48px-tall button with a 10px corner.
   * arcsize = radius / (height / 2).
   */
  buttonArcSize: '42%',
  colors: lightColors,
  darkColors,
} as const;
