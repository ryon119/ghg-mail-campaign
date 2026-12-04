import { CampaignContent } from '../interfaces/campaign-content.interface';
import { GHG_BRAND } from './brand';

const FONT = "Arial, Helvetica, 'Segoe UI', sans-serif";
const FIRSTNAME_TOKEN = '{{firstname}}';

/**
 * Table-based HTML for Gmail, Outlook, and Apple Mail. CSS is inlined. Layout
 * does not use flex, grid, or JavaScript. A head style block only tightens
 * padding on narrow screens. Web fonts and remote images are omitted.
 */
export function renderCampaignEmail(content: CampaignContent, firstname: string): string {
  const colors = GHG_BRAND.colors;
  const year = new Date().getUTCFullYear();
  const websiteUrl = escapeHtml(assertHttpsUrl(GHG_BRAND.websiteUrl));

  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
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
    :root { color-scheme: dark; supported-color-schemes: dark; }
    body, table, td, p, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-collapse: collapse; }
    img { border: 0; outline: none; text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; background-color: ${colors.background}; }
    @media only screen and (max-width: 620px) {
      .container { width: 100% !important; }
      .px { padding-left: 24px !important; padding-right: 24px !important; }
      .headline { font-size: 24px !important; line-height: 1.3 !important; }
    }
  </style>
</head>
<body bgcolor="${colors.background}" style="margin:0;padding:0;background-color:${colors.background};">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${colors.background};">
    ${fill(content.preheader, firstname)}
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${colors.background}" style="background-color:${colors.background};">
    <tr>
      <td align="center" bgcolor="${colors.background}" style="background-color:${colors.background};padding:24px 12px;">
        <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="${colors.card}" style="width:600px;max-width:600px;background-color:${colors.card};">
          <tr>
            <td height="4" bgcolor="${colors.button}" style="height:4px;background-color:${colors.button};font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:28px 40px 8px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="44" height="44" align="center" valign="middle" bgcolor="${colors.button}" style="width:44px;height:44px;background-color:${colors.button};border-radius:12px;font-family:${FONT};font-size:16px;line-height:44px;font-weight:700;color:${colors.buttonText};">
                    ${escapeHtml(GHG_BRAND.mark)}
                  </td>
                  <td width="14" style="width:14px;font-size:0;line-height:0;">&nbsp;</td>
                  <td valign="middle" style="font-family:${FONT};">
                    <p style="margin:0;font-size:18px;line-height:1.2;font-weight:700;letter-spacing:0.4px;color:${colors.foreground};">${escapeHtml(GHG_BRAND.wordmark)}</p>
                    <p style="margin:4px 0 0;font-size:12px;line-height:1.4;color:${colors.mutedForeground};">${escapeHtml(GHG_BRAND.tagline)}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:24px 40px 8px;">
              <p style="margin:0 0 12px;font-family:${FONT};font-size:12px;line-height:1.4;font-weight:700;letter-spacing:1.2px;color:${colors.mutedForeground};">${fill(content.eyebrow, firstname)}</p>
              <h1 class="headline" style="margin:0;font-family:${FONT};font-size:28px;line-height:1.3;font-weight:700;color:${colors.foreground};">${fill(content.headline, firstname)}</h1>
              <p style="margin:20px 0 0;font-family:${FONT};font-size:18px;line-height:1.4;font-weight:700;color:${colors.foreground};">${fill(content.greeting, firstname)}</p>
              <div style="margin-top:14px;">
                ${renderParagraphs(content.intro, firstname)}
              </div>
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:20px 40px 8px;">
              <p style="margin:0 0 14px;font-family:${FONT};font-size:16px;line-height:1.6;color:${colors.body};">${fill(content.capabilitiesIntro, firstname)}</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                ${renderCapabilities(content, firstname)}
              </table>
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:20px 40px 8px;">
              ${renderSavings(content, firstname)}
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:20px 40px 8px;">
              ${renderParagraphs(content.closing, firstname)}
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:8px 40px 4px;">
              ${renderLinks(content)}
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:8px 40px 32px;">
              <p style="margin:0;font-family:${FONT};font-size:16px;line-height:1.6;color:${colors.body};">${fill(content.closingLine, firstname)}</p>
              <p style="margin:20px 0 0;font-family:${FONT};font-size:15px;line-height:1.5;color:${colors.body};">${fill(content.signoff, firstname)}</p>
              <p style="margin:2px 0 0;font-family:${FONT};font-size:15px;line-height:1.5;font-weight:700;color:${colors.foreground};">${fill(content.signature, firstname)}</p>
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.background}" style="background-color:${colors.background};border-top:1px solid ${colors.border};padding:28px 40px;">
              <p style="margin:0;font-family:${FONT};font-size:14px;line-height:1.4;font-weight:700;color:${colors.foreground};">${escapeHtml(GHG_BRAND.legalName)}</p>
              <p style="margin:8px 0 0;font-family:${FONT};font-size:13px;line-height:1.5;color:${colors.mutedForeground};">Global remote staffing for software development, data operations, and technical project management.</p>
              <p style="margin:14px 0 0;font-family:${FONT};font-size:13px;line-height:1.6;color:${colors.body};">
                <a href="mailto:${escapeHtml(GHG_BRAND.email)}" style="color:${colors.foreground};text-decoration:underline;">${escapeHtml(GHG_BRAND.email)}</a><br>
                <a href="tel:${escapeHtml(GHG_BRAND.phoneHref)}" style="color:${colors.foreground};text-decoration:underline;">${escapeHtml(GHG_BRAND.phoneDisplay)}</a><br>
                <a href="${websiteUrl}" style="color:${colors.foreground};text-decoration:underline;">${escapeHtml(GHG_BRAND.websiteLabel)}</a>
              </p>
              <p style="margin:16px 0 0;font-family:${FONT};font-size:12px;line-height:1.5;color:${colors.mutedForeground};">&copy; ${year} ${escapeHtml(GHG_BRAND.legalName)}. You received this note as a business introduction from GH Generation.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return assertPersonalized(html);
}

export function renderCampaignText(content: CampaignContent, firstname: string): string {
  const websiteUrl = assertHttpsUrl(GHG_BRAND.websiteUrl);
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
  const links = content.links
    .map((link) => `${fillText(link.label, firstname)}: ${assertHttpsUrl(link.url)}`)
    .join('\n');

  const text = [
    GHG_BRAND.wordmark,
    GHG_BRAND.tagline,
    '',
    fillText(content.eyebrow, firstname),
    fillText(content.headline, firstname),
    '',
    fillText(content.greeting, firstname),
    '',
    content.intro.map((paragraph) => fillText(paragraph, firstname)).join('\n\n'),
    '',
    fillText(content.capabilitiesIntro, firstname),
    '',
    capabilities,
    '',
    fillText(content.savingsHeading, firstname),
    fillText(content.savingsIntro, firstname),
    '',
    savings,
    '',
    fillText(content.savingsNote, firstname),
    fillText(content.savingsTagline, firstname),
    '',
    content.closing.map((paragraph) => fillText(paragraph, firstname)).join('\n\n'),
    '',
    links,
    '',
    fillText(content.closingLine, firstname),
    '',
    fillText(content.signoff, firstname),
    fillText(content.signature, firstname),
    '',
    GHG_BRAND.legalName,
    GHG_BRAND.email,
    GHG_BRAND.phoneDisplay,
    websiteUrl,
    '',
    `© ${year} ${GHG_BRAND.legalName}. You received this note as a business introduction from GH Generation.`,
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
    .map((paragraph, index) => {
      const margin = index === paragraphs.length - 1 ? '0' : '0 0 14px';
      return `<p style="margin:${margin};font-family:${FONT};font-size:16px;line-height:1.6;color:${colors.body};">${fill(paragraph, firstname)}</p>`;
    })
    .join('\n');
}

function renderCapabilities(content: CampaignContent, firstname: string): string {
  const colors = GHG_BRAND.colors;
  return content.capabilities
    .map((capability, index) => {
      const number = String(index + 1).padStart(2, '0');
      const spacer =
        index === content.capabilities.length - 1
          ? ''
          : `<tr><td height="10" style="height:10px;font-size:0;line-height:0;">&nbsp;</td></tr>`;
      return `<tr>
              <td bgcolor="${colors.muted}" style="background-color:${colors.muted};border-radius:10px;padding:16px 18px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td width="44" valign="top" style="width:44px;">
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td width="36" height="36" align="center" valign="middle" bgcolor="${colors.button}" style="width:36px;height:36px;background-color:${colors.button};border-radius:8px;font-family:${FONT};font-size:13px;line-height:36px;font-weight:700;color:${colors.buttonText};">${number}</td>
                        </tr>
                      </table>
                    </td>
                    <td valign="middle" style="padding-left:12px;font-family:${FONT};">
                      <p style="margin:0;font-size:16px;line-height:1.3;font-weight:700;color:${colors.foreground};">${fill(capability.title, firstname)}</p>
                      <p style="margin:6px 0 0;font-size:14px;line-height:1.5;color:${colors.mutedForeground};">${fill(capability.description, firstname)}</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            ${spacer}`;
    })
    .join('\n');
}

function renderSavings(content: CampaignContent, firstname: string): string {
  const colors = GHG_BRAND.colors;
  const rows = content.savings
    .map((saving) => {
      if (saving.featured) {
        return `<tr><td height="12" style="height:12px;font-size:0;line-height:0;">&nbsp;</td></tr>
              <tr>
                <td bgcolor="${colors.button}" style="background-color:${colors.button};border-radius:10px;padding:18px 18px 16px;">
                  <p style="margin:0;font-family:${FONT};font-size:12px;line-height:1.4;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;color:${colors.buttonText};">${fill(saving.label, firstname)}</p>
                  <p style="margin:8px 0 0;font-family:${FONT};font-size:32px;line-height:1.1;font-weight:700;color:${colors.buttonText};">${fill(saving.value, firstname)}</p>
                </td>
              </tr>`;
      }
      return `<tr>
                <td style="padding:12px 2px;border-bottom:1px solid ${colors.border};font-family:${FONT};">
                  <p style="margin:0;font-size:13px;line-height:1.4;color:${colors.mutedForeground};">${fill(saving.label, firstname)}</p>
                  <p style="margin:4px 0 0;font-size:18px;line-height:1.3;font-weight:700;color:${colors.foreground};">${fill(saving.value, firstname)}</p>
                </td>
              </tr>`;
    })
    .join('\n');

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${colors.muted}" style="background-color:${colors.muted};border:1px solid ${colors.border};border-radius:12px;">
            <tr>
              <td style="padding:24px 22px 8px;font-family:${FONT};">
                <h2 style="margin:0;font-size:22px;line-height:1.3;font-weight:700;color:${colors.foreground};">${fill(content.savingsHeading, firstname)}</h2>
                <p style="margin:12px 0 0;font-size:15px;line-height:1.6;color:${colors.body};">${fill(content.savingsIntro, firstname)}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 22px 8px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  ${rows}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 22px 22px;font-family:${FONT};">
                <p style="margin:0;font-size:15px;line-height:1.6;color:${colors.body};">${fill(content.savingsNote, firstname)}</p>
                <p style="margin:14px 0 0;font-size:15px;line-height:1.5;font-weight:700;color:${colors.foreground};">${fill(content.savingsTagline, firstname)}</p>
              </td>
            </tr>
          </table>`;
}

function renderLinks(content: CampaignContent): string {
  return content.links.map((link) => renderButton(link.label, assertHttpsUrl(link.url))).join('\n');
}

function renderButton(label: string, url: string): string {
  const colors = GHG_BRAND.colors;
  const safeLabel = escapeHtml(label);
  const safeUrl = escapeHtml(url);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td align="center" bgcolor="${colors.button}" style="background-color:${colors.button};border-radius:10px;">
                <!--[if mso]>
                <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${safeUrl}" style="height:46px;v-text-anchor:middle;width:480px;" arcsize="16%" strokecolor="${colors.button}" fillcolor="${colors.button}">
                  <w:anchorlock/>
                  <center style="color:${colors.buttonText};font-family:Arial,sans-serif;font-size:15px;font-weight:bold;">${safeLabel}</center>
                </v:roundrect>
                <![endif]-->
                <!--[if !mso]><!-->
                <a href="${safeUrl}" target="_blank" style="display:block;padding:14px 18px;font-family:${FONT};font-size:15px;line-height:20px;font-weight:700;color:${colors.buttonText};text-align:center;text-decoration:none;">${safeLabel}</a>
                <!--<![endif]-->
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:8px 8px 16px;font-family:${FONT};font-size:12px;line-height:1.5;">
                <a href="${safeUrl}" target="_blank" style="color:${colors.foreground};text-decoration:underline;word-break:break-all;">${safeUrl}</a>
              </td>
            </tr>
          </table>`;
}

function fill(value: string, firstname: string): string {
  return escapeHtml(fillText(value, firstname));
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
