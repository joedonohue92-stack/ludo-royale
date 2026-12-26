import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Check, Gift, Sparkles, Tv, X } from 'lucide-react';
import {
  DAILY_LOGIN_REWARDS,
  DAILY_WHEEL_SEGMENTS,
  MEGA_SPIN_PACK,
  SPIN_AD_ABOUT_SECONDS,
  SPIN_AD_COUNT,
  formatChips
} from '../../shared/catalog';
import { formatLocalPrice, savedCurrency } from '../../shared/currency';
import type { AdSlotInfo, AdStartResponse, DailyReward, Profile } from '../../shared/types';
import { api } from '../lib/api';
import { playSound } from '../lib/sound';
import { AdBreakPlayer } from './AdReward';
import { ChipIcon, Modal } from './ui';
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
  const [spinAdWon, setSpinAdWon] = useState(false);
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
      setError(claimError instanceof Error ? claimError.message : 'Could not claim today’s reward.');
    } finally {
      setClaiming(false);
    }
  };

  /* Extra daily spin advert: two short adverts, about 20 seconds in all. */
  const startSpinAd = async () => {
    if (spinAdBusy || spinAd) return;
    setSpinAdBusy(true);
    setError('');
    try {
      const res = await api<AdStartResponse>('/api/ads/start', { method: 'POST', body: { purpose: 'spin' } });
      if (!res.ads[0]) throw new Error('No adverts are ready. Please try again.');
      setSpinAd({ sessionId: res.sessionId, ads: res.ads });
    } catch (adError) {
      setError(adError instanceof Error ? adError.message : 'Could not start the adverts. Please try again.');
    } finally {
      setSpinAdBusy(false);
    }
  };

  const finishSpinAd = useCallback(
    async (sessionId: string) => {
      try {
        const res = await api<{ profile: Profile }>('/api/ads/complete', {
          method: 'POST',
          body: { sessionId, purpose: 'spin' }
        });
        setSpinAd(null);
        onProfileChange(res.profile);
        playSound('prize');
        setSpinAdWon(true);
      } catch (adError) {
        setSpinAd(null);
        setError(adError instanceof Error ? adError.message : 'Could not add your extra spin. Please try again.');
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
    return (
      <div
        key={reward.day}
        className={`daily-day ${claimed ? 'daily-day-claimed' : ''} ${
          isToday ? 'daily-day-today' : ''
        } ${reward.label ? 'daily-day-special' : ''}`}
        title={`Day ${reward.day}: +${formatChips(reward.chips)} chips${
          reward.label ? ` · ${reward.label}` : ''
        }`}
      >
        <small>Day {reward.day}</small>
        <strong>
          <ChipIcon size={11} />
          {formatChips(reward.chips)}
        </strong>
        {claimed ? (
          <span className="daily-day-check" aria-label={`Day ${reward.day} claimed`}>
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
      <Modal onClose={onClose} className="daily-modal">
        <div className="daily-head">
          <div>
            <span className="modal-kicker">DAILY BONUS</span>
            <h2>Spin. Claim. Repeat.</h2>
            <p>One free wheel spin and a growing login reward, up to 14 days.</p>
          </div>
          <button type="button" className="icon-btn daily-close" onClick={onClose} aria-label="Close daily bonus">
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
              aria-label={`Daily prize wheel with prizes from ${DAILY_WHEEL_SEGMENTS[0].label} to ${DAILY_WHEEL_SEGMENTS[DAILY_WHEEL_SEGMENTS.length - 1].label} chips`}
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
              <small>DAILY</small>
            </div>
          </div>

          <p
            className={`daily-wheel-result ${revealPrize !== null ? 'daily-wheel-result-won' : ''}`}
            role="status"
          >
            {daily.wheelAvailable
              ? daily.wheelClaimedToday && daily.bonusSpins > 0
                ? 'Your extra spin is ready.'
                : 'One free spin every day.'
              : revealPrize !== null
                ? `You won +${formatChips(revealPrize)} chips today!`
                : 'Wheel spun today.'}
          </p>
          {daily.wheelAvailable ? (
            <button
              type="button"
              className="btn btn-gold btn-block btn-lg daily-spin-btn"
              onClick={() => onOpenWheel('daily')}
            >
              <Gift size={18} />{' '}
              {daily.wheelClaimedToday && daily.bonusSpins > 0 ? 'Spin your extra spin' : 'Spin the wheel'}
            </button>
          ) : hasMegaSpins ? (
            <button
              type="button"
              className="btn btn-gold btn-block btn-lg daily-spin-btn"
              onClick={() => onOpenWheel('mega')}
            >
              <Sparkles size={18} />{' '}
              {daily.unlimitedSpins
                ? 'Spin the Mega Wheel · unlimited'
                : `Spin the Mega Wheel · ${daily.megaSpins} left`}
            </button>
          ) : (
            <button type="button" className="btn btn-gold btn-block btn-lg daily-spin-btn" disabled>
              {revealPrize !== null ? `Wheel spun today · +${formatChips(revealPrize)}` : 'Wheel spun today'}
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
                ? 'Spin the Mega Wheel · unlimited'
                : `Spin the Mega Wheel · ${daily.megaSpins} left`}
            </button>
          ) : null}
          {!daily.unlimitedSpins ? (
            <div className={`daily-adspin-card ${daily.bonusSpins > 0 ? 'daily-adspin-ready' : ''}`}>
              <div className="daily-adspin-copy">
                <strong>
                  <Tv size={13} /> Extra daily spin
                </strong>
                <small>
                  {daily.bonusSpins > 0
                    ? daily.wheelClaimedToday
                      ? 'Your extra spin is ready. Spin the wheel above.'
                      : 'Extra spin earned. It is yours after your free spin.'
                    : daily.adSpinAvailable
                      ? `Watch ${SPIN_AD_COUNT} short adverts (about ${SPIN_AD_ABOUT_SECONDS} seconds) to earn one more spin today.`
                      : 'Extra spin claimed today. Come back tomorrow.'}
                </small>
              </div>
              {daily.bonusSpins > 0 ? (
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  onClick={() => onOpenWheel('daily')}
                >
                  Spin now
                </button>
              ) : daily.adSpinAvailable ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => void startSpinAd()}
                  disabled={spinAdBusy || Boolean(spinAd)}
                >
                  <Tv size={14} /> {spinAdBusy ? 'Starting…' : 'Watch ads'}
                </button>
              ) : (
                <span className="daily-adspin-done">
                  <Check size={12} strokeWidth={3} /> Done
                </span>
              )}
            </div>
          ) : null}
          {!daily.wheelAvailable && !hasMegaSpins ? (
            <div className="daily-mega-promo">
              <div className="daily-mega-promo-copy">
                <strong>
                  <Sparkles size={13} /> Mega Wheel
                </strong>
                <small>Every prize ×5 · 3 spins for {megaPrice}.</small>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onOpenWheel('offer')}>
                Get spins
              </button>
            </div>
          ) : null}
          <details className="wheel-odds">
            <summary>Prize odds</summary>
            <p>Each spin is a secure random draw with these exact chances.</p>
            <div className="wheel-odds-grid">
              {WHEEL_ODDS.map((odd) => (
                <span key={odd.chips}>
                  <b>{formatChips(odd.chips)}</b> chips · {odd.weight}%
                </span>
              ))}
            </div>
          </details>
        </section>

        <section className="daily-streak-section" aria-labelledby="daily-streak-heading">
          <div className="daily-streak-head">
            <div>
              <span className="kicker">LOGIN STREAK</span>
              <h3 id="daily-streak-heading">
                Day {daily.loginDay} of {DAILY_LOGIN_REWARDS.length}
              </h3>
            </div>
            <span className="daily-streak-note">
              {daily.claimedToday ? 'Claimed today' : 'Ready to claim'}
            </span>
          </div>

          <div className="daily-track">
            <span className="daily-week-name">WEEK 1</span>
            <div className="daily-grid">{DAILY_LOGIN_REWARDS.slice(0, 7).map((reward) => renderDay(reward, 1))}</div>
            <span className="daily-week-name">WEEK 2</span>
            <div className="daily-grid">{DAILY_LOGIN_REWARDS.slice(7, 14).map((reward) => renderDay(reward, 2))}</div>
          </div>

          <button
            type="button"
            className="btn btn-gold btn-block daily-claim-btn"
            onClick={() => void claimReward()}
            disabled={claiming || !profile.daily.claimAvailable}
          >
            {claiming
              ? 'Claiming…'
              : daily.claimAvailable
                ? `Claim Day ${daily.loginDay} · +${formatChips(todayReward.chips)} chips`
                : `Day ${daily.loginDay} claimed today`}
          </button>
          <p className="daily-streak-caption">
            {daily.claimAvailable
              ? `Miss a day and the streak restarts at Day 1. ${
                  todayReward.label ? `${todayReward.label} today.` : ''
                }`
              : `Come back tomorrow for Day ${nextDay} · +${formatChips(nextReward.chips)} chips${
                  nextDay === 1 ? ' (new cycle)' : ''
                }.`}
          </p>
        </section>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="daily-foot">
          <span className="daily-balance">
            <ChipIcon size={13} /> Balance {formatChips(profile.chips)} chips
          </span>
          <button type="button" className="btn btn-secondary btn-block" onClick={onClose}>
            Back to the lobby
          </button>
          <p className="daily-reset-note">Daily gifts reset at 00:00 UTC. Play chips only.</p>
        </div>
      </Modal>

      {spinAd ? (
        <AdBreakPlayer
          sessionId={spinAd.sessionId}
          ads={spinAd.ads}
          rewardNote={
            <>
              <Tv size={14} /> +1 daily spin after both ads
            </>
          }
          loadingText="Adding your extra spin…"
          onComplete={finishSpinAd}
        />
      ) : null}

      {spinAdWon ? (
        <Modal onClose={() => setSpinAdWon(false)} className="ad-modal">
          <div className="checkout-success ad-success">
            <div className="success-confetti" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, index) => (
                <span key={index} style={{ '--i': index } as CSSProperties} />
              ))}
            </div>
            <span className="success-check">
              <Check size={28} strokeWidth={3} />
            </span>
            <span className="modal-kicker">ADS COMPLETE</span>
            <h2>Extra spin ready!</h2>
            <p className="checkout-success-copy">
              Spin the wheel again for another prize. The extra spin is good until the daily reset.
            </p>
            <button
              type="button"
              className="btn btn-gold btn-block btn-lg"
              onClick={() => {
                setSpinAdWon(false);
                onOpenWheel('daily');
              }}
            >
              Spin the wheel
            </button>
            <button type="button" className="btn btn-ghost btn-block" onClick={() => setSpinAdWon(false)}>
              Later
            </button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
