import { useSyncExternalStore } from 'react';
import type { Dict, Vars } from './types';
import es from './es';
import fr from './fr';
import pt from './pt';
import hi from './hi';
import bn from './bn';
import mr from './mr';
import te from './te';
import ta from './ta';
import gu from './gu';
import kn from './kn';
import ml from './ml';
import pa from './pa';
import { PASSWORD_RESET_DICTS } from './passwordReset';
import { EMAIL_VERIFICATION_DICTS } from './emailVerification';
import { ONLINE_DICTS } from './online';

export type { Dict, Vars };

export type Lang =
  | 'en'
  | 'es'
  | 'pt'
  | 'hi'
  | 'bn'
  | 'mr'
  | 'te'
  | 'ta'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'pa'
  | 'fr';

/** Languages in the picker. Each name is written in its own language. */
export const LANGUAGES: { code: Lang; label: string; htmlLang: string }[] = [
  { code: 'en', label: 'English', htmlLang: 'en' },
  { code: 'es', label: 'Español', htmlLang: 'es' },
  { code: 'fr', label: 'Français', htmlLang: 'fr' },
  { code: 'pt', label: 'Português (Brasil)', htmlLang: 'pt-BR' },
  { code: 'hi', label: 'हिन्दी', htmlLang: 'hi' },
  { code: 'bn', label: 'বাংলা', htmlLang: 'bn' },
  { code: 'mr', label: 'मराठी', htmlLang: 'mr' },
  { code: 'te', label: 'తెలుగు', htmlLang: 'te' },
  { code: 'ta', label: 'தமிழ்', htmlLang: 'ta' },
  { code: 'gu', label: 'ગુજરાતી', htmlLang: 'gu' },
  { code: 'kn', label: 'ಕನ್ನಡ', htmlLang: 'kn' },
  { code: 'ml', label: 'മലയാളം', htmlLang: 'ml' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ', htmlLang: 'pa' }
];

/** One merged dictionary per language. English is the key itself. */
export const DICTS: Record<Exclude<Lang, 'en'>, Dict> = {
  es: { ...es, ...PASSWORD_RESET_DICTS.es, ...EMAIL_VERIFICATION_DICTS.es, ...ONLINE_DICTS.es },
  fr: { ...fr, ...PASSWORD_RESET_DICTS.fr, ...EMAIL_VERIFICATION_DICTS.fr, ...ONLINE_DICTS.fr },
  pt: { ...pt, ...PASSWORD_RESET_DICTS.pt, ...EMAIL_VERIFICATION_DICTS.pt, ...ONLINE_DICTS.pt },
  hi: { ...hi, ...PASSWORD_RESET_DICTS.hi, ...EMAIL_VERIFICATION_DICTS.hi, ...ONLINE_DICTS.hi },
  bn: { ...bn, ...PASSWORD_RESET_DICTS.bn, ...EMAIL_VERIFICATION_DICTS.bn, ...ONLINE_DICTS.bn },
  mr: { ...mr, ...PASSWORD_RESET_DICTS.mr, ...EMAIL_VERIFICATION_DICTS.mr, ...ONLINE_DICTS.mr },
  te: { ...te, ...PASSWORD_RESET_DICTS.te, ...EMAIL_VERIFICATION_DICTS.te, ...ONLINE_DICTS.te },
  ta: { ...ta, ...PASSWORD_RESET_DICTS.ta, ...EMAIL_VERIFICATION_DICTS.ta, ...ONLINE_DICTS.ta },
  gu: { ...gu, ...PASSWORD_RESET_DICTS.gu, ...EMAIL_VERIFICATION_DICTS.gu, ...ONLINE_DICTS.gu },
  kn: { ...kn, ...PASSWORD_RESET_DICTS.kn, ...EMAIL_VERIFICATION_DICTS.kn, ...ONLINE_DICTS.kn },
  ml: { ...ml, ...PASSWORD_RESET_DICTS.ml, ...EMAIL_VERIFICATION_DICTS.ml, ...ONLINE_DICTS.ml },
  pa: { ...pa, ...PASSWORD_RESET_DICTS.pa, ...EMAIL_VERIFICATION_DICTS.pa, ...ONLINE_DICTS.pa }
};

const STORAGE_KEY = 'ludo_royale_lang';
const listeners = new Set<() => void>();

function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && LANGUAGES.some((item) => item.code === value);
}

function htmlLangFor(lang: Lang): string {
  return LANGUAGES.find((item) => item.code === lang)?.htmlLang ?? 'en';
}

/** Locale for dates and numbers in the chosen language. */
export function localeFor(lang: Lang): string {
  const locales: Record<Lang, string> = {
    en: 'en-US',
    es: 'es-419',
    fr: 'fr-FR',
    pt: 'pt-BR',
    hi: 'hi-IN',
    bn: 'bn-IN',
    mr: 'mr-IN',
    te: 'te-IN',
    ta: 'ta-IN',
    gu: 'gu-IN',
    kn: 'kn-IN',
    ml: 'ml-IN',
    pa: 'pa-IN'
  };
  return locales[lang] ?? 'en-US';
}

/** Saved choice first, then the phone or browser language, then English. */
function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLang(saved)) return saved;
    const candidates =
      typeof navigator !== 'undefined'
        ? [...(navigator.languages ?? []), navigator.language ?? '']
        : [];
    for (const raw of candidates) {
      const base = String(raw).toLowerCase().split(/[-_]/)[0];
      if (isLang(base)) return base;
    }
  } catch {
    // Private mode can block storage.
  }
  return 'en';
}

let currentLang: Lang = detectLang();

function applyDocumentLang(lang: Lang): void {
  try {
    if (typeof document !== 'undefined') document.documentElement.lang = htmlLangFor(lang);
  } catch {
    // No document in tests.
  }
}

applyDocumentLang(currentLang);

export function getLang(): Lang {
  return currentLang;
}

/** Change the language for this device and tell every screen to redraw. */
export function setLang(lang: Lang): void {
  if (!isLang(lang)) return;
  const changed = lang !== currentLang;
  currentLang = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Private mode can block storage. The choice still holds for this session.
  }
  applyDocumentLang(lang);
  if (changed) {
    for (const listener of listeners) listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match
  );
}

/** One dynamic message the server builds, matched back to a dictionary template. */
type ServerRule = {
  pattern: RegExp;
  key: string;
  /** Capture group names, in order. */
  vars: string[];
  /** Placeholders whose value is English text (a table or item name, or another server message). */
  translate?: string[];
};

/**
 * The server fills in some error text itself (for example
 * "Reach level 2 to play at the Flamingo."). Match those English sentences
 * and show the dictionary template in the chosen language.
 */
const SERVER_RULES: ServerRule[] = [
  {
    pattern: /^(.+) Your entry stayed in the pot\.$/,
    key: '{message} Your entry stayed in the pot.',
    vars: ['message'],
    translate: ['message']
  },
  {
    pattern: /^You timed out (\d+) times and a bot took over your seat\.$/,
    key: 'You timed out {count} times and a bot took over your seat.',
    vars: ['count']
  },
  {
    pattern: /^Reach level (\d+) to play at the (.+)\.$/,
    key: 'Reach level {level} to play at the {tier}.',
    vars: ['level', 'tier'],
    translate: ['tier']
  },
  {
    pattern: /^Reach level (\d+) to unlock (.+)\.$/,
    key: 'Reach level {level} to unlock {item}.',
    vars: ['level', 'item'],
    translate: ['item']
  },
  {
    pattern: /^Not enough chips\. This emoji costs (\d+) chips\.$/,
    key: 'Not enough chips. This emoji costs {cost} chips.',
    vars: ['cost']
  },
  {
    pattern: /^This email uses (Google|Microsoft) sign-in\. Continue with \1 instead\.$/,
    key: 'This email uses {provider} sign-in. Continue with {provider} instead.',
    vars: ['provider']
  },
  {
    pattern: /^Your account is suspended until (.+) UTC\. Reason: (.+)$/,
    key: 'Your account is suspended until {until} UTC. Reason: {reason}',
    vars: ['until', 'reason']
  },
  {
    pattern: /^Your account is suspended until (.+) UTC\.$/,
    key: 'Your account is suspended until {until} UTC.',
    vars: ['until']
  },
  {
    pattern: /^(.+): (Your account is suspended until .+)$/,
    key: '{name}: {message}',
    vars: ['name', 'message'],
    translate: ['message']
  },
  {
    pattern: /^(.+) is no longer available\.$/,
    key: '{name} is no longer available.',
    vars: ['name']
  },
  {
    pattern: /^(.+) is reconnecting\. Wait for them or try again shortly\.$/,
    key: '{name} is reconnecting. Wait for them or try again shortly.',
    vars: ['name']
  },
  {
    pattern: /^(.+) is already in another game\.$/,
    key: '{name} is already in another game.',
    vars: ['name']
  },
  {
    pattern: /^(.+) timed out \((\d+)\/(\d+)\)\. Next timeout removes them\.$/,
    key: '{name} timed out ({count}/{max}). Next timeout removes them.',
    vars: ['name', 'count', 'max']
  },
  {
    pattern: /^(.+) timed out \((\d+)\/(\d+)\)\.$/,
    key: '{name} timed out ({count}/{max}).',
    vars: ['name', 'count', 'max']
  },
  {
    pattern: /^(.+) is out of counters\.$/,
    key: '{name} is out of counters.',
    vars: ['name']
  },
  {
    pattern: /^(.+) has no counters left on the board\.$/,
    key: '{name} has no counters left on the board.',
    vars: ['name']
  },
  {
    pattern: /^(.+) finished first! The game plays on for second place\.$/,
    key: '{name} finished first! The game plays on for second place.',
    vars: ['name']
  },
  {
    pattern: /^(.+) finished first — play on for second place\.$/,
    key: '{name} finished first — play on for second place.',
    vars: ['name']
  },
  {
    pattern: /^(.+) wins with (\d+) counters home!$/,
    key: '{name} wins with {count} counters home!',
    vars: ['name', 'count']
  },
  {
    pattern: /^(.+) takes first place!$/,
    key: '{name} takes first place!',
    vars: ['name']
  },
  {
    pattern: /^(.+) left the table with no counters on the board\.$/,
    key: '{name} left the table with no counters on the board.',
    vars: ['name']
  },
  {
    pattern: /^(.+) left the table with first place\.$/,
    key: '{name} left the table with first place.',
    vars: ['name']
  },
  {
    pattern: /^(.+) disconnected\. Their seat is held for (\d+)s so they can rejoin\.$/,
    key: '{name} disconnected. Their seat is held for {seconds}s so they can rejoin.',
    vars: ['name', 'seconds']
  },
  {
    pattern: /^(.+) is back at the table\.$/,
    key: '{name} is back at the table.',
    vars: ['name']
  },
  {
    pattern: /^(.+) was removed after (\d+) timeouts\. A bot takes over\.$/,
    key: '{name} was removed after {count} timeouts. A bot takes over.',
    vars: ['name', 'count']
  },
  {
    pattern: /^(.+) stayed offline\. A bot takes over their seat\.$/,
    key: '{name} stayed offline. A bot takes over their seat.',
    vars: ['name']
  },
  {
    pattern: /^(.+) left\. A bot takes over\.$/,
    key: '{name} left. A bot takes over.',
    vars: ['name']
  }
];

/** Translate a server-built English message with the chosen language template, or return null. */
function translateServerText(lang: Exclude<Lang, 'en'>, text: string): string | null {
  for (const rule of SERVER_RULES) {
    const match = rule.pattern.exec(text);
    if (!match) continue;
    const vars: Vars = {};
    rule.vars.forEach((name, index) => {
      const value = match[index + 1] ?? '';
      vars[name] = rule.translate?.includes(name) ? translate(lang, value) : value;
    });
    return interpolate(DICTS[lang][rule.key] || rule.key, vars);
  }
  return null;
}

/** Translate one English key into the chosen language. Unknown keys stay in English. */
export function translate(lang: Lang, key: string, vars?: Vars): string {
  const dict = lang === 'en' ? undefined : DICTS[lang];
  const found = dict && Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : '';
  if (found) return interpolate(found, vars);
  if (lang !== 'en' && !vars) {
    const serverText = translateServerText(lang, key);
    if (serverText !== null) return serverText;
  }
  return interpolate(key, vars);
}

/** Translate into the current language. Works in helpers too, outside components. */
export function t(key: string, vars?: Vars): string {
  return translate(currentLang, key, vars);
}

/** Component hook. Redraws the component when the player changes the language. */
export function useI18n(): {
  lang: Lang;
  t: (key: string, vars?: Vars) => string;
  setLang: (lang: Lang) => void;
} {
  const lang = useSyncExternalStore(subscribe, getLang, getLang);
  return { lang, t, setLang };
}
