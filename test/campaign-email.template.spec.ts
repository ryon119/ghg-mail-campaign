import { defaultCampaignContent } from '../src/mail-campaign/templates/default-campaign.content';
import {
  renderCampaignEmail,
  renderCampaignText,
} from '../src/mail-campaign/templates/campaign-email.template';
import { CampaignContent } from '../src/mail-campaign/interfaces/campaign-content.interface';

describe('campaign email template', () => {
  const html = renderCampaignEmail(defaultCampaignContent);
  const text = renderCampaignText(defaultCampaignContent);

  it('renders a branded, table-based message without scripts', () => {
    expect(html).toContain('<table');
    expect(html).toContain('role="presentation"');
    expect(html).toContain('#09090b');
    expect(html).toContain('#fafafa');
    expect(html).toContain('#18181b');
    expect(html).toContain('GH GENERATION');
    expect(html).toContain('Global Remote Staffing &amp; Talent');
    expect(html).toContain('Hire Remote Talent');
    expect(html).toContain('https://ghgeneration.com');
    expect(html).toContain('info@ghgeneration.com');
    expect(html).toContain('+1 (425) 780-6459');
    expect(html).toContain('@media only screen and (max-width: 620px)');
    expect(html).toContain('&lt;24h');
    expect(html.toLowerCase()).not.toContain('<script');
    expect(html).not.toContain('javascript:');
    expect(text).toContain(defaultCampaignContent.headline);
    expect(text).toContain('https://ghgeneration.com');
    expect(text).toContain('<24h');
  });

  it('escapes untrusted copy', () => {
    const content: CampaignContent = {
      ...defaultCampaignContent,
      headline: '<img src=x onerror="alert(1)">',
      ctaLabel: 'Go "now"',
    };

    const rendered = renderCampaignEmail(content);

    expect(rendered).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
    expect(rendered).toContain('Go &quot;now&quot;');
    expect(rendered).not.toContain('<img src=x');
  });

  it('refuses a non-https call to action', () => {
    expect(() =>
      renderCampaignEmail({ ...defaultCampaignContent, ctaUrl: 'javascript:alert(1)' }),
    ).toThrow(/https/);
  });
});
