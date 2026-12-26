import { useState, type CSSProperties, type FormEvent } from 'react';
import {
  Bot,
  Check,
  ChevronRight,
  Crown,
  Gem,
  Gift,
  Lock,
  Sparkles,
  Users,
  Zap
} from 'lucide-react';
import {
  DAILY_LOGIN_REWARDS,
  MAX_PLAYER_LEVEL,
  TABLES,
  formatChips,
  getTier,
  xpProgress
} from '../../shared/catalog';
import type { Profile, TableTier } from '../../shared/types';
import type { StoreTab, ToastTone } from '../types';
import type { WheelShowMode } from '../components/WheelShow';
import { AdRewardCard } from '../components/AdReward';
import { ChipIcon, Dice, TopBar } from '../components/ui';

interface HomeScreenProps {
  profile: Profile;
  onProfileChange: (profile: Profile) => void;
  onOpenDaily: () => void;
  onOpenWheel: (mode: WheelShowMode) => void;
  onQuick: (tierId: string) => void;
  onBots: (tierId: string) => void;
  onCreateRoom: (tierId: string) => void;
  onJoinRoom: (code: string) => void;
  onOpenStore: (tab: StoreTab) => void;
  onOpenProfile: () => void;
  onToast: (text: string, tone?: ToastTone) => void;
}

export function HomeScreen({
  profile,
  onProfileChange,
  onOpenDaily,
  onOpenWheel,
  onQuick,
  onBots,
  onCreateRoom,
  onJoinRoom,
  onOpenStore,
  onOpenProfile,
  onToast
}: HomeScreenProps) {
  const [tierId, setTierId] = useState('fremont');
  const [code, setCode] = useState('');
  const selected = getTier(tierId) ?? TABLES[0];
  const isLocked = profile.level < selected.minLevel;
  const isBroke = profile.chips < selected.entry;
  const xp = xpProgress(profile.xp);
  const daily = profile.daily;
  const freeReady = daily.claimAvailable || daily.wheelAvailable;
  const dailyReady = freeReady || daily.adSpinAvailable;
  const todayReward = DAILY_LOGIN_REWARDS[daily.loginDay - 1];
  const dailySummary = daily.claimAvailable
    ? `Day ${daily.loginDay} reward +${formatChips(todayReward.chips)} chips${daily.wheelAvailable ? ' · wheel spin ready' : ''}.`
    : daily.wheelAvailable
      ? daily.wheelClaimedToday
        ? 'Your extra wheel spin is ready.'
        : 'Your free wheel spin is ready.'
      : daily.adSpinAvailable
        ? 'All free gifts used. Watch ads for one more spin.'
        : 'All done for today. Come back tomorrow.';
  const wheelCtaMode: WheelShowMode | null = daily.wheelAvailable
    ? 'daily'
    : daily.megaSpins > 0
      ? 'mega'
      : null;

  const pickTier = (tier: TableTier) => {
    if (profile.level < tier.minLevel) {
      onToast(`Reach level ${tier.minLevel} to unlock the ${tier.name}.`, 'info');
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
        onChips={() => onOpenStore('coins')}
        onProfile={onOpenProfile}
      />

      <div className="screen-body lobby-body">
        <section className="hero-card">
          <div className="hero-pattern" aria-hidden="true" />
          <div className="hero-main">
            <div className="hero-copy">
              <span className="hero-kicker">
                <span className="hero-kicker-dot" />
                Welcome back, {profile.name}
              </span>
              <h1>
                Roll with
                <em>the house.</em>
              </h1>
              <p>Pick a table, set your stakes and take the pot.</p>
            </div>
            <div className="hero-art" aria-hidden="true">
              <Dice value={6} styleId="dice_gold" size="lg" className="hero-die hero-die-a" />
              <Dice value={5} styleId="dice_ruby" size="md" className="hero-die hero-die-b" />
            </div>
          </div>
          <div className="hero-level">
            <div className="hero-level-row">
              <span className="hero-level-name">
                <Crown size={12} strokeWidth={2.5} /> Level {xp.level}
              </span>
              <span>
                {xp.level >= MAX_PLAYER_LEVEL ? 'Top level reached' : `${xp.toNext} XP to level ${xp.level + 1}`}
              </span>
            </div>
            <div className="progress-track">
              <span style={{ width: `${xp.pct}%` }} />
            </div>
          </div>
        </section>

        <section
          className={`daily-card ${dailyReady || daily.megaSpins > 0 ? 'daily-card-ready' : ''}`}
          aria-label="Daily bonus"
        >
          <button
            type="button"
            className="daily-banner"
            onClick={onOpenDaily}
            aria-label="Open daily bonus"
          >
            <span className="daily-banner-icon" aria-hidden="true">
              <Gift size={19} />
            </span>
            <span className="daily-banner-copy">
              <span className="daily-banner-kicker">
                DAILY BONUS · DAY {daily.loginDay} OF {DAILY_LOGIN_REWARDS.length}
              </span>
              <strong>
                {freeReady ? 'Your daily gifts are ready' : daily.adSpinAvailable ? 'Extra daily spin' : 'Daily gifts claimed'}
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
              {wheelCtaMode === 'daily' ? 'Spin the wheel' : `Spin the Mega Wheel · ${daily.megaSpins} left`}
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
              <span className="kicker">CHOOSE YOUR STAKES</span>
              <h2 id="tables-heading">Pick a table</h2>
            </div>
            <span className="section-note">1st takes the pot · 2nd gets entry back</span>
          </div>

          <div className="tier-scroll" role="list" aria-label="Table tiers">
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
                  aria-label={`${tier.name}, ${formatChips(tier.entry)} chips to enter${
                    locked ? `, locked until level ${tier.minLevel}` : ''
                  }`}
                >
                  <span className="tier-top">
                    <span className="tier-gem">
                      {locked ? <Lock size={14} /> : <Gem size={15} />}
                    </span>
                    <span className="tier-selected-mark">{active ? <Check size={13} strokeWidth={3} /> : null}</span>
                  </span>
                  <strong className="tier-name">{tier.name}</strong>
                  <span className="tier-entry">
                    <ChipIcon size={16} />
                    <b>{formatChips(tier.entry)}</b>
                    <small>entry</small>
                  </span>
                  <span className="tier-foot">
                    {locked ? `Unlocks at level ${tier.minLevel}` : tier.tagline}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="action-card">
            <div className="action-summary">
              <div>
                <span className="kicker">SELECTED TABLE</span>
                <strong>
                  {selected.name} <span>· {formatChips(selected.entry)} chips</span>
                </strong>
              </div>
              <span className="pot-pill" title="Only real player entries add chips. Bots play for fun.">
                Pot up to {formatChips(selected.entry * 4)}
              </span>
            </div>

            <button
              type="button"
              className="btn btn-gold quick-btn"
              disabled={isLocked || isBroke}
              onClick={() => onQuick(selected.id)}
            >
              <span className="quick-icon" aria-hidden="true">
                <Zap size={19} fill="currentColor" />
              </span>
              <span className="quick-copy">
                <strong>Quick Match</strong>
                <small>Needs 2+ players · bots fill spare seats</small>
              </span>
              <ChevronRight size={20} aria-hidden="true" />
            </button>

            <div className="btn-row">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={isLocked || isBroke}
                onClick={() => onBots(selected.id)}
              >
                <Bot size={18} />
                <span>Play bots</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onCreateRoom(selected.id)}
              >
                <Users size={18} />
                <span>Private room</span>
              </button>
            </div>

            <p className="inline-note">
              <Users size={13} /> Private rooms are free. No entry fee and no XP or chip rewards.
            </p>

            {isLocked ? (
              <p className="inline-note">
                <Lock size={13} /> Reach level {selected.minLevel} to open this table.
              </p>
            ) : isBroke ? (
              <p className="inline-note inline-note-warn">
                Not enough chips for this table. Tap your balance to top up.
              </p>
            ) : null}
          </div>
        </section>

        <section className="join-card" aria-labelledby="join-heading">
          <div className="join-copy">
            <span className="join-icon" aria-hidden="true">
              <Users size={17} />
            </span>
            <div>
              <strong id="join-heading">Have a room code?</strong>
              <small>Join a friend’s private table.</small>
            </div>
          </div>
          <form className="join-form" onSubmit={submitCode}>
            <label className="sr-only" htmlFor="room-code-input">
              Room code
            </label>
            <input
              id="room-code-input"
              className="code-input"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5))}
              placeholder="CODE"
              maxLength={5}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              inputMode="text"
            />
            <button type="submit" className="btn btn-outline btn-sm" disabled={code.length !== 5}>
              Join
            </button>
          </form>
        </section>

        <p className="lobby-fineprint">
          Play chips have no cash value. Enter a table to meet players from anywhere.
        </p>
      </div>
    </div>
  );
}
