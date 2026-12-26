import { useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Check,
  Copy,
  Crown,
  LoaderCircle,
  Play
} from 'lucide-react';
import { getTier } from '../../shared/catalog';
import { ROOM_SEAT_COLORS } from '../../shared/ludo';
import type { Profile, RoomState } from '../../shared/types';
import type { ToastTone } from '../types';
import { Avatar } from '../components/ui';

interface RoomScreenProps {
  room: RoomState;
  profile: Profile;
  onAddBot: () => Promise<void>;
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
  onStart,
  onLeave,
  onToast
}: RoomScreenProps) {
  const [pending, setPending] = useState<'bot' | 'start' | null>(null);
  const tier = getTier(room.tierId);
  const host = room.players.find((player) => player.id === room.hostId);
  const isHost = room.hostId === profile.id;
  const slots = ROOM_SEAT_COLORS.map((color) => ({
    color,
    seat: room.players.find((player) => player.color === color) ?? null
  }));

  const inviteLink = `${window.location.origin}${window.location.pathname}?room=${room.code}`;

  const copyInvite = async () => {
    const ok = await writeClipboard(inviteLink);
    if (ok) onToast('Invite link copied. Send it to a friend.', 'success');
    else onToast(`Share this room code: ${room.code}`, 'info');
  };

  const copyCode = async () => {
    const ok = await writeClipboard(room.code);
    if (ok) onToast('Room code copied.', 'success');
    else onToast(`Room code: ${room.code}`, 'info');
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
        <button type="button" className="icon-btn" onClick={onLeave} aria-label="Leave room">
          <ArrowLeft size={20} />
        </button>
        <div className="subpage-title">
          <span className="kicker">PRIVATE TABLE</span>
          <strong>{tier?.name ?? 'Ludo Table'}</strong>
        </div>
        <button type="button" className="icon-btn" onClick={() => void copyInvite()} aria-label="Copy invite link">
          <Copy size={19} />
        </button>
      </header>

      <div className="screen-body room-body">
        <section className="room-code-card">
          <div className="room-code-glow" aria-hidden="true" />
          <span className="kicker">ROOM CODE</span>
          <div className="room-code" aria-label={`Room code ${room.code}`}>
            {room.code.split('').map((char, index) => (
              <span key={`${char}-${index}`}>{char}</span>
            ))}
          </div>
          <div className="room-code-actions">
            <button type="button" className="btn btn-gold btn-sm" onClick={() => void copyInvite()}>
              <Copy size={14} /> Copy invite link
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => void copyCode()}>
              Copy code
            </button>
          </div>
          <p className="room-code-note">
            Friends who open the link join this free table. No entry fee, no XP and no chip rewards.
          </p>
        </section>

        <div className="room-stakes-row">
          <div className="room-stat">
            <small>ENTRY</small>
            <strong>Free</strong>
          </div>
          <div className="room-stat">
            <small>REWARDS</small>
            <strong>None</strong>
          </div>
          <div className="room-stat">
            <small>SEATS</small>
            <strong>
              {room.players.length} / {room.maxPlayers}
            </strong>
          </div>
        </div>

        <section aria-labelledby="room-players-heading">
          <div className="section-heading">
            <div>
              <span className="kicker">THE TABLE</span>
              <h2 id="room-players-heading">Players</h2>
            </div>
            <span className="section-note">2–4 seats</span>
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
                          <Crown size={10} /> Host
                        </span>
                      ) : null}
                      {seat.isBot ? (
                        <span className="mini-badge mini-badge-bot">
                          <Bot size={10} /> Bot
                        </span>
                      ) : null}
                    </div>
                    <small>
                      Level {seat.level} {seat.id === profile.id ? '· You' : ''}
                      {!seat.isBot && !seat.connected ? ' · Reconnecting…' : ''}
                    </small>
                  </div>
                  <span className="seat-ready" aria-label="Seated">
                    <Check size={14} strokeWidth={3} />
                  </span>
                </div>
              ) : (
                <div key={color} className={`room-seat room-seat-empty seat-${color}`}>
                  <span className="empty-seat-orb" aria-hidden="true" />
                  <div className="room-seat-info">
                    <strong>Open seat</strong>
                    <small>Invite a friend or add a bot</small>
                  </div>
                </div>
              )
            )}
          </div>
        </section>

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
                    <LoaderCircle size={18} className="spin" /> Shuffling the deck…
                  </>
                ) : (
                  <>
                    <Play size={18} fill="currentColor" /> Start game
                  </>
                )}
              </button>
              {room.players.length < room.maxPlayers ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-block"
                  disabled={pending !== null}
                  onClick={() => void addBot()}
                >
                  {pending === 'bot' ? (
                    <>
                      <LoaderCircle size={17} className="spin" /> Seating the bot…
                    </>
                  ) : (
                    <>
                      <Bot size={18} /> Add a bot
                    </>
                  )}
                </button>
              ) : null}
              {room.players.length < 2 ? (
                <p className="inline-note">You need at least two seats to start. Add a bot or invite a friend.</p>
              ) : (
                <p className="inline-note">
                  Private games are just for fun. No entry fee, no XP and no chips are won or lost.
                </p>
              )}
            </>
          ) : (
            <div className="waiting-host">
              <LoaderCircle size={19} className="spin" />
              <div>
                <strong>Waiting for {host?.name ?? 'the host'}</strong>
                <small>The game starts when the host deals you in.</small>
              </div>
            </div>
          )}

          <button type="button" className="btn btn-ghost btn-block" onClick={onLeave}>
            <ArrowLeft size={16} /> Leave room
          </button>
        </div>
      </div>
    </div>
  );
}
