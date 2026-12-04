import { CampaignContent, CampaignLink } from '../interfaces/campaign-content.interface';
import { GHG_BRAND } from './brand';

const FONT = "Arial, Helvetica, 'Segoe UI', sans-serif";
const FIRSTNAME_TOKEN = '{{firstname}}';

/**
 * Table-based HTML for Gmail, Outlook, and Apple Mail. CSS is inlined. Layout
 * follows the Foodorq reference: dark hero, checklist, savings panel, filled
 * and outline buttons. It does not use flex, grid, or JavaScript. A head
 * style block only tightens padding and the hero type on narrow screens.
 * Web fonts and remote images are omitted.
 */
export function renderCampaignEmail(content: CampaignContent, firstname: string): string {
  const colors = GHG_BRAND.colors;
  const year = new Date().getUTCFullYear();

  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>${fill(content.subject, firstname)}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    :root { color-scheme: light; supported-color-schemes: light; }
    body, table, td, p, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-collapse: collapse; }
    img { border: 0; outline: none; text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; background-color: ${colors.background}; }
    @media only screen and (max-width: 620px) {
      .container { width: 100% !important; }
      .px { padding-left: 20px !important; padding-right: 20px !important; }
      .hero { font-size: 28px !important; line-height: 1.25 !important; }
    }
  </style>
</head>
<body bgcolor="${colors.background}" style="margin:0;padding:0;background-color:${colors.background};font-family:${FONT};color:${colors.body};">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${colors.background};opacity:0;">
    ${fill(content.preheader, firstname)}
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${colors.background}" style="background-color:${colors.background};">
    <tr>
      <td class="outer" align="center" bgcolor="${colors.background}" style="background-color:${colors.background};padding:32px 12px;">
        <!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->
        <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="${colors.card}" style="width:600px;max-width:600px;background-color:${colors.card};">
          <tr>
            <td class="px" bgcolor="${colors.hero}" style="background-color:${colors.hero};padding:36px 36px 40px;">
              <p style="margin:0 0 24px;font-family:${FONT};font-size:25px;line-height:1.2;font-weight:700;letter-spacing:-0.4px;color:${colors.heroText};">${fill(content.productName, firstname)}<span style="color:${colors.heroMuted};">.</span></p>
              <p style="margin:0 0 12px;font-family:${FONT};font-size:12px;line-height:1.4;font-weight:700;letter-spacing:2px;color:${colors.heroMuted};">${fill(content.eyebrow, firstname)}</p>
              <h1 class="hero" style="margin:0 0 14px;font-family:${FONT};font-size:34px;line-height:1.2;font-weight:700;color:${colors.heroText};">${fillRich(content.headline, firstname)}</h1>
              <p style="margin:0;font-family:${FONT};font-size:16px;line-height:1.6;color:${colors.heroText};">${fill(content.heroSubtitle, firstname)}</p>
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:32px 36px 8px;font-family:${FONT};font-size:15px;line-height:1.7;color:${colors.body};">
              <p style="margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:1.7;color:${colors.body};">${fill(content.greeting, firstname)}</p>
              ${renderParagraphs(content.intro, firstname)}
              <h2 style="margin:28px 0 12px;font-family:${FONT};font-size:22px;line-height:1.3;font-weight:700;color:${colors.foreground};">${fill(content.capabilitiesHeading, firstname)}</h2>
              <p style="margin:0 0 4px;font-family:${FONT};font-size:15px;line-height:1.7;color:${colors.body};">${fill(content.capabilitiesIntro, firstname)}</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:${FONT};font-size:15px;line-height:1.6;">
                ${renderCapabilities(content, firstname)}
              </table>
              <h2 style="margin:30px 0 12px;font-family:${FONT};font-size:22px;line-height:1.3;font-weight:700;color:${colors.foreground};">${fill(content.savingsHeading, firstname)}</h2>
              <p style="margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:1.7;color:${colors.body};">${fill(content.savingsIntro, firstname)}</p>
              ${renderSavings(content, firstname)}
              <p style="margin:24px 0;font-family:${FONT};font-size:15px;line-height:1.6;font-weight:700;color:${colors.foreground};">${fill(content.savingsTagline, firstname)}</p>
              <h2 style="margin:28px 0 12px;font-family:${FONT};font-size:22px;line-height:1.3;font-weight:700;color:${colors.foreground};">${fill(content.closingHeading, firstname)}</h2>
              ${renderParagraphs(content.closing, firstname)}
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:8px 36px 4px;">
              ${renderLinks(content.links)}
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:18px 36px 32px;">
              <p style="margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:1.7;color:${colors.body};">${fill(content.closingLine, firstname)}</p>
              <p style="margin:0;font-family:${FONT};font-size:15px;line-height:1.6;color:${colors.body};">${fill(content.signoff, firstname)}<br><strong style="color:${colors.foreground};">${fill(content.signature, firstname)}</strong></p>
            </td>
          </tr>
          <tr>
            <td align="center" bgcolor="${colors.muted}" style="background-color:${colors.muted};padding:24px 20px;font-family:${FONT};font-size:13px;line-height:1.7;color:${colors.mutedForeground};">
              <p style="margin:0;font-family:${FONT};font-size:14px;line-height:1.4;font-weight:700;letter-spacing:0.4px;color:${colors.foreground};">${escapeHtml(GHG_BRAND.wordmark)}</p>
              <p style="margin:4px 0 0;font-family:${FONT};font-size:12px;line-height:1.4;color:${colors.mutedForeground};">${escapeHtml(GHG_BRAND.tagline)}</p>
              <p style="margin:14px 0 0;font-family:${FONT};font-size:13px;line-height:1.7;color:${colors.foreground};"><strong>${fill(content.signature, firstname)}</strong> &nbsp;|&nbsp; <strong>${fill(content.productName, firstname)}</strong></p>
              <p style="margin:6px 0 0;font-family:${FONT};font-size:13px;line-height:1.7;">${renderFooterLinks(content.footerLinks, firstname)}</p>
              <p style="margin:10px 0 0;font-family:${FONT};font-size:13px;line-height:1.6;color:${colors.mutedForeground};">
                <a href="mailto:${escapeHtml(GHG_BRAND.email)}" style="color:${colors.foreground};text-decoration:underline;">${escapeHtml(GHG_BRAND.email)}</a><br>
                <a href="tel:${escapeHtml(GHG_BRAND.phoneHref)}" style="color:${colors.foreground};text-decoration:underline;">${escapeHtml(GHG_BRAND.phoneDisplay)}</a>
              </p>
              <p style="margin:12px 0 0;font-family:${FONT};font-size:12px;line-height:1.5;color:${colors.mutedForeground};">Prefer not to receive further emails? Reply with &ldquo;Unsubscribe.&rdquo;</p>
              <p style="margin:8px 0 0;font-family:${FONT};font-size:12px;line-height:1.5;color:${colors.mutedForeground};">&copy; ${year} ${escapeHtml(GHG_BRAND.legalName)}</p>
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;

  return assertPersonalized(html);
}

export function renderCampaignText(content: CampaignContent, firstname: string): string {
  const year = new Date().getUTCFullYear();
  const capabilities = content.capabilities
    .map(
      (capability) =>
        `${fillText(capability.title, firstname)}\n${fillText(capability.description, firstname)}`,
    )
    .join('\n\n');
  const savings = content.savings
    .map((saving) => `${fillText(saving.label, firstname)}: ${fillText(saving.value, firstname)}`)
    .join('\n');
  const links = [...content.links, ...content.footerLinks]
    .map((link) => `${fillText(link.label, firstname)}: ${assertHttpsUrl(link.url)}`)
    .join('\n');

  const text = [
    fillText(content.productName, firstname),
    fillText(content.eyebrow, firstname),
    fillText(content.headline, firstname),
    fillText(content.heroSubtitle, firstname),
    '',
    fillText(content.greeting, firstname),
    '',
    content.intro.map((paragraph) => fillText(paragraph, firstname)).join('\n\n'),
    '',
    fillText(content.capabilitiesHeading, firstname),
    fillText(content.capabilitiesIntro, firstname),
    '',
    capabilities,
    '',
    fillText(content.savingsHeading, firstname),
    fillText(content.savingsIntro, firstname),
    '',
    savings,
    '',
    `${fillText(content.savingsHighlight, firstname)} ${fillText(content.savingsNote, firstname)}`,
    fillText(content.savingsDisclaimer, firstname),
    fillText(content.savingsTagline, firstname),
    '',
    fillText(content.closingHeading, firstname),
    content.closing.map((paragraph) => fillText(paragraph, firstname)).join('\n\n'),
    '',
    links,
    '',
    fillText(content.closingLine, firstname),
    '',
    fillText(content.signoff, firstname),
    fillText(content.signature, firstname),
    '',
    GHG_BRAND.wordmark,
    GHG_BRAND.tagline,
    GHG_BRAND.email,
    GHG_BRAND.phoneDisplay,
    assertHttpsUrl(GHG_BRAND.websiteUrl),
    '',
    'Prefer not to receive further emails? Reply with "Unsubscribe."',
    `© ${year} ${GHG_BRAND.legalName}`,
  ].join('\n');

  return assertPersonalized(text);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderParagraphs(paragraphs: readonly string[], firstname: string): string {
  const colors = GHG_BRAND.colors;
  return paragraphs
    .map(
      (paragraph) =>
        `<p style="margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:1.7;color:${colors.body};">${fill(paragraph, firstname)}</p>`,
    )
    .join('\n');
}

function renderCapabilities(content: CampaignContent, firstname: string): string {
  const colors = GHG_BRAND.colors;
  return content.capabilities
    .map((capability) => {
      return `<tr>
                <td width="24" valign="top" style="width:24px;padding:12px 0;font-family:${FONT};font-size:15px;line-height:1.6;font-weight:700;color:${colors.foreground};">&#10003;</td>
                <td style="padding:12px 0;border-bottom:1px solid ${colors.border};font-family:${FONT};font-size:15px;line-height:1.6;color:${colors.body};"><strong style="color:${colors.foreground};">${fill(capability.title, firstname)}</strong><br>${fill(capability.description, firstname)}</td>
              </tr>`;
    })
    .join('\n');
}

function renderSavings(content: CampaignContent, firstname: string): string {
  const colors = GHG_BRAND.colors;
  const rows = content.savings
    .filter((saving) => !saving.featured)
    .map(
      (saving) => `<tr>
                <td style="padding:7px 8px 7px 0;font-family:${FONT};font-size:14px;line-height:1.5;color:${colors.body};">${fill(saving.label, firstname)}</td>
                <td align="right" style="padding:7px 0;font-family:${FONT};font-size:14px;line-height:1.5;font-weight:700;white-space:nowrap;color:${colors.foreground};">${fill(saving.value, firstname)}</td>
              </tr>`,
    )
    .join('\n');
  const featured = content.savings.find((saving) => saving.featured);
  const featuredBlock = featured
    ? `<p style="margin:18px 0 0;border-top:1px solid ${colors.border};padding-top:18px;font-family:${FONT};font-size:12px;line-height:1.5;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:${colors.mutedForeground};">${fill(featured.label, firstname)}</p>
                <p style="margin:6px 0 12px;font-family:${FONT};font-size:40px;line-height:1.2;font-weight:700;color:${colors.foreground};">${fill(featured.value, firstname)}</p>`
    : '';

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${colors.muted}" style="background-color:${colors.muted};">
            <tr>
              <td style="padding:22px;font-family:${FONT};">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  ${rows}
                </table>
                ${featuredBlock}
                <p style="margin:0;font-family:${FONT};font-size:15px;line-height:1.6;color:${colors.body};"><strong style="color:${colors.foreground};">${fill(content.savingsHighlight, firstname)}</strong> ${fill(content.savingsNote, firstname)}</p>
                <p style="margin:14px 0 0;font-family:${FONT};font-size:11px;line-height:1.5;color:${colors.mutedForeground};">${fill(content.savingsDisclaimer, firstname)}</p>
              </td>
            </tr>
          </table>`;
}

function renderLinks(links: readonly CampaignLink[]): string {
  return links
    .map((link, index) => {
      const button = link.secondary
        ? renderOutlineButton(link.label, assertHttpsUrl(link.url))
        : renderButton(link.label, assertHttpsUrl(link.url));
      const spacer =
        index === links.length - 1
          ? ''
          : `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="12" style="height:12px;font-size:0;line-height:0;">&nbsp;</td></tr></table>`;
      return `${button}
            ${spacer}`;
    })
    .join('\n');
}

function renderButton(label: string, url: string): string {
  const colors = GHG_BRAND.colors;
  const safeLabel = escapeHtml(label);
  const safeUrl = escapeHtml(url);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td align="center" bgcolor="${colors.button}" style="background-color:${colors.button};border-radius:6px;">
                <!--[if mso]>
                <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${safeUrl}" style="height:48px;v-text-anchor:middle;width:528px;" arcsize="8%" strokecolor="${colors.button}" fillcolor="${colors.button}">
                  <w:anchorlock/>
                  <center style="color:${colors.buttonText};font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">${safeLabel}</center>
                </v:roundrect>
                <![endif]-->
                <!--[if !mso]><!-->
                <a href="${safeUrl}" target="_blank" style="display:block;padding:14px 18px;font-family:${FONT};font-size:16px;line-height:20px;font-weight:700;color:${colors.buttonText};text-align:center;text-decoration:none;">${safeLabel}</a>
                <!--<![endif]-->
              </td>
            </tr>
          </table>`;
}

function renderOutlineButton(label: string, url: string): string {
  const colors = GHG_BRAND.colors;
  const safeLabel = escapeHtml(label);
  const safeUrl = escapeHtml(url);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td align="center" bgcolor="${colors.card}" style="background-color:${colors.card};border:1px solid ${colors.button};border-radius:6px;">
                <!--[if mso]>
                <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${safeUrl}" style="height:48px;v-text-anchor:middle;width:528px;" arcsize="8%" strokecolor="${colors.button}" fillcolor="${colors.card}">
                  <w:anchorlock/>
                  <center style="color:${colors.button};font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">${safeLabel}</center>
                </v:roundrect>
                <![endif]-->
                <!--[if !mso]><!-->
                <a href="${safeUrl}" target="_blank" style="display:block;padding:13px 18px;font-family:${FONT};font-size:16px;line-height:20px;font-weight:700;color:${colors.button};text-align:center;text-decoration:none;">${safeLabel}</a>
                <!--<![endif]-->
              </td>
            </tr>
          </table>`;
}

function renderFooterLinks(links: readonly CampaignLink[], firstname: string): string {
  const colors = GHG_BRAND.colors;
  return links
    .map((link, index) => {
      const safeUrl = escapeHtml(assertHttpsUrl(link.url));
      const anchor = `<a href="${safeUrl}" target="_blank" style="color:${colors.foreground};text-decoration:underline;">${fill(link.label, firstname)}</a>`;
      return index === 0 ? anchor : `&nbsp;&middot;&nbsp;${anchor}`;
    })
    .join('');
}

function fill(value: string, firstname: string): string {
  return escapeHtml(fillText(value, firstname));
}

function fillRich(value: string, firstname: string): string {
  return fill(value, firstname).replace(/\n/g, '<br>');
}

function fillText(value: string, firstname: string): string {
  return value.split(FIRSTNAME_TOKEN).join(firstname);
}

function assertPersonalized(rendered: string): string {
  if (rendered.includes(FIRSTNAME_TOKEN)) {
    throw new Error('Campaign email still contains an unreplaced firstname placeholder.');
  }
  return rendered;
}

function assertHttpsUrl(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('Campaign links must be absolute https URLs.');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('Campaign links must use https.');
  }
  return url;
}
