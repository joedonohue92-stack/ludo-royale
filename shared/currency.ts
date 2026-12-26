/**
 * Local-currency pricing for chip packs.
 * Each market uses fixed, familiar price points in the style of app stores:
 * $0.99 -> £0.99 / €0.99 / ₹99 / ¥150. These are test prices, not live FX.
 */

export interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
  /** Approximate units of this currency for one US dollar. Used only for an unmapped pack price. */
  rate: number;
  decimals: number;
  locale: string;
}

/** US pack prices, in the same order as CHIP_PACKS. */
export const PACK_PRICE_TIERS_USD = [0.99, 1.99, 3.49, 5.99, 12.99, 22.99, 39.99] as const;

export const CURRENCIES: CurrencyInfo[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$', rate: 1, decimals: 2, locale: 'en-US' },
  { code: 'EUR', name: 'Euro', symbol: '€', rate: 0.92, decimals: 2, locale: 'de-DE' },
  { code: 'GBP', name: 'British Pound', symbol: '£', rate: 0.79, decimals: 2, locale: 'en-GB' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$', rate: 1.37, decimals: 2, locale: 'en-US' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', rate: 1.53, decimals: 2, locale: 'en-US' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', rate: 1.66, decimals: 2, locale: 'en-US' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', rate: 0.88, decimals: 2, locale: 'de-CH' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', rate: 10.5, decimals: 0, locale: 'sv-SE' },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', rate: 10.7, decimals: 0, locale: 'nb-NO' },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', rate: 6.9, decimals: 0, locale: 'da-DK' },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł', rate: 4.0, decimals: 2, locale: 'pl-PL' },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺', rate: 34.5, decimals: 2, locale: 'tr-TR' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', rate: 84, decimals: 0, locale: 'en-IN' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', rate: 150, decimals: 0, locale: 'ja-JP' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', rate: 1380, decimals: 0, locale: 'ko-KR' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: 'CN¥', rate: 7.2, decimals: 0, locale: 'zh-CN' },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', rate: 7.8, decimals: 2, locale: 'en-HK' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', rate: 1.34, decimals: 2, locale: 'en-US' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED', rate: 3.67, decimals: 2, locale: 'en-AE' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', rate: 5.2, decimals: 2, locale: 'pt-BR' },
  { code: 'MXN', name: 'Mexican Peso', symbol: 'MX$', rate: 17.5, decimals: 0, locale: 'en-US' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', rate: 18.3, decimals: 2, locale: 'en-ZA' },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', rate: 1600, decimals: 0, locale: 'en-NG' }
];

/** Fixed local price points for each market, in PACK_PRICE_TIERS_USD order. */
const LOCAL_PRICE_POINTS: Record<string, number[]> = {
  USD: [0.99, 1.99, 3.49, 5.99, 12.99, 22.99, 39.99],
  EUR: [0.99, 1.99, 2.99, 5.99, 11.99, 20.99, 36.99],
  GBP: [0.99, 1.99, 2.99, 4.99, 10.99, 18.99, 31.99],
  CAD: [1.49, 2.99, 4.99, 8.99, 17.99, 31.99, 54.99],
  AUD: [1.99, 2.99, 4.99, 8.99, 19.99, 34.99, 59.99],
  NZD: [1.99, 3.49, 5.99, 9.99, 21.99, 37.99, 64.99],
  CHF: [0.99, 1.99, 2.99, 4.99, 10.99, 19.99, 34.99],
  SEK: [11, 21, 39, 65, 139, 249, 429],
  NOK: [11, 21, 39, 65, 139, 249, 439],
  DKK: [7, 15, 29, 45, 99, 169, 299],
  PLN: [4.99, 8.99, 14.99, 24.99, 52.99, 92.99, 159.99],
  TRY: [34.99, 69.99, 119.99, 209.99, 449.99, 799.99, 1399.99],
  INR: [99, 199, 349, 599, 1299, 2299, 3999],
  JPY: [150, 300, 500, 900, 2000, 3500, 6000],
  KRW: [1500, 3000, 5000, 9000, 19000, 35000, 59000],
  CNY: [8, 15, 25, 45, 98, 168, 298],
  HKD: [7.99, 14.99, 27.99, 47.99, 99.99, 179.99, 319.99],
  SGD: [1.49, 2.99, 4.99, 8.99, 17.99, 31.99, 54.99],
  AED: [3.99, 7.99, 12.99, 21.99, 47.99, 84.99, 149.99],
  BRL: [4.99, 10.99, 18.99, 31.99, 67.99, 119.99, 209.99],
  MXN: [19, 39, 59, 99, 229, 399, 699],
  ZAR: [19.99, 39.99, 64.99, 109.99, 239.99, 419.99, 729.99],
  NGN: [1600, 3200, 5600, 9600, 20800, 36800, 64000]
};

const BY_CODE = new Map(CURRENCIES.map((currency) => [currency.code, currency]));

const REGION_TO_CURRENCY: Record<string, string> = {
  US: 'USD', PR: 'USD', EC: 'USD', SV: 'USD', PA: 'USD',
  GB: 'GBP', CA: 'CAD', AU: 'AUD', NZ: 'NZD', CH: 'CHF',
  SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN', TR: 'TRY',
  IN: 'INR', JP: 'JPY', KR: 'KRW', CN: 'CNY', HK: 'HKD',
  SG: 'SGD', AE: 'AED', BR: 'BRL', MX: 'MXN', ZA: 'ZAR', NG: 'NGN',
  DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR', BE: 'EUR', AT: 'EUR', PT: 'EUR',
  IE: 'EUR', FI: 'EUR', GR: 'EUR', SK: 'EUR', SI: 'EUR', EE: 'EUR', LV: 'EUR', LT: 'EUR',
  LU: 'EUR', CY: 'EUR', MT: 'EUR', HR: 'EUR'
};

const LANGUAGE_TO_CURRENCY: Record<string, string> = {
  en: 'USD', de: 'EUR', fr: 'EUR', es: 'EUR', it: 'EUR', nl: 'EUR', pt: 'EUR',
  fi: 'EUR', el: 'EUR', sk: 'EUR', sl: 'EUR', et: 'EUR', lv: 'EUR', lt: 'EUR',
  ja: 'JPY', ko: 'KRW', hi: 'INR', sv: 'SEK', nb: 'NOK', no: 'NOK', da: 'DKK',
  pl: 'PLN', tr: 'TRY', zh: 'CNY', th: 'USD', vi: 'USD', id: 'USD', ar: 'AED'
};

export function normalizeCurrency(code: unknown): string {
  const value = String(code ?? '').trim().toUpperCase();
  return BY_CODE.has(value) ? value : 'USD';
}

export function getCurrency(code: unknown): CurrencyInfo {
  return BY_CODE.get(normalizeCurrency(code)) ?? CURRENCIES[0];
}

/** Pick an initial currency from a browser language tag such as en-GB or de-DE. */
export function detectCurrency(locale?: string): string {
  const raw = (locale || (typeof navigator !== 'undefined' ? navigator.language : '') || 'en-US').replace(/_/g, '-');
  const parts = raw.split('-');
  const region = parts.find((part, index) => index > 0 && /^[A-Za-z]{2}$/.test(part))?.toUpperCase();
  if (region && REGION_TO_CURRENCY[region]) return REGION_TO_CURRENCY[region];
  const language = parts[0]?.toLowerCase() ?? '';
  return LANGUAGE_TO_CURRENCY[language] ?? 'USD';
}

/** Return the tidy local price point for a chip pack. New, unmapped prices use a rounded fallback. */
export function localPrice(priceUsd: number, code: unknown): number {
  const currency = getCurrency(code);
  const tierIndex = PACK_PRICE_TIERS_USD.findIndex((price) => Math.abs(price - priceUsd) < 0.005);
  const points = LOCAL_PRICE_POINTS[currency.code];
  if (tierIndex >= 0 && points?.[tierIndex] !== undefined) return points[tierIndex];

  const converted = Math.max(0, priceUsd) * currency.rate;
  if (currency.decimals === 0) {
    const step = converted >= 5000 ? 1000 : converted >= 1000 ? 100 : converted >= 100 ? 10 : 1;
    return Math.max(step, Math.round(converted / step) * step);
  }
  return Math.max(0.99, Math.round(converted) - 0.01);
}

export function formatMoney(amount: number, code: unknown): string {
  const currency = getCurrency(code);
  try {
    return new Intl.NumberFormat(currency.locale, {
      style: 'currency',
      currency: currency.code,
      minimumFractionDigits: currency.decimals,
      maximumFractionDigits: currency.decimals
    }).format(amount);
  } catch {
    return `${currency.symbol}${amount.toFixed(currency.decimals)}`;
  }
}

export function formatLocalPrice(priceUsd: number, code: unknown): string {
  const currency = getCurrency(code);
  return formatMoney(localPrice(priceUsd, currency.code), currency.code);
}

export function currencyLabel(code: unknown): string {
  const currency = getCurrency(code);
  return `${currency.code} · ${currency.name}`;
}

/** Saved shop currency on this device, or the currency the browser suggests. */
export function savedCurrency(): string {
  try {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('ludo_royale_currency') : null;
    if (saved) return normalizeCurrency(saved);
  } catch {
    // Private mode can block storage.
  }
  return detectCurrency();
}
