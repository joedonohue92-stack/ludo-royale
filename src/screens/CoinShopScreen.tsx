import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Check, Crown, Gem, ShieldCheck, Sparkles, X } from 'lucide-react';
import {
  CHIP_PACKS,
  DAILY_WHEEL_SEGMENTS,
  MAX_PLAYER_LEVEL,
  MEGA_SPIN_PACK,
  MEGA_WHEEL_MULTIPLIER,
  formatChips,
  levelUpChips,
  megaSpinPrize,
  xpProgress
} from '../../shared/catalog';
import {
  CURRENCIES,
  detectCurrency,
  formatLocalPrice,
  formatMoney,
  localPrice,
  normalizeCurrency
} from '../../shared/currency';
import type { ChipPack, Profile } from '../../shared/types';
import { api, newRequestId } from '../lib/api';
import { useI18n } from '../i18n';
import { playSound } from '../lib/sound';
import type { ToastTone } from '../types';
import { AdRewardCard } from '../components/AdReward';
import { WHEEL_GRADIENT, type WheelShowMode } from '../components/WheelShow';
import { ChipIcon, Modal } from '../components/ui';

interface CoinShopScreenProps {
  profile: Profile;
  onProfileChange: (profile: Profile) => void;
  onToast: (text: string, tone?: ToastTone) => void;
  onOpenBoards: () => void;
  onOpenWheel: (mode: WheelShowMode) => void;
}

type ShopCheckoutItem = { kind: 'pack'; pack: ChipPack } | { kind: 'mega' };

const MEGA_MIN_PRIZE = Math.min(...DAILY_WHEEL_SEGMENTS.map((segment) => megaSpinPrize(segment.chips)));
const MEGA_MAX_PRIZE = Math.max(...DAILY_WHEEL_SEGMENTS.map((segment) => megaSpinPrize(segment.chips)));

/** Small Mega Wheel disc, shared by the shop offer card and its checkout. */
function MegaWheelArt() {
  return (
    <div className="mega-shop-art" aria-hidden="true">
      <div className="mega-offer-aura" />
      <div className="mega-offer-wheel" style={{ background: WHEEL_GRADIENT }}>
        <div className="mega-offer-wheel-shine" />
      </div>
      <span className="mega-offer-badge">×{MEGA_WHEEL_MULTIPLIER}</span>
    </div>
  );
}

export function CoinShopScreen({
  profile,
  onProfileChange,
  onToast,
  onOpenBoards,
  onOpenWheel
}: CoinShopScreenProps) {
  const { t } = useI18n();
  const errorText = (error: unknown): string =>
    error instanceof Error ? t(error.message) : t('Something went wrong. Please try again.');
  const [checkoutItem, setCheckoutItem] = useState<ShopCheckoutItem | null>(null);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutDone, setCheckoutDone] = useState<{
    item: ShopCheckoutItem;
    unlockedVault: boolean;
    balance: number;
    megaSpins: number;
  } | null>(null);
  const [checkoutOn, setCheckoutOn] = useState(true);
  const checkoutKeyRef = useRef('');
  const [currency, setCurrency] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('ludo_royale_currency');
      if (saved) return normalizeCurrency(saved);
    } catch {
      // Private mode can block storage.
    }
    return detectCurrency();
  });

  useEffect(() => {
    try {
      localStorage.setItem('ludo_royale_currency', currency);
    } catch {
      // Private mode can block storage.
    }
  }, [currency]);

  useEffect(() => {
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

  const openCheckout = (item: ShopCheckoutItem) => {
    checkoutKeyRef.current = newRequestId();
    setCheckoutItem(item);
    setCheckoutDone(null);
    setCheckoutError('');
    setCheckoutBusy(false);
  };

  const closeCheckout = () => {
    if (checkoutBusy) return;
    setCheckoutItem(null);
    setCheckoutDone(null);
    setCheckoutError('');
  };

  const payForItem = async () => {
    if (!checkoutItem || checkoutBusy) return;
    setCheckoutBusy(true);
    setCheckoutError('');
    if (!checkoutKeyRef.current) checkoutKeyRef.current = newRequestId();
    try {
      const res = await api<{ profile: Profile }>('/api/wallet/test-purchase', {
        method: 'POST',
        body: {
          packId: checkoutItem.kind === 'pack' ? checkoutItem.pack.id : MEGA_SPIN_PACK.id,
          currency,
          idempotencyKey: checkoutKeyRef.current
        }
      });
      const unlockedVault = checkoutItem.kind === 'pack' && !profile.vaultUnlocked;
      onProfileChange(res.profile);
      setCheckoutDone({
        item: checkoutItem,
        unlockedVault,
        balance: res.profile.chips,
        megaSpins: res.profile.daily.megaSpins
      });
      playSound('coin');
    } catch (error) {
      setCheckoutError(errorText(error));
    } finally {
      setCheckoutBusy(false);
    }
  };

  const xp = xpProgress(profile.xp);
  const nextLevel = Math.min(MAX_PLAYER_LEVEL, xp.level + 1);
  const upcomingLevels = Array.from({ length: 4 }, (_, i) => xp.level + 1 + i).filter(
    (level) => level <= MAX_PLAYER_LEVEL
  );
  const megaSpins = profile.daily.megaSpins;
  const unlimitedSpins = profile.daily.unlimitedSpins;
  const megaPrice = formatLocalPrice(MEGA_SPIN_PACK.priceUsd, currency);
  const checkoutPack = checkoutItem?.kind === 'pack' ? checkoutItem.pack : null;
  const donePack = checkoutDone?.item.kind === 'pack' ? checkoutDone.item.pack : null;
  const startMegaWheel = () => {
    setCheckoutItem(null);
    setCheckoutDone(null);
    onOpenWheel('mega');
  };

  return (
    <div className="chips-panel coins-panel">
      <AdRewardCard profile={profile} onProfileChange={onProfileChange} onToast={onToast} />

      <div className="chips-intro">
        <div>
          <span className="kicker">{t('COIN SHOP')}</span>
          <h2>{t('Top up your stack.')}</h2>
          <p>
            {t(
              'Offers run from {min} to {max} chips. Use chips for table entries and boutique unlocks. Your first pack opens the Vault collection for good.',
              {
                min: formatChips(CHIP_PACKS[0].chips),
                max: formatChips(CHIP_PACKS[CHIP_PACKS.length - 1].chips)
              }
            )}
          </p>
        </div>
      </div>

      <section className="mega-shop-card" aria-labelledby="mega-shop-heading">
        <div className="mega-shop-main">
          <MegaWheelArt />
          <div className="mega-shop-copy">
            <span className="kicker">{t('MEGA WHEEL')}</span>
            <h3 id="mega-shop-heading">{t('The Mega Wheel')}</h3>
            <p>
              {t('Every prize is {multiplier}× bigger: {min} to {max} chips a spin.', {
                multiplier: MEGA_WHEEL_MULTIPLIER,
                min: formatChips(MEGA_MIN_PRIZE),
                max: formatChips(MEGA_MAX_PRIZE)
              })}
            </p>
          </div>
        </div>
        {unlimitedSpins ? (
          <>
            <p className="mega-shop-note">
              <Sparkles size={14} aria-hidden="true" /> <strong>{t('Unlimited Mega spins')}</strong>{' '}
              {t('are on for this account.')}
            </p>
            <button type="button" className="btn btn-gold btn-block btn-lg" onClick={() => onOpenWheel('mega')}>
              <Sparkles size={18} /> {t('Spin the Mega Wheel')}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-block"
              onClick={() => {
                if (checkoutOn) openCheckout({ kind: 'mega' });
                else onToast(t('Mega spins are not on sale right now.'), 'info');
              }}
              aria-label={t('Get {name} for {price}. Every prize is {multiplier} times bigger.', {
                name: t(MEGA_SPIN_PACK.name),
                price: megaPrice,
                multiplier: MEGA_WHEEL_MULTIPLIER
              })}
            >
              {t('Get {name} · {price}', { name: t(MEGA_SPIN_PACK.name), price: megaPrice })}
            </button>
          </>
        ) : megaSpins > 0 ? (
          <>
            <p className="mega-shop-note">
              <Sparkles size={14} aria-hidden="true" /> {t('You have')}{' '}
              <strong>
                {megaSpins === 1
                  ? t('{n} Mega spin', { n: megaSpins })
                  : t('{n} Mega spins', { n: megaSpins })}
              </strong>{' '}
              {t('ready.')}
            </p>
            <button type="button" className="btn btn-gold btn-block btn-lg" onClick={() => onOpenWheel('mega')}>
              <Sparkles size={18} /> {t('Spin the Mega Wheel')}
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn btn-gold btn-block btn-lg"
            onClick={() => {
              if (checkoutOn) openCheckout({ kind: 'mega' });
              else onToast(t('Mega spins are not on sale right now.'), 'info');
            }}
            aria-label={t('Get {name} for {price}. Every prize is {multiplier} times bigger.', {
              name: t(MEGA_SPIN_PACK.name),
              price: megaPrice,
              multiplier: MEGA_WHEEL_MULTIPLIER
            })}
          >
            <Sparkles size={18} />{' '}
            {t('Get {name} · {price}', { name: t(MEGA_SPIN_PACK.name), price: megaPrice })}
          </button>
        )}
      </section>

      <div className="currency-row">
        <label htmlFor="chip-currency">
          <span>{t('Currency')}</span>
          <select
            id="chip-currency"
            className="currency-select"
            value={currency}
            onChange={(event) => setCurrency(normalizeCurrency(event.target.value))}
            aria-label={t('Currency for chip prices')}
          >
            {CURRENCIES.map((option) => (
              <option key={option.code} value={option.code}>
                {option.code} · {option.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section className="level-reward-card" aria-labelledby="level-reward-heading">
        <div className="level-reward-head">
          <div>
            <span className="kicker">{t('XP & LEVELS')}</span>
            <h3 id="level-reward-heading">{t('Level up for chips.')}</h3>
          </div>
          <span className="level-reward-badge">
            <Crown size={13} /> {t('LV {level}', { level: xp.level })}
          </span>
        </div>
        <p className="level-reward-copy">
          {t(
            'Win a game for +150 XP or lose for +40 XP. Higher tables add bonus XP. Every level pays more chips than the one before.'
          )}
        </p>
        <div className="level-reward-current">
          <div className="level-reward-now">
            <strong>{t('Level {level}', { level: xp.level })}</strong>
            <small>
              {xp.inLevel} / {xp.needed} XP
            </small>
          </div>
          <div className="progress-track">
            <span style={{ width: `${xp.pct}%` }} />
          </div>
          <small className="level-reward-next">
            {xp.level >= MAX_PLAYER_LEVEL
              ? t('You reached the top level.')
              : t('{xp} XP to level {level} (+{chips} chips)', {
                  xp: xp.toNext,
                  level: nextLevel,
                  chips: formatChips(levelUpChips(nextLevel))
                })}
          </small>
        </div>
        {upcomingLevels.length ? (
          <div className="level-reward-list">
            {upcomingLevels.map((level) => (
              <div
                key={level}
                className={`level-reward-row ${level === nextLevel ? 'level-reward-row-next' : ''}`}
              >
                <span className="level-reward-lv">{level}</span>
                <span className="level-reward-name">{t('Level {level}', { level })}</span>
                <span className="level-reward-pay">
                  <ChipIcon size={13} /> +{formatChips(levelUpChips(level))}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      <div className="pack-grid">
        {CHIP_PACKS.map((pack) => (
          <button
            key={pack.id}
            type="button"
            className="pack-card"
            style={{ '--pack-accent': pack.accent } as CSSProperties}
            onClick={() => {
              if (checkoutOn) openCheckout({ kind: 'pack', pack });
              else onToast(t('Chip packs are not on sale right now.'), 'info');
            }}
            aria-label={t('{name}: {chips} chips for {price}.', {
              name: t(pack.name),
              chips: formatChips(pack.chips),
              price: formatLocalPrice(pack.priceUsd, currency)
            })}
          >
            {pack.badge ? <span className="pack-badge">{t(pack.badge)}</span> : null}
            <span className="pack-art" aria-hidden="true">
              <ChipIcon size={32} className="stack-chip stack-a" />
              <ChipIcon size={38} className="stack-chip stack-b" />
              <ChipIcon size={46} className="stack-chip stack-c" />
            </span>
            <span className="pack-name">{t(pack.name)}</span>
            <span className="pack-chips">
              +{formatChips(pack.chips)} <small>{t('chips')}</small>
            </span>
            <span className="pack-tagline">{t(pack.tagline)}</span>
            <span className="pack-buy">
              {t('Buy · {price}', { price: formatLocalPrice(pack.priceUsd, currency) })}
            </span>
          </button>
        ))}
      </div>

      <AdRewardCard
        profile={profile}
        onProfileChange={onProfileChange}
        onToast={onToast}
        className="ad-reward-card-shop"
      />

      <div className="vault-note">
        <span className="vault-note-icon">
          <Gem size={19} />
        </span>
        <div>
          <strong>{t('The Vault collection')}</strong>
          <p>
            {t(
              'Vault access opens with any chip purchase. It cannot be earned through play. Once open, exclusive boards, dice and portraits can be unlocked with chips.'
            )}
          </p>
        </div>
      </div>
      <p className="fine-print center-fineprint">
        {checkoutOn
          ? t('Chips have no cash value.')
          : t('Chip packs are not on sale right now. Chips you earn from play still work at every table.')}
      </p>

      {checkoutItem ? (
        <Modal onClose={closeCheckout} dismissable={!checkoutBusy} className="checkout-modal">
          {checkoutDone ? (
            checkoutDone.item.kind === 'mega' ? (
              <div className="checkout-success">
                <div className="success-confetti" aria-hidden="true">
                  {Array.from({ length: 12 }).map((_, index) => (
                    <span key={index} style={{ '--i': index } as CSSProperties} />
                  ))}
                </div>
                <span className="success-check">
                  <Check size={27} strokeWidth={3} />
                </span>
                <span className="modal-kicker">{t('PAYMENT COMPLETE')}</span>
                <h2>{t('+{name}', { name: t(MEGA_SPIN_PACK.name) })}</h2>
                <p className="checkout-success-copy">
                  {t('You have')}{' '}
                  <strong>
                    {checkoutDone.megaSpins === 1
                      ? t('{n} Mega spin', { n: checkoutDone.megaSpins })
                      : t('{n} Mega spins', { n: checkoutDone.megaSpins })}{' '}
                    {t('ready')}
                  </strong>
                  .{' '}
                  {t('Every prize is {multiplier}× the daily wheel.', {
                    multiplier: MEGA_WHEEL_MULTIPLIER
                  })}
                </p>
                <button type="button" className="btn btn-gold btn-block btn-lg" onClick={startMegaWheel}>
                  <Sparkles size={18} /> {t('Spin the Mega Wheel')}
                </button>
                <button type="button" className="btn btn-ghost btn-block" onClick={closeCheckout}>
                  {t('Back to the Coin Shop')}
                </button>
              </div>
            ) : donePack ? (
              <div className="checkout-success">
                <div className="success-confetti" aria-hidden="true">
                  {Array.from({ length: 12 }).map((_, index) => (
                    <span key={index} style={{ '--i': index } as CSSProperties} />
                  ))}
                </div>
                <span className="success-check">
                  <Check size={28} strokeWidth={3} />
                </span>
                <span className="modal-kicker">{t('PAYMENT COMPLETE')}</span>
                <h2>{t('+{chips} chips', { chips: formatChips(donePack.chips) })}</h2>
                <p className="checkout-success-copy">
                  {t('Your balance is now')}{' '}
                  <strong>{t('{chips} chips', { chips: formatChips(checkoutDone.balance) })}</strong>.
                </p>
                {checkoutDone.unlockedVault ? (
                  <div className="unlocked-note">
                    <Gem size={18} />
                    <span>
                      <strong>{t('Vault unlocked.')}</strong>{' '}
                      {t('Exclusive boards, dice and portraits are now open to buy.')}
                    </span>
                  </div>
                ) : null}
                <button
                  type="button"
                  className="btn btn-gold btn-block btn-lg"
                  onClick={() => {
                    const openedVault = checkoutDone.unlockedVault;
                    setCheckoutItem(null);
                    setCheckoutDone(null);
                    if (openedVault) onOpenBoards();
                  }}
                >
                  {checkoutDone.unlockedVault ? t('Explore the Vault') : t('Back to the Coin Shop')}
                </button>
                <button type="button" className="btn btn-ghost btn-block" onClick={closeCheckout}>
                  {t('Done')}
                </button>
              </div>
            ) : null
          ) : checkoutPack ? (
            <>
              <button
                type="button"
                className="modal-x"
                onClick={closeCheckout}
                disabled={checkoutBusy}
                aria-label={t('Close checkout')}
              >
                <X size={19} />
              </button>
              <span className="modal-kicker">{t('COIN SHOP')}</span>
              <h2>{t(checkoutPack.name)}</h2>
              <div className="checkout-art">
                <span className="checkout-chip">
                  <ChipIcon size={64} />
                </span>
                <div>
                  <strong>+{formatChips(checkoutPack.chips)}</strong>
                  <span>{t('chips')}</span>
                </div>
              </div>
              <div className="order-summary">
                <div>
                  <span>{t('Pack')}</span>
                  <span>{t(checkoutPack.name)}</span>
                </div>
                <div>
                  <span>{t('Total')}</span>
                  <span>
                    {formatMoney(localPrice(checkoutPack.priceUsd, currency), currency)} {currency}
                  </span>
                </div>
                {!profile.vaultUnlocked ? (
                  <div className="order-bonus">
                    <span>{t('Included free')}</span>
                    <span>{t('Vault access')}</span>
                  </div>
                ) : null}
              </div>
              <div className="demo-note">
                <ShieldCheck size={18} />
                <p>
                  <strong>{t('Secure checkout.')}</strong>{' '}
                  {t('Your chips and Vault access arrive as soon as payment is complete.')}
                </p>
              </div>
              {checkoutError ? (
                <p className="form-error" role="alert">
                  {checkoutError}
                </p>
              ) : null}
              <button
                type="button"
                className="btn btn-gold btn-block btn-lg"
                disabled={checkoutBusy}
                onClick={() => void payForItem()}
              >
                {checkoutBusy
                  ? t('Processing payment…')
                  : t('Pay {price}', { price: formatLocalPrice(checkoutPack.priceUsd, currency) })}
              </button>
              <button type="button" className="btn btn-ghost btn-block" disabled={checkoutBusy} onClick={closeCheckout}>
                {t('Cancel')}
              </button>
              <p className="fine-print">{t('Chips have no cash value.')}</p>
            </>
          ) : (
            <>
              <button
                type="button"
                className="modal-x"
                onClick={closeCheckout}
                disabled={checkoutBusy}
                aria-label={t('Close checkout')}
              >
                <X size={19} />
              </button>
              <span className="modal-kicker">{t('MEGA WHEEL')}</span>
              <h2>{t('The Mega Wheel')}</h2>
              <div className="mega-checkout-art">
                <MegaWheelArt />
                <div className="mega-checkout-copy">
                  <strong>+{MEGA_SPIN_PACK.spins}</strong>
                  <span>{t('Mega spins')}</span>
                </div>
              </div>
              <div className="order-summary">
                <div>
                  <span>{t('Offer')}</span>
                  <span>{t(MEGA_SPIN_PACK.name)}</span>
                </div>
                <div>
                  <span>{t('Prizes')}</span>
                  <span>
                    {t('Every prize ×{multiplier} ({min} to {max} chips)', {
                      multiplier: MEGA_WHEEL_MULTIPLIER,
                      min: formatChips(MEGA_MIN_PRIZE),
                      max: formatChips(MEGA_MAX_PRIZE)
                    })}
                  </span>
                </div>
                <div>
                  <span>{t('Total')}</span>
                  <span>
                    {formatMoney(localPrice(MEGA_SPIN_PACK.priceUsd, currency), currency)} {currency}
                  </span>
                </div>
              </div>
              <div className="demo-note">
                <ShieldCheck size={18} />
                <p>
                  <strong>{t('Secure checkout.')}</strong>{' '}
                  {t('Your Mega spins arrive as soon as payment is complete.')}
                </p>
              </div>
              {checkoutError ? (
                <p className="form-error" role="alert">
                  {checkoutError}
                </p>
              ) : null}
              <button
                type="button"
                className="btn btn-gold btn-block btn-lg"
                disabled={checkoutBusy}
                onClick={() => void payForItem()}
              >
                {checkoutBusy
                  ? t('Processing payment…')
                  : t('Pay {price}', { price: formatLocalPrice(MEGA_SPIN_PACK.priceUsd, currency) })}
              </button>
              <button type="button" className="btn btn-ghost btn-block" disabled={checkoutBusy} onClick={closeCheckout}>
                {t('Cancel')}
              </button>
              <p className="fine-print">
                {t('Prizes are {multiplier}× the daily wheel. Play chips only.', {
                  multiplier: MEGA_WHEEL_MULTIPLIER
                })}
              </p>
            </>
          )}
        </Modal>
      ) : null}
    </div>
  );
}
