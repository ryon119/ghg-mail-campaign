import { CampaignContent } from '../interfaces/campaign-content.interface';
import { GHG_BRAND } from './brand';

const FONT = "Arial, Helvetica, 'Segoe UI', sans-serif";

/**
 * Table-based HTML for Gmail and Outlook. CSS is inlined, layout does not use
 * flex, grid, or JavaScript, and a head style block only stacks columns on
 * narrow screens. Web fonts are omitted because Outlook would ignore them and
 * some filters penalize remote font CSS. Arial/Helvetica is the closest
 * reliable match to the site's geometric sans.
 */
export function renderCampaignEmail(content: CampaignContent): string {
  const ctaUrl = assertHttpsUrl(content.ctaUrl);
  const websiteUrl = assertHttpsUrl(GHG_BRAND.websiteUrl);
  const colors = GHG_BRAND.colors;
  const year = new Date().getUTCFullYear();

  const stats = content.stats
    .map(
      (stat) => `
              <td class="stat" width="25%" valign="top" bgcolor="${colors.muted}" style="width:25%;background-color:${colors.muted};padding:16px 8px;text-align:center;border-radius:10px;">
                <p style="margin:0;font-family:${FONT};font-size:20px;line-height:1.2;font-weight:700;color:${colors.foreground};">${escapeHtml(stat.value)}</p>
                <p style="margin:6px 0 0;font-family:${FONT};font-size:11px;line-height:1.4;letter-spacing:0.4px;text-transform:uppercase;color:${colors.mutedForeground};">${escapeHtml(stat.label)}</p>
              </td>`,
    )
    .join('\n');

  const highlights = content.highlights
    .map(
      (highlight) => `
            <tr>
              <td style="padding:0 0 12px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td width="4" bgcolor="${colors.button}" style="width:4px;background-color:${colors.button};font-size:0;line-height:0;">&nbsp;</td>
                    <td bgcolor="${colors.muted}" style="background-color:${colors.muted};padding:16px 18px;">
                      <p style="margin:0;font-family:${FONT};font-size:16px;line-height:1.3;font-weight:700;color:${colors.foreground};">${escapeHtml(highlight.title)}</p>
                      <p style="margin:8px 0 0;font-family:${FONT};font-size:14px;line-height:1.55;color:${colors.mutedForeground};">${escapeHtml(highlight.description)}</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>`,
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${escapeHtml(content.subject)}</title>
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
      .stat { display: block !important; width: 100% !important; }
    }
  </style>
</head>
<body bgcolor="${colors.background}" style="margin:0;padding:0;background-color:${colors.background};">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${colors.background};">
    ${escapeHtml(content.preheader)}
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
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:28px 40px 8px;">
              <p style="margin:0 0 12px;font-family:${FONT};font-size:12px;line-height:1.4;font-weight:700;letter-spacing:1.2px;color:${colors.mutedForeground};">${escapeHtml(content.eyebrow)}</p>
              <h1 class="headline" style="margin:0;font-family:${FONT};font-size:30px;line-height:1.25;font-weight:700;color:${colors.foreground};">${escapeHtml(content.headline)}</h1>
              <p style="margin:16px 0 0;font-family:${FONT};font-size:16px;line-height:1.6;color:${colors.body};">${escapeHtml(content.intro)}</p>
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:24px 32px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="8" border="0" style="border-collapse:separate;">
                <tr>
${stats}
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:12px 40px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${highlights}
              </table>
            </td>
          </tr>
          <tr>
            <td class="px" align="center" bgcolor="${colors.card}" style="background-color:${colors.card};padding:12px 40px 8px;">
              ${renderButton(content.ctaLabel, ctaUrl)}
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.card}" style="background-color:${colors.card};padding:8px 40px 32px;">
              <p style="margin:0;font-family:${FONT};font-size:15px;line-height:1.6;color:${colors.body};">${escapeHtml(content.closing)}</p>
            </td>
          </tr>
          <tr>
            <td class="px" bgcolor="${colors.background}" style="background-color:${colors.background};border-top:1px solid ${colors.border};padding:28px 40px;">
              <p style="margin:0;font-family:${FONT};font-size:14px;line-height:1.4;font-weight:700;color:${colors.foreground};">${escapeHtml(GHG_BRAND.legalName)}</p>
              <p style="margin:8px 0 0;font-family:${FONT};font-size:13px;line-height:1.5;color:${colors.mutedForeground};">Global remote staffing for software development, data operations, and technical project management.</p>
              <p style="margin:14px 0 0;font-family:${FONT};font-size:13px;line-height:1.6;color:${colors.body};">
                <a href="mailto:${escapeHtml(GHG_BRAND.email)}" style="color:${colors.foreground};text-decoration:underline;">${escapeHtml(GHG_BRAND.email)}</a><br>
                <a href="tel:${escapeHtml(GHG_BRAND.phoneHref)}" style="color:${colors.foreground};text-decoration:underline;">${escapeHtml(GHG_BRAND.phoneDisplay)}</a><br>
                <a href="${escapeHtml(websiteUrl)}" style="color:${colors.foreground};text-decoration:underline;">${escapeHtml(GHG_BRAND.websiteLabel)}</a>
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
}

export function renderCampaignText(content: CampaignContent): string {
  const ctaUrl = assertHttpsUrl(content.ctaUrl);
  const websiteUrl = assertHttpsUrl(GHG_BRAND.websiteUrl);
  const year = new Date().getUTCFullYear();
  const stats = content.stats.map((stat) => `${stat.value} ${stat.label}`).join('  |  ');
  const highlights = content.highlights
    .map((highlight) => `${highlight.title}\n${highlight.description}`)
    .join('\n\n');

  return [
    GHG_BRAND.wordmark,
    GHG_BRAND.tagline,
    '',
    content.eyebrow,
    content.headline,
    '',
    content.intro,
    '',
    stats,
    '',
    highlights,
    '',
    `${content.ctaLabel}: ${ctaUrl}`,
    '',
    content.closing,
    '',
    GHG_BRAND.legalName,
    GHG_BRAND.email,
    GHG_BRAND.phoneDisplay,
    websiteUrl,
    '',
    `© ${year} ${GHG_BRAND.legalName}. You received this note as a business introduction from GH Generation.`,
  ].join('\n');
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderButton(label: string, url: string): string {
  const safeLabel = escapeHtml(label);
  const safeUrl = escapeHtml(url);
  const colors = GHG_BRAND.colors;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
    <tr>
      <td align="center" bgcolor="${colors.button}" style="background-color:${colors.button};border-radius:14px;">
        <!--[if mso]>
        <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${safeUrl}" style="height:48px;v-text-anchor:middle;width:220px;" arcsize="18%" strokecolor="${colors.button}" fillcolor="${colors.button}">
          <w:anchorlock/>
          <center style="color:${colors.buttonText};font-family:Arial,sans-serif;font-size:15px;font-weight:bold;">${safeLabel}</center>
        </v:roundrect>
        <![endif]-->
        <!--[if !mso]><!-->
        <a href="${safeUrl}" style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:15px;line-height:1;font-weight:700;color:${colors.buttonText};text-decoration:none;border-radius:14px;">${safeLabel}</a>
        <!--<![endif]-->
      </td>
    </tr>
  </table>`;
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
