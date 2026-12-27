/**
 * Transactional email sender.
 *
 * Uses Resend's HTTPS API with fetch, so the project needs no extra package.
 * Email turns on when RESEND_API_KEY and EMAIL_FROM are both set.
 * EMAIL_API_URL can point at a local capture server in tests.
 */

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailBranding {
  /** Public https URL for the logo slot in the email header. Empty when unset. */
  logoUrl: string;
  /** Public https URL for the hero image slot above the heading. Empty when unset. */
  heroImageUrl: string;
  /** Optional company name and address line in the email footer. */
  footerLine: string;
}

const RESEND_API_KEY = (process.env.RESEND_API_KEY ?? '').trim();
const EMAIL_FROM = (process.env.EMAIL_FROM ?? '').trim();
const EMAIL_REPLY_TO = (process.env.EMAIL_REPLY_TO ?? '').trim();
const EMAIL_API_URL = (process.env.EMAIL_API_URL ?? '').trim() || 'https://api.resend.com/emails';

/** Keep only public https image links. Anything else leaves the slot empty. */
function httpsUrl(raw: string | undefined): string {
  const value = (raw ?? '').trim();
  if (!value) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return '';
    return url.toString();
  } catch {
    return '';
  }
}

/** True when both the Resend API key and a sender address are set. */
export const EMAIL_ENABLED = Boolean(RESEND_API_KEY && EMAIL_FROM);

/** Logo, hero image and footer slots shared by email templates. */
export const EMAIL_BRANDING: EmailBranding = {
  logoUrl: httpsUrl(process.env.EMAIL_LOGO_URL),
  heroImageUrl: httpsUrl(process.env.EMAIL_HERO_IMAGE_URL),
  footerLine: (process.env.EMAIL_FOOTER_LINE ?? '').trim().slice(0, 200)
};

export async function sendEmail(
  message: EmailMessage
): Promise<{ ok: boolean; status?: number; error?: string }> {
  if (!EMAIL_ENABLED) return { ok: false, error: 'not_configured' };
  try {
    const response = await fetch(EMAIL_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'User-Agent': 'LudoRoyale/1.0'
      },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        ...(EMAIL_REPLY_TO ? { reply_to: EMAIL_REPLY_TO } : {})
      }),
      signal: AbortSignal.timeout(10_000)
    });
    if (!response.ok) {
      return { ok: false, status: response.status, error: 'provider_error' };
    }
    return { ok: true, status: response.status };
  } catch (error) {
    const timedOut = error instanceof Error && error.name === 'TimeoutError';
    return { ok: false, error: timedOut ? 'timeout' : 'network_error' };
  }
}
