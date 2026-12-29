import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, X } from 'lucide-react';
import {
  DAILY_WHEEL_SEGMENTS,
  MEGA_SPIN_PACK,
  MEGA_WHEEL_MULTIPLIER,
  WHEEL_SPIN_MS,
  WHEEL_SPIN_TURNS,
  formatChips,
  megaSpinPrize
} from '../../shared/catalog';
import { formatLocalPrice, savedCurrency } from '../../shared/currency';
import type { Profile } from '../../shared/types';
import { api, newRequestId } from '../lib/api';
import { PAYMENTS_ENABLED } from '../lib/features';
import { useI18n } from '../i18n';
import { playSound } from '../lib/sound';
import { ChipIcon } from './ui';

export type WheelShowMode = 'daily' | 'mega' | 'offer';

interface WheelShowProps {
  profile: Profile;
  initialMode: WheelShowMode;
  onProfileChange: (profile: Profile) => void;
  onClose: () => void;
}

interface WheelResponse {
  profile: Profile;
  segmentIndex: number;
  prize: number;
  label: string;
}

type Phase = 'ready' | 'spinning' | 'won' | 'offer';

export const SEGMENT_ANGLE = 360 / DAILY_WHEEL_SEGMENTS.length;
export const WHEEL_GRADIENT = `conic-gradient(${DAILY_WHEEL_SEGMENTS.map(
  (segment, index) =>
    `${segment.color} ${index * SEGMENT_ANGLE}deg ${(index + 1) * SEGMENT_ANGLE}deg`
).join(', ')})`;

/** Prize odds grouped by prize, so repeated prize slices show one line. */
export const WHEEL_ODDS: { chips: number; weight: number }[] = [];
for (const segment of DAILY_WHEEL_SEGMENTS) {
  const entry = WHEEL_ODDS.find((odd) => odd.chips === segment.chips);
  if (entry) entry.weight += segment.weight;
  else WHEEL_ODDS.push({ chips: segment.chips, weight: segment.weight });
}
WHEEL_ODDS.sort((a, b) => a.chips - b.chips);

/** Labels drawn on the wheel: Mega spins show the multiplied prize. */
function wheelSegments(mega: boolean) {
  return DAILY_WHEEL_SEGMENTS.map((segment) => {
    const chips = mega ? megaSpinPrize(segment.chips) : segment.chips;
    return { ...segment, chips, label: formatChips(chips) };
  });
}
const DAILY_SEGMENTS = wheelSegments(false);
const MEGA_SEGMENTS = wheelSegments(true);
const MEGA_MIN_PRIZE = Math.min(...MEGA_SEGMENTS.map((segment) => segment.chips));
const MEGA_MAX_PRIZE = Math.max(...MEGA_SEGMENTS.map((segment) => segment.chips));

/* The big wheel show: long spin with a slow, teasing stop. */
const REVEAL_MS = WHEEL_SPIN_MS + 500;
const RIM_BULBS = Array.from({ length: 24 }, (_, index) => index);
const GLITTER = Array.from({ length: 16 }, (_, index) => ({
  left: `${((index * 37 + 9) % 92) + 3}%`,
  top: `${((index * 53 + 11) % 86) + 4}%`,
  delay: `${((index * 7) % 10) * 0.24}s`,
  size: 5 + ((index * 3) % 8)
}));

function canSpinMega(profile: Profile): boolean {
  return profile.daily.megaSpins > 0 || profile.daily.unlimitedSpins;
}

function resolveMode(mode: WheelShowMode, profile: Profile): WheelShowMode {
  // Without payments, never show the paid Mega Wheel offer.
  if (!PAYMENTS_ENABLED) return mode === 'mega' && canSpinMega(profile) ? 'mega' : 'daily';
  if (mode === 'daily') return profile.daily.wheelAvailable ? 'daily' : 'offer';
  if (mode === 'mega') return canSpinMega(profile) ? 'mega' : 'offer';
  return 'offer';
}

export function WheelShow({ profile, initialMode, onProfileChange, onClose }: WheelShowProps) {
  const { t } = useI18n();
  const resolved = resolveMode(initialMode, profile);
  const [mode, setMode] = useState<WheelShowMode>(resolved);
  const [phase, setPhase] = useState<Phase>(resolved === 'offer' ? 'offer' : 'ready');
  const [rotation, setRotation] = useState(0);
  const [reveal, setReveal] = useState<{ prize: number; mega: boolean } | null>(null);
  const [nearlyThere, setNearlyThere] = useState(false);
  const [error, setError] = useState('');
  const [coinRain, setCoinRain] = useState(0);
  const [buying, setBuying] = useState(false);
  const [checkoutOn, setCheckoutOn] = useState(true);
  const [currency] = useState(savedCurrency);
  const resultTimer = useRef<number | null>(null);
  const rainTimer = useRef<number | null>(null);
  const teaseTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resultTimer.current) window.clearTimeout(resultTimer.current);
      if (rainTimer.current) window.clearTimeout(rainTimer.current);
      if (teaseTimer.current) window.clearTimeout(teaseTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!PAYMENTS_ENABLED) return;
    let cancelled = false;
    api<{ testCheckout: boolean }>('/api/config')
      .then((res) => {
        if (!cancelled) setCheckoutOn(Boolean(res.testCheckout));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  /* If the offer behind the wheel changes (for example after a race), switch to the offer.
     With payments off, close the wheel when there is no spin left to use. */
  useEffect(() => {
    if (phase !== 'ready') return;
    if (mode === 'daily' && !profile.daily.wheelAvailable) {
      if (PAYMENTS_ENABLED) {
        setMode('offer');
        setPhase('offer');
      } else {
        onClose();
      }
    } else if (mode === 'mega' && !canSpinMega(profile)) {
      if (PAYMENTS_ENABLED) {
        setMode('offer');
        setPhase('offer');
      } else {
        onClose();
      }
    }
  }, [phase, mode, profile, onClose]);

  const pourCoins = () => {
    setCoinRain((count) => count + 1);
    if (rainTimer.current) window.clearTimeout(rainTimer.current);
    rainTimer.current = window.setTimeout(() => {
      rainTimer.current = null;
      setCoinRain(0);
    }, 3200);
  };

  const refreshProfile = async () => {
    try {
      const res = await api<{ profile: Profile }>('/api/profile');
      onProfileChange(res.profile);
    } catch {
      // The message on screen already explains the failed action.
    }
  };

  const startSpin = async (kind: 'daily' | 'mega') => {
    if (phase === 'spinning' || phase === 'offer' || buying) return;
    if (kind === 'daily' && !profile.daily.wheelAvailable) return;
    if (kind === 'mega' && !canSpinMega(profile)) return;
    setMode(kind);
    setPhase('spinning');
    setNearlyThere(false);
    setError('');
    setReveal(null);
    playSound('wheel');
    try {
      const res = await api<WheelResponse>('/api/daily/wheel', {
        method: 'POST',
        body: kind === 'mega' ? { mega: true } : {}
      });
      onProfileChange(res.profile);
      // Let the stage paint at its start angle first, so the rotor always animates.
      await new Promise<void>((resolve) => window.setTimeout(resolve, 120));
      const target = res.segmentIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
      setRotation((previous) => {
        const current = ((previous % 360) + 360) % 360;
        const delta = (360 - ((current + target) % 360)) % 360;
        return previous + WHEEL_SPIN_TURNS * 360 + delta;
      });
      teaseTimer.current = window.setTimeout(() => setNearlyThere(true), WHEEL_SPIN_MS - 1900);
      resultTimer.current = window.setTimeout(() => {
        setNearlyThere(false);
        setReveal({ prize: res.prize, mega: kind === 'mega' });
        setPhase('won');
        playSound('prize');
        pourCoins();
      }, REVEAL_MS);
    } catch (spinError) {
      setNearlyThere(false);
      setPhase('ready');
      setError(spinError instanceof Error ? t(spinError.message) : t('Could not spin the wheel.'));
      await refreshProfile();
    }
  };

  const collectDaily = () => {
    setError('');
    setReveal(null);
    // An extra spin earned from adverts goes right after the free spin.
    if (profile.daily.wheelAvailable) {
      setMode('daily');
      setPhase('ready');
      return;
    }
    if (!PAYMENTS_ENABLED) {
      onClose();
      return;
    }
    setMode('offer');
    setPhase('offer');
  };

  const megaBuyKeyRef = useRef('');
  const buyMegaSpins = async () => {
    if (buying) return;
    // The same id is reused after an error, so a retry cannot buy twice.
    if (!megaBuyKeyRef.current) megaBuyKeyRef.current = newRequestId();
    setBuying(true);
    setError('');
    try {
      const res = await api<{ profile: Profile }>('/api/wallet/test-purchase', {
        method: 'POST',
        body: { packId: MEGA_SPIN_PACK.id, currency, idempotencyKey: megaBuyKeyRef.current }
      });
      megaBuyKeyRef.current = '';
      onProfileChange(res.profile);
      playSound('coin');
      setMode('mega');
      setPhase('ready');
      setReveal(null);
    } catch (buyError) {
      setError(buyError instanceof Error ? t(buyError.message) : t('Could not buy Mega spins.'));
      await refreshProfile();
    } finally {
      setBuying(false);
    }
  };

  const segments = mode === 'mega' ? MEGA_SEGMENTS : DAILY_SEGMENTS;
  const megaSpins = profile.daily.megaSpins;
  const unlimitedSpins = profile.daily.unlimitedSpins;
  const megaReady = megaSpins > 0 || unlimitedSpins;
  const megaPrice = formatLocalPrice(MEGA_SPIN_PACK.priceUsd, currency);
  const spinning = phase === 'spinning';
  const won = phase === 'won';
  const showClose = phase !== 'spinning' && !buying;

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

      {createPortal(
        <div
          className={`wheel-show ${mode === 'mega' ? 'wheel-show-mega' : ''} ${
            spinning ? 'wheel-show-spinning' : ''
          } ${won ? 'wheel-show-won' : ''} ${phase === 'offer' ? 'wheel-show-offer' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label={
            phase === 'offer'
              ? t('Mega Wheel offer')
              : mode === 'mega'
                ? t('Mega prize wheel show')
                : t('Daily prize wheel show')
          }
          style={{ '--spin-ms': `${WHEEL_SPIN_MS}ms` } as CSSProperties}
        >
          <div className="wheel-show-beams" aria-hidden="true" />
          <div className="wheel-show-glitter" aria-hidden="true">
            {GLITTER.map((spark, index) => (
              <i
                key={index}
                style={{
                  left: spark.left,
                  top: spark.top,
                  width: spark.size,
                  height: spark.size,
                  animationDelay: spark.delay
                }}
              />
            ))}
          </div>
          {showClose ? (
            <button
              type="button"
              className="icon-btn wheel-show-close"
              onClick={onClose}
              aria-label={t('Close the wheel')}
            >
              <X size={19} />
            </button>
          ) : null}

          {phase === 'offer' ? (
            <div className="mega-offer">
              <span className="wheel-show-kicker">{t('MEGA WHEEL')}</span>
              <h2 className="mega-offer-title">{t('The Mega Wheel')}</h2>
              <p className="mega-offer-tag">
                {t('Every prize is {multiplier}× bigger.', { multiplier: MEGA_WHEEL_MULTIPLIER })}
              </p>
              <div className="mega-offer-art" aria-hidden="true">
                <div className="mega-offer-aura" />
                <div className="mega-offer-wheel" style={{ background: WHEEL_GRADIENT }}>
                  <span className="mega-offer-wheel-shine" />
                </div>
                <span className="mega-offer-badge">×{MEGA_WHEEL_MULTIPLIER}</span>
              </div>
              <div className="mega-offer-chips">
                <span>
                  <ChipIcon size={13} />{' '}
                  {t('{min} – {max} chips a spin', {
                    min: formatChips(MEGA_MIN_PRIZE),
                    max: formatChips(MEGA_MAX_PRIZE)
                  })}
                </span>
                <span>{t('{n} spins', { n: 3 })}</span>
              </div>
              {megaReady ? (
                <>
                  <p className="mega-offer-note">
                    {unlimitedSpins ? (
                      <>
                        {t('You have')} <strong>{t('unlimited Mega spins')}</strong> {t('ready.')}
                      </>
                    ) : (
                      <>
                        {t('You have')}{' '}
                        <strong>
                          {megaSpins === 1
                            ? t('{n} Mega spin', { n: megaSpins })
                            : t('{n} Mega spins', { n: megaSpins })}
                        </strong>{' '}
                        {t('ready.')}
                      </>
                    )}
                  </p>
                  <button
                    type="button"
                    className="btn btn-gold btn-block btn-lg mega-offer-buy"
                    onClick={() => {
                      setError('');
                      setMode('mega');
                      setPhase('ready');
                    }}
                  >
                    <Sparkles size={18} /> {t('Spin the Mega Wheel')}
                  </button>
                </>
              ) : (
                <>
                  <p className="mega-offer-note">
                    {t('Three Mega spins for')} <strong>{megaPrice}</strong>.
                  </p>
                  {checkoutOn ? (
                    <button
                      type="button"
                      className="btn btn-gold btn-block btn-lg mega-offer-buy"
                      onClick={() => void buyMegaSpins()}
                      disabled={buying}
                    >
                      {buying
                        ? t('Processing payment…')
                        : t('Get {name} · {price}', {
                            name: t(MEGA_SPIN_PACK.name),
                            price: megaPrice
                          })}
                    </button>
                  ) : (
                    <p className="mega-offer-off">{t('Mega spins are not on sale right now.')}</p>
                  )}
                </>
              )}
              {error ? (
                <p className="form-error" role="alert">
                  {error}
                </p>
              ) : null}
              <button type="button" className="btn btn-ghost btn-block" onClick={onClose} disabled={buying}>
                {t('No thanks')}
              </button>
              <p className="mega-offer-fine">
                {t('Prizes are {multiplier}× the daily wheel, from {min} to {max} chips. Play chips only.', {
                  multiplier: MEGA_WHEEL_MULTIPLIER,
                  min: formatChips(MEGA_MIN_PRIZE),
                  max: formatChips(MEGA_MAX_PRIZE)
                })}
              </p>
            </div>
          ) : (
            <>
              <header className="wheel-show-head">
                <span className="wheel-show-kicker">
                  {mode === 'mega'
                    ? t('MEGA WHEEL · PRIZES ×{multiplier}', { multiplier: MEGA_WHEEL_MULTIPLIER })
                    : t('DAILY JACKPOT SPIN')}
                </span>
                <h2>{mode === 'mega' ? t('The Mega Wheel') : t('The Golden Wheel')}</h2>
              </header>

              <div className="wheel-show-stage" aria-hidden="true">
                <div className="wheel-show-halo" />
                <div className="wheel-show-rim">
                  {RIM_BULBS.map((bulb) => (
                    <i
                      key={bulb}
                      style={{
                        transform: `rotate(${bulb * (360 / RIM_BULBS.length)}deg) translateY(calc(var(--wheel-size) / -2 - 9px))`,
                        animationDelay: `${(bulb % 6) * -0.14}s`
                      }}
                    />
                  ))}
                </div>
                <div className="wheel-show-pointer" />
                <div className="wheel-show-rotor" style={{ transform: `rotate(${rotation}deg)` }}>
                  <div className="wheel-show-disc" style={{ background: WHEEL_GRADIENT }}>
                    <div
                      className="wheel-show-lines"
                      style={{ '--seg-angle': `${SEGMENT_ANGLE}deg` } as CSSProperties}
                    />
                    <div className="wheel-show-shine" />
                    {segments.map((segment, index) => (
                      <span
                        key={segment.id}
                        className={`wheel-show-slot ${segment.chips >= 500 ? 'wheel-show-slot-big' : ''} ${
                          mode === 'mega' ? 'wheel-show-slot-mega' : ''
                        }`}
                        style={{ transform: `rotate(${index * SEGMENT_ANGLE + SEGMENT_ANGLE / 2}deg)` }}
                      >
                        <span className="wheel-show-label" style={{ color: segment.ink }}>
                          {segment.label}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="wheel-show-hub">
                  <Sparkles size={mode === 'mega' ? 15 : 17} />
                  <small>
                    {mode === 'mega'
                      ? t('MEGA ×{multiplier}', { multiplier: MEGA_WHEEL_MULTIPLIER })
                      : t('DAILY')}
                  </small>
                </div>
              </div>

              <div className="wheel-show-foot">
                {phase === 'ready' ? (
                  <div className="wheel-show-ready" role="status">
                    <p className="wheel-show-copy">
                      {mode === 'mega'
                        ? unlimitedSpins
                          ? t('Unlimited Mega spins.')
                          : megaSpins === 1
                            ? t('{n} Mega spin left.', { n: megaSpins })
                            : t('{n} Mega spins left.', { n: megaSpins })
                        : profile.daily.wheelClaimedToday && profile.daily.bonusSpins > 0
                          ? t('Your extra spin is ready.')
                          : t('Your free spin is ready.')}
                    </p>
                    <button
                      type="button"
                      className="btn btn-gold btn-block btn-lg wheel-show-collect wheel-show-spin"
                      onClick={() => void startSpin(mode === 'mega' ? 'mega' : 'daily')}
                    >
                      <Sparkles size={18} /> {t('Spin')}
                    </button>
                  </div>
                ) : spinning ? (
                  <p className="wheel-show-copy" role="status">
                    {nearlyThere ? t('Easy now… almost there…') : t('Spinning the wheel…')}
                  </p>
                ) : won && reveal ? (
                  <div className="wheel-show-result" role="status">
                    <span className="wheel-show-won-kicker">
                      {reveal.mega
                        ? t('MEGA WIN · PRIZES ×{multiplier}', { multiplier: MEGA_WHEEL_MULTIPLIER })
                        : t('YOU WON')}
                    </span>
                    <strong>{t('+{chips} chips!', { chips: formatChips(reveal.prize) })}</strong>
                    {reveal.mega ? (
                      megaReady ? (
                        <button
                          type="button"
                          className="btn btn-gold btn-block btn-lg wheel-show-collect"
                          onClick={() => void startSpin('mega')}
                        >
                          {unlimitedSpins
                            ? t('Spin again')
                            : t('Spin again · {n} left', { n: megaSpins })}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-gold btn-block btn-lg wheel-show-collect"
                          onClick={onClose}
                        >
                          {t('Collect chips')}
                        </button>
                      )
                    ) : (
                      <button
                        type="button"
                        className="btn btn-gold btn-block btn-lg wheel-show-collect"
                        onClick={collectDaily}
                      >
                        {t('Collect chips')}
                      </button>
                    )}
                  </div>
                ) : null}
                {error ? (
                  <p className="form-error wheel-show-error" role="alert">
                    {error}
                  </p>
                ) : null}
              </div>
            </>
          )}
        </div>,
        document.body
      )}
    </>
  );
}
