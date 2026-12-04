import { CampaignContent, CampaignLink } from '../interfaces/campaign-content.interface';
import { BrandColors, GHG_BRAND } from './brand';

const FONT = "Arial, Helvetica, 'Segoe UI', sans-serif";
const FIRSTNAME_TOKEN = '{{firstname}}';
const RADIUS = GHG_BRAND.radius;

/**
 * Table-based HTML for Gmail, Outlook, and Apple Mail. CSS is inlined. Layout
 * follows the Foodorq reference: brand header, checklist, savings panel, filled
 * and outline buttons. It does not use flex, grid, or JavaScript.
 * Web fonts and remote images are omitted. The header is the GH Generation
 * mark and wordmark on the Foodorq forest band.
 *
 * Light colors are inlined (and set with bgcolor) so Outlook desktop and any
 * client that ignores color-scheme stay readable. Dark colors are applied with
 * prefers-color-scheme for Apple Mail, iOS Mail, and supporting Gmail clients,
 * plus [data-ogsc]/[data-ogsb] for Outlook.com.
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
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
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
    :root { color-scheme: light dark; supported-color-schemes: light dark; }
    body, table, td, p, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-collapse: collapse; }
    img { border: 0; outline: none; text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; background-color: ${colors.background}; }
    .outline, .outline-fg { border-radius: ${RADIUS} !important; }
    @media only screen and (max-width: 620px) {
      .container { width: 100% !important; }
      .px { padding-left: 20px !important; padding-right: 20px !important; }
    }
    ${schemeOverrides(GHG_BRAND.darkColors)}
  </style>
</head>
<body class="bg" bgcolor="${colors.background}" style="margin:0;padding:0;background-color:${colors.background};font-family:${FONT};color:${colors.body};">
  <div class="preheader" style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${colors.background};opacity:0;">
    ${fill(content.preheader, firstname)}
  </div>
  <table role="presentation" class="bg" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${colors.background}" style="background-color:${colors.background};">
    <tr>
      <td class="outer bg" align="center" bgcolor="${colors.background}" style="background-color:${colors.background};padding:32px 12px;">
        <!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->
        <table role="presentation" class="container bg" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="${colors.background}" style="width:600px;max-width:600px;background-color:${colors.background};border-radius:${RADIUS};">
          <tr>
            <td class="px hero" bgcolor="${colors.hero}" style="background-color:${colors.hero};padding:28px 36px;border-radius:${RADIUS} ${RADIUS} 0 0;">
              ${renderBrandLockup()}
            </td>
          </tr>
          <tr>
            <td class="px card copy" bgcolor="${colors.card}" style="background-color:${colors.card};padding:32px 36px 8px;font-family:${FONT};font-size:15px;line-height:1.7;color:${colors.body};">
              <p class="copy" style="margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:1.7;color:${colors.body};">${fill(content.greeting, firstname)}</p>
              ${renderParagraphs(content.intro, firstname)}
              <h2 class="fg" style="margin:28px 0 12px;font-family:${FONT};font-size:22px;line-height:1.3;font-weight:700;color:${colors.foreground};">${fill(content.capabilitiesHeading, firstname)}</h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:${FONT};font-size:15px;line-height:1.6;">
                ${renderCapabilities(content, firstname)}
              </table>
              <h2 class="fg" style="margin:30px 0 12px;font-family:${FONT};font-size:22px;line-height:1.3;font-weight:700;color:${colors.foreground};">${fill(content.savingsHeading, firstname)}</h2>
              <p class="copy" style="margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:1.7;color:${colors.body};">${fill(content.savingsIntro, firstname)}</p>
              ${renderSavings(content, firstname)}
              <h2 class="fg" style="margin:28px 0 12px;font-family:${FONT};font-size:22px;line-height:1.3;font-weight:700;color:${colors.foreground};">${fill(content.closingHeading, firstname)}</h2>
              ${renderParagraphs(content.closing, firstname)}
            </td>
          </tr>
          <tr>
            <td class="px card" bgcolor="${colors.card}" style="background-color:${colors.card};padding:8px 36px 4px;">
              ${renderLinks(content.links)}
            </td>
          </tr>
          <tr>
            <td class="px card copy" bgcolor="${colors.card}" style="background-color:${colors.card};padding:18px 36px 32px;">
              <p class="copy" style="margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:1.7;color:${colors.body};">${fill(content.closingLine, firstname)}</p>
              <p class="copy" style="margin:0;font-family:${FONT};font-size:15px;line-height:1.6;color:${colors.body};">${fill(content.signoff, firstname)}<br><strong class="fg" style="color:${colors.foreground};">${fill(content.signature, firstname)}</strong></p>
            </td>
          </tr>
          <tr>
            <td class="muted" align="center" bgcolor="${colors.muted}" style="background-color:${colors.muted};padding:24px 20px;border-radius:0 0 ${RADIUS} ${RADIUS};font-family:${FONT};font-size:13px;line-height:1.7;color:${colors.mutedForeground};">
              <p class="fg" style="margin:0;font-family:${FONT};font-size:14px;line-height:1.4;font-weight:700;letter-spacing:0.4px;color:${colors.foreground};">${escapeHtml(GHG_BRAND.wordmark)}</p>
              <p class="muted-fg" style="margin:4px 0 0;font-family:${FONT};font-size:12px;line-height:1.4;color:${colors.mutedForeground};">${escapeHtml(GHG_BRAND.tagline)}</p>
              <p class="fg" style="margin:14px 0 0;font-family:${FONT};font-size:13px;line-height:1.7;color:${colors.foreground};"><strong>${fill(content.signature, firstname)}</strong> &nbsp;|&nbsp; <strong>${fill(content.productName, firstname)}</strong></p>
              <p class="muted-fg" style="margin:6px 0 0;font-family:${FONT};font-size:13px;line-height:1.7;">${renderFooterLinks(content.footerLinks, firstname)}</p>
              <p class="muted-fg" style="margin:10px 0 0;font-family:${FONT};font-size:13px;line-height:1.6;color:${colors.mutedForeground};">
                <a class="link" href="mailto:${escapeHtml(GHG_BRAND.email)}" style="color:${colors.primary};text-decoration:underline;">${escapeHtml(GHG_BRAND.email)}</a><br>
                <a class="link" href="tel:${escapeHtml(GHG_BRAND.phoneHref)}" style="color:${colors.primary};text-decoration:underline;">${escapeHtml(GHG_BRAND.phoneDisplay)}</a>
              </p>
              <p class="muted-fg" style="margin:12px 0 0;font-family:${FONT};font-size:12px;line-height:1.5;color:${colors.mutedForeground};">&copy; ${year} ${escapeHtml(GHG_BRAND.legalName)}</p>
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
    GHG_BRAND.wordmark,
    GHG_BRAND.tagline,
    '',
    fillText(content.greeting, firstname),
    '',
    content.intro.map((paragraph) => fillText(paragraph, firstname)).join('\n\n'),
    '',
    fillText(content.capabilitiesHeading, firstname),
    '',
    capabilities,
    '',
    fillText(content.savingsHeading, firstname),
    fillText(content.savingsIntro, firstname),
    '',
    savings,
    '',
    `${fillText(content.savingsHighlight, firstname)} ${fillText(content.savingsNote, firstname)}`,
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

function schemeOverrides(colors: BrandColors): string {
  const declarations: ReadonlyArray<readonly [string, string]> = [
    ['.bg', `background-color:${colors.background} !important;color:${colors.body} !important;`],
    ['.card', `background-color:${colors.card} !important;`],
    ['.fg', `color:${colors.foreground} !important;`],
    ['.copy', `color:${colors.body} !important;`],
    ['.muted', `background-color:${colors.muted} !important;`],
    ['.panel', `background-color:${colors.panel} !important;`],
    ['.muted-fg', `color:${colors.mutedForeground} !important;`],
    ['.line', `border-color:${colors.border} !important;`],
    ['.hero', `background-color:${colors.hero} !important;`],
    ['.hero-fg', `color:${colors.heroText} !important;`],
    ['.hero-muted', `color:${colors.heroMuted} !important;`],
    ['.mark', `background-color:${colors.mark} !important;`],
    ['.mark-fg', `color:${colors.markText} !important;`],
    ['.btn', `background-color:${colors.primary} !important;`],
    ['.btn-fg', `color:${colors.primaryForeground} !important;`],
    [
      '.outline',
      `background-color:${colors.card} !important;border-color:${colors.primary} !important;`,
    ],
    ['.outline-fg', `color:${colors.primary} !important;`],
    ['.link', `color:${colors.primary} !important;`],
    ['.accent', `color:${colors.primary} !important;`],
    ['.preheader', `color:${colors.background} !important;`],
  ];
  const media = declarations.map(([selector, body]) => `${selector}{${body}}`).join('');
  const outlook = declarations
    .map(([selector, body]) => `[data-ogsc] ${selector},[data-ogsb] ${selector}{${body}}`)
    .join('');
  return `@media (prefers-color-scheme: dark){${media}}${outlook}`;
}

function renderBrandLockup(): string {
  const colors = GHG_BRAND.colors;
  const mark = escapeHtml(GHG_BRAND.mark);
  const wordmark = escapeHtml(GHG_BRAND.wordmark);
  const tagline = escapeHtml(GHG_BRAND.tagline);

  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="mark mark-fg" width="40" height="40" align="center" valign="middle" bgcolor="${colors.mark}" style="width:40px;height:40px;background-color:${colors.mark};border-radius:${RADIUS};font-family:${FONT};font-size:14px;line-height:40px;font-weight:700;color:${colors.markText};mso-line-height-rule:exactly;">${mark}</td>
                <td width="12" style="width:12px;font-size:0;line-height:0;">&nbsp;</td>
                <td valign="middle" style="font-family:${FONT};">
                  <p class="hero-fg" style="margin:0;font-family:${FONT};font-size:16px;line-height:1.2;font-weight:700;letter-spacing:0.6px;color:${colors.heroText};">${wordmark}</p>
                  <p class="hero-muted" style="margin:3px 0 0;font-family:${FONT};font-size:12px;line-height:1.3;color:${colors.heroMuted};">${tagline}</p>
                </td>
              </tr>
            </table>`;
}

function renderParagraphs(paragraphs: readonly string[], firstname: string): string {
  const colors = GHG_BRAND.colors;
  return paragraphs
    .map(
      (paragraph) =>
        `<p class="copy" style="margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:1.7;color:${colors.body};">${fill(paragraph, firstname)}</p>`,
    )
    .join('\n');
}

function renderCapabilities(content: CampaignContent, firstname: string): string {
  const colors = GHG_BRAND.colors;
  return content.capabilities
    .map((capability) => {
      return `<tr>
                <td class="accent" width="24" valign="top" style="width:24px;padding:12px 0;font-family:${FONT};font-size:15px;line-height:1.6;font-weight:700;color:${colors.primary};">&#10003;</td>
                <td class="copy line" style="padding:12px 0;border-bottom:1px solid ${colors.border};font-family:${FONT};font-size:15px;line-height:1.6;color:${colors.body};"><strong class="fg" style="color:${colors.foreground};">${fill(capability.title, firstname)}</strong><br>${fill(capability.description, firstname)}</td>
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
                <td class="copy" style="padding:7px 8px 7px 0;font-family:${FONT};font-size:14px;line-height:1.5;color:${colors.body};">${fill(saving.label, firstname)}</td>
                <td class="fg" align="right" style="padding:7px 0;font-family:${FONT};font-size:14px;line-height:1.5;font-weight:700;white-space:nowrap;color:${colors.foreground};">${fill(saving.value, firstname)}</td>
              </tr>`,
    )
    .join('\n');
  const featured = content.savings.find((saving) => saving.featured);
  const featuredBlock = featured
    ? `<p class="muted-fg line" style="margin:18px 0 0;border-top:1px solid ${colors.border};padding-top:18px;font-family:${FONT};font-size:12px;line-height:1.5;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:${colors.mutedForeground};">${fill(featured.label, firstname)}</p>
                <p class="fg" style="margin:6px 0 12px;font-family:${FONT};font-size:40px;line-height:1.2;font-weight:700;color:${colors.foreground};">${fill(featured.value, firstname)}</p>`
    : '';

  return `<table role="presentation" class="panel" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${colors.panel}" style="background-color:${colors.panel};border-radius:${RADIUS};">
            <tr>
              <td style="padding:22px;font-family:${FONT};">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  ${rows}
                </table>
                ${featuredBlock}
                <p class="copy" style="margin:0;font-family:${FONT};font-size:15px;line-height:1.6;color:${colors.body};"><strong class="fg" style="color:${colors.foreground};">${fill(content.savingsHighlight, firstname)}</strong> ${fill(content.savingsNote, firstname)}</p>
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
              <td class="btn" align="center" bgcolor="${colors.primary}" style="background-color:${colors.primary};border-radius:${RADIUS};">
                <!--[if mso]>
                <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${safeUrl}" style="height:48px;v-text-anchor:middle;width:528px;" arcsize="${GHG_BRAND.buttonArcSize}" strokecolor="${colors.primary}" fillcolor="${colors.primary}">
                  <w:anchorlock/>
                  <center style="color:${colors.primaryForeground};font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">${safeLabel}</center>
                </v:roundrect>
                <![endif]-->
                <!--[if !mso]><!-->
                <a class="btn btn-fg" href="${safeUrl}" target="_blank" style="display:block;padding:14px 18px;border-radius:${RADIUS};background-color:${colors.primary};font-family:${FONT};font-size:16px;line-height:20px;font-weight:700;color:${colors.primaryForeground};text-align:center;text-decoration:none;">${safeLabel}</a>
                <!--<![endif]-->
              </td>
            </tr>
          </table>`;
}

function renderOutlineButton(label: string, url: string): string {
  const colors = GHG_BRAND.colors;
  const safeLabel = escapeHtml(label);
  const safeUrl = escapeHtml(url);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;border-spacing:0;">
            <tr>
              <td class="outline" align="center" bgcolor="${colors.card}" style="background-color:${colors.card};border-radius:${RADIUS};">
                <!--[if mso]>
                <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${safeUrl}" style="height:48px;v-text-anchor:middle;width:528px;" arcsize="${GHG_BRAND.buttonArcSize}" strokecolor="${colors.primary}" fillcolor="${colors.card}">
                  <w:anchorlock/>
                  <center style="color:${colors.primary};font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">${safeLabel}</center>
                </v:roundrect>
                <![endif]-->
                <!--[if !mso]><!-->
                <a class="outline outline-fg" href="${safeUrl}" target="_blank" style="display:block;padding:13px 18px;border:1px solid ${colors.primary};border-radius:${RADIUS};background-color:${colors.card};font-family:${FONT};font-size:16px;line-height:20px;font-weight:700;color:${colors.primary};text-align:center;text-decoration:none;">${safeLabel}</a>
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
      const anchor = `<a class="link" href="${safeUrl}" target="_blank" style="color:${colors.primary};text-decoration:underline;">${fill(link.label, firstname)}</a>`;
      return index === 0 ? anchor : `&nbsp;&middot;&nbsp;${anchor}`;
    })
    .join('');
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
