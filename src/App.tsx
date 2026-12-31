import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { Dices, RefreshCw } from 'lucide-react';
import { MAX_TIMEOUTS, formatChips, getTier } from '../shared/catalog';
import { generateClientSeed } from '../shared/fair';
import type {
  Ack,
  AdsConfig,
  ChatMessage,
  FriendSummary,
  GameEndPayload,
  GameMode,
  GameRemovedPayload,
  GameStartPayload,
  GameState,
  LobbyAdConfig,
  PlayerStatsView,
  Profile,
  RoomClosedPayload,
  RoomState
} from '../shared/types';
import { setAdsConfig, syncRewardedAdSound } from './lib/ads';
import { api, clearSavedToken, saveToken, savedToken } from './lib/api';
import { PAYMENTS_ENABLED } from './lib/features';
import { syncPush } from './lib/push';
import { playSound, setSoundEnabled } from './lib/sound';
import { serverNow, syncServerClock, useCountdown } from './lib/useCountdown';
import type { StoreTab, ToastMessage, ToastTone } from './types';
import { BottomNav, BrandMark, ChipIcon, Modal, type TabId } from './components/ui';
import { DailyRewards } from './components/DailyRewards';
import { PasswordResetModal } from './components/PasswordResetModal';
import { WheelShow, type WheelShowMode } from './components/WheelShow';
import { HomeScreen } from './screens/HomeScreen';
import { StoreScreen } from './screens/StoreScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { RoomScreen } from './screens/RoomScreen';
import { GameScreen } from './screens/GameScreen';
import { FairnessScreen } from './screens/FairnessScreen';
import { t as translateText, useI18n } from './i18n';

type Screen = 'home' | 'store' | 'profile' | 'fairness' | 'room' | 'game';

interface SearchState {
  tierId: string;
  mode: GameMode;
  players: number;
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? translateText(error.message)
    : translateText('Something went wrong.');
}

const DAILY_AUTO_KEY = 'ludo_royale_daily_auto';

/* The daily bonus opens by itself at most once per tab per UTC day, and not
   right after a page reload (for example when a new app version takes over). */
function dailyAutoPromptAllowed(): boolean {
  const nav = performance.getEntriesByType?.('navigation')?.[0] as
    | PerformanceNavigationTiming
    | undefined;
  if (nav?.type === 'reload') return false;
  try {
    return sessionStorage.getItem(DAILY_AUTO_KEY) !== new Date().toISOString().slice(0, 10);
  } catch {
    return true;
  }
}

function markDailyAutoPrompt(): void {
  try {
    sessionStorage.setItem(DAILY_AUTO_KEY, new Date().toISOString().slice(0, 10));
  } catch {
    // Private mode can block storage; the reload check still stops a second offer.
  }
}

function MatchmakingOverlay({
  search,
  onCancel
}: {
  search: SearchState;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const tier = getTier(search.tierId);
  const seatsFilled = Math.max(1, Math.min(4, search.players));
  const needed = Math.max(0, 4 - seatsFilled);

  return (
    <Modal
      dismissable={false}
      className="matchmaking-modal"
      ariaLabel={needed > 0 ? t('Waiting for players…') : t('Seats filled. Dealing you in…')}
    >
      <div className="search-radar" aria-hidden="true">
        <span className="radar-ring radar-ring-a" />
        <span className="radar-ring radar-ring-b" />
        <span className="radar-core">
          <Dices size={26} />
        </span>
      </div>
      <span className="modal-kicker">
        {t('QUICK MATCH')}
        {search.mode === 'killer' ? ` · ${t('Killer')}` : ''}
      </span>
      <h2>{needed > 0 ? t('Waiting for players…') : t('Seats filled. Dealing you in…')}</h2>
      <p className="search-tier">
        {tier ? t(tier.name) : t('Table')} · {t('Entry')} <ChipIcon size={14} />{' '}
        {tier ? formatChips(tier.entry) : ''}
      </p>
      <div className="search-seats" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`search-seat${i < seatsFilled ? ' is-filled' : ''}`}>
            {i + 1}
          </span>
        ))}
      </div>
      <p className="search-seats-label">{t('{n}/4 seats filled', { n: seatsFilled })}</p>
      <p className="search-note" role="status">
        {needed > 0
          ? t('{count} more players needed. The game starts when all 4 seats are filled.', { count: needed })
          : t('All four seats are filled. Taking your entry…')}
      </p>
      <p className="fine-print">
        {t(
          'Quick Match is for 4 real players. Bots never fill a Quick Match seat. Your entry is taken when the game starts. To play bots now, cancel and choose Play bots.'
        )}
      </p>
      <button type="button" className="btn btn-secondary btn-block" onClick={onCancel}>
        {t('Cancel search')}
      </button>
    </Modal>
  );
}

export function App() {
  const { t, lang } = useI18n();
  const [booting, setBooting] = useState(true);
  const [bootError, setBootError] = useState('');
  const [token, setToken] = useState('');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState<number | null>(null);
  const [screen, setScreen] = useState<Screen>('home');
  const [storeTab, setStoreTab] = useState<StoreTab>(PAYMENTS_ENABLED ? 'coins' : 'boards');
  const [game, setGame] = useState<GameState | null>(null);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [endData, setEndData] = useState<GameEndPayload | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [search, setSearch] = useState<SearchState | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ludo_royale_sound') !== 'off';
    } catch {
      return true;
    }
  });

  const [dailyOpen, setDailyOpen] = useState(false);
  const [wheelShow, setWheelShow] = useState<{ mode: WheelShowMode; key: number } | null>(null);
  const [supportEmail, setSupportEmail] = useState('');
  const [lobbyAd, setLobbyAd] = useState<LobbyAdConfig | null>(null);
  const [googleAuth, setGoogleAuth] = useState(false);
  const [microsoftAuth, setMicrosoftAuth] = useState(false);
  const [passwordResetEnabled, setPasswordResetEnabled] = useState(false);
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [verifyToken, setVerifyToken] = useState('');
  const dailyAutoChecked = useRef(false);
  const contributedGames = useRef<Set<string>>(new Set());
  const localConfigRef = useRef<{ tierId: string; humans: number; fillBots: boolean; mode: GameMode }>({
    tierId: 'fremont',
    humans: 2,
    fillBots: false,
    mode: 'classic'
  });
  const localProfileIdRef = useRef<string | null>(null);
  const screenRef = useRef<Screen>('home');
  const gameRef = useRef<GameState | null>(null);
  const endDataRef = useRef<GameEndPayload | null>(null);
  const timeoutNoticeRef = useRef<{ gameId: string; count: number }>({ gameId: '', count: 0 });
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((text: string, tone: ToastTone = 'info') => {
    setToast({ id: Date.now(), text, tone });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), tone === 'error' ? 4200 : 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  /* Public app settings from the server, such as the support address. */
  useEffect(() => {
    let cancelled = false;
    api<{
      supportEmail?: string;
      lobbyAd?: LobbyAdConfig | null;
      ads?: AdsConfig | null;
      googleAuth?: boolean;
      microsoftAuth?: boolean;
      passwordResetEnabled?: boolean;
      emailEnabled?: boolean;
    }>('/api/config')
      .then((res) => {
        if (cancelled) return;
        setSupportEmail(typeof res.supportEmail === 'string' ? res.supportEmail : '');
        const ad = res.lobbyAd;
        setLobbyAd(
          ad && typeof ad.image === 'string' && typeof ad.url === 'string'
            ? { image: ad.image, url: ad.url, alt: typeof ad.alt === 'string' ? ad.alt : '' }
            : null
        );
        setAdsConfig(res.ads);
        setGoogleAuth(res.googleAuth === true);
        setMicrosoftAuth(res.microsoftAuth === true);
        setPasswordResetEnabled(res.passwordResetEnabled === true);
        setEmailEnabled(res.emailEnabled === true);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  /* Settings: sound is stored on this device. */
  useEffect(() => {
    setSoundEnabled(soundOn);
    syncRewardedAdSound(soundOn);
    try {
      localStorage.setItem('ludo_royale_sound', soundOn ? 'on' : 'off');
    } catch {
      // Private mode can block storage.
    }
  }, [soundOn]);

  /* Open the daily bonus once per visit, if anything is still unclaimed. */
  useEffect(() => {
    if (!profile || dailyAutoChecked.current) return;
    dailyAutoChecked.current = true;
    if (!profile.daily.claimAvailable && !profile.daily.wheelAvailable) return;
    if (!dailyAutoPromptAllowed()) return;
    markDailyAutoPrompt();
    setDailyOpen(true);
  }, [profile]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const button = target?.closest?.('button');
      if (button && !button.hasAttribute('disabled')) playSound('click');
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  /* Open or create a guest session, and finish a returning Google sign-in. */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api<{ profile: Profile; token: string }>('/api/session', {
          method: 'POST',
          body: { token: savedToken() }
        });
        if (cancelled) return;
        saveToken(data.token);
        let nextProfile = data.profile;
        let nextToken = data.token;
        let notice = '';
        let noticeTone: ToastTone = 'success';

        const params = new URLSearchParams(window.location.search);
        const googleCode = params.get('google_login');
        const microsoftCode = params.get('microsoft_login');
        const authError = params.get('auth_error');
        const resetCode = params.get('reset_password');
        const verifyCode = params.get('verify_email');
        if (googleCode || microsoftCode || authError || resetCode || verifyCode) {
          params.delete('google_login');
          params.delete('microsoft_login');
          params.delete('auth_error');
          params.delete('reset_password');
          params.delete('verify_email');
          if (resetCode && /^[0-9a-f]{64}$/i.test(resetCode)) setResetToken(resetCode);
          if (verifyCode && /^[0-9a-f]{64}$/i.test(verifyCode)) setVerifyToken(verifyCode);
          const query = params.toString();
          window.history.replaceState(
            {},
            '',
            `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
          );
        }
        const loginProvider = googleCode ? 'google' : microsoftCode ? 'microsoft' : null;
        const loginCode = googleCode ?? microsoftCode;
        const providerName = loginProvider === 'microsoft' ? 'Microsoft' : 'Google';
        if (loginProvider && loginCode) {
          try {
            const exchanged = await api<{ profile: Profile; token: string }>(
              `/api/auth/${loginProvider}/exchange`,
              { method: 'POST', body: { code: loginCode } }
            );
            nextProfile = exchanged.profile;
            nextToken = exchanged.token;
            notice =
              exchanged.profile.id === data.profile.id
                ? t('{provider} is connected to your account.', { provider: providerName })
                : t('Signed in with {provider}.', { provider: providerName });
          } catch (error) {
            notice = errorMessage(error);
            noticeTone = 'error';
          }
        } else if (authError) {
          const errorProvider = authError.startsWith('microsoft_') ? 'Microsoft' : 'Google';
          const prefix = errorProvider === 'Microsoft' ? 'microsoft' : 'google';
          notice =
            authError === `${prefix}_denied`
              ? t('{provider} sign-in was cancelled.', { provider: errorProvider })
              : authError === `${prefix}_unverified`
                ? t('{provider} did not share an email address we can use.', {
                    provider: errorProvider
                  })
                : authError === `${prefix}_expired`
                  ? t('{provider} sign-in expired. Please try again.', { provider: errorProvider })
                  : authError === `${prefix}_password`
                    ? t('An account already exists for this email. Sign in instead.')
                    : t('{provider} sign-in did not work. Please try again.', { provider: errorProvider });
          noticeTone = 'error';
        }
        if (cancelled) return;
        saveToken(nextToken);
        setProfile(nextProfile);
        setToken(nextToken);
        setBooting(false);
        if (notice) showToast(notice, noticeTone);
        void syncPush();
      } catch (error) {
        if (cancelled) return;
        setBootError(errorMessage(error));
        setBooting(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [showToast]);

  /* A verification link (?verify_email=...) confirms the email on its account. */
  useEffect(() => {
    if (!verifyToken || !token) return;
    let cancelled = false;
    api<{ ok: boolean; profile?: Profile }>('/api/auth/email/verify', {
      method: 'POST',
      body: { token: verifyToken }
    })
      .then((res) => {
        if (cancelled) return;
        if (res.profile) setProfile(res.profile);
        showToast(t('Email verified. Thank you.'), 'success');
      })
      .catch((error) => {
        if (cancelled) return;
        showToast(errorMessage(error), 'error');
      })
      .finally(() => {
        if (!cancelled) setVerifyToken('');
      });
    return () => {
      cancelled = true;
    };
  }, [verifyToken, token, showToast]);

  useEffect(() => {
    localProfileIdRef.current = profile?.id ?? null;
  }, [profile?.id]);

  // A language choice on any screen must reach the server so pushes use it too.
  useEffect(() => {
    if (token) void syncPush();
  }, [lang, token]);

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  useEffect(() => {
    endDataRef.current = endData;
  }, [endData]);

  const enterRoom = useCallback((next: RoomState) => {
    setRoom(next);
    setGame(null);
    setEndData(null);
    setChat([]);
    setSearch(null);
    setScreen('room');
  }, []);

  const resetTable = useCallback((next: Screen) => {
    setGame(null);
    setChat([]);
    setEndData(null);
    setRoom(null);
    setSearch(null);
    setScreen(next);
  }, []);

  /* One real-time connection carries rooms, matchmaking, game state and chat. */
  useEffect(() => {
    if (!token) return;
    const s = io({
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 700,
      reconnectionDelayMax: 4000
    });
    setSocket(s);

    let everConnected = false;
    /* When the server last sent anything about the table, and whether a probe is out. */
    let lastServerAt = Date.now();
    let probing = false;

    /* Send one random seed from this device so rolls depend on player entropy too. */
    const contributeFairSeed = (gameId: string) => {
      if (contributedGames.current.has(gameId)) return;
      contributedGames.current.add(gameId);
      const seed = generateClientSeed();
      s.emit('fair:contribute', { gameId, seed }, (res: Ack) => {
        if (res && !res.ok) contributedGames.current.delete(gameId);
      });
    };

    /* Tell the local player each time their turn clock runs out. */
    const noteLocalTimeouts = (state: GameState, announce: boolean) => {
      const myId = localProfileIdRef.current;
      const me = myId ? state.players.find((player) => player.id === myId) : undefined;
      if (!me) return;
      const count = me.timeouts ?? 0;
      const previous = timeoutNoticeRef.current;
      if (previous.gameId !== state.id) {
        timeoutNoticeRef.current = { gameId: state.id, count };
        return;
      }
      if (count > previous.count) {
        timeoutNoticeRef.current = { gameId: state.id, count };
        if (!announce || count > MAX_TIMEOUTS) return;
        const left = MAX_TIMEOUTS - count;
        showToast(
          left > 0
            ? t('Timeout {count} of {max}. {left} left before you are removed.', {
                count,
                max: MAX_TIMEOUTS,
                left
              })
            : t('Timeout {max} of {max}. The next timeout removes you from the game.', {
                max: MAX_TIMEOUTS
              }),
          left > 0 ? 'info' : 'error'
        );
      } else if (count < previous.count) {
        timeoutNoticeRef.current = { gameId: state.id, count };
      }
    };

    const tryInvite = (inviteCode: string) => {
      s.emit('room:join', { code: inviteCode }, (res: Ack & { room?: RoomState }) => {
        window.history.replaceState({}, '', window.location.pathname);
        if (res?.ok && res.room) {
          enterRoom(res.room);
        } else {
          showToast(t(res?.error ?? 'Could not join that room.'), 'error');
        }
      });
    };

    const applyResume = (
      res: Ack & { state?: GameState; chat?: ChatMessage[]; removed?: GameRemovedPayload }
    ) => {
      lastServerAt = Date.now();
      if (res?.ok && res.state) {
        syncServerClock(res.state.serverNow);
        setGame(res.state);
        setChat(res.chat ?? []);
        setEndData(null);
        setRoom(null);
        setSearch(null);
        setScreen('game');
        noteLocalTimeouts(res.state, false);
        if (res.state.fair && !res.state.fair.clientSeed) contributeFairSeed(res.state.id);
        return;
      }
      if (res?.ok && res.removed) {
        setGame(null);
        setChat([]);
        setEndData(null);
        setRoom(null);
        setSearch(null);
        setScreen('home');
        showToast(t(res.removed.message ?? 'A bot took over your seat.'), 'error');
        return;
      }
      const wasInGame = screenRef.current === 'game';
      s.emit('room:resume', {}, (roomRes: Ack & { room?: RoomState }) => {
        const inviteCode = new URLSearchParams(window.location.search).get('room');
        if (roomRes?.ok && roomRes.room) {
          enterRoom(roomRes.room);
          // An invite link for a different room wins over the old seat.
          if (inviteCode) {
            const clean = inviteCode.trim().toUpperCase();
            if (clean && clean !== roomRes.room.code) tryInvite(clean);
          }
          return;
        }
        if (wasInGame) {
          setGame(null);
          setChat([]);
          setEndData(null);
          setScreen('home');
          showToast(t('Your table has closed.'), 'info');
        }
        if (inviteCode) tryInvite(inviteCode.trim().toUpperCase());
      });
    };

    /* A phone can lose its link while the socket still looks connected. Ask the
       server for the table, and rebuild the socket when no answer comes back. */
    const probe = () => {
      if (probing || !s.connected) return;
      probing = true;
      const timer = window.setTimeout(() => {
        probing = false;
        lastServerAt = Date.now();
        if (s.connected) {
          s.disconnect();
          s.connect();
        }
      }, 2500);
      s.emit(
        'game:resume',
        {},
        (res: Ack & { state?: GameState; chat?: ChatMessage[]; removed?: GameRemovedPayload }) => {
          window.clearTimeout(timer);
          probing = false;
          applyResume(res);
        }
      );
    };

    const handleOnlineCount = (count: number) => {
      if (typeof count !== 'number' || !Number.isFinite(count)) return;
      setOnlineCount(Math.max(0, Math.floor(count)));
    };

    const handleConnect = () => {
      setConnected(true);
      if (everConnected) showToast(t('Back online.'), 'success');
      everConnected = true;
      lastServerAt = Date.now();
      s.emit('game:resume', {}, applyResume);
      s.emit('online:get', {}, (res: Ack & { count?: number }) => {
        if (typeof res?.count === 'number') handleOnlineCount(res.count);
      });
    };

    const handleDisconnect = (reason?: string) => {
      setConnected(false);
      setOnlineCount(null);
      contributedGames.current.clear();
      setSearch(null);
      // The room seat and game seat are held on the server, so keep the game
      // view on screen and let game:resume / room:resume restore on reconnect.
      setRoom(null);
      setScreen((prev) => (prev === 'room' ? 'home' : prev));
      // The server closes the socket on purpose when the session changes
      // (sign-out, account switch) or the account moves or is deleted. The app
      // then opens a new socket or reloads. This is not a lost connection.
      if (reason === 'io server disconnect') return;
      showToast(t('Connection lost. Reconnecting…'), 'error');
    };

    const handleConnectError = (error: Error) => {
      if (error?.message === 'unauthorized') {
        showToast(t('Session problem. Reload the app to reconnect.'), 'error');
      }
    };

    const handleAccountDeleted = () => {
      showToast(t('Your account was deleted.'), 'info');
    };

    const handleAccountSuspended = (payload: { suspendedUntil?: number; reason?: string }) => {
      resetTable('home');
      showToast(
        payload?.reason
          ? t('Your account was suspended: {reason}', { reason: payload.reason })
          : t('Your account was suspended.'),
        'error'
      );
    };

    const handleAccountMoved = () => {
      // Another device restored this profile, so this device becomes a fresh guest.
      clearSavedToken();
      window.location.reload();
    };

    const handleGameStart = (payload: GameStartPayload) => {
      lastServerAt = Date.now();
      syncServerClock(payload.state.serverNow);
      setGame(payload.state);
      setChat(payload.chat ?? []);
      setEndData(null);
      setRoom(null);
      setSearch(null);
      setScreen('game');
      noteLocalTimeouts(payload.state, false);
      if (payload.state.fair && !payload.state.fair.clientSeed) contributeFairSeed(payload.state.id);
    };

    const handleGameState = (state: GameState) => {
      lastServerAt = Date.now();
      syncServerClock(state.serverNow);
      setGame(state);
      noteLocalTimeouts(state, true);
      if (state.fair && !state.fair.clientSeed) contributeFairSeed(state.id);
    };

    const handleGameEnd = (payload: GameEndPayload) => {
      lastServerAt = Date.now();
      syncServerClock(payload.state.serverNow);
      setGame(payload.state);
      setEndData(payload);
      noteLocalTimeouts(payload.state, false);
    };

    const handleGameRemoved = (payload: GameRemovedPayload) => {
      resetTable('home');
      showToast(t(payload?.message ?? 'You were removed from the game.'), 'error');
    };

    const handleGameChat = (message: ChatMessage) => {
      lastServerAt = Date.now();
      setChat((prev) => [...prev.slice(-99), message]);
    };

    const handleProfileUpdate = (next: Profile) => setProfile(next);

    const handleFriendRequest = (request: FriendSummary) => {
      if (!request?.name) return;
      showToast(
        t('{name} sent you a friend request. Open Profile to accept or decline.', {
          name: request.name
        }),
        'info'
      );
    };

    const handleFriendAccepted = (friend: FriendSummary) => {
      if (!friend?.name) return;
      showToast(t('{name} accepted your friend request.', { name: friend.name }), 'success');
    };

    const handleRoomUpdate = (next: RoomState) => {
      // Entering or returning to a room always leaves a finished game table.
      enterRoom(next);
    };

    const handleRoomClosed = (payload: RoomClosedPayload) => {
      setRoom(null);
      setScreen((prev) => (prev === 'room' ? 'home' : prev));
      showToast(t(payload?.message ?? 'The room was closed.'), 'info');
    };

    const handleQueueError = (payload: { message?: string }) => {
      setSearch(null);
      showToast(t(payload?.message ?? 'Could not find a table.'), 'error');
    };

    const handleQueueUpdate = (payload: {
      tierId?: string;
      mode?: string;
      players?: number;
      serverNow?: number;
    }) => {
      if (!payload?.tierId) return;
      const mode: GameMode = payload.mode === 'killer' ? 'killer' : 'classic';
      syncServerClock(payload.serverNow);
      setSearch((prev) => {
        if (!prev || prev.tierId !== payload.tierId || prev.mode !== mode) return prev;
        return {
          tierId: prev.tierId,
          mode: prev.mode,
          players: typeof payload.players === 'number' ? payload.players : prev.players
        };
      });
    };

    s.on('connect', handleConnect);
    s.on('disconnect', handleDisconnect);
    s.on('connect_error', handleConnectError);
    s.on('game:start', handleGameStart);
    s.on('game:state', handleGameState);
    s.on('game:end', handleGameEnd);
    s.on('game:removed', handleGameRemoved);
    s.on('game:chat', handleGameChat);
    s.on('account:deleted', handleAccountDeleted);
    s.on('account:suspended', handleAccountSuspended);
    s.on('account:moved', handleAccountMoved);
    s.on('profile:update', handleProfileUpdate);
    s.on('friend:request', handleFriendRequest);
    s.on('friend:accepted', handleFriendAccepted);
    s.on('room:update', handleRoomUpdate);
    s.on('room:closed', handleRoomClosed);
    s.on('queue:error', handleQueueError);
    s.on('queue:update', handleQueueUpdate);
    s.on('online:count', handleOnlineCount);

    /* Keep the table live. On a bot turn the server speaks at least every few
       seconds, and a turn clock always ends in action. Silence past that means
       missed updates, so ask for the table and reconnect when it stays quiet. */
    const gameWatchdog = window.setInterval(() => {
      const current = gameRef.current;
      if (!s.connected || !current || endDataRef.current) return;
      if (screenRef.current !== 'game' || current.phase === 'finished') return;
      const now = serverNow();
      const turn = current.players.find((player) => player.color === current.turnColor);
      // Tables without a turn clock wait on the human for as long as they need.
      const waitingOnMe =
        Boolean(turn && turn.id === localProfileIdRef.current) &&
        (current.turnDeadline === 0 || current.turnDeadline > now);
      const quiet = Date.now() - lastServerAt;
      const overdue = current.turnDeadline > 0 && now - current.turnDeadline > 1500;
      if (overdue ? quiet > 2500 : quiet > (waitingOnMe ? 12000 : 6000)) probe();
    }, 1000);

    /* Coming back to the app: show the table as it is now, not as it was. */
    const wakeTable = () => {
      if (document.visibilityState !== 'visible') return;
      const current = gameRef.current;
      if (!current || endDataRef.current || screenRef.current !== 'game') return;
      if (current.phase === 'finished') return;
      probe();
    };
    document.addEventListener('visibilitychange', wakeTable);
    window.addEventListener('online', wakeTable);
    window.addEventListener('pageshow', wakeTable);

    return () => {
      window.clearInterval(gameWatchdog);
      document.removeEventListener('visibilitychange', wakeTable);
      window.removeEventListener('online', wakeTable);
      window.removeEventListener('pageshow', wakeTable);
      s.off('connect', handleConnect);
      s.off('disconnect', handleDisconnect);
      s.off('connect_error', handleConnectError);
      s.off('game:start', handleGameStart);
      s.off('game:state', handleGameState);
      s.off('game:end', handleGameEnd);
      s.off('game:removed', handleGameRemoved);
      s.off('game:chat', handleGameChat);
      s.off('account:deleted', handleAccountDeleted);
      s.off('account:suspended', handleAccountSuspended);
      s.off('account:moved', handleAccountMoved);
      s.off('profile:update', handleProfileUpdate);
      s.off('friend:request', handleFriendRequest);
      s.off('friend:accepted', handleFriendAccepted);
      s.off('room:update', handleRoomUpdate);
      s.off('room:closed', handleRoomClosed);
      s.off('queue:error', handleQueueError);
      s.off('queue:update', handleQueueUpdate);
      s.off('online:count', handleOnlineCount);
      s.disconnect();
      setSocket(null);
    };
  }, [token, showToast, enterRoom, resetTable]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  const goLobby = useCallback(() => {
    resetTable('home');
  }, [resetTable]);

  const handleOpenFairness = useCallback(() => {
    resetTable('fairness');
  }, [resetTable]);

  const openStore = useCallback((tab: StoreTab) => {
    setStoreTab(tab);
    setScreen('store');
  }, []);

  const openWheel = useCallback((mode: WheelShowMode) => {
    setWheelShow({ mode, key: Date.now() });
  }, []);

  const startQuick = useCallback(
    (tierId: string, mode: GameMode = 'classic') => {
      if (!socket) {
        showToast(t('Still connecting. Try again in a moment.'), 'info');
        return;
      }
      setSearch({ tierId, mode, players: 1 });
      socket.emit(
        'queue:join',
        { tierId, mode },
        (res: Ack & { players?: number; serverNow?: number }) => {
          if (res?.ok) {
            syncServerClock(res.serverNow);
            const players = typeof res.players === 'number' ? res.players : 1;
            setSearch((prev) =>
              prev && prev.tierId === tierId && prev.mode === mode
                ? { tierId, mode, players }
                : prev
            );
          } else {
            setSearch(null);
            showToast(t(res?.error ?? 'Could not join matchmaking.'), 'error');
          }
        }
      );
    },
    [socket, showToast]
  );

  const cancelSearch = () => {
    socket?.emit('queue:leave', {}, () => undefined);
    setSearch(null);
  };

  const handleBots = (tierId: string, mode: GameMode = 'classic') => {
    if (!socket) {
      showToast(t('Still connecting. Try again in a moment.'), 'info');
      return;
    }
    socket.emit('bots:start', { tierId, mode }, (res: Ack) => {
      if (!res?.ok) showToast(t(res?.error ?? 'Could not start the game.'), 'error');
    });
  };

  const handleLocalStart = useCallback(
    (tierId: string, humans: number, fillBots: boolean, mode: GameMode = 'classic') => {
      if (!socket) {
        showToast(t('Still connecting. Try again in a moment.'), 'info');
        return;
      }
      localConfigRef.current = { tierId, humans, fillBots, mode };
      socket.emit('local:start', { tierId, humans, fillBots, mode }, (res: Ack) => {
        if (res && !res.ok) showToast(t(res.error ?? 'Could not start the game.'), 'error');
      });
    },
    [socket, showToast]
  );

  const handleCreateRoom = (tierId: string, mode: GameMode = 'classic') => {
    if (!socket) {
      showToast(t('Still connecting. Try again in a moment.'), 'info');
      return;
    }
    setSearch(null);
    socket.emit('room:create', { tierId, mode }, (res: Ack & { room?: RoomState }) => {
      if (res?.ok && res.room) {
        setRoom(res.room);
        setScreen('room');
      } else {
        showToast(t(res?.error ?? 'Could not create the room.'), 'error');
      }
    });
  };

  const handleJoinRoom = (code: string) => {
    if (!socket) {
      showToast(t('Still connecting. Try again in a moment.'), 'info');
      return;
    }
    socket.emit('room:join', { code }, (res: Ack & { room?: RoomState }) => {
      if (res?.ok && res.room) {
        setRoom(res.room);
        setScreen('room');
      } else {
        showToast(t(res?.error ?? 'Could not join the room.'), 'error');
      }
    });
  };

  const handleRoomAddBot = useCallback(
    () =>
      new Promise<void>((resolve) => {
        if (!socket) {
          showToast(t('Still connecting. Try again in a moment.'), 'info');
          resolve();
          return;
        }
        socket.emit('room:addBot', {}, (res: Ack & { room?: RoomState }) => {
          if (res?.ok && res.room) setRoom(res.room);
          else if (!res?.ok) showToast(t(res?.error ?? 'Could not add a bot.'), 'error');
          resolve();
        });
      }),
    [socket, showToast]
  );

  const handleRoomStart = useCallback(
    () =>
      new Promise<void>((resolve) => {
        if (!socket) {
          showToast(t('Still connecting. Try again in a moment.'), 'info');
          resolve();
          return;
        }
        socket.emit('room:start', {}, (res: Ack) => {
          if (!res?.ok) showToast(t(res?.error ?? 'Could not start the game.'), 'error');
          resolve();
        });
      }),
    [socket, showToast]
  );

  const handleRoomFillBots = useCallback(
    (enabled: boolean) =>
      new Promise<void>((resolve) => {
        if (!socket) {
          resolve();
          return;
        }
        socket.emit('room:fillBots', { enabled }, (res: Ack & { room?: RoomState }) => {
          if (res?.ok && res.room) setRoom(res.room);
          else if (!res?.ok) showToast(t(res?.error ?? 'Could not change bot seats.'), 'error');
          resolve();
        });
      }),
    [socket, showToast]
  );

  const handleRoomLeave = () => {
    socket?.emit('room:leave', {}, () => undefined);
    setRoom(null);
    setScreen('home');
  };

  const handleRoll = useCallback(
    () =>
      new Promise<boolean>((resolve) => {
        if (!socket) {
          showToast(t('Still connecting. Try again in a moment.'), 'info');
          resolve(false);
          return;
        }
        socket.emit('game:roll', {}, (res: Ack) => {
          if (res && !res.ok) {
            showToast(t(res.error ?? 'Could not roll.'), 'error');
            resolve(false);
            return;
          }
          resolve(Boolean(res?.ok));
        });
      }),
    [socket, showToast]
  );

  const handleMove = useCallback(
    (tokenIndex: number) => {
      socket?.emit('game:move', { tokenIndex }, (res: Ack) => {
        if (res && !res.ok) showToast(t(res.error ?? 'That move did not work.'), 'error');
      });
    },
    [socket, showToast]
  );

  const sendChat = useCallback(
    (text: string, kind: 'text' | 'phrase') =>
      new Promise<{ ok: boolean; error?: string }>((resolve) => {
        if (!socket) {
          resolve({ ok: false, error: t('Not connected. Please wait a moment.') });
          return;
        }
        socket.emit('game:chat', { text, kind }, (res: Ack) => {
          if (res?.ok) resolve({ ok: true });
          else resolve({ ok: false, error: t(res?.error ?? 'Message not sent.') });
        });
      }),
    [socket]
  );

  const sendEmoji = useCallback(
    (emojiId: string, targetId: string) =>
      new Promise<{ ok: boolean; error?: string }>((resolve) => {
        if (!socket) {
          resolve({ ok: false, error: t('Not connected. Please wait a moment.') });
          return;
        }
        socket.emit('game:emoji', { emojiId, targetId }, (res: Ack) => {
          if (res?.ok) resolve({ ok: true });
          else resolve({ ok: false, error: t(res?.error ?? 'Emoji not sent.') });
        });
      }),
    [socket]
  );

  const loadPlayerStats = useCallback(
    (playerId: string) =>
      new Promise<{ ok: boolean; stats?: PlayerStatsView; error?: string }>((resolve) => {
        if (!socket) {
          resolve({ ok: false, error: t('Not connected. Please wait a moment.') });
          return;
        }
        socket.emit('player:stats', { playerId }, (res: Ack & { stats?: PlayerStatsView }) => {
          if (res?.ok && res.stats) resolve({ ok: true, stats: res.stats });
          else resolve({ ok: false, error: t(res?.error ?? 'Could not load stats.') });
        });
      }),
    [socket]
  );

  const applyFriendLists = useCallback(
    (res: {
      friends?: FriendSummary[];
      friendRequests?: FriendSummary[];
      sentFriendRequests?: FriendSummary[];
    }) => {
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              ...(Array.isArray(res.friends) ? { friends: res.friends } : {}),
              ...(Array.isArray(res.friendRequests) ? { friendRequests: res.friendRequests } : {}),
              ...(Array.isArray(res.sentFriendRequests) ? { sentFriendRequests: res.sentFriendRequests } : {})
            }
          : prev
      );
    },
    []
  );

  const addFriend = useCallback(
    (playerId: string) =>
      new Promise<{ ok: boolean; error?: string }>((resolve) => {
        if (!socket) {
          resolve({ ok: false, error: t('Not connected. Please wait a moment.') });
          return;
        }
        socket.emit(
          'friend:add',
          { playerId },
          (
            res: Ack & {
              status?: string;
              friends?: FriendSummary[];
              friendRequests?: FriendSummary[];
              sentFriendRequests?: FriendSummary[];
            }
          ) => {
            if (res?.ok) {
              applyFriendLists(res);
              resolve({ ok: true });
            } else {
              resolve({ ok: false, error: t(res?.error ?? 'Could not send friend request.') });
            }
          }
        );
      }),
    [socket, applyFriendLists]
  );

  const respondFriendRequest = useCallback(
    (playerId: string, action: 'accept' | 'decline') =>
      new Promise<{ ok: boolean; error?: string }>((resolve) => {
        if (!socket) {
          resolve({ ok: false, error: t('Not connected. Please wait a moment.') });
          return;
        }
        socket.emit(
          'friend:respond',
          { playerId, action },
          (
            res: Ack & {
              friends?: FriendSummary[];
              friendRequests?: FriendSummary[];
              sentFriendRequests?: FriendSummary[];
            }
          ) => {
            if (res?.ok) {
              applyFriendLists(res);
              resolve({ ok: true });
            } else {
              resolve({ ok: false, error: t(res?.error ?? 'Could not answer the friend request.') });
            }
          }
        );
      }),
    [socket, applyFriendLists]
  );

  const cancelFriendRequest = useCallback(
    (playerId: string) =>
      new Promise<{ ok: boolean; error?: string }>((resolve) => {
        if (!socket) {
          resolve({ ok: false, error: t('Not connected. Please wait a moment.') });
          return;
        }
        socket.emit(
          'friend:cancel',
          { playerId },
          (res: Ack & { sentFriendRequests?: FriendSummary[] }) => {
            if (res?.ok) {
              applyFriendLists(res);
              resolve({ ok: true });
            } else {
              resolve({ ok: false, error: t(res?.error ?? 'Could not cancel the request.') });
            }
          }
        );
      }),
    [socket, applyFriendLists]
  );

  const removeFriend = useCallback(
    (playerId: string) =>
      new Promise<{ ok: boolean; error?: string }>((resolve) => {
        if (!socket) {
          resolve({ ok: false, error: t('Not connected. Please wait a moment.') });
          return;
        }
        socket.emit('friend:remove', { playerId }, (res: Ack & { friends?: FriendSummary[] }) => {
          if (res?.ok) {
            if (Array.isArray(res.friends)) {
              const friends = res.friends;
              setProfile((prev) => (prev ? { ...prev, friends } : prev));
            }
            resolve({ ok: true });
          } else {
            resolve({ ok: false, error: t(res?.error ?? 'Could not remove friend.') });
          }
        });
      }),
    [socket]
  );

  const blockPlayer = useCallback(
    (playerId: string) =>
      new Promise<{ ok: boolean; error?: string }>((resolve) => {
        if (!socket) return resolve({ ok: false, error: t('Not connected. Please wait a moment.') });
        socket.emit('moderation:block', { playerId }, (res: Ack & { blocked?: FriendSummary[] }) => {
          if (res?.ok) {
            if (Array.isArray(res.blocked)) {
              const blocked = res.blocked;
              setProfile((prev) => (prev ? { ...prev, blocked } : prev));
            }
            resolve({ ok: true });
          } else resolve({ ok: false, error: t(res?.error ?? 'Could not block player.') });
        });
      }),
    [socket]
  );

  const unblockPlayer = useCallback(
    (playerId: string) =>
      new Promise<{ ok: boolean; error?: string }>((resolve) => {
        if (!socket) return resolve({ ok: false, error: t('Not connected. Please wait a moment.') });
        socket.emit('moderation:unblock', { playerId }, (res: Ack & { blocked?: FriendSummary[] }) => {
          if (res?.ok) {
            if (Array.isArray(res.blocked)) {
              const blocked = res.blocked;
              setProfile((prev) => (prev ? { ...prev, blocked } : prev));
            }
            resolve({ ok: true });
          } else resolve({ ok: false, error: t(res?.error ?? 'Could not unblock player.') });
        });
      }),
    [socket]
  );

  const reportPlayer = useCallback(
    (playerId: string, reason: string, messageId?: string) =>
      new Promise<{ ok: boolean; error?: string }>((resolve) => {
        if (!socket) return resolve({ ok: false, error: t('Not connected. Please wait a moment.') });
        socket.emit('moderation:report', { playerId, reason, messageId }, (res: Ack) => {
          if (res?.ok) resolve({ ok: true });
          else resolve({ ok: false, error: t(res?.error ?? 'Could not send report.') });
        });
      }),
    [socket]
  );

  const restoreAccount = useCallback(
    (code: string) =>
      new Promise<{ ok: boolean; error?: string }>((resolve) => {
        void (async () => {
          try {
            const data = await api<{ profile: Profile; token: string }>('/api/account/recover', {
              method: 'POST',
              body: { code }
            });
            saveToken(data.token);
            void syncPush();
            setProfile(data.profile);
            setToken(data.token);
            setGame(null);
            setChat([]);
            setEndData(null);
            setRoom(null);
            setSearch(null);
            setScreen('home');
            contributedGames.current.clear();
            timeoutNoticeRef.current = { gameId: '', count: 0 };
            showToast(t('Account restored on this device.'), 'success');
            resolve({ ok: true });
          } catch (error) {
            resolve({ ok: false, error: errorMessage(error) });
          }
        })();
      }),
    [showToast]
  );

  /* Apply an email, Google or sign-out result. Switching accounts reconnects the socket. */
  const applyAccountSession = useCallback(
    (nextProfile: Profile, nextToken: string, notice = '') => {
      const switching =
        localProfileIdRef.current !== null && localProfileIdRef.current !== nextProfile.id;
      saveToken(nextToken);
      void syncPush();
      setProfile(nextProfile);
      setToken((previous) => (previous === nextToken ? previous : nextToken));
      if (switching) {
        localProfileIdRef.current = nextProfile.id;
        setGame(null);
        setChat([]);
        setEndData(null);
        setRoom(null);
        setSearch(null);
        setScreen('home');
        contributedGames.current.clear();
        timeoutNoticeRef.current = { gameId: '', count: 0 };
      }
      if (notice) showToast(notice, 'success');
    },
    [showToast]
  );

  const handleForfeit = useCallback(() => {
    goLobby();
    socket?.emit('game:forfeit', {}, () => undefined);
  }, [socket, goLobby]);

  const handlePlayAgain = useCallback(
    (tierId: string) => {
      if (!socket) {
        showToast(t('Still connecting. Try again in a moment.'), 'info');
        return;
      }
      if (game?.local) {
        // Pass and play again with the same seats.
        const config = localConfigRef.current;
        socket?.emit(
          'local:start',
          {
            tierId: config.tierId ?? tierId,
            humans: config.humans,
            fillBots: config.fillBots,
            mode: config.mode
          },
          (res: Ack) => {
            if (res && !res.ok) showToast(t(res.error ?? 'Could not start the game.'), 'error');
          }
        );
        return;
      }
      if (game?.solo) {
        // Solo vs bots again: free, and the daily prize applies while games are left.
        socket?.emit('bots:start', { tierId, mode: game.mode === 'killer' ? 'killer' : 'classic' }, (res: Ack) => {
          if (res && !res.ok) showToast(t(res.error ?? 'Could not start the game.'), 'error');
        });
        return;
      }
      if (game?.private) {
        // Private rematch: the server reopens a free room with the same table.
        socket?.emit('game:rematch', { gameId: game.id }, (res: Ack & { room?: RoomState }) => {
          if (res?.ok && res.room) enterRoom(res.room);
          else if (!res?.ok) showToast(t(res?.error ?? 'Could not start a rematch.'), 'error');
        });
        return;
      }
      goLobby();
      startQuick(tierId, game?.mode === 'killer' ? 'killer' : 'classic');
    },
    [game, socket, goLobby, startQuick, showToast, enterRoom]
  );

  const inGame = screen === 'game' && game !== null;

  useEffect(() => {
    document.body.dataset.inGame = inGame ? 'true' : 'false';
    window.dispatchEvent(new CustomEvent('ludo:in-game', { detail: inGame }));
  }, [inGame]);

  /* ------------------------------- Boot views ------------------------------ */

  if (booting) {
    return (
      <div className="boot-screen">
        <BrandMark tagline />
        <div className="boot-loader" role="status">
          <span className="boot-dice">
            <Dices size={26} />
          </span>
          <p>{t('Opening the table…')}</p>
        </div>
      </div>
    );
  }

  if (bootError || !profile || !token) {
    return (
      <div className="boot-screen">
        <BrandMark tagline />
        <div className="boot-card">
          <h2>{t('We could not open the table.')}</h2>
          <p>{bootError || t('Your session could not be loaded.')}</p>
          <button type="button" className="btn btn-gold btn-block" onClick={() => window.location.reload()}>
            <RefreshCw size={17} /> {t('Try again')}
          </button>
        </div>
      </div>
    );
  }

  const showingGame = screen === 'game' && game !== null;
  const showingRoom = screen === 'room' && room !== null;
  const activeTab: TabId =
    screen === 'store' ? 'store' : screen === 'profile' || screen === 'fairness' ? 'profile' : 'home';

  return (
    <div className="app">
      {showingGame && game ? (
        <GameScreen
          game={game}
          profile={profile}
          chat={chat}
          endData={endData}
          boardId={profile.equipped.board}
          diceId={profile.equipped.dice}
          lobbyAd={lobbyAd}
          soundOn={soundOn}
          onToggleSound={() => setSoundOn((value) => !value)}
          onRoll={handleRoll}
          onMove={handleMove}
          onSendChat={sendChat}
          onSendEmoji={sendEmoji}
          loadPlayerStats={loadPlayerStats}
          onAddFriend={addFriend}
          onRespondFriendRequest={respondFriendRequest}
          connected={connected}
          onBlockPlayer={blockPlayer}
          onUnblockPlayer={unblockPlayer}
          onReportPlayer={reportPlayer}
          onForfeit={handleForfeit}
          onExit={goLobby}
          onPlayAgain={handlePlayAgain}
          onOpenFairness={handleOpenFairness}
        />
      ) : showingRoom && room ? (
        <RoomScreen
          room={room}
          profile={profile}
          onAddBot={handleRoomAddBot}
          onSetFillBots={handleRoomFillBots}
          onStart={handleRoomStart}
          onLeave={handleRoomLeave}
          onToast={showToast}
        />
      ) : screen === 'fairness' ? (
        <FairnessScreen onBack={() => setScreen('profile')} />
      ) : screen === 'store' ? (
        <StoreScreen
          profile={profile}
          tab={storeTab}
          onTabChange={setStoreTab}
          onProfileChange={setProfile}
          onToast={showToast}
          onOpenProfile={() => setScreen('profile')}
          onOpenWheel={openWheel}
        />
      ) : screen === 'profile' ? (
        <ProfileScreen
          profile={profile}
          soundOn={soundOn}
          supportEmail={supportEmail}
          googleAuth={googleAuth}
          microsoftAuth={microsoftAuth}
          passwordResetEnabled={passwordResetEnabled}
          emailEnabled={emailEnabled}
          onToggleSound={() => setSoundOn((value) => !value)}
          onProfileChange={setProfile}
          onAccountSession={applyAccountSession}
          onRemoveFriend={removeFriend}
          onRespondFriendRequest={respondFriendRequest}
          onCancelFriendRequest={cancelFriendRequest}
          onUnblockPlayer={unblockPlayer}
          onRestoreAccount={restoreAccount}
          onToast={showToast}
          onOpenStore={openStore}
          onOpenFairness={() => setScreen('fairness')}
        />
      ) : (
        <HomeScreen
          profile={profile}
          lobbyAd={lobbyAd}
          onlineCount={connected ? onlineCount : null}
          onProfileChange={setProfile}
          onOpenDaily={() => setDailyOpen(true)}
          onOpenWheel={openWheel}
          onQuick={startQuick}
          onBots={handleBots}
          onLocal={handleLocalStart}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onOpenStore={openStore}
          onOpenProfile={() => setScreen('profile')}
          onToast={showToast}
        />
      )}

      {!showingGame && !showingRoom ? (
        <BottomNav
          active={activeTab}
          badges={{ profile: (profile.friendRequests ?? []).length }}
          onChange={(tab) => setScreen(tab)}
        />
      ) : null}

      {dailyOpen && !showingGame && !showingRoom && screen !== 'fairness' ? (
        <DailyRewards
          profile={profile}
          onProfileChange={setProfile}
          onClose={() => setDailyOpen(false)}
          onOpenWheel={openWheel}
        />
      ) : null}

      {wheelShow && !showingGame && !showingRoom && screen !== 'fairness' ? (
        <WheelShow
          key={wheelShow.key}
          profile={profile}
          initialMode={wheelShow.mode}
          onProfileChange={setProfile}
          onClose={() => setWheelShow(null)}
        />
      ) : null}

      {search && !showingGame ? (
        <MatchmakingOverlay search={search} onCancel={cancelSearch} />
      ) : null}

      {resetToken ? (
        <PasswordResetModal
          token={resetToken}
          onClose={() => setResetToken('')}
          onSession={(nextProfile, nextToken) => {
            setResetToken('');
            applyAccountSession(nextProfile, nextToken, t('Password updated. You are signed in.'));
          }}
        />
      ) : null}

      {!connected && !showingGame && screen !== 'room' ? (
        <div className="offline-pill" role="status">
          {t('Reconnecting…')}
        </div>
      ) : null}

      {toast ? (
        <div key={toast.id} className={`toast toast-${toast.tone}`} role="status" aria-live="polite">
          {toast.text}
        </div>
      ) : null}
    </div>
  );
}

