import { useState, type CSSProperties, type FormEvent } from 'react';
import {
  Bot,
  Check,
  ChevronRight,
  Crosshair,
  Crown,
  Gem,
  Gift,
  Lock,
  Play,
  Smartphone,
  Sparkles,
  Tv,
  Users,
  Zap
} from 'lucide-react';
import {
  AD_DAILY_LIMIT,
  AD_REWARD_CHIPS,
  BOT_WIN_REWARD,
  DAILY_LOGIN_REWARDS,
  MAX_PLAYER_LEVEL,
  TABLES,
  formatChips,
  getTier,
  xpProgress
} from '../../shared/catalog';
import type { GameMode, LobbyAdConfig, Profile, TableTier } from '../../shared/types';
import { localeFor, useI18n } from '../i18n';
import { adCopyMode, useAdsConfig } from '../lib/ads';
import { PAYMENTS_ENABLED } from '../lib/features';
import type { StoreTab, ToastTone } from '../types';
import type { WheelShowMode } from '../components/WheelShow';
import { AdRewardCard, useChipAdReward } from '../components/AdReward';
import { AdSlot, ChipIcon, Dice, Modal, TopBar } from '../components/ui';

interface HomeScreenProps {
  profile: Profile;
  lobbyAd?: LobbyAdConfig | null;
  /** Players with the app open right now, or null while offline. */
  onlineCount?: number | null;
  onProfileChange: (profile: Profile) => void;
  onOpenDaily: () => void;
  onOpenWheel: (mode: WheelShowMode) => void;
  onQuick: (tierId: string, mode: GameMode) => void;
  onBots: (tierId: string, mode: GameMode) => void;
  onLocal: (tierId: string, humans: number, fillBots: boolean, mode: GameMode) => void;
  onCreateRoom: (tierId: string, mode: GameMode) => void;
  onJoinRoom: (code: string) => void;
  onOpenStore: (tab: StoreTab) => void;
  onOpenProfile: () => void;
  onToast: (text: string, tone?: ToastTone) => void;
}

export function HomeScreen({
  profile,
  lobbyAd,
  onlineCount = null,
  onProfileChange,
  onOpenDaily,
  onOpenWheel,
  onQuick,
  onBots,
  onLocal,
  onCreateRoom,
  onJoinRoom,
  onOpenStore,
  onOpenProfile,
  onToast
}: HomeScreenProps) {
  const { t, lang } = useI18n();
  const rewardedMode = adCopyMode(useAdsConfig()) === 'ads';
  const chipAds = useChipAdReward({ onProfileChange, onToast });
  const [tierId, setTierId] = useState('fremont');
  const [mode, setMode] = useState<GameMode>('classic');
  const [code, setCode] = useState('');
  const [localOpen, setLocalOpen] = useState(false);
  const [localHumans, setLocalHumans] = useState(2);
  const [localFillBots, setLocalFillBots] = useState(true);
  const selected = getTier(tierId) ?? TABLES[0];
  const isKiller = mode === 'killer';
  const isLocked = profile.level < selected.minLevel;
  const isBroke = profile.chips < selected.entry;
  const xp = xpProgress(profile.xp);
  const daily = profile.daily;
  const freeReady = daily.claimAvailable || daily.wheelAvailable;
  const dailyReady = freeReady || daily.adSpinAvailable;
  const todayReward = DAILY_LOGIN_REWARDS[daily.loginDay - 1];
  const dailySummary = daily.claimAvailable
    ? daily.wheelAvailable
      ? t('Day {day} reward +{chips} chips · wheel spin ready.', {
          day: daily.loginDay,
          chips: formatChips(todayReward.chips)
        })
      : t('Day {day} reward +{chips} chips.', {
          day: daily.loginDay,
          chips: formatChips(todayReward.chips)
        })
    : daily.wheelAvailable
      ? daily.wheelClaimedToday
        ? t('Your extra wheel spin is ready.')
        : t('Your free wheel spin is ready.')
      : daily.adSpinAvailable
        ? t(
            rewardedMode
              ? 'All free gifts used. Watch 2 adverts for one more spin.'
              : 'All free gifts used. Take a bonus break for one more spin.'
          )
        : t('All done for today. Come back tomorrow.');
  const wheelCtaMode: WheelShowMode | null = daily.wheelAvailable
    ? 'daily'
    : daily.megaSpins > 0
      ? 'mega'
      : null;

  const pickTier = (tier: TableTier) => {
    if (profile.level < tier.minLevel) {
      onToast(
        t('Reach level {level} to unlock the {table}.', { level: tier.minLevel, table: t(tier.name) }),
        'info'
      );
      return;
    }
    setTierId(tier.id);
  };

  const submitCode = (event: FormEvent) => {
    event.preventDefault();
    if (code.length === 5) onJoinRoom(code);
  };

  return (
    <div className="screen lobby-screen">
      <TopBar
        profile={profile}
        onChips={PAYMENTS_ENABLED ? () => onOpenStore('coins') : undefined}
        onProfile={onOpenProfile}
      />

      <div className="screen-body lobby-body">
        <AdSlot ad={lobbyAd ?? null} />

        <section className="hero-card">
          <div className="hero-pattern" aria-hidden="true" />
          <div className="hero-main">
            <div className="hero-copy">
              <span className="hero-kicker">
                <span className="hero-kicker-dot" />
                {t('Welcome back, {name}', { name: profile.name })}
              </span>
              <h1>
                {t('Let luck')}
                <em>{t('bloom.')}</em>
              </h1>
              <p>{t('Pick a table and let the dice decide.')}</p>
              {onlineCount !== null ? (
                <span className="online-pill" role="status">
                  <span className="online-pill-dot" aria-hidden="true" />
                  {onlineCount === 1
                    ? t('1 player online')
                    : t('{count} players online', {
                        count: new Intl.NumberFormat(localeFor(lang)).format(onlineCount)
                      })}
                </span>
              ) : null}
            </div>
            <div className="hero-art" aria-hidden="true">
              <Dice value={6} styleId="dice_gold" size="lg" className="hero-die hero-die-a" />
              <Dice value={5} styleId="dice_ruby" size="md" className="hero-die hero-die-b" />
            </div>
          </div>
          <div className="hero-level">
            <div className="hero-level-row">
              <span className="hero-level-name">
                <Crown size={12} strokeWidth={2.5} /> {t('Level {level}', { level: xp.level })}
              </span>
              <span>
                {xp.level >= MAX_PLAYER_LEVEL
                  ? t('Top level reached')
                  : t('{xp} XP to level {level}', { xp: xp.toNext, level: xp.level + 1 })}
              </span>
            </div>
            <div className="progress-track">
              <span style={{ width: `${xp.pct}%` }} />
            </div>
          </div>
        </section>

        <section
          className={`daily-card ${dailyReady || daily.megaSpins > 0 ? 'daily-card-ready' : ''}`}
          aria-label={t('Daily bonus')}
        >
          <button
            type="button"
            className="daily-banner"
            onClick={onOpenDaily}
            aria-label={t('Open daily bonus')}
          >
            <span className="daily-banner-icon" aria-hidden="true">
              <Gift size={19} />
            </span>
            <span className="daily-banner-copy">
              <span className="daily-banner-kicker">
                {t('DAILY BONUS · DAY {day} OF {total}', {
                  day: daily.loginDay,
                  total: DAILY_LOGIN_REWARDS.length
                })}
              </span>
              <strong>
                {freeReady
                  ? t('Your daily gifts are ready')
                  : daily.adSpinAvailable
                    ? t('Extra daily spin')
                    : t('Daily gifts claimed')}
              </strong>
              <small>{dailySummary}</small>
            </span>
            {dailyReady ? <span className="daily-banner-dot" aria-hidden="true" /> : null}
            <ChevronRight size={18} className="daily-banner-arrow" aria-hidden="true" />
          </button>
          {wheelCtaMode ? (
            <button
              type="button"
              className="daily-spin-cta"
              onClick={() => onOpenWheel(wheelCtaMode)}
            >
              <Sparkles size={15} aria-hidden="true" />
              {wheelCtaMode === 'daily'
                ? t('Spin the wheel')
                : t('Spin the Mega Wheel · {count} left', { count: daily.megaSpins })}
            </button>
          ) : null}
        </section>

        <AdRewardCard
          profile={profile}
          onProfileChange={onProfileChange}
          onToast={onToast}
          className="ad-reward-card-home"
        />

        <section className="tables-section" aria-labelledby="tables-heading">
          <div className="section-heading">
            <div>
              <span className="kicker">{t('CHOOSE YOUR ROOM')}</span>
              <h2 id="tables-heading">{t('Pick a table')}</h2>
            </div>
            <span className="section-note">{t('1st takes the prize · 2nd gets entry back')}</span>
          </div>

          <div className="tier-scroll" role="list" aria-label={t('Table tiers')}>
            {TABLES.map((tier) => {
              const locked = profile.level < tier.minLevel;
              const active = tier.id === selected.id;
              const style = {
                '--tier-color': tier.color,
                '--tier-glow': tier.glow
              } as CSSProperties;
              return (
                <button
                  key={tier.id}
                  type="button"
                  role="listitem"
                  className={`tier-card ${active ? 'tier-selected' : ''} ${locked ? 'tier-locked' : ''}`}
                  style={style}
                  onClick={() => pickTier(tier)}
                  aria-pressed={active}
                  aria-label={
                    locked
                      ? t('{table}, {chips} chips to enter, locked until level {level}', {
                          table: t(tier.name),
                          chips: formatChips(tier.entry),
                          level: tier.minLevel
                        })
                      : t('{table}, {chips} chips to enter', {
                          table: t(tier.name),
                          chips: formatChips(tier.entry)
                        })
                  }
                >
                  <span className="tier-top">
                    <span className="tier-gem">
                      {locked ? <Lock size={14} /> : <Gem size={15} />}
                    </span>
                    <span className="tier-selected-mark">{active ? <Check size={13} strokeWidth={3} /> : null}</span>
                  </span>
                  <strong className="tier-name">{t(tier.name)}</strong>
                  <span className="tier-entry">
                    <ChipIcon size={16} />
                    <b>{formatChips(tier.entry)}</b>
                    <small>{t('entry')}</small>
                  </span>
                  {locked ? (
                    <span className="tier-foot">
                      {t('Unlocks at level {level}', { level: tier.minLevel })}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="mode-picker" role="group" aria-label={t('Game mode')}>
            <button
              type="button"
              className={`mode-option ${mode === 'classic' ? 'is-active' : ''}`}
              aria-pressed={mode === 'classic'}
              onClick={() => setMode('classic')}
            >
              <strong>{t('Classic')}</strong>
              <small>{t('Standard Ludo rules')}</small>
            </button>
            <button
              type="button"
              className={`mode-option mode-option-killer ${mode === 'killer' ? 'is-active' : ''}`}
              aria-pressed={mode === 'killer'}
              onClick={() => setMode('killer')}
            >
              <strong>{t('Killer')}</strong>
              <small>{t('Jumped counters are out')}</small>
            </button>
          </div>
          {isKiller ? (
            <p className="mode-note">
              <Crosshair size={13} aria-hidden="true" />
              <span>
                {t(
                  'Killer: jumped counters leave the game. Most counters home wins; ties go to the most jumps.'
                )}
              </span>
            </p>
          ) : null}

          <div className="action-card">
            <div className="action-summary">
              <div>
                <span className="kicker">{t('SELECTED TABLE')}</span>
                <strong>
                  {t(selected.name)}{' '}
                  <span>· {t('{chips} chips', { chips: formatChips(selected.entry) })}</span>
                </strong>
              </div>
              <span
                className="prize-pill"
                title={t('Four real players. Winner takes the prize. Second place gets their entry back.')}
              >
                {t('Prize {amount}', { amount: formatChips(selected.entry * 4) })}
              </span>
            </div>

            <button
              type="button"
              className="btn btn-gold quick-btn"
              disabled={isLocked || isBroke}
              onClick={() => onQuick(selected.id, mode)}
            >
              <span className="quick-icon" aria-hidden="true">
                <Zap size={19} fill="currentColor" />
              </span>
              <span className="quick-copy">
                <strong>{t('Quick Match')}</strong>
                <small>{t('Needs 4 players · no bots')}</small>
              </span>
              <ChevronRight size={20} aria-hidden="true" />
            </button>

            <div className="btn-row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onBots(selected.id, mode)}
              >
                <Bot size={18} />
                <span>{t('Play bots')}</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onCreateRoom(selected.id, mode)}
              >
                <Users size={18} />
                <span>{t('Private room')}</span>
              </button>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-block pass-play-btn"
              onClick={() => setLocalOpen(true)}
            >
              <Smartphone size={18} />
              <span>{t('Pass and play on this phone')}</span>
            </button>

            <p className="inline-note bot-note">
              <Bot size={13} />{' '}
              {daily.botPrizeAvailable
                ? t('Vs bots is free: your first win today pays {chips} chips.', {
                    chips: formatChips(BOT_WIN_REWARD)
                  })
                : t('Vs bots is free: you won today’s prize. Free play until tomorrow.')}
            </p>
            <p className="inline-note">
              <Users size={13} /> {t('Private rooms are free. No entry fee and no XP or chip rewards.')}
            </p>

            {isLocked ? (
              <p className="inline-note">
                <Lock size={13} /> {t('Reach level {level} to open this table.', { level: selected.minLevel })}
              </p>
            ) : isBroke ? (
              <>
                <p className="inline-note inline-note-warn">
                  {t(
                    PAYMENTS_ENABLED
                      ? 'Not enough chips for this table. Tap your balance to top up.'
                      : 'Not enough chips for this table.'
                  )}
                </p>
                {profile.daily.adChipAvailable ? (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm low-chips-ad-btn"
                    disabled={chipAds.adBusy}
                    onClick={() => void chipAds.startAds()}
                  >
                    <Tv size={15} aria-hidden="true" />{' '}
                    {rewardedMode
                      ? t('Watch 2 adverts for +{chips} chips', { chips: formatChips(AD_REWARD_CHIPS) })
                      : t('Take a bonus break for +{chips} chips', { chips: formatChips(AD_REWARD_CHIPS) })}
                  </button>
                ) : profile.daily.adClaimsToday < AD_DAILY_LIMIT ? (
                  <p className="inline-note">
                    {rewardedMode
                      ? t('Finish a paid game to earn an ad credit.')
                      : t('Finish a paid game to unlock a bonus break.')}
                  </p>
                ) : null}
              </>
            ) : null}
          </div>
        </section>

        <section className="join-card" aria-labelledby="join-heading">
          <div className="join-copy">
            <span className="join-icon" aria-hidden="true">
              <Users size={17} />
            </span>
            <div>
              <strong id="join-heading">{t('Have a room code?')}</strong>
              <small>{t('Join a friend’s private table.')}</small>
            </div>
          </div>
          <form className="join-form" onSubmit={submitCode}>
            <label className="sr-only" htmlFor="room-code-input">
              {t('Room code')}
            </label>
            <input
              id="room-code-input"
              className="code-input"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5))}
              placeholder={t('CODE')}
              maxLength={5}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              inputMode="text"
            />
            <button type="submit" className="btn btn-outline btn-sm" disabled={code.length !== 5}>
              {t('Join')}
            </button>
          </form>
        </section>

        <p className="lobby-fineprint">
          {t('Play chips have no cash value. Enter a table to meet players from anywhere.')}
        </p>
        <nav className="lobby-links" aria-label={t('Help and information')}>
          <a href="/guides/how-to-play" target="_blank" rel="noopener noreferrer">
            {t('How to play')}
          </a>
          <a href="/guides" target="_blank" rel="noopener noreferrer">
            {t('Guides')}
          </a>
          <a href="/about" target="_blank" rel="noopener noreferrer">
            {t('About Ludo Lotus')}
          </a>
          <a href="/faq" target="_blank" rel="noopener noreferrer">
            {t('FAQ')}
          </a>
          <a href="/privacy" target="_blank" rel="noopener noreferrer">
            {t('Privacy Policy')}
          </a>
          <a href="/terms" target="_blank" rel="noopener noreferrer">
            {t('Terms of Use')}
          </a>
        </nav>
      </div>

      {localOpen ? (
        <Modal
          onClose={() => setLocalOpen(false)}
          className="local-setup-modal"
          ariaLabel={t('Play together on one phone')}
        >
          <span className="modal-kicker">{t('PASS AND PLAY')}</span>
          <h2>{t('Play together on one phone')}</h2>
          <p className="confirm-desc">
            {t('Players take turns on this device. Free to play: no chips or XP change hands.')}
          </p>
          <div className="local-players-label">{t('Players on this phone')}</div>
          <div className="local-players-options" role="group" aria-label={t('Players on this phone')}>
            {[2, 3, 4].map((count) => (
              <button
                key={count}
                type="button"
                className={`local-player-option ${localHumans === count ? 'is-active' : ''}`}
                aria-pressed={localHumans === count}
                onClick={() => setLocalHumans(count)}
              >
                {count}
              </button>
            ))}
          </div>
          {localHumans < 4 ? (
            <div className="setting-row local-fill-row">
              <span className="setting-icon">
                <Bot size={18} />
              </span>
              <div className="setting-copy">
                <strong>{t('Fill empty seats with bots')}</strong>
                <small>{t('Bots fill the other seats: {count}.', { count: 4 - localHumans })}</small>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={localFillBots}
                aria-label={t('Fill empty seats with bots')}
                className={`switch ${localFillBots ? 'switch-on' : ''}`}
                onClick={() => setLocalFillBots((value) => !value)}
              >
                <span />
              </button>
            </div>
          ) : null}
          <div className="results-actions">
            <button
              type="button"
              className="btn btn-gold btn-block btn-lg"
              onClick={() => {
                setLocalOpen(false);
                onLocal(
                  selected.id,
                  localHumans,
                  localHumans < 4 ? localFillBots : false,
                  mode
                );
              }}
            >
              <Play size={18} fill="currentColor" /> {t('Start game')}
            </button>
            <button type="button" className="btn btn-secondary btn-block" onClick={() => setLocalOpen(false)}>
              {t('Cancel')}
            </button>
          </div>
        </Modal>
      ) : null}

      {chipAds.flow}
    </div>
  );
}
