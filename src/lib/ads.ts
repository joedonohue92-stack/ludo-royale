import { useSyncExternalStore } from 'react';
import type { AdsConfig, AdMode } from '../../shared/types';

/**
 * Advert settings for the game app. The app never loads Google display adverts,
 * Auto ads or AdSense banners: Google AdSense runs only on the server-rendered
 * guide and information pages. The one Google format the app can use is the
 * opt-in rewarded advert (H5 Games Ads), and only after ADSENSE_REWARDED_ENABLED=1
 * is set following approval. Without it, Free Chips and extra-spin cards show
 * house bonus breaks, and lobby/table banners show a direct sponsor only.
 */

/** No real adverts: the app uses the house bonus-break flow and hides banners. */
export const NO_ADS_CONFIG: AdsConfig = {
  adsenseClientId: '',
  bannerSlotId: '',
  rewardedEnabled: false,
  testMode: false
};

export type RewardedAdPlacement = 'chips' | 'spin';

export interface RewardedAdHooks {
  /** The player watched the whole advert. Grant the reward here. */
  onViewed: () => void;
  /** The player closed the advert early. Do not grant the reward. */
  onDismissed: () => void;
  /** No advert could be shown (no fill, blocked script, timeout). */
  onUnavailable: () => void;
}

interface AdBreakInfo {
  breakStatus?: string;
}

interface AdSenseWindow extends Window {
  adsbygoogle?: unknown[];
  adBreak?: (config: Record<string, unknown>) => void;
  adConfig?: (config: Record<string, unknown>) => void;
}

const AD_SCRIPT_ID = 'ludo-adsense-script';
const AD_NO_FILL_TIMEOUT_MS = 10_000;

let current: AdsConfig = NO_ADS_CONFIG;
let soundEnabled = true;
let configSent = false;
const listeners = new Set<() => void>();

/** Keep only values the ad code can safely use. */
export function normalizeAdsConfig(raw: unknown): AdsConfig {
  if (!raw || typeof raw !== 'object') return NO_ADS_CONFIG;
  const value = raw as Partial<Record<keyof AdsConfig, unknown>>;
  const client =
    typeof value.adsenseClientId === 'string' && /^ca-pub-\d{16}$/.test(value.adsenseClientId)
      ? value.adsenseClientId
      : '';
  const slot =
    typeof value.bannerSlotId === 'string' && /^\d{6,20}$/.test(value.bannerSlotId)
      ? value.bannerSlotId
      : '';
  return {
    adsenseClientId: client,
    bannerSlotId: client ? slot : '',
    rewardedEnabled: Boolean(client) && value.rewardedEnabled === true,
    testMode: Boolean(client) && value.testMode === true
  };
}

/** True when the Free Chips and extra-spin cards use real rewarded adverts. */
export function rewardedAdsActive(config: AdsConfig = current): boolean {
  return Boolean(config.adsenseClientId && config.rewardedEnabled);
}

/** Advert copy mode for the reward cards before a request starts. */
export function adCopyMode(config: AdsConfig = current): AdMode {
  return rewardedAdsActive(config) ? 'ads' : 'bonus';
}

function adWindow(): AdSenseWindow | null {
  return typeof window === 'undefined' ? null : (window as AdSenseWindow);
}

/** AdSense uses one queue for display units and for the H5 adBreak/adConfig API. */
function ensureAdQueue(): AdSenseWindow | null {
  const win = adWindow();
  if (!win) return null;
  win.adsbygoogle = win.adsbygoogle || [];
  if (typeof win.adBreak !== 'function') {
    win.adBreak = (config: Record<string, unknown>) => {
      win.adsbygoogle!.push(config);
    };
  }
  if (typeof win.adConfig !== 'function') {
    win.adConfig = (config: Record<string, unknown>) => {
      win.adsbygoogle!.push(config);
    };
  }
  return win;
}

/** AdSense tag for H5 Games Ads rewarded adverts. Never loaded for display adverts. */
function loadAdSenseScript(config: AdsConfig): void {
  if (typeof document === 'undefined' || !config.adsenseClientId) return;
  const win = ensureAdQueue();
  if (!win) return;
  if (document.getElementById(AD_SCRIPT_ID)) return;
  const script = document.createElement('script');
  script.id = AD_SCRIPT_ID;
  script.async = true;
  script.crossOrigin = 'anonymous';
  const params = new URLSearchParams({ client: config.adsenseClientId });
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?${params.toString()}`;
  if (config.testMode) script.dataset.adbreakTest = 'on';
  document.head.appendChild(script);
}

/** Push the H5 Games sound and preload settings once per page load. */
function sendAdConfig(): void {
  if (!rewardedAdsActive()) return;
  const win = ensureAdQueue();
  if (!win || typeof win.adConfig !== 'function') return;
  const config: Record<string, unknown> = { sound: soundEnabled ? 'on' : 'off' };
  if (!configSent) {
    config.preloadAdBreaks = 'on';
    configSent = true;
  }
  win.adConfig(config);
}

/** Apply the advert settings from GET /api/config. */
export function setAdsConfig(raw: unknown): void {
  const next = normalizeAdsConfig(raw);
  const changed =
    next.adsenseClientId !== current.adsenseClientId ||
    next.bannerSlotId !== current.bannerSlotId ||
    next.rewardedEnabled !== current.rewardedEnabled ||
    next.testMode !== current.testMode;
  current = next;
  // The app never loads Google display or Auto ads. Only the opt-in H5 Games
  // Ads format uses the tag, after approval (ADSENSE_REWARDED_ENABLED=1).
  if (current.rewardedEnabled) loadAdSenseScript(current);
  sendAdConfig();
  if (changed) {
    for (const listener of listeners) listener();
  }
}

/** Tell H5 Games Ads whether the game currently has sound on. */
export function syncRewardedAdSound(on: boolean): void {
  soundEnabled = on;
  sendAdConfig();
}

export function getAdsConfig(): AdsConfig {
  return current;
}

export function useAdsConfig(): AdsConfig {
  return useSyncExternalStore(subscribe, getAdsConfig, getAdsConfig);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Run one opt-in rewarded advert. Must be called straight from the tap or click
 * handler so the ad API sees a direct user action. Which callback runs is
 * reported exactly once; a blocked script or no fill calls onUnavailable.
 */
export function runRewardedAd(placement: RewardedAdPlacement, hooks: RewardedAdHooks): void {
  const win = ensureAdQueue();
  if (!win || !rewardedAdsActive() || typeof win.adBreak !== 'function') {
    hooks.onUnavailable();
    return;
  }
  let settled = false;
  let timer = 0;
  const clearTimer = () => {
    if (timer) {
      window.clearTimeout(timer);
      timer = 0;
    }
  };
  const finish = (kind: 'viewed' | 'dismissed' | 'unavailable') => {
    if (settled) return;
    settled = true;
    clearTimer();
    if (kind === 'viewed') hooks.onViewed();
    else if (kind === 'dismissed') hooks.onDismissed();
    else hooks.onUnavailable();
  };

  timer = window.setTimeout(() => finish('unavailable'), AD_NO_FILL_TIMEOUT_MS);
  try {
    win.adBreak({
      type: 'reward',
      name: `${placement}-reward`,
      beforeReward: (showAdFn: () => void) => {
        if (settled) return;
        clearTimer();
        // beforeReward runs right after adBreak, inside the click handler, so
        // this still counts as a direct user action.
        showAdFn();
      },
      adViewed: () => finish('viewed'),
      adDismissed: () => finish('dismissed'),
      adBreakDone: (info: AdBreakInfo) => {
        // adBreakDone runs last, even when no ad showed. When an ad was viewed
        // or dismissed, the matching callback already settled this placement.
        if (settled) return;
        const status = info?.breakStatus;
        if (status === 'viewed') finish('viewed');
        else if (status === 'dismissed') finish('dismissed');
        else finish('unavailable');
      }
    });
  } catch {
    finish('unavailable');
  }
}
