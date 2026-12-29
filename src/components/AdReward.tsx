import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CalendarCheck, Check, Gem, ShieldCheck, Tv, Users } from 'lucide-react';
import {
  AD_COUNT,
  AD_DAILY_LIMIT,
  AD_REWARD_CHIPS,
  REWARDED_AD_COUNT,
  formatChips
} from '../../shared/catalog';
import type { AdMode, AdSlotInfo, AdStartResponse, Profile } from '../../shared/types';
import { t as translateText, useI18n } from '../i18n';
import { adCopyMode, getAdsConfig, runRewardedAd, useAdsConfig } from '../lib/ads';
import { api } from '../lib/api';
import { PAYMENTS_ENABLED } from '../lib/features';
import { playSound } from '../lib/sound';
import type { ToastTone } from '../types';
import { ChipIcon, Modal } from './ui';

/* House bonus cards shown during a bonus break. They only name real game features. */
const AD_CREATIVES = [
  {
    brand: 'Daily bonus',
    title: 'Spin the wheel',
    text: 'One free wheel spin and a growing login reward, up to 14 days.',
    accent: '#e9bd6d',
    icon: CalendarCheck
  },
  ...(PAYMENTS_ENABLED
    ? [
        {
          brand: 'Lotus & Co.',
          title: 'Shine brighter',
          text: 'The Diamond collection drops this weekend.',
          accent: '#8fe2ff',
          icon: Gem
        }
      ]
    : []),
  {
    brand: 'Private room',
    title: 'Bring the crew',
    text: 'Join a friend’s private table.',
    accent: '#ffb5c8',
    icon: Users
  },
  {
    brand: 'Fair dice',
    title: 'PROVABLY FAIR',
    text: 'Reveal seeds and verify every roll from your past games.',
    accent: '#9ce8c3',
    icon: ShieldCheck
  }
];

function errorText(error: unknown): string {
  return error instanceof Error
    ? translateText(error.message)
    : translateText('Something went wrong. Please try again.');
}

/**
 * Full-screen bonus break. Shows each house bonus card for its set time, then calls
 * onComplete once after the last card ends. The parent closes it.
 */
export function AdBreakPlayer({
  sessionId,
  ads,
  rewardNote,
  loadingText,
  onComplete
}: {
  sessionId: string;
  ads: AdSlotInfo[];
  rewardNote: ReactNode;
  loadingText: string;
  onComplete: (sessionId: string) => Promise<void> | void;
}) {
  const { t } = useI18n();
  const firstMs = Math.max(0, (ads[0]?.seconds ?? 0) * 1000);
  const [adIndex, setAdIndex] = useState(0);
  const [adRemainingMs, setAdRemainingMs] = useState(firstMs);
  const adDeadlineRef = useRef(Date.now() + firstMs);
  const completingRef = useRef(false);

  /* Count down each ad. The completion call goes out only after the last ad ends. */
  useEffect(() => {
    const tick = () => {
      const remaining = adDeadlineRef.current - Date.now();
      if (remaining > 0) {
        setAdRemainingMs(remaining);
        return;
      }
      if (adIndex + 1 < ads.length) {
        const nextIndex = adIndex + 1;
        const nextMs = ads[nextIndex].seconds * 1000;
        adDeadlineRef.current = Date.now() + nextMs;
        setAdIndex(nextIndex);
        setAdRemainingMs(nextMs);
        return;
      }
      setAdRemainingMs(0);
      if (!completingRef.current) {
        completingRef.current = true;
        void onComplete(sessionId);
      }
    };
    const id = window.setInterval(tick, 200);
    tick();
    return () => window.clearInterval(id);
  }, [adIndex, ads, onComplete, sessionId]);

  const adCreative = AD_CREATIVES[adIndex % AD_CREATIVES.length];
  const AdIcon = adCreative.icon;
  const adLast = adIndex === ads.length - 1;
  const adSecondsLeft = Math.max(1, Math.ceil(adRemainingMs / 1000));
  const adTotalMs = Math.max(1, ads[adIndex].seconds * 1000);
  const adPct = Math.min(100, Math.max(0, (1 - adRemainingMs / adTotalMs) * 100));

  return (
    <Modal
      dismissable={false}
      className="ad-modal"
      ariaLabel={adRemainingMs <= 0 && adLast ? t('Both bonus breaks finished.') : t('BONUS BREAK')}
    >
      {adRemainingMs <= 0 && adLast ? (
        <div className="ad-loading" role="status">
          <span className="boot-dice">
            <Tv size={24} />
          </span>
          <h2>{t('Both bonus breaks finished.')}</h2>
          <p>{loadingText}</p>
        </div>
      ) : (
        <div
          className="ad-player"
          style={{ '--ad-accent': adCreative.accent } as CSSProperties}
          role="region"
          aria-label={t('Bonus break {n} of {total}', { n: adIndex + 1, total: ads.length })}
        >
          <div className="ad-player-top">
            <span className="ad-player-tag">{t('BONUS BREAK')}</span>
            <span className="ad-player-step">
              {t('BREAK {n} OF {total}', { n: adIndex + 1, total: ads.length })}
            </span>
          </div>
          <div className="ad-player-creative" key={adIndex}>
            <span className="ad-player-icon" aria-hidden="true">
              <AdIcon size={42} strokeWidth={1.9} />
            </span>
            <span className="ad-player-brand">{t(adCreative.brand)}</span>
            <strong>{t(adCreative.title)}</strong>
            <p>{t(adCreative.text)}</p>
          </div>
          <div
            className="ad-player-progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(adPct)}
            aria-label={t('Bonus break progress')}
          >
            <span style={{ width: `${adPct}%` }} />
          </div>
          <div className="ad-player-foot">
            <span className="ad-player-count">{t('{seconds}s left', { seconds: adSecondsLeft })}</span>
            <span className="ad-player-reward">{rewardNote}</span>
          </div>
          <p className="fine-print center-fineprint">
            {t('Keep this screen open until both bonus breaks finish. The reward is paid at the end.')}
          </p>
        </div>
      )}
    </Modal>
  );
}

/**
 * Chip-ad state and UI shared by the Free Chips cards and the low-chips button.
 * The first claim each UTC day is free. The second and third claims each need an ad
 * credit from a finished paid game. Three claims a day at most. Real rewarded adverts
 * run when the server enables them and need two full adverts; otherwise the house
 * bonus-break cards show.
 */
export function useChipAdReward({
  onProfileChange,
  onToast
}: {
  onProfileChange: (profile: Profile) => void;
  onToast: (text: string, tone?: ToastTone) => void;
}) {
  const { t } = useI18n();
  const [adSession, setAdSession] = useState<{
    sessionId: string;
    ads: AdSlotInfo[];
    reward: number;
  } | null>(null);
  const [adBusy, setAdBusy] = useState(false);
  const [adResult, setAdResult] = useState<{
    reward: number;
    balance: number;
    remainingToday: number;
    mode: AdMode;
  } | null>(null);
  const [nextAd, setNextAd] = useState<{
    sessionId: string;
    watched: number;
    reward: number;
  } | null>(null);

  const cancelAd = useCallback(async (sessionId: string) => {
    try {
      await api('/api/ads/cancel', { method: 'POST', body: { sessionId } });
    } catch {
      // The unused session also expires on its own.
    }
  }, []);

  const finishAds = useCallback(
    async (sessionId: string, mode: AdMode) => {
      try {
        const res = await api<{
          profile: Profile;
          reward: number;
          remainingToday: number;
          limit: number;
        }>('/api/ads/complete', {
          method: 'POST',
          body: {
            sessionId,
            purpose: 'chips',
            advertsWatched: mode === 'ads' ? REWARDED_AD_COUNT : 0
          }
        });
        setAdSession(null);
        setAdBusy(false);
        setAdResult({
          reward: res.reward,
          balance: res.profile.chips,
          remainingToday: res.remainingToday,
          mode
        });
        onProfileChange(res.profile);
        playSound('prize');
      } catch (error) {
        setAdSession(null);
        setAdBusy(false);
        onToast(errorText(error), 'error');
      }
    },
    [onProfileChange, onToast]
  );

  /** Free a started session when an advert is dismissed or cannot show. */
  const cancelPending = (sessionId?: string, sessionPromise?: Promise<AdStartResponse>) => {
    if (sessionId) void cancelAd(sessionId);
    else if (sessionPromise) {
      void sessionPromise.then((res) => cancelAd(res.sessionId)).catch(() => undefined);
    }
  };

  /**
   * Show one real rewarded advert. Two full adverts are needed for one reward,
   * and each advert starts from its own tap so Google sees a direct user action.
   */
  const showRewardedChipAd = (
    step: number,
    current?: { sessionId: string; reward: number },
    start?: Promise<AdStartResponse>
  ) => {
    runRewardedAd('chips', {
      onViewed: () => {
        void (async () => {
          try {
            let sessionId = current?.sessionId;
            let reward = current?.reward ?? AD_REWARD_CHIPS;
            if (!sessionId) {
              const res = await start!;
              if (res.mode !== 'ads') throw new Error('No adverts are ready. Please try again.');
              sessionId = res.sessionId;
              reward = res.reward;
            }
            if (step + 1 < REWARDED_AD_COUNT) {
              setNextAd({ sessionId, watched: step + 1, reward });
              return;
            }
            await finishAds(sessionId, 'ads');
          } catch (error) {
            cancelPending(current?.sessionId, start);
            setNextAd(null);
            setAdBusy(false);
            onToast(errorText(error), 'error');
          }
        })();
      },
      onDismissed: () => {
        cancelPending(current?.sessionId, start);
        setNextAd(null);
        setAdBusy(false);
        onToast(translateText('The advert did not finish. Watch it to the end to get the reward.'), 'info');
      },
      onUnavailable: () => {
        cancelPending(current?.sessionId, start);
        setNextAd(null);
        setAdBusy(false);
        onToast(translateText('No adverts are ready. Please try again.'), 'error');
      }
    });
  };

  /** Start the first rewarded advert in the same tap: Google needs a direct user action. */
  const startRewardedChipAd = () => {
    setAdBusy(true);
    setAdResult(null);
    setNextAd(null);
    const sessionPromise = api<AdStartResponse>('/api/ads/start', {
      method: 'POST',
      body: { purpose: 'chips' }
    });
    sessionPromise.catch(() => undefined);
    showRewardedChipAd(0, undefined, sessionPromise);
  };

  /** The second advert also starts from a tap, as Google requires for rewarded adverts. */
  const continueRewardedChipAd = () => {
    if (!nextAd) return;
    const current = { sessionId: nextAd.sessionId, reward: nextAd.reward };
    setNextAd(null);
    showRewardedChipAd(nextAd.watched, current);
  };

  const startBonusChipAd = async () => {
    setAdBusy(true);
    try {
      const res = await api<AdStartResponse>('/api/ads/start', { method: 'POST', body: { purpose: 'chips' } });
      const first = res.ads[0];
      if (!first) throw new Error('No bonus breaks are ready. Please try again.');
      setAdResult(null);
      setAdSession({ sessionId: res.sessionId, ads: res.ads, reward: res.reward });
    } catch (error) {
      onToast(errorText(error), 'error');
    } finally {
      setAdBusy(false);
    }
  };

  const startAds = () => {
    if (adBusy || adSession) return;
    if (adCopyMode(getAdsConfig()) === 'ads') startRewardedChipAd();
    else void startBonusChipAd();
  };

  const flow = (
    <>
      {adSession ? (
        <AdBreakPlayer
          sessionId={adSession.sessionId}
          ads={adSession.ads}
          rewardNote={
            <>
              <ChipIcon size={14} />{' '}
              {t('+{chips} chips after both bonus breaks', { chips: formatChips(adSession.reward) })}
            </>
          }
          loadingText={t('Adding your {chips} chips…', { chips: formatChips(adSession.reward) })}
          onComplete={(sessionId) => finishAds(sessionId, 'bonus')}
        />
      ) : null}

      {nextAd ? (
        <Modal
          dismissable={false}
          className="ad-modal"
          ariaLabel={t('ADVERT {n} OF {total} COMPLETE', {
            n: nextAd.watched,
            total: REWARDED_AD_COUNT
          })}
        >
          <div className="ad-loading ad-next-ad" role="status">
            <span className="modal-kicker">
              {t('ADVERT {n} OF {total} COMPLETE', {
                n: nextAd.watched,
                total: REWARDED_AD_COUNT
              })}
            </span>
            <h2>{t('+{chips} chips', { chips: formatChips(nextAd.reward) })}</h2>
            <p>{t('Watch one more advert to get your reward.')}</p>
            <button
              type="button"
              className="btn btn-gold btn-block btn-lg"
              onClick={continueRewardedChipAd}
            >
              {t('Watch advert {n} of {total}', {
                n: nextAd.watched + 1,
                total: REWARDED_AD_COUNT
              })}
            </button>
          </div>
        </Modal>
      ) : null}

      {adResult ? (
        <Modal
          onClose={() => setAdResult(null)}
          className="ad-modal"
          ariaLabel={t('+{chips} chips', { chips: formatChips(adResult.reward) })}
        >
          <div className="checkout-success ad-success">
            <div className="success-confetti" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, index) => (
                <span key={index} style={{ '--i': index } as CSSProperties} />
              ))}
            </div>
            <span className="success-check">
              <Check size={28} strokeWidth={3} />
            </span>
            <span className="modal-kicker">
              {t(adResult.mode === 'ads' ? 'ADVERTS COMPLETE' : 'BONUS BREAKS COMPLETE')}
            </span>
            <h2>{t('+{chips} chips', { chips: formatChips(adResult.reward) })}</h2>
            <p className="checkout-success-copy">
              {t('Your balance is now')}{' '}
              <strong>{t('{chips} chips', { chips: formatChips(adResult.balance) })}</strong>.
            </p>
            <p className="fine-print center-fineprint">
              {t(
                adResult.mode === 'ads'
                  ? '{left} of {total} ad rewards left today.'
                  : '{left} of {total} bonus breaks left today.',
                {
                  left: adResult.remainingToday,
                  total: AD_DAILY_LIMIT
                }
              )}
            </p>
            <button
              type="button"
              className="btn btn-gold btn-block btn-lg"
              onClick={() => setAdResult(null)}
            >
              {t('Great')}
            </button>
          </div>
        </Modal>
      ) : null}
    </>
  );

  return { startAds, adBusy, adSession, flow };
}

/** Watch-ads-for-chips card and ad player. Used on the lobby. */
export function AdRewardCard({
  profile,
  onProfileChange,
  onToast,
  className = ''
}: {
  profile: Profile;
  onProfileChange: (profile: Profile) => void;
  onToast: (text: string, tone?: ToastTone) => void;
  className?: string;
}) {
  const headingId = useId();
  const { t } = useI18n();
  const rewardedMode = adCopyMode(useAdsConfig()) === 'ads';
  const ads = useChipAdReward({ onProfileChange, onToast });
  const daily = profile.daily;
  const claimsLeft = Math.max(0, AD_DAILY_LIMIT - daily.adClaimsToday);
  const adLimitReached = claimsLeft <= 0;
  // The first claim each UTC day is free. Later claims need an earned credit.
  const freeClaimLeft = daily.adClaimsToday === 0 ? 1 : 0;
  const claimsAvailable = Math.min(claimsLeft, freeClaimLeft + daily.adCredits);
  const noCredit = daily.adClaimsToday > 0 && daily.adCredits <= 0;
  const adButtonLabel = ads.adBusy
    ? t(rewardedMode ? 'Starting ad' : 'Starting bonus break')
    : adLimitReached
      ? t(rewardedMode ? 'Free Chips: daily ad rewards used' : 'Free Chips: daily bonus breaks used')
      : noCredit
        ? t(
            rewardedMode
              ? 'Free Chips: finish a paid game to earn a credit'
              : 'Free Chips: finish a paid game to unlock a bonus break'
          )
        : rewardedMode
          ? t('Free Chips: watch 2 adverts for {chips} chips', {
              chips: formatChips(AD_REWARD_CHIPS)
            })
          : t('Free Chips: take a bonus break for {chips} chips', {
              chips: formatChips(AD_REWARD_CHIPS)
            });
  const offerLine = adLimitReached
    ? t(rewardedMode ? 'Daily ad rewards used. Come back tomorrow.' : 'Daily bonus breaks used. Come back tomorrow.')
    : noCredit
      ? t(
          rewardedMode
            ? 'Finish a paid game to earn an ad credit.'
            : 'Finish a paid game to unlock a bonus break.'
        )
      : rewardedMode
        ? t('Watch 2 adverts for +{chips} chips · {left} left today', {
            chips: formatChips(AD_REWARD_CHIPS),
            left: claimsAvailable
          })
        : t('Take {count} bonus breaks for +{chips} chips · {left} left today', {
            count: AD_COUNT,
            chips: formatChips(AD_REWARD_CHIPS),
            left: claimsAvailable
          });

  return (
    <>
      <section className={`ad-reward-card ${className}`} aria-labelledby={headingId}>
        <span className="ad-reward-icon" aria-hidden="true">
          <ChipIcon size={20} />
        </span>
        <div className="ad-reward-copy">
          <h3 id={headingId} className="ad-reward-title">
            {t('Free Chips')}
          </h3>
          <span className="ad-reward-balance">{offerLine}</span>
        </div>
        <button
          type="button"
          className="ad-reward-btn"
          aria-label={adButtonLabel}
          disabled={ads.adBusy || Boolean(ads.adSession) || !daily.adChipAvailable}
          onClick={() => void ads.startAds()}
        >
          <Tv size={20} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </section>
      {ads.flow}
    </>
  );
}
