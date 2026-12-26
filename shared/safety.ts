/**
 * Shared text safety for display names and table chat.
 * The server is authoritative; the client uses the same checks for instant feedback.
 */

const LEET_MAP: Record<string, string> = {
  '0': 'o',
  '1': 'i',
  '2': 'z',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '6': 'g',
  '7': 't',
  '8': 'b',
  '9': 'g',
  '@': 'a',
  $: 's',
  '!': 'i',
  '|': 'i'
};

/** Exact word matches (after leet and repeated-letter cleanup). */
const BAD_WORDS = new Set<string>([
  'ass', 'asses', 'arse', 'arsehole', 'asshat', 'asshole', 'assholes', 'asswipe',
  'bastard', 'bastards',
  'bitch', 'bitches', 'bitchy', 'bitching', 'blowjob', 'blowjobs', 'bollocks', 'boner', 'boob', 'boobs', 'bullshit',
  'chink', 'chinks', 'cock', 'cocks', 'cocksucker', 'cockhead', 'coon', 'coons', 'cum', 'cumming', 'cumshot', 'cunt', 'cunts',
  'dick', 'dicks', 'dickhead', 'dickheads', 'dildo', 'douche', 'douchebag', 'dyke', 'dykes',
  'fag', 'fags', 'faggot', 'faggots', 'faggy', 'fuck', 'fucked', 'fucker', 'fuckers', 'fuckface', 'fuckhead', 'fucking', 'fuckoff', 'fuckyou',
  'hentai', 'hitler', 'horseshit',
  'jizz', 'kike', 'kikes', 'killyourself', 'kms', 'kys',
  'motherfuck', 'motherfucker', 'motherfuckers', 'motherfucking',
  'nazi', 'nazis', 'nigga', 'niggas', 'nigger', 'niggers', 'niglet', 'nudes',
  'pedo', 'pedophile', 'pedophiles', 'pedophilia', 'pedos', 'piss', 'pissed', 'pisses', 'pissing', 'porn', 'porno', 'pornography', 'prick', 'pricks', 'pussy', 'pussies',
  'rape', 'raped', 'raper', 'rapers', 'rapes', 'raping', 'rapist', 'rapists', 'retard', 'retardation', 'retarded', 'retards',
  'shemale', 'shemales', 'shit', 'shitface', 'shithead', 'shits', 'shitting', 'shitty', 'slut', 'sluts', 'slutty', 'spic', 'spick', 'spics',
  'tits', 'titties', 'tranny', 'trannies', 'twat', 'twats', 'wank', 'wanker', 'wankers', 'wetback', 'whore', 'whores', 'whoring'
]);

/** Productive stems: any word that starts with one of these is blocked. */
const BAD_PREFIXES = [
  'asshat', 'asshole', 'bastard', 'bitch', 'bollocks', 'cunt', 'douche', 'dumbass', 'faggot', 'fuck',
  'jackass', 'killyourself', 'motherfuck', 'nazi', 'nigga', 'nigger', 'pedo', 'piss', 'porn', 'pussy',
  'retard', 'shit', 'slut', 'twat', 'wanker', 'whore'
];

const BAD_PHRASES: string[][] = [['kill', 'yourself']];

/** Terms checked with punctuation between letters, e.g. "f*ck" or "s.h.i.t". */
const STRONG_TERMS = [
  'fuck', 'motherfuck', 'shit', 'bitch', 'cunt', 'asshole', 'nigger', 'nigga', 'faggot',
  'whore', 'slut', 'retard', 'bastard', 'pussy', 'dickhead', 'killyourself'
];

const WILDCARD_PATTERNS = STRONG_TERMS.map(
  (term) => new RegExp(term.split('').join('[^a-z0-9\\s]*'))
);

/** Common forms where an asterisk replaces a letter, e.g. "f*ck", "sh*t" or "a**hole". */
const CENSORED_FORMS = new Set<string>([
  'ahole', 'btch', 'btchs', 'cnt', 'dck', 'dckhead', 'fcked', 'fckd', 'fcking', 'fckn', 'fcks', 'fck',
  'fggot', 'fking', 'fuk', 'mtherfuck', 'ngger', 'pssy', 'rtard', 'sht', 'shyt', 'slt', 'slts', 'whre'
]);

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/;
const HANDLE_RE = /(^|[^a-z0-9])@[a-z0-9_.-]{2,}/;
const URL_RE = /\b(?:https?:\/\/|www\.)\S+/;
const DOMAIN_RE =
  /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|io|gg|me|xyz|link|app|site|online|shop|store|info|biz|tv|uk|de|ru|in|co|us|ca|au|fr|es|it|nl|br|mx|club|top|live|life|world|pro)\b/;
const OBFUSCATED_EMAIL_RE =
  /[a-z0-9._%+-]+\s*(?:\(\s*at\s*\)|\[\s*at\s*\]|\{\s*at\s*\}|\bat\b)\s*(?:gmail|yahoo|hotmail|outlook|icloud|protonmail|proton|aol|gmx|zoho|mail)\b/;
const OBFUSCATED_DOMAIN_RE =
  /\b[a-z0-9-]+\s*(?:\(\s*dot\s*\)|\[\s*dot\s*\]|\{\s*dot\s*\}|\bdot\b)\s*(?:com|net|org|io|gg|me|co|uk|us|app|link|xyz|site|online|shop)\b/;
const PLATFORM_RE =
  /\b(?:whatsapp|telegram|snapchat|discord|instagram|insta|tiktok|twitter|facebook|onlyfans|wechat|skype|viber|kik|gmail|yahoo|hotmail|icloud|protonmail)\b/;
const CONTACT_PHRASE_RE = new RegExp(
  [
    '\\b(?:call|text|ring|dm|pm|message|inbox|email|mail|contact|reach)\\s+me\\b',
    '\\b(?:my|the)\\s+(?:number|phone|email|e-mail|mail|snap|insta|ig|discord|whatsapp|telegram|twitter|tiktok|facebook|fb|socials?|contact)\\b',
    '\\bphone\\s+number\\b',
    '\\badd\\s+me\\s+(?:on|at)\\b',
    '\\bhit\\s+me\\s+up\\b',
    '\\bsnap\\s+me\\b',
    '\\bsocial\\s+media\\b'
  ].join('|')
);

export type TextCheck = { ok: true; text: string } | { ok: false; error: string };

function stripInvisible(raw: string): string {
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, '');
}

function normalizeForProfanity(raw: string): string {
  const ascii = raw.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let out = '';
  for (const ch of ascii) out += LEET_MAP[ch] ?? ch;
  return out;
}

function wordsFor(normalized: string): string[] {
  const tokens = normalized.match(/[a-z]+/g) ?? [];
  const words: string[] = [];
  let singles = '';
  for (const token of tokens) {
    if (token.length === 1) {
      singles += token;
      continue;
    }
    if (singles) {
      words.push(singles);
      singles = '';
    }
    words.push(token);
  }
  if (singles) words.push(singles);
  return words;
}

function isBadWord(word: string): boolean {
  const variants = [word, word.replace(/(.)\1+/g, '$1')];
  for (const variant of variants) {
    if (BAD_WORDS.has(variant)) return true;
    if (BAD_PREFIXES.some((prefix) => variant.startsWith(prefix))) return true;
  }
  return false;
}

/** True when the text contains an offensive word, including leet, stretched or spaced-out forms. */
export function hasOffensiveLanguage(raw: string): boolean {
  const normalized = normalizeForProfanity(stripInvisible(raw));
  if (WILDCARD_PATTERNS.some((pattern) => pattern.test(normalized))) return true;

  for (const token of normalized.match(/[a-z*]+/g) ?? []) {
    if (!token.includes('*')) continue;
    const skeleton = token.replace(/\*/g, '');
    if (skeleton.length < 3) continue;
    if (
      CENSORED_FORMS.has(skeleton) ||
      BAD_WORDS.has(skeleton) ||
      BAD_PREFIXES.some((prefix) => skeleton.startsWith(prefix))
    ) {
      return true;
    }
  }

  const words = wordsFor(normalized);
  for (const word of words) {
    if (isBadWord(word)) return true;
  }
  for (const phrase of BAD_PHRASES) {
    for (let i = 0; i + phrase.length <= words.length; i += 1) {
      if (phrase.every((part, offset) => words[i + offset] === part)) return true;
    }
  }
  return false;
}

function hasPhoneNumber(text: string): boolean {
  const pattern = /\+?\(?\d[\d\s().-]{5,}\d/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    const raw = match[0].trim();
    if (/^(?:19|20)\d{2}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(raw)) continue;
    const digits = raw.replace(/\D/g, '');
    if (digits.length >= 7 && digits.length <= 16) return true;
  }
  return false;
}

/** True when the text tries to share an email, phone number, link, social handle or contact request. */
export function containsContactInfo(raw: string): boolean {
  const text = stripInvisible(raw).normalize('NFKC').toLowerCase();
  return (
    EMAIL_RE.test(text) ||
    HANDLE_RE.test(text) ||
    URL_RE.test(text) ||
    DOMAIN_RE.test(text) ||
    OBFUSCATED_EMAIL_RE.test(text) ||
    OBFUSCATED_DOMAIN_RE.test(text) ||
    PLATFORM_RE.test(text) ||
    CONTACT_PHRASE_RE.test(text) ||
    hasPhoneNumber(text)
  );
}

/** Validate a player-chosen display name. */
export function validateDisplayName(raw: string): TextCheck {
  const name = raw.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\ufeff]/g, '').replace(/\s+/g, ' ').trim();
  if (!/^[A-Za-z0-9 _.'-]{2,16}$/.test(name)) {
    return { ok: false, error: 'Use 2–16 letters, numbers, spaces or simple punctuation.' };
  }
  if (hasOffensiveLanguage(name)) {
    return { ok: false, error: 'Choose a display name without offensive words.' };
  }
  if (containsContactInfo(name)) {
    return { ok: false, error: 'Do not use contact details or links in your display name.' };
  }
  return { ok: true, text: name };
}

/** Validate free text chat or a quick phrase. */
export function validateChatText(raw: string, kind: 'text' | 'phrase' = 'text'): TextCheck {
  let text = stripInvisible(raw).replace(/\s+/g, ' ').trim();
  const max = kind === 'phrase' ? 60 : 140;
  if (text.length > max) text = text.slice(0, max).trim();
  if (!text) return { ok: false, error: 'Write a message first.' };
  if (hasOffensiveLanguage(text)) {
    return { ok: false, error: 'Please keep chat friendly. Offensive words are not allowed.' };
  }
  if (containsContactInfo(text)) {
    return {
      ok: false,
      error: 'Do not share contact details in chat (email, phone, social handles or links).'
    };
  }
  return { ok: true, text };
}

/** Mask offensive words, used for internal moderation report reasons. */
export function maskProfanity(raw: string): string {
  let out = raw;
  const words = [...BAD_WORDS].filter((word) => word.length >= 3).sort((a, b) => b.length - a.length);
  for (const word of words) {
    out = out.replace(new RegExp(`\\b${word}\\b`, 'gi'), (match) => '*'.repeat(match.length));
  }
  return out;
}
