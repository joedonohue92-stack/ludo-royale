/**
 * Password reset email template.
 *
 * Image and company slots (all optional):
 * - Header logo: pass logoUrl (set EMAIL_LOGO_URL). It fills the logo slot at
 *   the top-left of the card. Without it, a coloured tile with brand initials
 *   fills the same space.
 * - Hero image: pass heroImageUrl (set EMAIL_HERO_IMAGE_URL). It sits above the
 *   heading at the full width of the card.
 * - Footer line: pass footerLine (set EMAIL_FOOTER_LINE), for example the
 *   company name and postal address.
 * When a value is empty, its slot is skipped, so the email never shows a broken
 * image. Colours match the app: deep purple card, gold heading and button.
 */

export interface PasswordResetEmailInput {
  resetUrl: string;
  expiresMinutes: number;
  logoUrl?: string;
  heroImageUrl?: string;
  footerLine?: string;
  supportEmail?: string;
  brandName?: string;
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

const FONT = 'Arial, Helvetica, sans-serif';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'LR';
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

export function renderPasswordResetEmail(input: PasswordResetEmailInput): RenderedEmail {
  const brand = (input.brandName ?? 'Ludo Royale').trim() || 'Ludo Royale';
  const brandHtml = escapeHtml(brand);
  const resetUrl = input.resetUrl.trim();
  const safeUrl = escapeHtml(resetUrl);
  const minutes = Math.max(1, Math.round(input.expiresMinutes));
  const logoUrl = (input.logoUrl ?? '').trim();
  const heroImageUrl = (input.heroImageUrl ?? '').trim();
  const footerLine = (input.footerLine ?? '').trim();
  const supportEmail = (input.supportEmail ?? '').trim();
  const subject = `Reset your ${brand} password`;

  const logoBlock = logoUrl
    ? `<img src="${escapeHtml(logoUrl)}" width="56" height="56" alt="${brandHtml}" style="display:block;width:56px;height:56px;border:0;border-radius:14px;background:#2a0b55;" />`
    : `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr><td width="56" height="56" align="center" valign="middle" style="width:56px;height:56px;border-radius:14px;background:#3a0d78;color:#ffe08f;font-family:${FONT};font-size:20px;font-weight:800;letter-spacing:1px;">${escapeHtml(initials(brand))}</td></tr></table>`;

  const heroBlock = heroImageUrl
    ? `<tr><td style="padding:22px 32px 0 32px;"><img src="${escapeHtml(heroImageUrl)}" width="536" alt="${brandHtml}" style="display:block;width:100%;max-width:536px;height:auto;border:0;border-radius:12px;" /></td></tr>`
    : '';

  const footerExtras = [
    footerLine ? `<br />${escapeHtml(footerLine)}` : '',
    supportEmail
      ? `<br />Need help? Contact <a href="mailto:${escapeHtml(supportEmail)}" style="color:#ffe08f;text-decoration:underline;">${escapeHtml(supportEmail)}</a>.`
      : ''
  ].join('');

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="dark" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#15042c;">
    <div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:#15042c;">Reset your ${brandHtml} password. This link works for ${minutes} minutes.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;background-color:#15042c;">
      <tr>
        <td align="center" style="padding:28px 12px;">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;border-collapse:separate;background-color:#1e083f;border:1px solid #3a1a6e;border-radius:18px;">
            <!-- LOGO SLOT: set EMAIL_LOGO_URL to replace the initials tile with your logo. -->
            <tr>
              <td style="padding:26px 32px 0 32px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
                  <tr>
                    <td width="56" valign="middle" style="width:56px;">${logoBlock}</td>
                    <td valign="middle" style="padding-left:14px;font-family:${FONT};font-size:18px;font-weight:800;letter-spacing:2px;color:#ffe08f;text-transform:uppercase;">${brandHtml}</td>
                  </tr>
                </table>
              </td>
            </tr>
            <!-- HERO IMAGE SLOT: set EMAIL_HERO_IMAGE_URL to add a wide image here. -->
            ${heroBlock}
            <tr>
              <td style="padding:26px 32px 0 32px;font-family:${FONT};">
                <h1 style="margin:0 0 12px 0;font-size:26px;line-height:1.25;color:#fff4d8;">Reset your password</h1>
                <p style="margin:0;font-size:15px;line-height:1.6;color:#dccbf7;">We received a request to reset the password for your ${brandHtml} account. Tap the button below to choose a new password.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 32px 0 32px;">
                <a href="${safeUrl}" style="display:inline-block;padding:14px 26px;border-radius:12px;background-color:#f5c869;color:#2a1a07;font-family:${FONT};font-size:15px;font-weight:800;text-decoration:none;">Reset password</a>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px 0 32px;font-family:${FONT};font-size:13px;line-height:1.6;color:#b094dc;">
                Or copy and paste this link into your browser:<br />
                <a href="${safeUrl}" style="color:#ffe08f;word-break:break-all;">${safeUrl}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 0 32px;font-family:${FONT};font-size:13px;line-height:1.6;color:#dccbf7;">
                This link works for ${minutes} minutes and can be used once. If you did not ask to reset your password, you can ignore this email. Your password will not change.
              </td>
            </tr>
            <tr>
              <td style="padding:24px 32px 28px 32px;">
                <div style="height:1px;line-height:1px;font-size:1px;background-color:#3a1a6e;">&nbsp;</div>
                <p style="margin:14px 0 0 0;font-family:${FONT};font-size:12px;line-height:1.6;color:#9478c4;">You received this email because someone asked to reset the password for a ${brandHtml} account.${footerExtras}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `Reset your ${brand} password`,
    '',
    `We received a request to reset the password for your ${brand} account.`,
    'Open this link to choose a new password:',
    resetUrl,
    '',
    `This link works for ${minutes} minutes and can be used once.`,
    'If you did not ask to reset your password, you can ignore this email. Your password will not change.',
    '',
    ...(footerLine ? [footerLine] : []),
    ...(supportEmail ? [`Need help? Contact ${supportEmail}.`] : []),
    `You received this email because someone asked to reset the password for a ${brand} account.`
  ].join('\n');

  return { subject, html, text };
}
