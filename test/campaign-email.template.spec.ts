import { defaultCampaignContent } from '../src/mail-campaign/templates/default-campaign.content';
import {
  renderCampaignEmail,
  renderCampaignText,
} from '../src/mail-campaign/templates/campaign-email.template';
import { CampaignContent } from '../src/mail-campaign/interfaces/campaign-content.interface';

describe('campaign email template', () => {
  const html = renderCampaignEmail(defaultCampaignContent, 'John');
  const text = renderCampaignText(defaultCampaignContent, 'John');

  it('renders a branded, personalized, table-based message without scripts', () => {
    expect(html).toContain('<table');
    expect(html).toContain('role="presentation"');
    expect(html).toContain('#f4f4f5');
    expect(html).toContain('#ffffff');
    expect(html).toContain('#18181b');
    expect(html).toContain('#0a0a0a');
    expect(html).toContain('#fafafa');
    expect(html).toContain('#52525b');
    expect(html).toContain('#e4e4e7');
    expect(html).toContain('GH GENERATION');
    expect(html).toContain('Global Remote Staffing &amp; Talent');
    expect(html).toContain('Hi John,');
    expect(html).toContain('Foodorq');
    expect(html).toContain('Social Media');
    expect(html).toContain('Content Creation');
    expect(html).toContain('Smart Scheduling');
    expect(html).toContain('Customer Management');
    expect(html).toContain('Marketing Automation');
    expect(html).toContain('$13,000/year');
    expect(html).toContain('60%');
    expect(html).toContain('$49/month');
    expect(html).toContain('$7,212');
    expect(html).toContain('312 staff hours');
    expect(html).toContain('https://foodorq-demo.netlify.app/');
    expect(html).toContain('https://ghgeneration.com');
    expect(html).toContain('https://calendly.com/ghgeneration');
    expect(html).toContain('We&#39;re building an intelligent AI agent designed to manage:');
    expect(html).toContain(
      'Less work. Lower expenses. Higher productivity. More time for your customers.',
    );
    expect(html).not.toContain('Your marketing, simplified.');
    expect(html).not.toContain('Help shape the future of Foodorq.');
    expect(html).not.toContain('Illustrative estimate');
    expect(html).not.toContain('Unsubscribe');
    expect(html).not.toContain('AI MARKETING FOR RESTAURANTS');
    expect(html).not.toContain('Less marketing work.<br>');
    expect(html.indexOf('GH GENERATION')).toBeLessThan(html.indexOf('Hi John,'));
    const exploreAt = html.indexOf('>Explore the Foodorq prototype</a>');
    const bookAt = html.indexOf('>Book a 15-minute meeting</a>');
    expect(exploreAt).toBeGreaterThan(-1);
    expect(exploreAt).toBeLessThan(bookAt);
    expect(html.slice(exploreAt - 220, exploreAt)).toContain('color:#0a0a0a');
    expect(html.slice(bookAt - 220, bookAt)).toContain('color:#fafafa');
    expect(html).toContain('Book a 15-minute meeting');
    expect(html).toContain('Explore the Foodorq prototype');
    expect(html).toContain('Our company');
    expect(html).toContain('Product demo');
    expect(html).toContain('GHG Team');
    expect(html).toContain('info@ghgeneration.com');
    expect(html).toContain('+1 (425) 780-6459');
    expect(html).toContain('@media only screen and (max-width: 620px)');
    expect(html).not.toContain('{{firstname}}');
    expect(html).not.toContain('[firstname]');
    expect(html).not.toContain('[John]');
    expect(html.toLowerCase()).not.toContain('<script');
    expect(html).not.toContain('javascript:');
    expect(text).toContain('Hi John,');
    expect(text).toContain('GH GENERATION');
    expect(text).toContain("We're building an intelligent AI agent designed to manage:");
    expect(text).toContain(
      'Less work. Lower expenses. Higher productivity. More time for your customers.',
    );
    expect(text.indexOf('Explore the Foodorq prototype')).toBeLessThan(
      text.indexOf('Book a 15-minute meeting'),
    );
    expect(text).toContain('https://foodorq-demo.netlify.app/');
    expect(text).toContain('$7,212');
    expect(text).not.toContain('{{firstname}}');
    expect(text).not.toContain('Unsubscribe');
    expect(text).not.toContain('Illustrative estimate');
  });

  it('personalizes each render independently', () => {
    const jane = renderCampaignEmail(defaultCampaignContent, 'Jane');

    expect(jane).toContain('Hi Jane,');
    expect(jane).not.toContain('Hi John,');
    expect(renderCampaignText(defaultCampaignContent, 'Jane')).toContain('Hi Jane,');
  });

  it('escapes untrusted copy and the recipient name', () => {
    const content: CampaignContent = {
      ...defaultCampaignContent,
      capabilitiesHeading: '<img src=x onerror="alert(1)">',
    };

    const rendered = renderCampaignEmail(content, 'Jo "hn"<script>');

    expect(rendered).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
    expect(rendered).toContain('Hi Jo &quot;hn&quot;&lt;script&gt;,');
    expect(rendered).not.toContain('<img src=x');
    expect(rendered).not.toContain('<script>');
  });

  it('refuses a non-https link', () => {
    const links = defaultCampaignContent.links.map((link, index) =>
      index === 0 ? { ...link, url: 'javascript:alert(1)' } : link,
    );

    expect(() => renderCampaignEmail({ ...defaultCampaignContent, links }, 'John')).toThrow(
      /https/,
    );
  });
});
