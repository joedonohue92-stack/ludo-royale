import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Check, Gift, Sparkles, Tv, X } from 'lucide-react';
import {
  DAILY_LOGIN_REWARDS,
  DAILY_WHEEL_SEGMENTS,
  MEGA_SPIN_PACK,
  REWARDED_AD_COUNT,
  SPIN_AD_ABOUT_SECONDS,
  SPIN_AD_COUNT,
  formatChips
} from '../../shared/catalog';
import { formatLocalPrice, savedCurrency } from '../../shared/currency';
import type { AdMode, AdSlotInfo, AdStartResponse, DailyReward, Profile } from '../../shared/types';
import { adCopyMode, getAdsConfig, runRewardedAd, useAdsConfig } from '../lib/ads';
import { api } from '../lib/api';
import { PAYMENTS_ENABLED } from '../lib/features';
import { useI18n } from '../i18n';
import { playSound } from '../lib/sound';
import { AdBreakPlayer } from './AdReward';
import { ChipIcon, Modal } from './ui';
import { LanguagePicker } from './LanguagePicker';
import { SEGMENT_ANGLE, WHEEL_GRADIENT, WHEEL_ODDS, type WheelShowMode } from './WheelShow';

interface DailyRewardsProps {
  profile: Profile;
  onProfileChange: (profile: Profile) => void;
  onClose: () => void;
  onOpenWheel: (mode: WheelShowMode) => void;
}

interface ClaimResponse {
  profile: Profile;
  day: number;
  reward: DailyReward;
}

export function DailyRewards({ profile, onProfileChange, onClose, onOpenWheel }: DailyRewardsProps) {
  const { t } = useI18n();
  const rewardedMode = adCopyMode(useAdsConfig()) === 'ads';
  const daily = profile.daily;
  const alreadySpunIndex =
    daily.wheelClaimedToday && daily.lastWheelPrize !== null
      ? DAILY_WHEEL_SEGMENTS.findIndex((segment) => segment.chips === daily.lastWheelPrize)
      : -1;
  const rotation =
    alreadySpunIndex >= 0 ? 360 - (alreadySpunIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2) : 0;
  const revealPrize = daily.wheelClaimedToday ? daily.lastWheelPrize : null;
  const hasMegaSpins = daily.megaSpins > 0 || daily.unlimitedSpins;

  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState('');
  const [coinRain, setCoinRain] = useState(0);
  const [spinAd, setSpinAd] = useState<{ sessionId: string; ads: AdSlotInfo[] } | null>(null);
  const [spinAdBusy, setSpinAdBusy] = useState(false);
  const [spinAdWon, setSpinAdWon] = useState<AdMode | null>(null);
  const [spinNextAd, setSpinNextAd] = useState<{ sessionId: string; watched: number } | null>(null);
  const adFlowActive = Boolean(spinAd || spinAdBusy || spinNextAd || spinAdWon);
  const closeDaily = () => {
    if (!adFlowActive) onClose();
  };
  const rainTimer = useRef<number | null>(null);
  const megaPrice = formatLocalPrice(MEGA_SPIN_PACK.priceUsd, savedCurrency());

  useEffect(() => {
    return () => {
      if (rainTimer.current) window.clearTimeout(rainTimer.current);
    };
  }, []);

  const pourCoins = () => {
    setCoinRain((count) => count + 1);
    if (rainTimer.current) window.clearTimeout(rainTimer.current);
    rainTimer.current = window.setTimeout(() => {
      rainTimer.current = null;
      setCoinRain(0);
    }, 3200);
  };

  const claimReward = async () => {
    if (claiming || !profile.daily.claimAvailable) return;
    setClaiming(true);
    setError('');
    try {
      const res = await api<ClaimResponse>('/api/daily/claim', { method: 'POST', body: {} });
      onProfileChange(res.profile);
      playSound('prize');
      pourCoins();
    } catch (claimError) {
      setError(claimError instanceof Error ? t(claimError.message) : t('Could not claim today’s reward.'));
    } finally {
      setClaiming(false);
    }
  };

  const cancelSpinAd = useCallback(async (sessionId: string) => {
    try {
      await api('/api/ads/cancel', { method: 'POST', body: { sessionId } });
    } catch {
      // The unused session also expires on its own.
    }
  }, []);

  /** Free a started session when an advert is dismissed or cannot show. */
  const cancelPendingSpin = (sessionId?: string, sessionPromise?: Promise<AdStartResponse>) => {
    if (sessionId) void cancelSpinAd(sessionId);
    else if (sessionPromise) {
      void sessionPromise.then((res) => cancelSpinAd(res.sessionId)).catch(() => undefined);
    }
  };

  /**
   * Show one real rewarded advert. Two full adverts are needed for one reward,
   * and each advert starts from its own tap so Google sees a direct user action.
   */
  const showRewardedSpinAd = (
    step: number,
    current?: { sessionId: string },
    start?: Promise<AdStartResponse>
  ) => {
    runRewardedAd('spin', {
      onViewed: () => {
        void (async () => {
          try {
            let sessionId = current?.sessionId;
            if (!sessionId) {
              const res = await start!;
              if (res.mode !== 'ads') throw new Error(t('No adverts are ready. Please try again.'));
              sessionId = res.sessionId;
            }
            if (step + 1 < REWARDED_AD_COUNT) {
              setSpinNextAd({ sessionId, watched: step + 1 });
              return;
            }
            await finishSpinAd(sessionId, 'ads');
          } catch (adError) {
            cancelPendingSpin(current?.sessionId, start);
            setSpinNextAd(null);
            setSpinAdBusy(false);
            setError(
              adError instanceof Error
                ? t(adError.message)
                : t('Could not add your extra spin. Please try again.')
            );
          }
        })();
      },
      onDismissed: () => {
        cancelPendingSpin(current?.sessionId, start);
        setSpinNextAd(null);
        setSpinAdBusy(false);
        setError(t('The advert did not finish. Watch it to the end to get the reward.'));
      },
      onUnavailable: () => {
        cancelPendingSpin(current?.sessionId, start);
        setSpinNextAd(null);
        setSpinAdBusy(false);
        setError(t('No adverts are ready. Please try again.'));
      }
    });
  };

  /** Start the first rewarded advert in the same tap: Google needs a direct user action. */
  const startRewardedSpinAd = () => {
    setSpinAdBusy(true);
    setError('');
    setSpinNextAd(null);
    const sessionPromise = api<AdStartResponse>('/api/ads/start', {
      method: 'POST',
      body: { purpose: 'spin' }
    });
    sessionPromise.catch(() => undefined);
    showRewardedSpinAd(0, undefined, sessionPromise);
  };

  /** The second advert also starts from a tap, as Google requires for rewarded adverts. */
  const continueRewardedSpinAd = () => {
    if (!spinNextAd) return;
    const current = { sessionId: spinNextAd.sessionId };
    setSpinNextAd(null);
    showRewardedSpinAd(spinNextAd.watched, current);
  };

  const startBonusSpinAd = async () => {
    setSpinAdBusy(true);
    setError('');
    try {
      const res = await api<AdStartResponse>('/api/ads/start', { method: 'POST', body: { purpose: 'spin' } });
      if (!res.ads[0]) throw new Error(t('No bonus breaks are ready. Please try again.'));
      setSpinAd({ sessionId: res.sessionId, ads: res.ads });
    } catch (adError) {
      setError(
        adError instanceof Error
          ? t(adError.message)
          : t('Could not start the bonus breaks. Please try again.')
      );
    } finally {
      setSpinAdBusy(false);
    }
  };

  /* Extra daily spin advert: two real rewarded adverts, or two short house cards. */
  const startSpinAd = () => {
    if (spinAdBusy || spinAd) return;
    if (adCopyMode(getAdsConfig()) === 'ads') startRewardedSpinAd();
    else void startBonusSpinAd();
  };

  const finishSpinAd = useCallback(
    async (sessionId: string, mode: AdMode) => {
      try {
        const res = await api<{ profile: Profile }>('/api/ads/complete', {
          method: 'POST',
          body: {
            sessionId,
            purpose: 'spin',
            advertsWatched: mode === 'ads' ? REWARDED_AD_COUNT : 0
          }
        });
        setSpinAd(null);
        setSpinAdBusy(false);
        onProfileChange(res.profile);
        playSound('prize');
        setSpinAdWon(mode);
      } catch (adError) {
        setSpinAd(null);
        setSpinAdBusy(false);
        setError(adError instanceof Error ? t(adError.message) : t('Could not add your extra spin. Please try again.'));
      }
    },
    [onProfileChange]
  );

  const claimedThrough = daily.claimedToday ? daily.loginDay : daily.loginDay - 1;
  const todayReward = DAILY_LOGIN_REWARDS[daily.loginDay - 1];
  const nextDay = daily.claimedToday
    ? daily.loginDay >= DAILY_LOGIN_REWARDS.length
      ? 1
      : daily.loginDay + 1
    : daily.loginDay;
  const nextReward = DAILY_LOGIN_REWARDS[nextDay - 1];

  const renderDay = (reward: DailyReward, week: 1 | 2) => {
    const claimed = reward.day <= claimedThrough;
    const isToday = reward.day === daily.loginDay;
    const chips = formatChips(reward.chips);
    const title = reward.label
      ? t('Day {day}: +{chips} chips · {label}', {
          day: reward.day,
          chips,
          label: t(reward.label)
        })
      : t('Day {day}: +{chips} chips', { day: reward.day, chips });
    return (
      <div
        key={reward.day}
        className={`daily-day ${claimed ? 'daily-day-claimed' : ''} ${
          isToday ? 'daily-day-today' : ''
        } ${reward.label ? 'daily-day-special' : ''}`}
        title={title}
      >
        <small>{t('Day {day}', { day: reward.day })}</small>
        <strong>
          <ChipIcon size={11} />
          {chips}
        </strong>
        {claimed ? (
          <span className="daily-day-check" aria-label={t('Day {day} claimed', { day: reward.day })}>
            <Check size={9} strokeWidth={3.2} />
          </span>
        ) : null}
        {week === 2 && reward.day === 14 && reward.label ? <Sparkles size={10} className="daily-day-spark" /> : null}
      </div>
    );
  };

  return (
    <>
      {coinRain > 0
        ? createPortal(
            <div className="coin-rain" key={coinRain} aria-hidden="true">
              {Array.from({ length: 30 }).map((_, index) => (
                <span
                  key={index}
                  className="coin-drop"
                  style={
                    {
                      left: `${(index * 37 + 5) % 96}%`,
                      animationDelay: `${(index % 10) * 0.09 + ((index * 13) % 7) * 0.01}s`,
                      animationDuration: `${1.45 + (index % 5) * 0.22}s`,
                      '--coin-drift': `${((index % 7) - 3) * 16}px`
                    } as CSSProperties
                  }
                >
                  <ChipIcon size={22 + (index % 4) * 6} />
                </span>
              ))}
            </div>,
            document.body
          )
        : null}
      <Modal onClose={closeDaily} dismissable={!adFlowActive} className="daily-modal" ariaLabel={t('Daily bonus')}>
        <LanguagePicker compact />
        <div className="daily-head">
          <div>
            <span className="modal-kicker">{t('DAILY BONUS')}</span>
            <h2>{t('Spin. Claim. Repeat.')}</h2>
            <p>{t('One free wheel spin and a growing login reward, up to 14 days.')}</p>
          </div>
          <button
            type="button"
            className="icon-btn daily-close"
            onClick={closeDaily}
            disabled={adFlowActive}
            aria-label={t('Close daily bonus')}
          >
            <X size={18} />
          </button>
        </div>

        <section className="daily-wheel-section" aria-labelledby="daily-wheel-heading">
          <div className="daily-wheel-stage">
            <div className="daily-wheel-pointer" aria-hidden="true" />
            <div
              className="daily-wheel"
              style={{ background: WHEEL_GRADIENT, transform: `rotate(${rotation}deg)` }}
              role="img"
              aria-label={t('Daily prize wheel with prizes from {min} to {max} chips', {
                min: DAILY_WHEEL_SEGMENTS[0].label,
                max: DAILY_WHEEL_SEGMENTS[DAILY_WHEEL_SEGMENTS.length - 1].label
              })}
            >
              {DAILY_WHEEL_SEGMENTS.map((segment, index) => (
                <span
                  key={segment.id}
                  className="wheel-label-slot"
                  style={{ transform: `rotate(${index * SEGMENT_ANGLE + SEGMENT_ANGLE / 2}deg)` }}
                >
                  <span className="wheel-label" style={{ color: segment.ink }}>
                    {segment.label}
                  </span>
                </span>
              ))}
            </div>
            <div className="daily-wheel-hub" aria-hidden="true">
              <Gift size={20} />
              <small>{t('DAILY')}</small>
            </div>
          </div>

          <p
            className={`daily-wheel-result ${revealPrize !== null ? 'daily-wheel-result-won' : ''}`}
            role="status"
          >
            {daily.wheelAvailable
              ? daily.wheelClaimedToday && daily.bonusSpins > 0
                ? t('Your extra spin is ready.')
                : t('One free spin every day.')
              : revealPrize !== null
                ? t('You won +{chips} chips today!', { chips: formatChips(revealPrize) })
                : t('Wheel spun today.')}
          </p>
          {daily.wheelAvailable ? (
            <button
              type="button"
              className="btn btn-gold btn-block btn-lg daily-spin-btn"
              onClick={() => onOpenWheel('daily')}
            >
              <Gift size={18} />{' '}
              {daily.wheelClaimedToday && daily.bonusSpins > 0
                ? t('Spin your extra spin')
                : t('Spin the wheel')}
            </button>
          ) : hasMegaSpins ? (
            <button
              type="button"
              className="btn btn-gold btn-block btn-lg daily-spin-btn"
              onClick={() => onOpenWheel('mega')}
            >
              <Sparkles size={18} />{' '}
              {daily.unlimitedSpins
                ? t('Spin the Mega Wheel · unlimited')
                : t('Spin the Mega Wheel · {n} left', { n: daily.megaSpins })}
            </button>
          ) : (
            <button type="button" className="btn btn-gold btn-block btn-lg daily-spin-btn" disabled>
              {revealPrize !== null
                ? t('Wheel spun today · +{chips}', { chips: formatChips(revealPrize) })
                : t('Wheel spun today')}
            </button>
          )}
          {daily.wheelAvailable && hasMegaSpins ? (
            <button
              type="button"
              className="btn btn-secondary btn-block daily-mega-alt"
              onClick={() => onOpenWheel('mega')}
            >
              <Sparkles size={16} />{' '}
              {daily.unlimitedSpins
                ? t('Spin the Mega Wheel · unlimited')
                : t('Spin the Mega Wheel · {n} left', { n: daily.megaSpins })}
            </button>
          ) : null}
          {!daily.unlimitedSpins ? (
            <div className={`daily-adspin-card ${daily.bonusSpins > 0 ? 'daily-adspin-ready' : ''}`}>
              <div className="daily-adspin-copy">
                <strong>
                  <Tv size={13} /> {t('Extra daily spin')}
                </strong>
                <small>
                  {daily.bonusSpins > 0
                    ? daily.wheelClaimedToday
                      ? t('Your extra spin is ready. Spin the wheel above.')
                      : t('Extra spin earned. It is yours after your free spin.')
                    : daily.adSpinAvailable
                      ? rewardedMode
                        ? t('Watch 2 short adverts to earn one more spin today.')
                        : t(
                            'Take {count} short bonus breaks (about {seconds} seconds) to earn one more spin today.',
                            { count: SPIN_AD_COUNT, seconds: SPIN_AD_ABOUT_SECONDS }
                          )
                      : t('Extra spin claimed today. Come back tomorrow.')}
                </small>
              </div>
              {daily.bonusSpins > 0 ? (
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  onClick={() => onOpenWheel('daily')}
                >
                  {t('Spin now')}
                </button>
              ) : daily.adSpinAvailable ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => void startSpinAd()}
                  disabled={spinAdBusy || Boolean(spinAd)}
                >
                  <Tv size={14} />{' '}
                  {spinAdBusy ? t('Starting…') : rewardedMode ? t('Watch 2 adverts') : t('Take a bonus break')}
                </button>
              ) : (
                <span className="daily-adspin-done">
                  <Check size={12} strokeWidth={3} /> {t('Done')}
                </span>
              )}
            </div>
          ) : null}
          {PAYMENTS_ENABLED && !daily.wheelAvailable && !hasMegaSpins ? (
            <div className="daily-mega-promo">
              <div className="daily-mega-promo-copy">
                <strong>
                  <Sparkles size={13} /> {t('Mega Wheel')}
                </strong>
                <small>{t('Every prize ×5 · 3 spins for {price}.', { price: megaPrice })}</small>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onOpenWheel('offer')}>
                {t('Get spins')}
              </button>
            </div>
          ) : null}
          <details className="wheel-odds">
            <summary>{t('Prize odds')}</summary>
            <p>{t('Each spin is a secure random draw with these exact chances.')}</p>
            <div className="wheel-odds-grid">
              {WHEEL_ODDS.map((odd) => (
                <span key={odd.chips}>
                  <b>{formatChips(odd.chips)}</b> {t('chips · {weight}%', { weight: odd.weight })}
                </span>
              ))}
            </div>
          </details>
        </section>

        <section className="daily-streak-section" aria-labelledby="daily-streak-heading">
          <div className="daily-streak-head">
            <div>
              <span className="kicker">{t('LOGIN STREAK')}</span>
              <h3 id="daily-streak-heading">
                {t('Day {day} of {total}', { day: daily.loginDay, total: DAILY_LOGIN_REWARDS.length })}
              </h3>
            </div>
            <span className="daily-streak-note">
              {daily.claimedToday ? t('Claimed today') : t('Ready to claim')}
            </span>
          </div>

          <div className="daily-track">
            <span className="daily-week-name">{t('WEEK 1')}</span>
            <div className="daily-grid">{DAILY_LOGIN_REWARDS.slice(0, 7).map((reward) => renderDay(reward, 1))}</div>
            <span className="daily-week-name">{t('WEEK 2')}</span>
            <div className="daily-grid">{DAILY_LOGIN_REWARDS.slice(7, 14).map((reward) => renderDay(reward, 2))}</div>
          </div>

          <button
            type="button"
            className="btn btn-gold btn-block daily-claim-btn"
            onClick={() => void claimReward()}
            disabled={claiming || !profile.daily.claimAvailable}
          >
            {claiming
              ? t('Claiming…')
              : daily.claimAvailable
                ? t('Claim Day {day} · +{chips} chips', {
                    day: daily.loginDay,
                    chips: formatChips(todayReward.chips)
                  })
                : t('Day {day} claimed today', { day: daily.loginDay })}
          </button>
          <p className="daily-streak-caption">
            {daily.claimAvailable
              ? todayReward.label
                ? t('Miss a day and the streak restarts at Day 1. {label} today.', {
                    label: t(todayReward.label)
                  })
                : t('Miss a day and the streak restarts at Day 1.')
              : nextDay === 1
                ? t('Come back tomorrow for Day {day} · +{chips} chips (new cycle).', {
                    day: nextDay,
                    chips: formatChips(nextReward.chips)
                  })
                : t('Come back tomorrow for Day {day} · +{chips} chips.', {
                    day: nextDay,
                    chips: formatChips(nextReward.chips)
                  })}
          </p>
        </section>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="daily-foot">
          <span className="daily-balance">
            <ChipIcon size={13} />{' '}
            {t('Balance {chips} chips', { chips: formatChips(profile.chips) })}
          </span>
          <button type="button" className="btn btn-secondary btn-block" onClick={closeDaily} disabled={adFlowActive}>
            {t('Back to the lobby')}
          </button>
          <p className="daily-reset-note">{t('Daily gifts reset at 00:00 UTC. Play chips only.')}</p>
        </div>
      </Modal>

      {spinAd ? (
        <AdBreakPlayer
          sessionId={spinAd.sessionId}
          ads={spinAd.ads}
          rewardNote={
            <>
              <Tv size={14} /> {t('+1 daily spin after both bonus breaks')}
            </>
          }
          loadingText={t('Adding your extra spin…')}
          onComplete={(sessionId) => finishSpinAd(sessionId, 'bonus')}
        />
      ) : null}

      {spinNextAd ? (
        <Modal
          dismissable={false}
          className="ad-modal"
          ariaLabel={t('ADVERT {n} OF {total} COMPLETE', {
            n: spinNextAd.watched,
            total: REWARDED_AD_COUNT
          })}
        >
          <div className="ad-loading ad-next-ad" role="status">
            <span className="modal-kicker">
              {t('ADVERT {n} OF {total} COMPLETE', {
                n: spinNextAd.watched,
                total: REWARDED_AD_COUNT
              })}
            </span>
            <h2>{t('Extra daily spin')}</h2>
            <p>{t('Watch one more advert to get your reward.')}</p>
            <button
              type="button"
              className="btn btn-gold btn-block btn-lg"
              onClick={continueRewardedSpinAd}
            >
              {t('Watch advert {n} of {total}', {
                n: spinNextAd.watched + 1,
                total: REWARDED_AD_COUNT
              })}
            </button>
          </div>
        </Modal>
      ) : null}

      {spinAdWon ? (
        <Modal onClose={() => setSpinAdWon(null)} className="ad-modal" ariaLabel={t('Extra spin ready!')}>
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
              {t(spinAdWon === 'ads' ? 'ADVERTS COMPLETE' : 'BONUS BREAKS COMPLETE')}
            </span>
            <h2>{t('Extra spin ready!')}</h2>
            <p className="checkout-success-copy">
              {t('Spin the wheel again for another prize. The extra spin is good until the daily reset.')}
            </p>
            <button
              type="button"
              className="btn btn-gold btn-block btn-lg"
              onClick={() => {
                setSpinAdWon(null);
                onOpenWheel('daily');
              }}
            >
              {t('Spin the wheel')}
            </button>
            <button type="button" className="btn btn-ghost btn-block" onClick={() => setSpinAdWon(null)}>
              {t('Later')}
            </button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
