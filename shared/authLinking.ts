/** Data needed to decide if a verified Google or Microsoft sign-in may attach
 *  to an existing profile that uses the same email address. */
export interface LinkCandidate {
  passwordHash?: string | null;
  googleSub?: string | null;
  microsoftSub?: string | null;
}

export type VerifiedEmailLinkDecision = 'link' | 'password_conflict' | 'provider_conflict';

/**
 * Decide whether a verified provider identity can auto-link to an existing
 * profile found by email. Email + password addresses are not verified yet, so
 * a provider must never merge into one of those accounts. A provider also must
 * not replace a different subject already linked for the same provider.
 */
export function verifiedEmailLinkDecision(
  candidate: LinkCandidate,
  provider: 'google' | 'microsoft',
  sub: string
): VerifiedEmailLinkDecision {
  if (candidate.passwordHash) return 'password_conflict';
  const linkedSub = provider === 'google' ? candidate.googleSub : candidate.microsoftSub;
  if (linkedSub && linkedSub !== sub) return 'provider_conflict';
  return 'link';
}
