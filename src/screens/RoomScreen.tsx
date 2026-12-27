import { useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Check,
  Copy,
  Crosshair,
  Crown,
  LoaderCircle,
  Play,
  Share2
} from 'lucide-react';
import { getTier } from '../../shared/catalog';
import { ROOM_SEAT_COLORS } from '../../shared/ludo';
import type { Profile, RoomState } from '../../shared/types';
import type { ToastTone } from '../types';
import { Avatar } from '../components/ui';
import { useI18n } from '../i18n';

interface RoomScreenProps {
  room: RoomState;
  profile: Profile;
  onAddBot: () => Promise<void>;
  onSetFillBots: (enabled: boolean) => Promise<void>;
  onStart: () => Promise<void>;
  onLeave: () => void;
  onToast: (text: string, tone?: ToastTone) => void;
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to the older copy method below.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function RoomScreen({
  room,
  profile,
  onAddBot,
  onSetFillBots,
  onStart,
  onLeave,
  onToast
}: RoomScreenProps) {
  const { t } = useI18n();
  const [pending, setPending] = useState<'bot' | 'start' | 'fill' | null>(null);
  const tier = getTier(room.tierId);
  const host = room.players.find((player) => player.id === room.hostId);
  const isHost = room.hostId === profile.id;
  const slots = ROOM_SEAT_COLORS.map((color) => ({
    color,
    seat: room.players.find((player) => player.color === color) ?? null
  }));

  const inviteLink = `${window.location.origin}${window.location.pathname}?room=${room.code}`;
  const fillBots = Boolean(room.fillBots);
  const isKiller = room.mode === 'killer';

  /* Opens WhatsApp with a ready-to-send invite. If the pop-up is blocked, fall back to the share sheet, then to copying the link. */
  const shareOnWhatsApp = () => {
    const text = t('Play Ludo Royale with me! Room code {code}. Tap to join: {link}', {
      code: room.code,
      link: inviteLink
    });
    const shareUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    let opened: Window | null = null;
    try {
      // Do not pass "noopener" here: window.open then returns null even when the
      // tab opens, and the fallbacks would run as well. Cut the opener link by hand.
      opened = window.open(shareUrl, '_blank');
      if (opened) opened.opener = null;
    } catch {
      opened = null;
    }
    if (opened) return;
    if (typeof navigator.share === 'function') {
      void navigator.share({ title: 'Ludo Royale', text }).catch(() => undefined);
      return;
    }
    onToast(t('Copy this link and send it on WhatsApp: {link}', { link: inviteLink }), 'info');
  };

  const toggleFillBots = async () => {
    if (pending) return;
    setPending('fill');
    try {
      await onSetFillBots(!fillBots);
    } finally {
      setPending(null);
    }
  };

  const copyInvite = async () => {
    const ok = await writeClipboard(inviteLink);
    if (ok) onToast(t('Invite link copied. Send it to a friend.'), 'success');
    else onToast(t('Share this room code: {code}', { code: room.code }), 'info');
  };

  const copyCode = async () => {
    const ok = await writeClipboard(room.code);
    if (ok) onToast(t('Room code copied.'), 'success');
    else onToast(t('Room code: {code}', { code: room.code }), 'info');
  };

  const addBot = async () => {
    if (pending) return;
    setPending('bot');
    try {
      await onAddBot();
    } finally {
      setPending(null);
    }
  };

  const start = async () => {
    if (pending) return;
    setPending('start');
    try {
      await onStart();
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="screen room-screen">
      <header className="subpage-topbar">
        <button type="button" className="icon-btn" onClick={onLeave} aria-label={t('Leave room')}>
          <ArrowLeft size={20} />
        </button>
        <div className="subpage-title">
          <span className="kicker">
            {t('PRIVATE TABLE')}
            {isKiller ? ` · ${t('Killer')}` : ''}
          </span>
          <strong>{tier ? t(tier.name) : t('Ludo Table')}</strong>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => void copyInvite()}
          aria-label={t('Copy invite link')}
        >
          <Copy size={19} />
        </button>
      </header>

      <div className="screen-body room-body">
        <section className="room-code-card">
          <div className="room-code-glow" aria-hidden="true" />
          <span className="kicker">{t('ROOM CODE')}</span>
          <div className="room-code" aria-label={t('Room code {code}', { code: room.code })}>
            {room.code.split('').map((char, index) => (
              <span key={`${char}-${index}`}>{char}</span>
            ))}
          </div>
          <div className="room-code-actions">
            <button type="button" className="btn btn-gold btn-sm" onClick={shareOnWhatsApp}>
              <Share2 size={14} /> {t('Share on WhatsApp')}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => void copyInvite()}>
              <Copy size={14} /> {t('Copy invite link')}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => void copyCode()}>
              {t('Copy code')}
            </button>
          </div>
          <p className="room-code-note">
            {t(
              'Friends who open the link join this free table. No entry fee, no XP and no chip rewards.'
            )}
          </p>
        </section>

        <div className="room-stakes-row">
          <div className="room-stat">
            <small>{t('ENTRY')}</small>
            <strong>{t('Free')}</strong>
          </div>
          <div className="room-stat">
            <small>{t('REWARDS')}</small>
            <strong>{t('None')}</strong>
          </div>
          <div className="room-stat">
            <small>{t('SEATS')}</small>
            <strong>
              {room.players.length} / {room.maxPlayers}
            </strong>
          </div>
        </div>

        {isKiller ? (
          <p className="inline-note room-killer-note">
            <Crosshair size={13} />{' '}
            {t(
              'Killer: jumped counters leave the game. Most counters home wins; ties go to the most jumps. Human players only.'
            )}
          </p>
        ) : null}

        <section aria-labelledby="room-players-heading">
          <div className="section-heading">
            <div>
              <span className="kicker">{t('THE TABLE')}</span>
              <h2 id="room-players-heading">{t('Players')}</h2>
            </div>
            <span className="section-note">{t('2–4 seats')}</span>
          </div>
          <div className="seat-list">
            {slots.map(({ color, seat }) =>
              seat ? (
                <div
                  key={color}
                  className={`room-seat room-seat-filled seat-${color} ${
                    !seat.isBot && !seat.connected ? 'room-seat-offline' : ''
                  }`}
                >
                  <Avatar avatarId={seat.avatarId} size={42} ring={color} />
                  <div className="room-seat-info">
                    <div className="room-seat-name-row">
                      <strong>{seat.name}</strong>
                      {seat.id === room.hostId ? (
                        <span className="mini-badge mini-badge-gold">
                          <Crown size={10} /> {t('Host')}
                        </span>
                      ) : null}
                      {seat.isBot ? (
                        <span className="mini-badge mini-badge-bot">
                          <Bot size={10} /> {t('Bot')}
                        </span>
                      ) : null}
                    </div>
                    <small>
                      {t('Level {level}', { level: seat.level })}
                      {seat.id === profile.id ? ` · ${t('You')}` : ''}
                      {!seat.isBot && !seat.connected ? ` · ${t('Reconnecting…')}` : ''}
                    </small>
                  </div>
                  <span className="seat-ready" aria-label={t('Seated')}>
                    <Check size={14} strokeWidth={3} />
                  </span>
                </div>
              ) : (
                <div key={color} className={`room-seat room-seat-empty seat-${color}`}>
                  <span className="empty-seat-orb" aria-hidden="true" />
                  <div className="room-seat-info">
                    <strong>{t('Open seat')}</strong>
                    <small>
                      {fillBots && !isKiller
                        ? t('A bot fills this seat at the start')
                        : isKiller
                          ? t('Invite a friend to join this Killer table.')
                          : t('Invite a friend or add a bot')}
                    </small>
                  </div>
                </div>
              )
            )}
          </div>
        </section>

        {isHost && !isKiller ? (
          <div className="setting-row room-fill-row">
            <span className="setting-icon">
              <Bot size={18} />
            </span>
            <div className="setting-copy">
              <strong>{t('Fill empty seats with bots')}</strong>
              <small>{t('Open seats get a bot when you start. Start with 2, 3 or 4 players.')}</small>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={fillBots}
              aria-label={t('Fill empty seats with bots')}
              className={`switch ${fillBots ? 'switch-on' : ''}`}
              disabled={pending !== null}
              onClick={() => void toggleFillBots()}
            >
              <span />
            </button>
          </div>
        ) : !isHost && fillBots && !isKiller ? (
          <p className="inline-note room-fill-note">
            <Bot size={13} /> {t('The host fills empty seats with bots when the game starts.')}
          </p>
        ) : null}

        <div className="room-actions">
          {isHost ? (
            <>
              <button
                type="button"
                className="btn btn-gold btn-block btn-lg"
                disabled={room.players.length < 2 || pending !== null}
                onClick={() => void start()}
              >
                {pending === 'start' ? (
                  <>
                    <LoaderCircle size={18} className="spin" /> {t('Shuffling the deck…')}
                  </>
                ) : (
                  <>
                    <Play size={18} fill="currentColor" /> {t('Start game')}
                  </>
                )}
              </button>
              {room.players.length < room.maxPlayers && !fillBots && !isKiller ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-block"
                  disabled={pending !== null}
                  onClick={() => void addBot()}
                >
                  {pending === 'bot' ? (
                    <>
                      <LoaderCircle size={17} className="spin" /> {t('Seating the bot…')}
                    </>
                  ) : (
                    <>
                      <Bot size={18} /> {t('Add a bot')}
                    </>
                  )}
                </button>
              ) : null}
              {room.players.length < 2 ? (
                <p className="inline-note">
                  {isKiller
                    ? t('Invite at least one friend to start.')
                    : fillBots
                      ? t('Invite at least one friend to start. Bots fill only the empty seats.')
                      : t('You need at least two seats to start. Add a bot, invite a friend, or turn on bot fill.')}
                </p>
              ) : (
                <p className="inline-note">
                  {t('Private games are just for fun. No entry fee, no XP and no chips are won or lost.')}
                </p>
              )}
            </>
          ) : (
            <div className="waiting-host">
              <LoaderCircle size={19} className="spin" />
              <div>
                <strong>{t('Waiting for {name}', { name: host?.name ?? t('the host') })}</strong>
                <small>{t('The game starts when the host deals you in.')}</small>
              </div>
            </div>
          )}

          <button type="button" className="btn btn-ghost btn-block" onClick={onLeave}>
            <ArrowLeft size={16} /> {t('Leave room')}
          </button>
        </div>
      </div>
    </div>
  );
}
