import { useSyncExternalStore } from 'react';
import type { Dict, Vars } from './types';
import esApp from './es/app';
import esHome from './es/home';
import esRewards from './es/rewards';
import esGame from './es/game';
import esProfile from './es/profile';
import esRoom from './es/room';
import esShared from './es/shared';
import esCommon from './es/common';
import ptApp from './pt/app';
import ptHome from './pt/home';
import ptRewards from './pt/rewards';
import ptGame from './pt/game';
import ptProfile from './pt/profile';
import ptRoom from './pt/room';
import ptShared from './pt/shared';
import ptCommon from './pt/common';
import hiApp from './hi/app';
import hiHome from './hi/home';
import hiRewards from './hi/rewards';
import hiGame from './hi/game';
import hiProfile from './hi/profile';
import hiRoom from './hi/room';
import hiShared from './hi/shared';
import hiCommon from './hi/common';

export type { Dict, Vars };

export type Lang = 'en' | 'es' | 'pt' | 'hi';

/** Languages in the picker. Each name is written in its own language. */
export const LANGUAGES: { code: Lang; label: string; htmlLang: string }[] = [
  { code: 'en', label: 'English', htmlLang: 'en' },
  { code: 'es', label: 'Español', htmlLang: 'es' },
  { code: 'pt', label: 'Português (Brasil)', htmlLang: 'pt-BR' },
  { code: 'hi', label: 'हिन्दी', htmlLang: 'hi' }
];

/** Terms used on many screens. They are merged last, so these win on conflicts. */
export const DICTS: Record<Exclude<Lang, 'en'>, Dict> = {
  es: {
    ...esShared,
    ...esApp,
    ...esHome,
    ...esRewards,
    ...esGame,
    ...esProfile,
    ...esRoom,
    ...esCommon
  },
  pt: {
    ...ptShared,
    ...ptApp,
    ...ptHome,
    ...ptRewards,
    ...ptGame,
    ...ptProfile,
    ...ptRoom,
    ...ptCommon
  },
  hi: {
    ...hiShared,
    ...hiApp,
    ...hiHome,
    ...hiRewards,
    ...hiGame,
    ...hiProfile,
    ...hiRoom,
    ...hiCommon
  }
};

const STORAGE_KEY = 'ludo_royale_lang';
const listeners = new Set<() => void>();

function isLang(value: unknown): value is Lang {
  return value === 'en' || value === 'es' || value === 'pt' || value === 'hi';
}

function htmlLangFor(lang: Lang): string {
  return LANGUAGES.find((item) => item.code === lang)?.htmlLang ?? 'en';
}

/** Locale for dates and numbers in the chosen language. */
export function localeFor(lang: Lang): string {
  return lang === 'es' ? 'es-419' : lang === 'pt' ? 'pt-BR' : lang === 'hi' ? 'hi-IN' : 'en-US';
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
      const lower = String(raw).toLowerCase();
      if (lower.startsWith('es')) return 'es';
      if (lower.startsWith('pt')) return 'pt';
      if (lower.startsWith('hi')) return 'hi';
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
