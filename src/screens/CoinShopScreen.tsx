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

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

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
          <span className="kicker">COIN SHOP</span>
          <h2>Top up your stack.</h2>
          <p>
            Offers run from {formatChips(CHIP_PACKS[0].chips)} to{' '}
            {formatChips(CHIP_PACKS[CHIP_PACKS.length - 1].chips)} chips. Use chips for table entries
            and boutique unlocks. Your first pack opens the Vault collection for good.
          </p>
        </div>
      </div>

      <section className="mega-shop-card" aria-labelledby="mega-shop-heading">
        <div className="mega-shop-main">
          <MegaWheelArt />
          <div className="mega-shop-copy">
            <span className="kicker">MEGA WHEEL</span>
            <h3 id="mega-shop-heading">The Mega Wheel</h3>
            <p>
              Every prize is <strong>{MEGA_WHEEL_MULTIPLIER}×</strong> bigger: {formatChips(MEGA_MIN_PRIZE)} to{' '}
              {formatChips(MEGA_MAX_PRIZE)} chips a spin.
            </p>
          </div>
        </div>
        {unlimitedSpins ? (
          <>
            <p className="mega-shop-note">
              <Sparkles size={14} aria-hidden="true" /> <strong>Unlimited Mega spins</strong> are on for this
              account.
            </p>
            <button type="button" className="btn btn-gold btn-block btn-lg" onClick={() => onOpenWheel('mega')}>
              <Sparkles size={18} /> Spin the Mega Wheel
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-block"
              onClick={() => {
                if (checkoutOn) openCheckout({ kind: 'mega' });
                else onToast('Mega spins are not on sale right now.', 'info');
              }}
              aria-label={`Get ${MEGA_SPIN_PACK.spins} Mega Spins for ${megaPrice}. Every prize is ${MEGA_WHEEL_MULTIPLIER} times bigger.`}
            >
              Get {MEGA_SPIN_PACK.spins} Mega Spins · {megaPrice}
            </button>
          </>
        ) : megaSpins > 0 ? (
          <>
            <p className="mega-shop-note">
              <Sparkles size={14} aria-hidden="true" /> You have{' '}
              <strong>
                {megaSpins} Mega {megaSpins === 1 ? 'spin' : 'spins'}
              </strong>{' '}
              ready.
            </p>
            <button type="button" className="btn btn-gold btn-block btn-lg" onClick={() => onOpenWheel('mega')}>
              <Sparkles size={18} /> Spin the Mega Wheel
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn btn-gold btn-block btn-lg"
            onClick={() => {
              if (checkoutOn) openCheckout({ kind: 'mega' });
              else onToast('Mega spins are not on sale right now.', 'info');
            }}
            aria-label={`Get ${MEGA_SPIN_PACK.spins} Mega Spins for ${megaPrice}. Every prize is ${MEGA_WHEEL_MULTIPLIER} times bigger.`}
          >
            <Sparkles size={18} /> Get {MEGA_SPIN_PACK.spins} Mega Spins · {megaPrice}
          </button>
        )}
      </section>

      <div className="currency-row">
        <label htmlFor="chip-currency">
          <span>Currency</span>
          <select
            id="chip-currency"
            className="currency-select"
            value={currency}
            onChange={(event) => setCurrency(normalizeCurrency(event.target.value))}
            aria-label="Currency for chip prices"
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
            <span className="kicker">XP &amp; LEVELS</span>
            <h3 id="level-reward-heading">Level up for chips.</h3>
          </div>
          <span className="level-reward-badge">
            <Crown size={13} /> LV {xp.level}
          </span>
        </div>
        <p className="level-reward-copy">
          Win a game for +150 XP or lose for +40 XP. Higher tables add bonus XP. Every level pays more
          chips than the one before.
        </p>
        <div className="level-reward-current">
          <div className="level-reward-now">
            <strong>Level {xp.level}</strong>
            <small>
              {xp.inLevel} / {xp.needed} XP
            </small>
          </div>
          <div className="progress-track">
            <span style={{ width: `${xp.pct}%` }} />
          </div>
          <small className="level-reward-next">
            {xp.level >= MAX_PLAYER_LEVEL
              ? 'You reached the top level.'
              : `${xp.toNext} XP to level ${nextLevel} (+${formatChips(levelUpChips(nextLevel))} chips)`}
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
                <span className="level-reward-name">Level {level}</span>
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
              else onToast('Chip packs are not on sale right now.', 'info');
            }}
            aria-label={`${pack.name}: ${formatChips(pack.chips)} chips for ${formatLocalPrice(pack.priceUsd, currency)}.`}
          >
            {pack.badge ? <span className="pack-badge">{pack.badge}</span> : null}
            <span className="pack-art" aria-hidden="true">
              <ChipIcon size={32} className="stack-chip stack-a" />
              <ChipIcon size={38} className="stack-chip stack-b" />
              <ChipIcon size={46} className="stack-chip stack-c" />
            </span>
            <span className="pack-name">{pack.name}</span>
            <span className="pack-chips">
              +{formatChips(pack.chips)} <small>chips</small>
            </span>
            <span className="pack-tagline">{pack.tagline}</span>
            <span className="pack-buy">Buy · {formatLocalPrice(pack.priceUsd, currency)}</span>
          </button>
        ))}
      </div>

      <div className="vault-note">
        <span className="vault-note-icon">
          <Gem size={19} />
        </span>
        <div>
          <strong>The Vault collection</strong>
          <p>
            Vault access opens with any chip purchase. It cannot be earned through play. Once open,
            exclusive boards, dice and portraits can be unlocked with chips.
          </p>
        </div>
      </div>
      <p className="fine-print center-fineprint">
        {checkoutOn
          ? 'Chips have no cash value.'
          : 'Chip packs are not on sale right now. Chips you earn from play still work at every table.'}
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
                <span className="modal-kicker">PAYMENT COMPLETE</span>
                <h2>+{MEGA_SPIN_PACK.spins} Mega Spins</h2>
                <p className="checkout-success-copy">
                  You have{' '}
                  <strong>
                    {checkoutDone.megaSpins} Mega {checkoutDone.megaSpins === 1 ? 'spin' : 'spins'} ready
                  </strong>
                  . Every prize is {MEGA_WHEEL_MULTIPLIER}× the daily wheel.
                </p>
                <button type="button" className="btn btn-gold btn-block btn-lg" onClick={startMegaWheel}>
                  <Sparkles size={18} /> Spin the Mega Wheel
                </button>
                <button type="button" className="btn btn-ghost btn-block" onClick={closeCheckout}>
                  Back to the Coin Shop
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
                <span className="modal-kicker">PAYMENT COMPLETE</span>
                <h2>+{formatChips(donePack.chips)} chips</h2>
                <p className="checkout-success-copy">
                  Your balance is now <strong>{formatChips(checkoutDone.balance)} chips</strong>.
                </p>
                {checkoutDone.unlockedVault ? (
                  <div className="unlocked-note">
                    <Gem size={18} />
                    <span>
                      <strong>Vault unlocked.</strong> Exclusive boards, dice and portraits are now open to buy.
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
                  {checkoutDone.unlockedVault ? 'Explore the Vault' : 'Back to the Coin Shop'}
                </button>
                <button type="button" className="btn btn-ghost btn-block" onClick={closeCheckout}>
                  Done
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
                aria-label="Close checkout"
              >
                <X size={19} />
              </button>
              <span className="modal-kicker">COIN SHOP</span>
              <h2>{checkoutPack.name}</h2>
              <div className="checkout-art">
                <span className="checkout-chip">
                  <ChipIcon size={64} />
                </span>
                <div>
                  <strong>+{formatChips(checkoutPack.chips)}</strong>
                  <span>chips</span>
                </div>
              </div>
              <div className="order-summary">
                <div>
                  <span>Pack</span>
                  <span>{checkoutPack.name}</span>
                </div>
                <div>
                  <span>Total</span>
                  <span>
                    {formatMoney(localPrice(checkoutPack.priceUsd, currency), currency)} {currency}
                  </span>
                </div>
                {!profile.vaultUnlocked ? (
                  <div className="order-bonus">
                    <span>Included free</span>
                    <span>Vault access</span>
                  </div>
                ) : null}
              </div>
              <div className="demo-note">
                <ShieldCheck size={18} />
                <p>
                  <strong>Secure checkout.</strong> Your chips and Vault access arrive as soon as payment
                  is complete.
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
                  ? 'Processing payment…'
                  : `Pay ${formatLocalPrice(checkoutPack.priceUsd, currency)}`}
              </button>
              <button type="button" className="btn btn-ghost btn-block" disabled={checkoutBusy} onClick={closeCheckout}>
                Cancel
              </button>
              <p className="fine-print">Chips have no cash value.</p>
            </>
          ) : (
            <>
              <button
                type="button"
                className="modal-x"
                onClick={closeCheckout}
                disabled={checkoutBusy}
                aria-label="Close checkout"
              >
                <X size={19} />
              </button>
              <span className="modal-kicker">MEGA WHEEL</span>
              <h2>The Mega Wheel</h2>
              <div className="mega-checkout-art">
                <MegaWheelArt />
                <div className="mega-checkout-copy">
                  <strong>+{MEGA_SPIN_PACK.spins}</strong>
                  <span>Mega spins</span>
                </div>
              </div>
              <div className="order-summary">
                <div>
                  <span>Offer</span>
                  <span>{MEGA_SPIN_PACK.spins} Mega Spins</span>
                </div>
                <div>
                  <span>Prizes</span>
                  <span>
                    Every prize ×{MEGA_WHEEL_MULTIPLIER} ({formatChips(MEGA_MIN_PRIZE)} to{' '}
                    {formatChips(MEGA_MAX_PRIZE)} chips)
                  </span>
                </div>
                <div>
                  <span>Total</span>
                  <span>
                    {formatMoney(localPrice(MEGA_SPIN_PACK.priceUsd, currency), currency)} {currency}
                  </span>
                </div>
              </div>
              <div className="demo-note">
                <ShieldCheck size={18} />
                <p>
                  <strong>Secure checkout.</strong> Your Mega spins arrive as soon as payment is complete.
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
                  ? 'Processing payment…'
                  : `Pay ${formatLocalPrice(MEGA_SPIN_PACK.priceUsd, currency)}`}
              </button>
              <button type="button" className="btn btn-ghost btn-block" disabled={checkoutBusy} onClick={closeCheckout}>
                Cancel
              </button>
              <p className="fine-print">
                Prizes are {MEGA_WHEEL_MULTIPLIER}× the daily wheel. Play chips only.
              </p>
            </>
          )}
        </Modal>
      ) : null}
    </div>
  );
}
