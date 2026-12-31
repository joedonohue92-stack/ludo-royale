import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ChevronUp,
  Clock,
  Coins,
  Crosshair,
  Crown,
  Dices,
  Flame,
  Gamepad2,
  Hourglass,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingDown,
  Trophy,
  UserCheck,
  UserPlus,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import {
  GAME_EMOJIS,
  MAX_TIMEOUTS,
  NO_MOVES_MS,
  QUICK_PHRASES,
  STORE_ITEMS,
  TABLES,
  formatChips,
  getGameEmoji,
  getTier,
  xpProgress
} from '../../shared/catalog';
import { validateChatText } from '../../shared/safety';
import { FINISH, allResolved, nextColor, noTurnClock } from '../../shared/ludo';
import type {
  ChatMessage,
  GameEndPayload,
  GamePlayer,
  GameState,
  LobbyAdConfig,
  PlayerStatsView,
  Profile
} from '../../shared/types';
import { playSound } from '../lib/sound';
import { useCountdown } from '../lib/useCountdown';
import { Board } from '../components/Board';
import { AdSlot, Avatar, ChipIcon, Dice, Modal } from '../components/ui';
import { useI18n } from '../i18n';

interface GameScreenProps {
  game: GameState;
  profile: Profile;
  chat: ChatMessage[];
  endData: GameEndPayload | null;
  boardId: string;
  diceId: string;
  lobbyAd?: LobbyAdConfig | null;
  soundOn: boolean;
  onToggleSound: () => void;
  onRoll: () => Promise<boolean>;
  onMove: (tokenIndex: number) => void;
  onSendChat: (text: string, kind: 'text' | 'phrase') => Promise<{ ok: boolean; error?: string }>;
  onSendEmoji: (emojiId: string, targetId: string) => Promise<{ ok: boolean; error?: string }>;
  loadPlayerStats: (playerId: string) => Promise<{ ok: boolean; stats?: PlayerStatsView; error?: string }>;
  onAddFriend: (playerId: string) => Promise<{ ok: boolean; error?: string }>;
  onRespondFriendRequest: (playerId: string, action: 'accept' | 'decline') => Promise<{ ok: boolean; error?: string }>;
  connected: boolean;
  onBlockPlayer: (playerId: string) => Promise<{ ok: boolean; error?: string }>;
  onUnblockPlayer: (playerId: string) => Promise<{ ok: boolean; error?: string }>;
  onReportPlayer: (playerId: string, reason: string, messageId?: string) => Promise<{ ok: boolean; error?: string }>;
  onForfeit: () => void;
  onExit: () => void;
  onPlayAgain: (tierId: string) => void;
  onOpenFairness: () => void;
}

const RING_CIRCUMFERENCE = 2 * Math.PI * 18;
// Three quick shakes of the die, then the number shows. Keep this in step with
// .die-rolling in index.css.
const DICE_RATTLE_MS = 450;
const DICE_RATTLE_MAX_MS = 2600;
const ORDINALS = ['1st', '2nd', '3rd', '4th'];
const CONFETTI_COLORS = ['#f6d58e', '#e8474f', '#2fae70', '#f2b93a', '#4585ea', '#ffffff'];

interface EmojiFlight {
  id: string;
  emoji: string;
  fromX: number;
  fromY: number;
  mx: number;
  my: number;
  dx: number;
  dy: number;
}

function firstName(name: string): string {
  const clean = name.replace(' (bot)', '');
  const guest = /^Player (\d{4})$/.exec(clean);
  if (guest) return `#${guest[1]}`;
  return clean.split(' ')[0] || clean;
}

function unlocksAtLevel(level: number): string[] {
  const items = STORE_ITEMS.filter((item) => item.unlockLevel === level).map((item) => item.name);
  const tables = TABLES.filter((tier) => tier.minLevel === level && level > 1).map((tier) => tier.name);
  return [...items, ...tables];
}

export function GameScreen({
  game,
  profile,
  chat,
  endData,
  boardId,
  diceId,
  lobbyAd,
  soundOn,
  onToggleSound,
  onRoll,
  onMove,
  onSendChat,
  onSendEmoji,
  loadPlayerStats,
  onAddFriend,
  onRespondFriendRequest,
  connected,
  onBlockPlayer,
  onUnblockPlayer,
  onReportPlayer,
  onForfeit,
  onExit,
  onPlayAgain,
  onOpenFairness
}: GameScreenProps) {
  const { t } = useI18n();
  const tier = getTier(game.tierId);
  const isLocal = Boolean(game.local);
  const isKiller = game.mode === 'killer';
  const current = game.players.find((player) => player.color === game.turnColor);
  const localPlayer = game.players.find((player) => player.id === profile.id);
  const winner = game.players.find((player) => player.id === game.winnerId);
  const localWon = game.local ? Boolean(winner && !winner.isBot) : game.winnerId === profile.id;
  const localFinished = Boolean(
    localPlayer && (isKiller ? allResolved(localPlayer) : localPlayer.tokens.every((t) => t === FINISH))
  );
  // Pass and play: any human seat on this phone can act on its turn.
  const isMyTurn = Boolean(current && !current.isBot && (isLocal || localPlayer?.id === current.id));
  // The die rattles three times on every roll before it shows the real number.
  const [diceRolling, setDiceRolling] = useState(false);
  const [piecesMoving, setPiecesMoving] = useState(false);
  // Pass and play: the phone is handed over before each local player's turn.
  const [passedKey, setPassedKey] = useState('');
  const turnSeatKey = `${game.id}:${game.turnColor}`;
  const passNeeded =
    isLocal &&
    game.phase !== 'finished' &&
    !endData &&
    Boolean(current) &&
    !current!.isBot &&
    passedKey !== turnSeatKey;
  const turnEnding = game.phase === 'move' && game.legalMoves.length === 0 && !diceRolling;
  // A countdown exists only when the current player can act. During the
  // hand-over (or the seed ceremony) the ring waits for the next player.
  // Pass and play and a table with one human and only bots have no turn clock.
  const noClock = noTurnClock(game);
  const passingTurn =
    turnEnding || game.phase === 'no-moves' || (!noClock && game.phase !== 'finished' && !game.turnDeadline);
  const totalMs = game.phase === 'no-moves' ? NO_MOVES_MS : 10000;
  const countdown = useCountdown(
    game.phase === 'finished' || passingTurn || noClock ? null : game.turnDeadline,
    totalMs
  );
  const timerLow = !passingTurn && !noClock && game.phase !== 'finished' && countdown.seconds <= 3;

  const [confirmLeave, setConfirmLeave] = useState(false);
  const [fairOpen, setFairOpen] = useState(false);
  const [statsTarget, setStatsTarget] = useState<GamePlayer | null>(null);
  const [statsData, setStatsData] = useState<PlayerStatsView | null>(null);
  const [statsError, setStatsError] = useState('');
  const [statsLoading, setStatsLoading] = useState(false);
  const [friendBusy, setFriendBusy] = useState(false);
  const [friendError, setFriendError] = useState('');
  const [modBusy, setModBusy] = useState(false);
  const [modError, setModError] = useState('');
  const [modNotice, setModNotice] = useState('');
  const blockedIds = useMemo(
    () => new Set((profile.blocked ?? []).map((entry) => entry.playerId)),
    [profile.blocked]
  );
  const visibleChat = useMemo(
    () => chat.filter((message) => message.kind === 'system' || !blockedIds.has(message.playerId)),
    [chat, blockedIds]
  );
  const [chatOpen, setChatOpen] = useState(false);
  const chatBackdropRef = useRef<HTMLDivElement | null>(null);
  const [chatText, setChatText] = useState('');
  const [chatError, setChatError] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const [unread, setUnread] = useState(0);
  const [bubbles, setBubbles] = useState<ChatMessage[]>([]);
  const [emojiBusy, setEmojiBusy] = useState(false);
  const [emojiError, setEmojiError] = useState('');
  const [emojiTargetId, setEmojiTargetId] = useState('');
  const [emojiFlights, setEmojiFlights] = useState<EmojiFlight[]>([]);
  const emojiOpponents = useMemo(
    () => game.players.filter((player) => player.id !== profile.id),
    [game.players, profile.id]
  );
  const emojiTarget = emojiOpponents.find((player) => player.id === emojiTargetId) ?? null;

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const boardStageRef = useRef<HTMLDivElement | null>(null);
  const lastSeenChatId = useRef<string>(chat.length ? chat[chat.length - 1].id : '');
  const prevGameRef = useRef<GameState | null>(null);
  const statsRequestRef = useRef(0);

  const prevRollRef = useRef({ gameId: game.id, rollSeq: game.rollSeq });
  const rattleActiveRef = useRef(false);
  const rattleStartRef = useRef(0);
  const rattleWaitForRollRef = useRef(false);
  const rattleTimerRef = useRef<number | null>(null);
  const lastRollRef = useRef<number | null>(game.dice);
  const pendingRollRef = useRef<number | null>(null);
  const impactTimerRef = useRef<number | null>(null);
  const impactSeqRef = useRef(0);
  const [boardImpact, setBoardImpact] = useState<'six' | 'capture' | null>(null);
  const [impactSeq, setImpactSeq] = useState(0);
  const inputLocked = diceRolling || piecesMoving;

  function flashBoard(kind: 'six' | 'capture') {
    if (impactTimerRef.current) window.clearTimeout(impactTimerRef.current);
    impactSeqRef.current += 1;
    setImpactSeq(impactSeqRef.current);
    setBoardImpact(kind);
    impactTimerRef.current = window.setTimeout(() => {
      impactTimerRef.current = null;
      setBoardImpact(null);
    }, 780);
  }

  const clearRattleTimer = () => {
    if (rattleTimerRef.current !== null) {
      window.clearTimeout(rattleTimerRef.current);
      rattleTimerRef.current = null;
    }
  };

  function tickRattle() {
    rattleTimerRef.current = null;
    if (rattleWaitForRollRef.current) {
      // Keep rattling until the server answers, but never rattle forever.
      const elapsed = performance.now() - rattleStartRef.current;
      if (elapsed < DICE_RATTLE_MAX_MS) {
        rattleTimerRef.current = window.setTimeout(tickRattle, 80);
        return;
      }
    }
    rattleActiveRef.current = false;
    rattleWaitForRollRef.current = false;
    setDiceRolling(false);
    const rolled = pendingRollRef.current;
    pendingRollRef.current = null;
    if (rolled !== null) {
      playSound(rolled === 6 ? 'six' : 'land');
      if (rolled === 6) flashBoard('six');
    }
  }

  const armRattleTimer = (delay: number) => {
    clearRattleTimer();
    rattleTimerRef.current = window.setTimeout(tickRattle, Math.max(0, delay));
  };

  const startRattle = (withSound: boolean) => {
    rattleActiveRef.current = true;
    rattleStartRef.current = performance.now();
    setDiceRolling(true);
    if (withSound) playSound('rattle');
    armRattleTimer(DICE_RATTLE_MS);
  };

  const cancelPendingRattle = () => {
    pendingRollRef.current = null;
    rattleWaitForRollRef.current = false;
    rattleActiveRef.current = false;
    clearRattleTimer();
    setDiceRolling(false);
  };

  const handleRollClick = () => {
    if (inputLocked || passNeeded) return;
    pendingRollRef.current = null;
    rattleWaitForRollRef.current = true;
    startRattle(true);
    void onRoll()
      .then((ok) => {
        if (!ok) cancelPendingRattle();
      })
      .catch(cancelPendingRattle);
  };

  useEffect(
    () => () => {
      clearRattleTimer();
      if (impactTimerRef.current) window.clearTimeout(impactTimerRef.current);
    },
    []
  );

  useLayoutEffect(() => {
    const previous = prevRollRef.current;
    if (game.id !== previous.gameId) {
      prevRollRef.current = { gameId: game.id, rollSeq: game.rollSeq };
      lastRollRef.current = null;
      pendingRollRef.current = null;
      clearRattleTimer();
      rattleActiveRef.current = false;
      rattleWaitForRollRef.current = false;
      setDiceRolling(false);
      setPiecesMoving(false);
      return;
    }
    const rolled = game.rollSeq > previous.rollSeq && game.dice !== null;
    prevRollRef.current = { gameId: game.id, rollSeq: game.rollSeq };
    if (!rolled) return;
    pendingRollRef.current = game.dice;
    const fromClick = rattleWaitForRollRef.current;
    rattleWaitForRollRef.current = false;
    // A tap on Roll already started the rattle. Do not restart it when the
    // server answers; let the same three shakes play out and then reveal.
    if (fromClick && rattleActiveRef.current) return;
    // Rolls from other players (and late answers) rattle from arrival.
    startRattle(!fromClick);
  }, [game.id, game.rollSeq]);

  /* Sound cues and the 10-second clock both come from server state. */
  useEffect(() => {
    const previous = prevGameRef.current;
    prevGameRef.current = game;
    if (!previous || previous.id !== game.id) return;

    if (game.rollSeq !== previous.rollSeq && game.dice !== null) {
      // The rattle and landing sounds are timed with the dice animation above.
      return;
    }
    if (game.phase === 'finished' && previous.phase !== 'finished') {
      playSound(localWon ? 'win' : 'lose');
      return;
    }
    const sentHome = game.players.some((player) => {
      const before = previous.players.find((p) => p.id === player.id);
      return (
        Boolean(before) &&
        player.tokens.some((steps, index) => steps === -1 && before!.tokens[index] !== -1)
      );
    });
    if (sentHome) {
      // The capture sound and board shake wait until the mover lands on the
      // captured square (Board's onCapture).
      return;
    }
    if (previous.turnColor !== game.turnColor) {
      playSound('turn');
      return;
    }
    if (previous.phase === 'move' && game.phase === 'roll') {
      playSound('move');
    }
  }, [game, localWon]);

  useEffect(() => {
    if (!endData) return;
    setChatOpen(false);
    setConfirmLeave(false);
    setFairOpen(false);
    statsRequestRef.current += 1;
    setStatsTarget(null);
    setStatsData(null);
    setStatsError('');
    setStatsLoading(false);
    setFriendBusy(false);
    setFriendError('');
    setModBusy(false);
    setModError('');
    setModNotice('');
  }, [endData]);

  const launchEmojiFlight = (message: ChatMessage) => {
    const item = getGameEmoji(message.emojiId ?? '');
    const stage = boardStageRef.current;
    if (!item || !stage || !message.targetId) return;
    const fromEl = stage.querySelector(`[data-player-id="${message.playerId}"] .avatar`);
    const toEl = stage.querySelector(`[data-player-id="${message.targetId}"] .avatar`);
    if (!fromEl || !toEl) return;
    const stageRect = stage.getBoundingClientRect();
    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();
    const fromX = fromRect.left + fromRect.width / 2 - stageRect.left;
    const fromY = fromRect.top + fromRect.height / 2 - stageRect.top;
    const toX = toRect.left + toRect.width / 2 - stageRect.left;
    const toY = toRect.top + toRect.height / 2 - stageRect.top;
    const dx = toX - fromX;
    const dy = toY - fromY;
    setEmojiFlights((previous) => [
      ...previous.slice(-5),
      { id: message.id, emoji: item.emoji, fromX, fromY, mx: dx / 2, my: dy / 2 - 44, dx, dy }
    ]);
  };

  useEffect(() => {
    setEmojiTargetId('');
    setEmojiFlights([]);
  }, [game.id]);

  useEffect(() => {
    const last = chat[chat.length - 1];
    if (!last || last.id === lastSeenChatId.current) return;
    const seenIndex = chat.findIndex((message) => message.id === lastSeenChatId.current);
    const fresh = seenIndex >= 0 ? chat.slice(seenIndex + 1) : [last];
    lastSeenChatId.current = last.id;
    let unreadCount = 0;
    const nextBubbles: ChatMessage[] = [];
    for (const message of fresh) {
      if (message.kind !== 'system' && blockedIds.has(message.playerId)) continue;
      // A targeted emoji flies across the board instead of using the top bubble.
      if (message.kind === 'emoji' && message.targetId) {
        launchEmojiFlight(message);
        if (!chatOpen) unreadCount += 1;
        continue;
      }
      if (chatOpen) continue;
      unreadCount += 1;
      nextBubbles.push(message);
    }
    if (unreadCount) setUnread((count) => count + unreadCount);
    if (nextBubbles.length) setBubbles((previous) => [...previous, ...nextBubbles].slice(-2));
  }, [chat, chatOpen, blockedIds]);

  useEffect(() => {
    if (!bubbles.length) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setBubbles((previous) =>
        previous.filter((message) => message.ts > now - (message.kind === 'emoji' ? 5200 : 3600))
      );
    }, 400);
    return () => window.clearInterval(id);
  }, [bubbles.length]);

  useEffect(() => {
    if (!chatOpen) return;
    chatEndRef.current?.scrollIntoView({ block: 'end' });
  }, [chat.length, chatOpen]);

  /* The on-screen keyboard shrinks only the visible part of the page on most
     phones. Fit the chat sheet to that part so its header and close button stay
     on screen while the keyboard is open. */
  useEffect(() => {
    if (!chatOpen) return;
    const viewport = window.visualViewport;
    const backdrop = chatBackdropRef.current;
    if (!viewport || !backdrop) return;
    const fit = () => {
      backdrop.style.top = `${Math.round(viewport.offsetTop)}px`;
      backdrop.style.height = `${Math.round(viewport.height)}px`;
    };
    fit();
    viewport.addEventListener('resize', fit);
    viewport.addEventListener('scroll', fit);
    window.addEventListener('resize', fit);
    return () => {
      viewport.removeEventListener('resize', fit);
      viewport.removeEventListener('scroll', fit);
      window.removeEventListener('resize', fit);
    };
  }, [chatOpen]);

  const openChat = () => {
    setChatOpen(true);
    setUnread(0);
    setBubbles([]);
    setChatError('');
  };

  const closeChat = () => setChatOpen(false);

  const deliverChat = async (text: string, kind: 'text' | 'phrase'): Promise<boolean> => {
    if (chatBusy) return false;
    setChatBusy(true);
    setChatError('');
    const result = await onSendChat(text, kind);
    setChatBusy(false);
    if (!result.ok) {
      setChatError(t(result.error ?? 'Message not sent.'));
      return false;
    }
    return true;
  };

  const submitChat = async (event: FormEvent) => {
    event.preventDefault();
    const text = chatText.trim();
    if (!text || chatBusy) return;
    const check = validateChatText(text, 'text');
    if (!check.ok) {
      setChatError(t(check.error));
      return;
    }
    const ok = await deliverChat(check.text, 'text');
    if (ok) setChatText('');
  };

  const sendPhrase = async (phrase: string) => {
    await deliverChat(phrase, 'phrase');
  };

  const sendEmoji = async (emojiId: string) => {
    if (emojiBusy) return;
    if (!emojiTarget) {
      setEmojiError(t('Pick a player first.'));
      return;
    }
    setEmojiBusy(true);
    setEmojiError('');
    const result = await onSendEmoji(emojiId, emojiTarget.id);
    setEmojiBusy(false);
    if (!result.ok) setEmojiError(t(result.error ?? 'Emoji not sent.'));
  };

  useEffect(() => {
    if (!emojiError) return;
    const id = window.setTimeout(() => setEmojiError(''), 3200);
    return () => window.clearTimeout(id);
  }, [emojiError]);

  const openPlayerStats = (player: GamePlayer) => {
    statsRequestRef.current += 1;
    const requestId = statsRequestRef.current;
    setStatsTarget(player);
    setStatsData(null);
    setStatsError('');
    setStatsLoading(true);
    setFriendBusy(false);
    setFriendError('');
    setModBusy(false);
    setModError('');
    setModNotice('');
    void loadPlayerStats(player.id).then((result) => {
      if (statsRequestRef.current !== requestId) return;
      setStatsLoading(false);
      if (result.ok && result.stats) setStatsData(result.stats);
      else setStatsError(t(result.error ?? 'Could not load stats.'));
    });
  };

  const closePlayerStats = () => {
    statsRequestRef.current += 1;
    setStatsTarget(null);
    setStatsData(null);
    setStatsError('');
    setStatsLoading(false);
    setFriendBusy(false);
    setFriendError('');
    setModBusy(false);
    setModError('');
    setModNotice('');
  };

  const handleAddFriend = async () => {
    if (!statsData || statsData.isBot || statsData.playerId === profile.id || friendBusy) return;
    setFriendBusy(true);
    setFriendError('');
    const result = await onAddFriend(statsData.playerId);
    setFriendBusy(false);
    if (!result.ok) setFriendError(t(result.error ?? 'Could not send friend request.'));
  };

  const handleRespondFriend = async (action: 'accept' | 'decline') => {
    if (!statsData || statsData.isBot || statsData.playerId === profile.id || friendBusy) return;
    setFriendBusy(true);
    setFriendError('');
    const result = await onRespondFriendRequest(statsData.playerId, action);
    setFriendBusy(false);
    if (!result.ok) setFriendError(t(result.error ?? 'Could not answer the friend request.'));
  };

  const statsIsFriend = Boolean(
    statsData && profile.friends.some((friend) => friend.playerId === statsData.playerId)
  );
  const statsRequestIncoming = Boolean(
    statsData && (profile.friendRequests ?? []).some((entry) => entry.playerId === statsData.playerId)
  );
  const statsRequestSent = Boolean(
    statsData && (profile.sentFriendRequests ?? []).some((entry) => entry.playerId === statsData.playerId)
  );
  const statsIsBlocked = Boolean(
    statsData && blockedIds.has(statsData.playerId)
  );

  const handleBlockToggle = async () => {
    if (!statsData || statsData.isBot || statsData.playerId === profile.id || modBusy) return;
    setModBusy(true);
    setModError('');
    setModNotice('');
    const result = statsIsBlocked
      ? await onUnblockPlayer(statsData.playerId)
      : await onBlockPlayer(statsData.playerId);
    setModBusy(false);
    if (!result.ok) {
      setModError(t(result.error ?? 'Could not update block.'));
      return;
    }
    setModNotice(statsIsBlocked ? t('Player unblocked.') : t('Player blocked. Their chat is hidden.'));
  };

  const handleReportPlayer = async () => {
    if (!statsData || statsData.isBot || statsData.playerId === profile.id || modBusy) return;
    setModBusy(true);
    setModError('');
    setModNotice('');
    const result = await onReportPlayer(statsData.playerId, 'Abusive chat or conduct at the table');
    setModBusy(false);
    if (!result.ok) {
      setModError(t(result.error ?? 'Could not send report.'));
      return;
    }
    setModNotice(t('Report sent to moderation.'));
  };

  // Killer skips a player with no counters left; nextColor handles both modes.
  const nextPlayer = game.players.find(
    (player) =>
      player.color === nextColor(game.players, game.turnColor, isKiller ? 'killer' : 'classic')
  );
  const currentFirstName = current ? firstName(current.name).toUpperCase() : '';
  const turnBannerText = turnEnding
    ? nextPlayer
      ? t('PASSING TO {name}', { name: firstName(nextPlayer.name).toUpperCase() })
      : t('TURN OVER')
    : diceRolling
      ? isMyTurn
        ? t('YOUR ROLL…')
        : t('{name} IS ROLLING…', { name: currentFirstName })
      : isMyTurn
        ? t('YOUR TURN')
        : current
          ? t("{name}'S TURN", { name: currentFirstName })
          : t('TURN');

  let eyebrow = t('TABLE');
  let title = t('Dealing in…');
  let subtitle = '';

  const currentOffline = Boolean(current && !current.isBot && !current.connected);
  const otherTurnEyebrow = current
    ? currentOffline
      ? t("{name}'S TURN · OFFLINE", { name: currentFirstName })
      : current.isBot
        ? t("{name}'S TURN · BOT", { name: currentFirstName })
        : t("{name}'S TURN", { name: currentFirstName })
    : '';
  if (turnEnding) {
    eyebrow = t('TURN OVER');
    title = nextPlayer
      ? t('Passing to {name}…', { name: firstName(nextPlayer.name) })
      : t('Next player up…');
    subtitle = t(game.message ?? 'Next player up.');
  } else if (game.phase === 'roll') {
    if (isMyTurn) {
      eyebrow = t('YOUR TURN');
      title = t('Roll the dice');
      // Pass and play has no turn clock, so do not show a countdown hint there.
      subtitle = game.message ? t(game.message) : noClock ? t('No turn timer') : t('Roll within 10 seconds.');
    } else if (current) {
      eyebrow = otherTurnEyebrow;
      title = currentOffline
        ? t('{name} is reconnecting…', { name: firstName(current.name) })
        : t('{name} is rolling…', { name: firstName(current.name) });
      subtitle = currentOffline
        ? t('Auto-play is taking their turn. Their seat is held for rejoin.')
        : game.message
          ? t(game.message)
          : noClock
            ? t('No turn timer')
            : t('10 seconds on the clock.');
    }
  } else if (game.phase === 'move') {
    if (isMyTurn) {
      eyebrow = t('YOUR MOVE');
      title = t('Pick a token');
      subtitle = t(game.message ?? 'Tap a glowing token.');
    } else if (current) {
      eyebrow = otherTurnEyebrow;
      title = currentOffline
        ? t('{name} is reconnecting…', { name: firstName(current.name) })
        : t('{name} is choosing…', { name: firstName(current.name) });
      subtitle = currentOffline
        ? t('Auto-play is taking their turn. Their seat is held for rejoin.')
        : game.message
          ? t(game.message)
          : noClock
            ? t('No turn timer')
            : t('10 seconds on the clock.');
    }
  } else if (game.phase === 'no-moves') {
    eyebrow = t('NO MOVE');
    title = t('Passing the dice…');
    subtitle = t(game.message ?? 'Next player up.');
  } else {
    eyebrow = t('GAME OVER');
    title = t(game.message ?? 'Hand complete');
    subtitle = t('Check the results.');
  }

  if (diceRolling) {
    eyebrow = isMyTurn
      ? t('YOUR ROLL')
      : current
        ? t('{name} · ROLLING', { name: firstName(current.name).toUpperCase() })
        : t('ROLLING');
    title = t('Rolling the dice…');
    subtitle = t('Wait for the dice to land.');
  }

  const lastChat = visibleChat[visibleChat.length - 1];
  const lastChatEmoji = lastChat?.kind === 'emoji' ? getGameEmoji(lastChat.emojiId ?? '') : undefined;
  const chatPreview = lastChat
    ? `${
        lastChat.kind === 'system'
          ? ''
          : `${lastChat.playerId === profile.id ? t('You') : firstName(lastChat.name)}: `
      }${
        lastChatEmoji
          ? `${lastChat.text} ${t(lastChatEmoji.label)}${
              lastChat.targetName ? ` → ${firstName(lastChat.targetName)}` : ''
            }`
          : lastChat.kind === 'system'
            ? t(lastChat.text)
            : lastChat.text
      }`
    : t('Quick phrases and messages');

  // Keep the last roll on the table until the next roll starts. A finished go
  // never blanks the die back to a question mark.
  if (game.dice !== null) lastRollRef.current = game.dice;
  const shownDice = game.dice ?? lastRollRef.current;

  const reward = endData
    ? endData.rewards[profile.id] ??
      (endData.state.local
        ? {
            playerId: profile.id,
            won: false,
            placement: 0,
            chipsDelta: 0,
            xpGained: 0,
            levelBefore: profile.level,
            levelAfter: profile.level,
            levelUpChips: 0,
            refund: 0
          }
        : null)
    : null;
  const showTimeoutMeter = Boolean(
    localPlayer && !localPlayer.isBot && !noClock && game.phase !== 'finished'
  );
  // The header shows the mode and the prize: the prize pool, the solo prize, or free play.
  const paidTable = !game.local && !game.solo && !game.private;
  const soloPrize = Boolean(game.solo && game.soloPrize && game.soloPrize > 0);
  const timeoutsUsed = Math.min(MAX_TIMEOUTS, Math.max(0, localPlayer?.timeouts ?? 0));
  const xp = xpProgress(profile.xp);
  const levelUnlocks = reward && reward.levelAfter > reward.levelBefore ? unlocksAtLevel(reward.levelAfter) : [];
  const placementLabel = reward ? t(ORDINALS[reward.placement - 1] ?? `${reward.placement}th`) : '';
  const emojiMeta = (message: ChatMessage): string => {
    if (message.kind !== 'emoji') return '';
    const item = getGameEmoji(message.emojiId ?? '');
    return item
      ? ` · ${t(item.label)}${message.targetName ? ` → ${firstName(message.targetName)}` : ''} · −${item.cost} ${t('chips')}`
      : '';
  };

  return (
    <div className="screen game-screen">
      {!connected ? (
        <div className="offline-banner" role="status">
          {t('Reconnecting… Your seat is held until a bot takes over.')}
        </div>
      ) : null}
      <header
        className="game-topbar"
        style={
          {
            '--tier-color': tier?.color ?? '#f3c15e',
            '--tier-glow': tier?.glow ?? '#ffe7b1'
          } as CSSProperties
        }
      >
        <div className="game-topbar-controls">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setConfirmLeave(true)}
            disabled={game.phase === 'finished'}
            aria-label={t('Leave game')}
          >
            <ArrowLeft size={18} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setFairOpen(true)}
            aria-label={t('Dice fairness')}
            title={t('Dice fairness')}
          >
            <ShieldCheck size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleSound}
            aria-label={t(soundOn ? 'Turn sound off' : 'Turn sound on')}
          >
            {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
        </div>
        <div className="game-title">
          <strong>
            <Sparkles className="game-title-spark" size={13} aria-hidden="true" />
            <span className="game-title-name">{t(tier?.name ?? 'Ludo Table')}</span>
            <Sparkles className="game-title-spark" size={13} aria-hidden="true" />
          </strong>
          <div className="game-title-tags">
            <span
              className={`game-tag game-tag-mode ${
                isKiller ? 'game-tag-killer' : 'game-tag-classic'
              }`}
            >
              {isKiller ? (
                <Crosshair size={11} strokeWidth={2.6} aria-hidden="true" />
              ) : (
                <Dices size={11} strokeWidth={2.6} aria-hidden="true" />
              )}
              {t(isKiller ? 'Killer' : 'Classic')}
            </span>
            <span
              className={`game-tag game-tag-prize ${
                paidTable || soloPrize ? 'game-tag-prize-live' : 'game-tag-prize-free'
              }`}
            >
              {paidTable ? (
                <ChipIcon size={11} aria-hidden="true" />
              ) : soloPrize ? (
                <Trophy size={11} aria-hidden="true" />
              ) : null}
              <span className="game-tag-text">
                {game.local ? (
                  t('Pass and play · Free · No rewards')
                ) : game.solo ? (
                  soloPrize ? (
                    t('Vs bots · Win {chips} chips', { chips: formatChips(game.soloPrize ?? 0) })
                  ) : (
                    t('Vs bots · Free play')
                  )
                ) : game.private ? (
                  t('Private game · Free · No rewards')
                ) : (
                  t('Prize {prize} · Entry {entry}', {
                    prize: formatChips(game.pot),
                    entry: formatChips(game.entry)
                  })
                )}
              </span>
            </span>
          </div>
        </div>
      </header>

      <AdSlot ad={lobbyAd ?? null} placement="game" />

      {game.phase !== 'finished' ? (
        <div
          className={`turn-banner turn-${game.turnColor} ${
            isMyTurn && !turnEnding ? 'turn-banner-mine' : ''
          } ${turnEnding ? 'turn-banner-passing' : ''}`}
          role="status"
          aria-live="polite"
        >
          <Avatar
            avatarId={current?.avatarId ?? profile.equipped.avatar}
            size={24}
            ring={game.turnColor}
          />
          <span>{turnBannerText}</span>
        </div>
      ) : null}

      <div className="game-board-wrap">
        <div
          className={`board-stage ${boardImpact ? `board-impact board-impact-${boardImpact}` : ''}`}
          ref={boardStageRef}
        >
          <Board
            game={game}
            boardId={boardId}
            localPlayerId={isLocal ? current?.id ?? '' : profile.id}
            perspectiveColor={isLocal ? game.players[0]?.color ?? 'red' : localPlayer?.color ?? 'blue'}
            interactive={isMyTurn && !passNeeded && game.phase === 'move' && !endData && !inputLocked}
            onMove={onMove}
            onMovingChange={setPiecesMoving}
            onCapture={() => {
              playSound('capture');
              flashBoard('capture');
            }}
            onPlayerClick={openPlayerStats}
          />
          {bubbles.length ? (
            <div className="chat-bubbles" aria-live="polite">
              {bubbles.map((message) => (
                <div
                  key={message.id}
                  className={`floating-bubble bubble-edge-${message.color} ${
                    message.playerId === profile.id ? 'floating-bubble-mine' : ''
                  } ${message.kind === 'emoji' ? 'floating-bubble-emoji' : ''}`}
                >
                  {message.kind !== 'system' ? (
                    <span className="floating-name">
                      {message.playerId === profile.id ? t('You') : firstName(message.name)}
                    </span>
                  ) : null}
                  {message.kind === 'emoji' ? (
                    <span
                      className="floating-emoji"
                      role="img"
                      aria-label={t(getGameEmoji(message.emojiId ?? '')?.label ?? 'Emoji')}
                    >
                      {message.text}
                    </span>
                  ) : (
                    <span>{message.kind === 'system' ? t(message.text) : message.text}</span>
                  )}
                </div>
              ))}
            </div>
          ) : null}
          {emojiFlights.length ? (
            <div className="emoji-flights" aria-hidden="true">
              {emojiFlights.map((flight) => (
                <span
                  key={flight.id}
                  className="emoji-flight"
                  style={
                    {
                      left: `${flight.fromX}px`,
                      top: `${flight.fromY}px`,
                      '--mx': `${flight.mx}px`,
                      '--my': `${flight.my}px`,
                      '--dx': `${flight.dx}px`,
                      '--dy': `${flight.dy}px`
                    } as CSSProperties
                  }
                  onAnimationEnd={() =>
                    setEmojiFlights((previous) => previous.filter((item) => item.id !== flight.id))
                  }
                >
                  {flight.emoji}
                </span>
              ))}
            </div>
          ) : null}
          {boardImpact ? (
            <span
              key={impactSeq}
              className={`board-impact-flash impact-${boardImpact}`}
              aria-hidden="true"
            />
          ) : null}
        </div>
      </div>

      <div
        className={`turn-panel turn-${game.turnColor} ${isMyTurn ? 'my-turn' : ''} ${
          timerLow ? 'timer-low' : ''
        }`}
      >
        <div className="turn-info">
          <div
            className="timer-ring-wrap"
            aria-label={
              game.phase === 'finished'
                ? t('Game finished')
                : noClock && !passingTurn
                  ? t('No turn timer')
                  : passingTurn
                    ? t('Waiting for the next player')
                    : t('{seconds} seconds left', { seconds: countdown.seconds })
            }
          >
            <svg className="timer-ring" viewBox="0 0 44 44" aria-hidden="true">
              <circle className="timer-track" cx="22" cy="22" r="18" />
              <circle
                className="timer-progress"
                cx="22"
                cy="22"
                r="18"
                strokeDasharray={RING_CIRCUMFERENCE}
                style={{
                  strokeDashoffset:
                    RING_CIRCUMFERENCE * (1 - (game.phase === 'finished' || passingTurn ? 1 : countdown.pct))
                }}
              />
            </svg>
            <span className="timer-number">
              {game.phase === 'finished' ? (
                <Crown size={16} />
              ) : passingTurn ? (
                <Hourglass size={15} />
              ) : noClock ? (
                <Dices size={15} />
              ) : (
                countdown.seconds
              )}
            </span>
          </div>
          <Avatar
            avatarId={current?.avatarId ?? profile.equipped.avatar}
            size={34}
            ring={game.turnColor}
            className="turn-avatar"
          />
          <div className="turn-copy">
            <span className="turn-eyebrow">{eyebrow}</span>
            <strong className="turn-title">{title}</strong>
            <span className="turn-sub">{subtitle}</span>
          </div>
        </div>

        <div className="turn-action">
          <Dice
            value={shownDice}
            styleId={diceId}
            popKey={game.rollSeq}
            rolling={diceRolling}
            size="md"
          />
          {diceRolling ? (
            <span className="turn-badge turn-badge-rolling">{t('Rolling')}</span>
          ) : isMyTurn && turnEnding ? (
            <span className="turn-badge">{t('Passing')}</span>
          ) : isMyTurn && game.phase === 'move' ? (
            <span className="turn-badge turn-badge-pick">{t('Tap token')}</span>
          ) : isMyTurn && piecesMoving ? (
            <span className="turn-badge">{t('Moving')}</span>
          ) : isMyTurn && game.phase === 'roll' && !passNeeded ? (
            <button
              type="button"
              className="btn btn-gold roll-btn"
              onClick={handleRollClick}
              disabled={inputLocked}
            >
              {t('Roll')}
            </button>
          ) : (
            <span className="turn-badge">
              {game.phase === 'no-moves'
                ? t('Passing')
                : game.phase === 'finished'
                  ? t('Done')
                  : t('Waiting')}
            </span>
          )}
        </div>
      </div>

      {showTimeoutMeter ? (
        <div
          className={`timeout-strip ${
            timeoutsUsed >= MAX_TIMEOUTS
              ? 'timeout-strip-danger'
              : timeoutsUsed > 0
                ? 'timeout-strip-warn'
                : ''
          }`}
          role="status"
          aria-label={
            timeoutsUsed >= MAX_TIMEOUTS
              ? t('Timeouts used {used} of {max}. The next timeout removes you from the game.', {
                  used: timeoutsUsed,
                  max: MAX_TIMEOUTS
                })
              : t('Timeouts used {used} of {max}. The {next}th timeout removes you from the game.', {
                  used: timeoutsUsed,
                  max: MAX_TIMEOUTS,
                  next: MAX_TIMEOUTS + 1
                })
          }
        >
          <span className="timeout-strip-label">
            <Clock size={12} aria-hidden="true" /> {t('Timeouts')}{' '}
            <strong>
              {timeoutsUsed}/{MAX_TIMEOUTS}
            </strong>
          </span>
          <span className="timeout-pips" aria-hidden="true">
            {Array.from({ length: MAX_TIMEOUTS }).map((_, index) => (
              <i key={index} className={index < timeoutsUsed ? 'timeout-pip-used' : ''} />
            ))}
          </span>
          <span className="timeout-strip-note">
            {timeoutsUsed >= MAX_TIMEOUTS
              ? t('Next timeout removes you')
              : t('{next}th timeout removes you', { next: MAX_TIMEOUTS + 1 })}
          </span>
        </div>
      ) : null}

      {game.phase !== 'finished' && !isLocal ? (
        <div
          className="emoji-bar"
          role="group"
          aria-label={t('Send an emoji to a player. Pick a player, then pick an emoji. Emojis cost 5 or 10 chips.')}
        >
          <div className="emoji-targets" role="group" aria-label={t('Pick who gets the emoji')}>
            <span className="emoji-bar-label" aria-hidden="true">
              {t('To')}
            </span>
            {emojiOpponents.map((player) => {
              const chosen = player.id === emojiTarget?.id;
              const name = firstName(player.name);
              return (
                <button
                  key={player.id}
                  type="button"
                  className={`emoji-target ${chosen ? 'emoji-target-active' : ''}`}
                  onClick={() => {
                    setEmojiTargetId(player.id);
                    setEmojiError('');
                  }}
                  aria-pressed={chosen}
                  aria-label={t('Send emoji to {name}', { name })}
                  title={t('Send emoji to {name}', { name })}
                >
                  <Avatar avatarId={player.avatarId} size={24} ring={player.color} />
                </button>
              );
            })}
          </div>
          <div className="emoji-tray">
            {GAME_EMOJIS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="emoji-btn"
                disabled={emojiBusy || !emojiTarget || profile.chips < item.cost}
                onClick={() => void sendEmoji(item.id)}
                aria-label={
                  emojiTarget
                    ? t('Send {emoji} emoji to {name} for {cost} chips', {
                        emoji: t(item.label),
                        name: firstName(emojiTarget.name),
                        cost: item.cost
                      })
                    : t('Pick a player first, then send {emoji} emoji', { emoji: t(item.label) })
                }
                title={
                  emojiTarget
                    ? t('{emoji} to {name} · {cost} chips', {
                        emoji: t(item.label),
                        name: firstName(emojiTarget.name),
                        cost: item.cost
                      })
                    : t('Pick a player first')
                }
              >
                <span className="emoji-glyph" aria-hidden="true">
                  {item.emoji}
                </span>
                <span className="emoji-cost">
                  <ChipIcon size={9} />
                  {item.cost}
                </span>
              </button>
            ))}
          </div>
          {emojiError ? (
            <p className="emoji-error" role="alert">
              {emojiError}
            </p>
          ) : null}
        </div>
      ) : null}

      {!isLocal ? (
        <button type="button" className="chat-launcher" onClick={openChat} aria-label={t('Open table chat')}>
          <span className="chat-launcher-icon">
            <MessageCircle size={17} />
            {unread > 0 ? <span className="unread-dot">{unread > 9 ? '9+' : unread}</span> : null}
          </span>
          <span className="chat-launcher-copy">
            <strong>{t('Table chat')}</strong>
            <small>{chatPreview}</small>
          </span>
          <ChevronUp size={17} aria-hidden="true" />
        </button>
      ) : null}

      {confirmLeave && !endData ? (
        <Modal
          onClose={() => setConfirmLeave(false)}
          className="confirm-modal"
          ariaLabel={localFinished ? t('Leave the table?') : t('Forfeit this game?')}
        >
          <span className="modal-kicker">{t('LEAVE TABLE')}</span>
          <h2>{localFinished ? t('Leave the table?') : t('Forfeit this game?')}</h2>
          <p className="confirm-desc">
            {localFinished
              ? t('You already brought all four tokens home. You keep first place, and your prize is paid when the game ends.')
              : game.local
                ? t('This ends the pass and play game. Nothing is won or lost.')
                : game.private
                  ? t('A bot finishes your turns. Private games are free, so your chips, XP and stats stay the same.')
                  : game.solo
                    ? t('The game ends and counts as a loss. This game’s prize is lost.')
                    : t('Your entry fee stays in the prize pool. A bot finishes your turns, this counts as a loss, and you get no winnings or XP.')}
          </p>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setConfirmLeave(false)}>
              {t('Stay')}
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                setConfirmLeave(false);
                onForfeit();
              }}
            >
              {localFinished ? t('Leave table') : t('Forfeit & leave')}
            </button>
          </div>
        </Modal>
      ) : null}

      {chatOpen
        ? createPortal(
            <div
              className="sheet-backdrop"
              ref={chatBackdropRef}
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) closeChat();
              }}
            >
              <div className="chat-sheet" role="dialog" aria-modal="true" aria-label={t('Table chat')}>
                <div className="sheet-handle" aria-hidden="true" />
                <div className="chat-head">
                  <div>
                    <span className="kicker">{t('TABLE CHAT')}</span>
                    <h2>{t('Talk some game.')}</h2>
                  </div>
                  <button type="button" className="icon-btn" onClick={closeChat} aria-label={t('Close chat')}>
                    <X size={19} />
                  </button>
                </div>

                <div className="chat-list">
                  {visibleChat.length === 0 ? (
                    <div className="chat-empty">
                      <span className="chat-empty-icon">
                        <MessageCircle size={24} />
                      </span>
                      <strong>{t('No messages yet.')}</strong>
                      <p>{t('Break the ice with a quick phrase, an emoji or your own message.')}</p>
                    </div>
                  ) : (
                    visibleChat.map((message) =>
                      message.kind === 'system' ? (
                        <div key={message.id} className="chat-system">
                          {t(message.text)}
                        </div>
                      ) : (
                        <div
                          key={message.id}
                          className={`chat-row ${
                            message.playerId === profile.id ? 'chat-row-mine' : ''
                          }`}
                        >
                          {message.playerId !== profile.id ? (
                            <Avatar avatarId={message.avatarId} size={28} ring={message.color} />
                          ) : null}
                          <div className="chat-bubble-wrap">
                            <span className="chat-meta">
                              {message.playerId === profile.id ? t('You') : message.name}
                              {emojiMeta(message)}
                            </span>
                            <div
                              className={`chat-bubble chat-bubble-${message.color} ${
                                message.kind === 'emoji' ? 'chat-bubble-emoji' : ''
                              }`}
                            >
                              {message.kind === 'emoji' ? (
                                <>
                                  <span className="chat-emoji-glyph" aria-hidden="true">
                                    {message.text}
                                  </span>
                                  <span className="chat-emoji-label">
                                    {t(getGameEmoji(message.emojiId ?? '')?.label ?? 'Emoji')}
                                    {message.targetName ? ` → ${firstName(message.targetName)}` : ''}
                                  </span>
                                </>
                              ) : (
                                message.text
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    )
                  )}
                  <div ref={chatEndRef} />
                </div>

                <div className="quick-phrases" aria-label={t('Quick phrases')}>
                  {QUICK_PHRASES.map((phrase) => (
                    <button
                      key={phrase}
                      type="button"
                      className="phrase-chip"
                      disabled={chatBusy}
                      onClick={() => void sendPhrase(phrase)}
                    >
                      {phrase}
                    </button>
                  ))}
                </div>

                {chatError ? (
                  <p className="chat-error" role="alert">
                    {chatError}
                  </p>
                ) : null}

                <form className="chat-form" onSubmit={submitChat}>
                  <label className="sr-only" htmlFor="chat-input">
                    {t('Message')}
                  </label>
                  <input
                    id="chat-input"
                    className="chat-input"
                    value={chatText}
                    onChange={(event) => setChatText(event.target.value)}
                    maxLength={140}
                    placeholder={t('Send a message…')}
                    autoComplete="off"
                    enterKeyHint="send"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="chat-send-btn"
                    disabled={chatBusy || !chatText.trim()}
                    aria-label={t('Send message')}
                  >
                    <Send size={18} />
                  </button>
                </form>
                <p className="chat-safety">
                  {t("Be kind. No offensive words, emails, phone numbers, social handles or other contact details. Table emojis cost 5 or 10 chips each. Tap a player's picture to block or report abuse.")}
                </p>
              </div>
            </div>,
            document.body
          )
        : null}

      {statsTarget && !endData ? (
        <Modal onClose={closePlayerStats} className="player-stats-modal" ariaLabel={t('PLAYER STATS')}>
          <button
            type="button"
            className="modal-x"
            onClick={closePlayerStats}
            aria-label={t('Close player stats')}
          >
            <X size={18} />
          </button>
          <div className="stats-hero">
            <Avatar
              avatarId={statsData?.avatarId ?? statsTarget.avatarId}
              size={68}
              ring={statsData?.color ?? statsTarget.color}
              className="stats-hero-avatar"
            />
            <div className="stats-hero-copy">
              <span className="modal-kicker">{t('PLAYER STATS')}</span>
              <h2>{statsData?.name ?? statsTarget.name}</h2>
              <p>
                {statsData?.isBot ?? statsTarget.isBot
                  ? t('Bot')
                  : statsTarget.id === profile.id
                    ? t('You')
                    : t('Player')}{' '}
                · {t('Level {level}', { level: statsData?.level ?? statsTarget.level })}
              </p>
            </div>
          </div>

          {statsLoading ? (
            <div className="stats-loading" role="status">
              <span className="fair-loader" aria-hidden="true" />
              {t('Loading stats…')}
            </div>
          ) : statsError ? (
            <p className="chat-error" role="alert">
              {statsError}
            </p>
          ) : statsData ? (
            <>
              <div className="stats-grid player-stats-grid" aria-label={t('{name} stats', { name: statsData.name })}>
                <div className="stat-tile">
                  <span className="stat-icon">
                    <Gamepad2 size={18} />
                  </span>
                  <strong>{statsData.games}</strong>
                  <span>{t('Games played')}</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-icon">
                    <Trophy size={18} />
                  </span>
                  <strong>{statsData.wins}</strong>
                  <span>{t('Wins')}</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-icon">
                    <TrendingDown size={18} />
                  </span>
                  <strong>{statsData.losses}</strong>
                  <span>{t('Losses')}</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-icon">
                    <Target size={18} />
                  </span>
                  <strong>{statsData.winRate}%</strong>
                  <span>{t('Win rate')}</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-icon">
                    <Crosshair size={18} />
                  </span>
                  <strong>{statsData.kills}</strong>
                  <span>{t('Kills')}</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-icon">
                    <Flame size={18} />
                  </span>
                  <strong>{statsData.bestStreak}</strong>
                  <span>{t('Best streak')}</span>
                </div>
              </div>
              <p className="stats-note">{t('Kills are opponent tokens sent back to their yard.')}</p>
              {!statsData.isBot && statsData.playerId !== profile.id ? (
                <div className="stats-friend-action">
                  {statsIsFriend ? (
                    <button type="button" className="btn btn-secondary btn-block friend-added-btn" disabled>
                      <UserCheck size={17} /> {t('Friend added')}
                    </button>
                  ) : statsRequestIncoming ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-gold btn-block"
                        onClick={() => void handleRespondFriend('accept')}
                        disabled={friendBusy}
                      >
                        <UserCheck size={17} />{' '}
                        {friendBusy ? t('Working…') : t('Accept friend request')}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-block"
                        onClick={() => void handleRespondFriend('decline')}
                        disabled={friendBusy}
                      >
                        {t('Decline')}
                      </button>
                    </>
                  ) : statsRequestSent ? (
                    <>
                      <button type="button" className="btn btn-secondary btn-block friend-added-btn" disabled>
                        <Clock size={17} /> {t('Request sent')}
                      </button>
                      <p className="stats-friend-hint">
                        {t('Waiting for {name} to accept or decline.', { name: statsData.name })}
                      </p>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-gold btn-block"
                      onClick={() => void handleAddFriend()}
                      disabled={friendBusy}
                    >
                      <UserPlus size={17} />{' '}
                      {friendBusy ? t('Sending…') : t('Add friend')}
                    </button>
                  )}
                  {friendError ? (
                    <p className="chat-error" role="alert">
                      {friendError}
                    </p>
                  ) : null}
                  <div className="stats-moderation">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => void handleBlockToggle()}
                      disabled={modBusy}
                    >
                      {statsIsBlocked ? t('Unblock player') : t('Block player')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => void handleReportPlayer()}
                      disabled={modBusy}
                    >
                      {modBusy ? t('Working…') : t('Report abuse')}
                    </button>
                  </div>
                  {modNotice ? (
                    <p className="chat-safety" role="status">
                      {modNotice}
                    </p>
                  ) : null}
                  {modError ? (
                    <p className="chat-error" role="alert">
                      {modError}
                    </p>
                  ) : null}
                </div>
              ) : statsData.isBot ? (
                <p className="stats-friend-hint">{t('Bots cannot be added as friends.')}</p>
              ) : null}
            </>
          ) : null}

          <button type="button" className="btn btn-secondary btn-block" onClick={closePlayerStats}>
            {t('Close')}
          </button>
        </Modal>
      ) : null}

      {fairOpen && !endData ? (
        <Modal onClose={() => setFairOpen(false)} className="fair-game-modal" ariaLabel={t('Fair dice')}>
          <div className="fair-modal-head">
            <span className="fair-modal-icon" aria-hidden="true">
              <ShieldCheck size={22} />
            </span>
            <div>
              <span className="modal-kicker">{t('PROVABLY FAIR')}</span>
              <h2>{t('Fair dice')}</h2>
            </div>
          </div>
          <p className="fair-modal-copy">
            {t('Every roll comes from a secret server seed and a public client seed. The server published the fingerprint below before roll 1. Nothing about the board or players is used to make a roll.')}
          </p>
          <div className="fair-stat-list">
            <div>
              <small>{t('SERVER SEED FINGERPRINT (SHA-256)')}</small>
              <code>{game.fair.serverSeedHash}</code>
            </div>
            <div>
              <small>{t('CLIENT SEED')}</small>
              {game.fair.clientSeed ? (
                <code>{game.fair.clientSeed}</code>
              ) : (
                <span className="fair-pending">{t('Locked when roll 1 is made.')}</span>
              )}
            </div>
            <div className="fair-stat-row">
              <span>
                <small>{t('ROLLS SO FAR')}</small>
                <strong>{game.fair.rollCount}</strong>
              </span>
              <span>
                <small>{t('PLAYER SEEDS MIXED')}</small>
                <strong>
                  {game.fair.clientSeed
                    ? game.fair.playerSeeds > 0
                      ? game.fair.playerSeeds
                      : t('Fallback')
                    : t('Waiting')}
                </strong>
              </span>
            </div>
          </div>
          <p className="fair-modal-note">
            {t('The server reveals its secret seed when the game ends. After the game, open Profile → Dice fairness to check every roll against the seed.')}
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-block"
            onClick={() => setFairOpen(false)}
          >
            {t('Close')}
          </button>
        </Modal>
      ) : null}

      {passNeeded && current && !endData ? (
        <Modal
          dismissable={false}
          className="confirm-modal pass-phone-modal"
          ariaLabel={t('Pass the phone to {name}', { name: firstName(current.name) })}
        >
          <Avatar avatarId={current.avatarId} size={64} ring={current.color} />
          <span className="modal-kicker">{t('PASS AND PLAY')}</span>
          <h2>{t('Pass the phone to {name}', { name: firstName(current.name) })}</h2>
          <p className="confirm-desc">
            {t('{name}, it is your turn. Roll the dice and move your token.', {
              name: firstName(current.name)
            })}
          </p>
          <button
            type="button"
            className="btn btn-gold btn-block btn-lg"
            onClick={() => setPassedKey(turnSeatKey)}
          >
            {t('I am {name} — ready', { name: firstName(current.name) })}
          </button>
        </Modal>
      ) : null}

      {endData && reward ? (
        <Modal className="results-modal" dismissable={false} ariaLabel={t('Final standings')}>
          {reward.won || isLocal ? (
            <div className="results-confetti" aria-hidden="true">
              {Array.from({ length: 22 }).map((_, index) => (
                <span
                  key={index}
                  style={
                    {
                      left: `${(index * 37 + 11) % 100}%`,
                      background: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
                      animationDelay: `${(index % 7) * 0.14}s`,
                      '--drift': `${((index % 5) - 2) * 14}px`
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          ) : null}

          <div className="results-hero">
            <span className={`results-crown ${reward.won || isLocal ? 'results-crown-won' : ''}`}>
              {reward.won || isLocal ? <Crown size={26} /> : <Trophy size={24} />}
            </span>
            <span className="modal-kicker">
              {isLocal || reward.won
                ? t('WINNER')
                : t('YOU FINISHED {place}', { place: placementLabel.toUpperCase() })}
            </span>
            <h2>
              {isLocal
                ? t('{name} wins.', { name: winner?.name ?? t('The winner') })
                : reward.won
                  ? endData.state.private
                    ? t('You win!')
                    : t('You took first place!')
                  : endData.state.private
                    ? t('{name} wins.', { name: winner?.name ?? t('The winner') })
                    : t('{name} took first place.', { name: winner?.name ?? t('The winner') })}
            </h2>
            <p>
              {isKiller ? `${t('Killer')} · ` : ''}
              {t(tier?.name ?? '')} ·{' '}
              {isLocal
                ? t('Pass and play · Free play · No rewards')
                : endData.state.private
                  ? t('Private game · Free play · No rewards')
                  : endData.state.solo
                    ? t('Vs bots · Free play')
                    : t('Entry {entry} · Prize {prize}', {
                        entry: formatChips(endData.state.entry),
                        prize: formatChips(endData.state.pot)
                      })}
            </p>
          </div>

          {isKiller ? (
            <div className="private-result-note">
              <Crosshair size={15} />
              <span>{t('Most counters home wins. Ties go to the most jumps.')}</span>
            </div>
          ) : null}

          {isLocal ? (
            <div className="private-result-note">
              <ShieldCheck size={15} />
              <span>{t('Pass and play is free play. No chips or XP change hands.')}</span>
            </div>
          ) : endData.state.private ? (
            <div className="private-result-note">
              <ShieldCheck size={15} />
              <span>
                {t('Private games are free play. No chips or XP change hands. Play again brings this table back to a free room.')}
              </span>
            </div>
          ) : (
            <>
              <div className="results-rewards">
                <div className={`result-tile ${reward.chipsDelta >= 0 ? 'result-positive' : 'result-negative'}`}>
                  <small>{t('CHIPS')}</small>
                  <strong>
                    {reward.chipsDelta >= 0 ? '+' : '-'}
                    {formatChips(Math.abs(reward.chipsDelta))}
                  </strong>
                  <span>{t('Balance {balance}', { balance: formatChips(profile.chips) })}</span>
                </div>
                <div className="result-tile">
                  <small>{t('XP EARNED')}</small>
                  <strong>+{reward.xpGained}</strong>
                  <span>{t('Level {level}', { level: profile.level })}</span>
                </div>
              </div>

              {reward.refund > 0 && !reward.won ? (
                <div className="levelup-banner refund-banner">
                  <Coins size={19} />
                  <div>
                    <strong>
                      {t('Second place: your {amount} chip entry is back.', {
                        amount: formatChips(reward.refund)
                      })}
                    </strong>
                    <span>{t('The winner takes the rest of the prize pool.')}</span>
                  </div>
                </div>
              ) : null}

              {reward.levelAfter > reward.levelBefore ? (
                <div className="levelup-banner">
                  <Sparkles size={19} />
                  <div>
                    <strong>
                      {t('Level up! You reached level {level}.', { level: reward.levelAfter })}
                    </strong>
                    <span>
                      {t('+{amount} chips bonus.', { amount: formatChips(reward.levelUpChips) })}
                      {levelUnlocks.length
                        ? ` ${t('New unlocks: {names}.', {
                            names: levelUnlocks.map((name) => t(name)).join(', ')
                          })}`
                        : ` ${t('Keep rolling to climb higher.')}`}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="xp-mini">
                  <div className="progress-track">
                    <span style={{ width: `${xp.pct}%` }} />
                  </div>
                  <span>
                    {t('{have}/{needed} XP to level {level}', {
                      have: xp.inLevel,
                      needed: xp.needed,
                      level: xp.level + 1
                    })}
                  </span>
                </div>
              )}
            </>
          )}

          <div className="standings" aria-label={t('Final standings')}>
            {endData.standings.map((standing) => (
              <div
                key={standing.playerId}
                className={`standing-row ${
                  standing.playerId === profile.id ? 'standing-row-me' : ''
                } ${standing.won ? 'standing-row-won' : ''}`}
              >
                <span className="standing-place">
                  {t(ORDINALS[standing.placement - 1] ?? String(standing.placement))}
                </span>
                <Avatar avatarId={standing.avatarId} size={30} ring={standing.color} />
                <div className="standing-name">
                  <strong>
                    {standing.playerId === profile.id ? t('You') : standing.name}
                    {standing.isBot ? ` · ${t('Bot')}` : ''}
                  </strong>
                  <small>
                    {endData.state.mode === 'killer'
                      ? (standing.jumps ?? 0) === 1
                        ? t('{home}/4 tokens home · {jumps} jump', {
                            home: standing.finished,
                            jumps: standing.jumps ?? 0
                          })
                        : t('{home}/4 tokens home · {jumps} jumps', {
                            home: standing.finished,
                            jumps: standing.jumps ?? 0
                          })
                      : t('{home}/4 tokens home', { home: standing.finished })}
                  </small>
                </div>
                {standing.won ? (
                  <span className="standing-winner">
                    <Crown size={12} /> {t('Winner')}
                  </span>
                ) : standing.placement === 2 && !standing.isBot && !endData.state.private && endData.state.entry > 0 ? (
                  <span className="standing-second">{t('Entry back')}</span>
                ) : null}
              </div>
            ))}
          </div>

          <p className="fine-print center-fineprint">{t('Play chips only. No cash value.')}</p>

          <button type="button" className="fair-link-btn" onClick={onOpenFairness}>
            <ShieldCheck size={14} /> {t('Check dice fairness')}
          </button>

          <div className="results-actions">
            <button
              type="button"
              className="btn btn-gold btn-block btn-lg"
              onClick={() => onPlayAgain(endData.state.tierId)}
            >
              <RotateCcw size={17} /> {t('Play again')}
            </button>
            <button type="button" className="btn btn-secondary btn-block" onClick={onExit}>
              {t('Back to lobby')}
            </button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
