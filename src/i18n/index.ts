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
  es,
  fr,
  pt,
  hi,
  bn,
  mr,
  te,
  ta,
  gu,
  kn,
  ml,
  pa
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

/** Translate one English key into the chosen language. Unknown keys stay in English. */
export function translate(lang: Lang, key: string, vars?: Vars): string {
  const dict = lang === 'en' ? undefined : DICTS[lang];
  const found = dict && Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : '';
  return interpolate(found || key, vars);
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
