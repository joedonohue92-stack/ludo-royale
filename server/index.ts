import express from 'express';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { Server } from 'socket.io';
import type { Socket } from 'socket.io';
import {
  AD_COUNT,
  AD_DAILY_LIMIT,
  AD_MAX_SECONDS,
  AD_MIN_SECONDS,
  AD_REWARD_CHIPS,
  CHIP_PACKS,
  DAILY_WHEEL_SEGMENTS,
  DAILY_WHEEL_TOTAL_WEIGHT,
  MEGA_SPIN_PACK,
  BOT_WIN_REWARD,
  MAX_TIMEOUTS,
  QUICK_MATCH_PLAYERS,
  QUICK_PHRASES,
  REWARDED_AD_COUNT,
  SPIN_AD_COUNT,
  SPIN_AD_MAX_SECONDS,
  SPIN_AD_MIN_SECONDS,
  STORE_ITEMS,
  TURN_SECONDS,
  NO_MOVES_MS,
  getGameEmoji,
  getItem,
  getPack,
  getTier,
  hasItemAccess,
  levelFromXp,
  levelUpChipsBetween,
  megaSpinPrize
} from '../shared/catalog';
import {
  adClaimsToday,
  adCreditsToday,
  botPrizeAvailable,
  claimableLoginReward,
  consumeAdCredit,
  dailyBonusReminderDue,
  grantAdCredit,
  grantBotPrize,
  isValidTimeZone,
  markDailyReminderSent,
  pickWheelSegment,
  utcDayKey
} from '../shared/daily';
import { FAIR_ALGORITHM, FAIR_REJECTION_LIMIT } from '../shared/fair';
import { isPushLanguage, pushLanguage, pushMessage, type PushLanguage } from '../shared/pushText';
import { maskProfanity, validateChatText, validateDisplayName } from '../shared/safety';
import { normalizeCurrency } from '../shared/currency';
import { verifiedEmailLinkDecision } from '../shared/authLinking';
import {
  CLOCKWISE,
  ROOM_SEAT_COLORS,
  allFinished,
  allResolved,
  applyMove,
  finishedCount,
  killerRanking,
  legalMovesFor,
  nextColor,
  noTurnClock,
  pickBestMove,
  progressScore,
  removedCount
} from '../shared/ludo';
import type {
  Ack,
  AdMode,
  AdPurpose,
  AdsConfig,
  ChatMessage,
  EndReward,
  FairGameRecord,
  GameEndPayload,
  GameMode,
  GamePlayer,
  GameRemovedPayload,
  GameState,
  LobbyAdConfig,
  PlayerColor,
  PlayerStatsView,
  Profile,
  RoomClosedPayload,
  RoomSeat,
  RoomState,
  Standing,
  TableTier
} from '../shared/types';
import {
  clearPasswordResets,
  closeDb,
  consumeEmailVerification,
  consumePasswordReset,
  createEmailVerification,
  createModerator,
  createModeratorSession,
  createPasswordReset,
  createProfile,
  dbHealthy,
  deleteModerator,
  deleteModeratorSession,
  deleteLiveGame,
  deleteLiveRoom,
  deleteProfile,
  deletePushSubscription,
  deletePushSubscriptionByEndpoint,
  findProfileByEmail,
  findProfileByGoogleSub,
  findProfileByMicrosoftSub,
  findProfileByRecoveryCode,
  findProfileByToken,
  findPurchaseByIdempotencyKey,
  generateRecoveryCode,
  getMetaValue,
  getModeratorById,
  getModeratorBySession,
  getModeratorByUsername,
  getRecord,
  hashToken,
  hasPushSubscriptions,
  lastPurchaseAt,
  linkAuthIdentity,
  listModerators,
  listPurchases,
  listPushProfileIds,
  listPushSubscriptions,
  listReports,
  listSuspendedProfiles,
  markModeratorLogin,
  moderatorCount,
  normalizeEmail,
  loadLiveGames,
  loadLiveRooms,
  normalizeRecoveryCode,
  profileCount,
  publicProfile,
  recentPurchaseCount,
  recordMegaSpinPurchase,
  recordReport,
  recordTestPurchase,
  recoveryCodeLength,
  reportCounts,
  resolveReport,
  rotateSessionToken,
  saveLiveGame,
  saveLiveRoom,
  savePushSubscription,
  saveRecord,
  searchProfiles,
  setMetaValue,
  setRecoveryCode,
  touchSession,
  transaction
} from './db';
import type { ProfileRecord, ReportStatus, StoredReport } from './db';
import { EMAIL_BRANDING, EMAIL_ENABLED, sendEmail } from './email';
import { renderPasswordResetEmail } from './emailTemplates/passwordReset';
import { renderVerifyEmail } from './emailTemplates/verifyEmail';
import {
  generateVapidKeys,
  isValidVapidPair,
  parsePushSubscription,
  sendWebPush,
  type VapidConfig,
  type WebPushPayload
} from './push';

const PORT = Number(process.env.PORT || 3000);
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const ENV_FLAG_OFF = (value: string | undefined) =>
  value !== undefined && ['0', 'false', 'off', 'no'].includes(value.trim().toLowerCase());
const ENV_FLAG_ON = (value: string | undefined) =>
  value !== undefined && value.trim() !== '' && !ENV_FLAG_OFF(value);

const TEST_PURCHASES_FLAG = process.env.TEST_PURCHASES_ENABLED;
/** Test checkout is for local builds only. Production always keeps it off. */
const TEST_CHECKOUT_ENABLED = IS_PRODUCTION
  ? false
  : TEST_PURCHASES_FLAG
    ? !ENV_FLAG_OFF(TEST_PURCHASES_FLAG)
    : true;
const TEST_PURCHASE_DAILY_LIMIT = Math.max(1, Number(process.env.TEST_PURCHASE_DAILY_LIMIT) || 10);
const TEST_PURCHASE_COOLDOWN_MS = 1500;
/** How long a disconnected player keeps their seat before a bot replaces them. */
const DISCONNECT_GRACE_MS = Math.max(200, Number(process.env.DISCONNECT_GRACE_MS) || 90_000);
/** How long a disconnected private-room seat is held for reconnection. */
const ROOM_RESERVE_MS = Math.max(200, Number(process.env.ROOM_RESERVE_MS) || 120_000);
/** Short gate so every human device can add its seed before roll 1. */
const SEED_WAIT_MS = Math.max(50, Number(process.env.SEED_WAIT_MS) || 1200);
const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
);
/** Optional public support address shown in the app and on the legal pages. */
const SUPPORT_EMAIL = (() => {
  const value = (process.env.SUPPORT_EMAIL ?? '').trim();
  return /^[^\s<>"'@]+@[^\s<>"'@]+\.[^\s<>"'@]+$/.test(value) ? value : '';
})();
/** Shared root admin password. Named moderators can still sign in while it is unset. */
const ADMIN_TOKEN = (process.env.ADMIN_TOKEN ?? '').trim();
/** Optional shared secret for the daily-reminder cron endpoint. When set, the scheduler must send it. */
const CRON_SECRET = (process.env.CRON_SECRET ?? '').trim();
/** Optional Google and Microsoft sign-in. Each button stays off until its keys are set. */
const GOOGLE_CLIENT_ID = (process.env.GOOGLE_CLIENT_ID ?? '').trim();
const GOOGLE_CLIENT_SECRET = (process.env.GOOGLE_CLIENT_SECRET ?? '').trim();
const GOOGLE_REDIRECT_URI = (process.env.GOOGLE_REDIRECT_URI ?? '').trim();
const MICROSOFT_CLIENT_ID = (process.env.MICROSOFT_CLIENT_ID ?? '').trim();
const MICROSOFT_CLIENT_SECRET = (process.env.MICROSOFT_CLIENT_SECRET ?? '').trim();
const MICROSOFT_REDIRECT_URI = (process.env.MICROSOFT_REDIRECT_URI ?? '').trim();
const MICROSOFT_TENANT_RAW = (process.env.MICROSOFT_TENANT_ID ?? 'common').trim() || 'common';
const MICROSOFT_TENANT_ID = /^[A-Za-z0-9.-]{1,64}$/.test(MICROSOFT_TENANT_RAW)
  ? MICROSOFT_TENANT_RAW
  : 'common';
/** Public address of the app. Render sets RENDER_EXTERNAL_URL for web services. */
const APP_URL = (process.env.APP_URL ?? process.env.RENDER_EXTERNAL_URL ?? '').trim().replace(/\/+$/, '');
const GOOGLE_AUTH_ENABLED = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);
const MICROSOFT_AUTH_ENABLED = Boolean(MICROSOFT_CLIENT_ID && MICROSOFT_CLIENT_SECRET);
/** Password reset links work once and expire after 30 minutes. */
const PASSWORD_RESET_TTL_MINUTES = 30;
const PASSWORD_RESET_TTL_MS = PASSWORD_RESET_TTL_MINUTES * 60 * 1000;
/** Email verification links work once and expire after 24 hours. */
const EMAIL_VERIFY_TTL_HOURS = 24;
const EMAIL_VERIFY_TTL_MS = EMAIL_VERIFY_TTL_HOURS * 60 * 60 * 1000;

function logEvent(event: string, data: Record<string, unknown> = {}): void {
  console.log(JSON.stringify({ ts: new Date().toISOString(), event, ...data }));
}

/** Optional direct-sold banner in the lobby and at the table. Both the image path and the https link turn it on. */
function parseLobbyAd(): LobbyAdConfig | null {
  const image = (process.env.LOBBY_AD_IMAGE ?? '').trim();
  const rawUrl = (process.env.LOBBY_AD_URL ?? '').trim();
  if (!/^\/ads\/[A-Za-z0-9][A-Za-z0-9._-]*\.(?:jpe?g|png|webp)$/i.test(image)) return null;
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.username || url.password) return null;
  const alt =
    (process.env.LOBBY_AD_ALT ?? '')
      .replace(/[\u0000-\u001f\u007f]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120) || 'Sponsored offer';
  return { image, url: url.toString(), alt };
}
const LOBBY_AD = parseLobbyAd();
if ((process.env.LOBBY_AD_IMAGE || process.env.LOBBY_AD_URL) && !LOBBY_AD) {
  logEvent('ads.lobby.invalid', {
    reason: 'Set LOBBY_AD_IMAGE to /ads/<file>.jpg|png|webp and LOBBY_AD_URL to an https:// link.'
  });
}

/*
 * Google AdSense. A valid client ID connects the site to AdSense: it serves
 * /ads.txt and puts the AdSense code on the guide and information pages only.
 * The game app never loads Google display adverts (AdSense policy: no ads on
 * screens without publisher content). ADSENSE_BANNER_SLOT_ID is the 320×50
 * unit shown inside guide pages. The H5 Games rewarded format runs in the game
 * only when ADSENSE_REWARDED_ENABLED=1, after H5 Games Ads approval; without
 * it the reward cards stay as house bonus breaks.
 */
const ADSENSE_CLIENT_RAW = (process.env.ADSENSE_CLIENT_ID ?? '').trim();
const ADSENSE_SLOT_RAW = (process.env.ADSENSE_BANNER_SLOT_ID ?? '').trim();
const ADSENSE_CLIENT_ID = /^ca-pub-\d{16}$/.test(ADSENSE_CLIENT_RAW) ? ADSENSE_CLIENT_RAW : '';
const ADSENSE_BANNER_SLOT_ID = /^\d{6,20}$/.test(ADSENSE_SLOT_RAW) ? ADSENSE_SLOT_RAW : '';
const ADSENSE_REWARDED_ENABLED = Boolean(ADSENSE_CLIENT_ID) && ENV_FLAG_ON(process.env.ADSENSE_REWARDED_ENABLED);
/** The 320×50 AdSense unit shown inside guide and information pages. */
const ADSENSE_BANNER_ENABLED = Boolean(ADSENSE_CLIENT_ID && ADSENSE_BANNER_SLOT_ID);
/** A valid client ID connects the site to AdSense: ads.txt, guide-page ads and the relaxed CSP. */
const ADSENSE_ACTIVE = Boolean(ADSENSE_CLIENT_ID);
/** Mock adBreak ads for local checks only. Production always turns this off. */
const ADSENSE_TEST_MODE =
  !IS_PRODUCTION && ADSENSE_REWARDED_ENABLED && ENV_FLAG_ON(process.env.ADSENSE_TEST_MODE);
if (
  (ADSENSE_CLIENT_RAW && !ADSENSE_CLIENT_ID) ||
  (ADSENSE_SLOT_RAW && !ADSENSE_BANNER_SLOT_ID) ||
  (ENV_FLAG_ON(process.env.ADSENSE_REWARDED_ENABLED) && !ADSENSE_CLIENT_ID)
) {
  logEvent('ads.adsense.invalid', {
    reason:
      'Set ADSENSE_CLIENT_ID to ca-pub-<16 digits>, ADSENSE_BANNER_SLOT_ID to a numeric 320x50 unit ID for the guide pages, and ADSENSE_REWARDED_ENABLED=1 only after H5 Games Ads is approved.'
  });
}
if (ADSENSE_CLIENT_ID && !ADSENSE_BANNER_ENABLED && !ADSENSE_REWARDED_ENABLED) {
  logEvent('ads.adsense.inactive', {
    reason:
      'AdSense is connected for ads.txt and the guide pages. Set ADSENSE_BANNER_SLOT_ID to show a 320x50 unit on guide pages, or ADSENSE_REWARDED_ENABLED=1 only after H5 Games Ads approval.'
  });
}
if (IS_PRODUCTION && ENV_FLAG_ON(process.env.ADSENSE_TEST_MODE)) {
  logEvent('ads.adsense.test_mode.ignored', { reason: 'ADSENSE_TEST_MODE is ignored in production.' });
}
/** Public advert settings for the client. */
const ADS_CONFIG: AdsConfig = {
  adsenseClientId: ADSENSE_CLIENT_ID,
  bannerSlotId: ADSENSE_BANNER_ENABLED ? ADSENSE_BANNER_SLOT_ID : '',
  rewardedEnabled: ADSENSE_REWARDED_ENABLED,
  testMode: ADSENSE_TEST_MODE
};
const REWARDED_ADS_ENABLED = ADS_CONFIG.rewardedEnabled;

/** Web Push signing keys. Environment keys win; otherwise one pair is made and kept in the database. */
function loadVapid(): VapidConfig | null {
  if (ENV_FLAG_OFF(process.env.PUSH_ENABLED ?? '1')) return null;
  const envPublic = (process.env.VAPID_PUBLIC_KEY ?? '').trim();
  const envPrivate = (process.env.VAPID_PRIVATE_KEY ?? '').trim();
  const subject =
    (process.env.VAPID_SUBJECT ?? '').trim() ||
    (SUPPORT_EMAIL ? `mailto:${SUPPORT_EMAIL}` : APP_URL || 'mailto:support@ludo-royale.app');
  if (envPublic && envPrivate && isValidVapidPair(envPublic, envPrivate)) {
    return { publicKey: envPublic, privateKey: envPrivate, subject };
  }
  let publicKey = getMetaValue('vapid_public') ?? '';
  let privateKey = getMetaValue('vapid_private') ?? '';
  if (!isValidVapidPair(publicKey, privateKey)) {
    const pair = generateVapidKeys();
    publicKey = pair.publicKey;
    privateKey = pair.privateKey;
    setMetaValue('vapid_public', publicKey);
    setMetaValue('vapid_private', privateKey);
    logEvent('push.vapid.generated');
  }
  return { publicKey, privateKey, subject };
}

/** Null when push notifications are turned off on this server. */
const VAPID = loadVapid();

if (IS_PRODUCTION && TEST_PURCHASES_FLAG && !ENV_FLAG_OFF(TEST_PURCHASES_FLAG)) {
  logEvent('checkout.test.ignored', { reason: 'Test checkout cannot be enabled in production.' });
}

function isSuspendedRecord(record: ProfileRecord, now = Date.now()): boolean {
  return typeof record.suspendedUntil === 'number' && record.suspendedUntil > now;
}

function suspensionError(record: ProfileRecord): string | null {
  if (!isSuspendedRecord(record)) return null;
  const until = new Date(record.suspendedUntil as number).toISOString().replace('T', ' ').slice(0, 16);
  return `Your account is suspended until ${until} UTC.${record.suspensionReason ? ` Reason: ${record.suspensionReason}` : ''}`;
}

function isOriginAllowed(
  origin: string | undefined,
  host: string | undefined,
  fetchSite: string | string[] | undefined = undefined,
  allowUnmatched = false
): boolean {
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    if (host && parsed.host === host) return true;
    if (ALLOWED_ORIGINS.has(parsed.origin)) return true;
  } catch {
    return false;
  }
  // Browsers mark same-origin requests even when a reverse proxy rewrites Host.
  const site = Array.isArray(fetchSite) ? fetchSite[0] : fetchSite;
  if (site === 'cross-site') return false;
  if (site === 'same-origin' || site === 'same-site') return true;
  // Socket.IO needs the fallback because some browsers send no Fetch Metadata
  // on WebSocket upgrades and a proxy can rewrite Host. Socket auth still
  // requires the secret bearer token, so another site cannot connect as a player.
  return allowUnmatched;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();
const socketRateLog = new Map<string, Map<string, number[]>>();
const lastChatAt = new Map<string, number>();

interface OAuthState {
  profileId: string;
  redirectUri: string;
  expiresAt: number;
}

interface OAuthLoginCode {
  profileId: string;
  /** The device session that started this sign-in; only it may redeem the code. */
  initiatorId: string;
  expiresAt: number;
}

/** Short-lived OAuth states and one-time login codes for each provider. */
const googleOAuthStates = new Map<string, OAuthState>();
const googleLoginCodes = new Map<string, OAuthLoginCode>();
const microsoftOAuthStates = new Map<string, OAuthState>();
const microsoftLoginCodes = new Map<string, OAuthLoginCode>();

/** Sliding-window limiter for HTTP and socket actions. */
function takeRate(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

/** Per-profile sliding-window limiter for socket events. */
function allowSocket(profileId: string, action: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  let profileMap = socketRateLog.get(profileId);
  if (!profileMap) {
    profileMap = new Map();
    socketRateLog.set(profileId, profileMap);
  }
  const hits = (profileMap.get(action) ?? []).filter((ts) => now - ts < windowMs);
  if (hits.length >= limit) {
    profileMap.set(action, hits);
    return false;
  }
  hits.push(now);
  profileMap.set(action, hits);
  return true;
}

setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateBuckets) {
    if (bucket.resetAt <= now) rateBuckets.delete(key);
  }
  for (const [profileId, profileMap] of socketRateLog) {
    for (const [action, hits] of profileMap) {
      const alive = hits.filter((ts) => now - ts < 10 * 60 * 1000);
      if (alive.length) profileMap.set(action, alive);
      else profileMap.delete(action);
    }
    if (profileMap.size === 0) socketRateLog.delete(profileId);
  }
  for (const [state, entry] of googleOAuthStates) {
    if (entry.expiresAt <= now) googleOAuthStates.delete(state);
  }
  for (const [code, entry] of googleLoginCodes) {
    if (entry.expiresAt <= now) googleLoginCodes.delete(code);
  }
  for (const [state, entry] of microsoftOAuthStates) {
    if (entry.expiresAt <= now) microsoftOAuthStates.delete(state);
  }
  for (const [code, entry] of microsoftLoginCodes) {
    if (entry.expiresAt <= now) microsoftLoginCodes.delete(code);
  }
  for (const [profileId, ts] of lastChatAt) {
    if (now - ts >= 10 * 60 * 1000) lastChatAt.delete(profileId);
  }
  for (const [key, ts] of friendOnlinePushAt) {
    if (now - ts >= FRIEND_ONLINE_PUSH_GAP_MS) friendOnlinePushAt.delete(key);
  }
}, 60_000).unref();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  ...(ALLOWED_ORIGINS.size > 0 ? { cors: { origin: [...ALLOWED_ORIGINS] } } : {}),
  serveClient: false,
  maxHttpBufferSize: 16 * 1024,
  // Short heartbeat: a phone that drops off the network is noticed in seconds,
  // not after the full turn clock.
  pingInterval: 10_000,
  pingTimeout: 10_000,
  allowRequest: (req, callback) => {
    if (!isOriginAllowed(req.headers.origin, req.headers.host, req.headers['sec-fetch-site'], true)) {
      logEvent('socket.origin.reject', { origin: req.headers.origin, host: req.headers.host });
      callback('Origin not allowed.', false);
      return;
    }
    callback(null, true);
  }
});

app.disable('x-powered-by');
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);

const CONTENT_SECURITY_POLICY = ADSENSE_ACTIVE
  ? [
      "default-src 'self'",
      // AdSense loads more scripts from Google ad domains. Google changes these
      // domains over time, so check the console with live adverts after changes.
      "script-src 'self' https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.googleadservices.com https://*.adtrafficquality.google",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https:",
      "connect-src 'self' ws: wss: https:",
      "media-src 'self' https: blob:",
      "frame-src https:",
      "manifest-src 'self'",
      "worker-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join('; ')
  : [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self'",
      "connect-src 'self' ws: wss:",
      "manifest-src 'self'",
      "worker-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join('; ');

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  // Ad clicks can open new tabs, so allow popups when AdSense runs.
  res.setHeader('Cross-Origin-Opener-Policy', ADSENSE_ACTIVE ? 'same-origin-allow-popups' : 'same-origin');
  res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);
  if (req.secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});

app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  const allowed = isOriginAllowed(origin, req.headers.host, req.headers['sec-fetch-site']);
  if (req.method === 'OPTIONS') {
    if (!allowed) {
      res.status(403).json({ error: 'Request origin is not allowed.' });
      return;
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, x-session-token, x-admin-token, Authorization'
    );
    res.setHeader('Access-Control-Max-Age', '600');
    res.status(204).end();
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD' && !allowed) {
    logEvent('origin.reject', {
      origin: req.headers.origin,
      host: req.headers.host,
      forwardedHost: req.headers['x-forwarded-host'],
      site: req.headers['sec-fetch-site']
    });
    res.status(403).json({ error: 'Request origin is not allowed.' });
    return;
  }
  next();
});

app.use('/api', (req, res, next) => {
  if (req.path === '/health' || req.path === '/ready' || req.path === '/config') {
    next();
    return;
  }
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const token = req.header('x-session-token');
  const identity = token
    ? `t:${crypto.createHash('sha256').update(token).digest('hex').slice(0, 16)}`
    : `ip:${ip}`;
  if (!takeRate(`api:${identity}`, 240, 60_000)) {
    res.setHeader('Retry-After', '30');
    res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
    return;
  }
  next();
});

app.use(express.json({ limit: '32kb' }));

/* -------------------------------------------------------------------------- */
/*  HTTP API                                                                  */
/* -------------------------------------------------------------------------- */

interface AuthedRequest extends express.Request {
  profileId?: string;
}

const requireAuth: express.RequestHandler = (req, res, next) => {
  const token = req.header('x-session-token');
  const record = findProfileByToken(token);
  if (!record) {
    res.status(401).json({ error: 'Your session has expired. Please reload the app.' });
    return;
  }
  touchSession(record);
  (req as AuthedRequest).profileId = record.id;
  next();
};

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    time: Date.now(),
    uptimeSec: Math.round(process.uptime()),
    db: dbHealthy(),
    profiles: profileCount(),
    games: games.size,
    rooms: rooms.size,
    sockets: io.engine.clientsCount
  });
});

app.get('/api/ready', (_req, res) => {
  const ready = dbHealthy();
  res.status(ready ? 200 : 503).json({ ok: ready, time: Date.now() });
});

app.get('/api/config', (_req, res) => {
  res.json({
    testCheckout: TEST_CHECKOUT_ENABLED,
    supportEmail: SUPPORT_EMAIL,
    googleAuth: GOOGLE_AUTH_ENABLED,
    microsoftAuth: MICROSOFT_AUTH_ENABLED,
    passwordResetEnabled: EMAIL_ENABLED,
    emailEnabled: EMAIL_ENABLED,
    pushEnabled: Boolean(VAPID),
    vapidPublicKey: VAPID?.publicKey ?? '',
    lobbyAd: LOBBY_AD,
    ads: ADS_CONFIG
  });
});

/* Client-side errors are logged with structured events for the host's log viewer. */
app.post('/api/client-error', (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (takeRate(`client-error:${ip}`, 20, 10 * 60 * 1000)) {
    const message = String(req.body?.message ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, 400);
    const source = String(req.body?.source ?? '').slice(0, 160);
    const page = String(req.body?.page ?? '').slice(0, 160);
    if (message) logEvent('client.error', { message, source, page });
  }
  res.status(204).end();
});

app.post('/api/session', (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const token = typeof req.body?.token === 'string' ? req.body.token : '';
  let record = token ? findProfileByToken(token) : undefined;
  if (record) {
    touchSession(record);
    res.json({ profile: publicProfile(record), token });
    return;
  }
  if (!takeRate(`session-create:${ip}`, 60, 60 * 60 * 1000)) {
    res.setHeader('Retry-After', '120');
    res.status(429).json({ error: 'Too many new sessions from this connection. Please try again later.' });
    return;
  }
  const created = createProfile();
  logEvent('session.create', { profileId: created.record.id });
  res.json({ profile: publicProfile(created.record), token: created.token });
});

app.get('/api/profile', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const record = getRecord(id)!;
  res.json({ profile: publicProfile(record) });
});

/** Saves one device's push subscription for this profile. */
app.post('/api/push/subscribe', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const parsed = parsePushSubscription(req.body);
  if (!parsed) {
    res.status(400).json({ error: 'That notification subscription is not valid.' });
    return;
  }
  if (!takeRate(`push-subscribe:${id}`, 30, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
    return;
  }
  savePushSubscription(id, parsed);
  // The device's time zone decides when the local-evening bonus reminder goes
  // out; its language decides the text of every push notification.
  const record = getRecord(id);
  if (record) {
    let changed = false;
    const timeZone = req.body?.timezone;
    if (isValidTimeZone(timeZone) && record.timeZone !== timeZone) {
      record.timeZone = timeZone;
      changed = true;
    }
    const language = req.body?.language;
    if (isPushLanguage(language) && record.language !== language) {
      record.language = language;
      changed = true;
    }
    if (changed) saveRecord(record);
  }
  res.json({ ok: true });
});

/** Removes one device's push subscription for this profile. */
app.post('/api/push/unsubscribe', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const endpoint = typeof req.body?.endpoint === 'string' ? req.body.endpoint.slice(0, 1024) : '';
  if (endpoint) deletePushSubscription(id, endpoint);
  res.json({ ok: true });
});

/** Sends one test notification to every device that turned push on for this profile. */
app.post('/api/push/test', requireAuth, async (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  if (!VAPID) {
    res.status(503).json({ error: 'Notifications are not available right now.' });
    return;
  }
  if (!takeRate(`push-test:${id}`, 5, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
    return;
  }
  if (!hasPushSubscriptions(id)) {
    res.status(400).json({ error: 'Turn on notifications on this device first.' });
    return;
  }
  try {
    const sent = await sendPushToProfile(id, {
      title: 'Ludo Lotus',
      body: pushMessage(profilePushLanguage(id), 'test'),
      url: '/',
      tag: `test-${Date.now()}`
    });
    if (sent === 0) {
      res.status(502).json({ error: 'Could not send the test notification.' });
      return;
    }
    res.json({ ok: true, sent });
  } catch {
    res.status(502).json({ error: 'Could not send the test notification.' });
  }
});

/** Compares two secrets without leaking length through timing, including non-ASCII text. */
function secretsEqual(given: string, expected: string): boolean {
  const actual = Buffer.from(given);
  const wanted = Buffer.from(expected);
  return actual.length === wanted.length && crypto.timingSafeEqual(actual, wanted);
}

/** True when a cron request may run: either no secret is set, or the request carries it. */
function cronAuthorized(req: express.Request): boolean {
  if (!CRON_SECRET) return true;
  const given = String(req.header('x-cron-secret') || req.header('authorization') || '')
    .replace(/^Bearer\s+/i, '')
    .trim();
  return secretsEqual(given, CRON_SECRET);
}

/**
 * Daily bonus reminder sweep. An outside scheduler (see
 * .github/workflows/daily-reminder.yml) calls this every hour, because the
 * free Render plan has no cron jobs and sleeps between requests. Each player
 * gets at most one reminder per local day, at or after 20:00 in their own time
 * zone, only while today's bonus is unclaimed and they claimed on an earlier day.
 */
app.post('/api/cron/daily-reminder', async (req, res) => {
  if (!VAPID) {
    res.status(503).json({ error: 'Notifications are not available right now.' });
    return;
  }
  if (!cronAuthorized(req)) {
    res.status(401).json({ error: 'Cron secret is not valid.' });
    return;
  }
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!takeRate(`cron:daily-reminder:${ip}`, 10, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
    return;
  }
  try {
    const result = await sendDailyBonusReminders();
    res.json({ ok: true, ...result });
  } catch (error) {
    console.error('Daily reminder sweep failed.', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Could not send the daily reminder.' });
  }
});

app.patch('/api/profile', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const record = getRecord(id)!;
  const nameCheck = validateDisplayName(String(req.body?.name ?? ''));
  if (!nameCheck.ok) {
    res.status(400).json({ error: nameCheck.error });
    return;
  }
  record.name = nameCheck.text;
  saveRecord(record);
  res.json({ profile: publicProfile(record) });
});

/** Download everything stored about this profile as a JSON file. */
app.get('/api/profile/export', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const record = getRecord(id)!;
  res.json({
    exportedAt: new Date().toISOString(),
    profile: publicProfile(record),
    purchases: listPurchases(id),
    fairGames: record.fairGames ?? []
  });
});

app.post('/api/profile/equip', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const record = getRecord(id)!;
  const slot = String(req.body?.slot ?? '');
  const itemId = String(req.body?.itemId ?? '');
  if (slot !== 'board' && slot !== 'dice' && slot !== 'avatar') {
    res.status(400).json({ error: 'Unknown item slot.' });
    return;
  }
  const item = getItem(itemId);
  if (!item || item.type !== slot) {
    res.status(400).json({ error: 'That item cannot go in this slot.' });
    return;
  }
  if (!hasItemAccess(record, item)) {
    res.status(403).json({ error: 'This item is still locked.' });
    return;
  }
  record.equipped[item.type] = item.id;
  saveRecord(record);
  res.json({ profile: publicProfile(record) });
});

app.post('/api/store/buy', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const record = getRecord(id)!;
  const item = getItem(String(req.body?.itemId ?? ''));
  if (!item) {
    res.status(404).json({ error: 'That item is not in the store.' });
    return;
  }
  if (hasItemAccess(record, item)) {
    res.status(409).json({ error: 'You already have this item.' });
    return;
  }
  if (item.unlockLevel && !record.owned.includes(item.id)) {
    res.status(400).json({ error: `Reach level ${item.unlockLevel} to unlock ${item.name}.` });
    return;
  }
  if (item.vaultOnly && !record.vaultUnlocked) {
    res.status(403).json({
      error: 'The Lotus Garden opens after any chip purchase. Buy a chip pack to unlock it.',
      code: 'vault_locked'
    });
    return;
  }
  if (item.priceChips <= 0) {
    res.status(400).json({ error: 'This item cannot be bought with chips.' });
    return;
  }
  if (record.chips < item.priceChips) {
    res.status(400).json({ error: 'Not enough chips.' });
    return;
  }
  transaction(() => {
    record.chips -= item.priceChips;
    record.owned.push(item.id);
    record.equipped[item.type] = item.id;
    saveRecord(record);
  });
  res.json({ profile: publicProfile(record), item });
});

app.post('/api/wallet/test-purchase', requireAuth, (req, res) => {
  if (!TEST_CHECKOUT_ENABLED) {
    res.status(403).json({
      error: 'Chip packs are not on sale right now.',
      code: 'test_checkout_disabled'
    });
    return;
  }
  const id = (req as AuthedRequest).profileId!;
  const record = getRecord(id)!;
  const packId = String(req.body?.packId ?? '');
  const megaSpins = packId === MEGA_SPIN_PACK.id;
  const pack = megaSpins ? undefined : getPack(packId);
  if (!pack && !megaSpins) {
    res.status(404).json({ error: 'That chip pack does not exist.' });
    return;
  }
  // One id per checkout attempt. A retry returns the original order instead of granting twice.
  const rawKey = req.body?.idempotencyKey;
  let idempotencyKey: string | null = null;
  if (rawKey !== undefined && rawKey !== null && rawKey !== '') {
    if (typeof rawKey !== 'string' || !/^[A-Za-z0-9_-]{8,80}$/.test(rawKey)) {
      res.status(400).json({ error: 'Invalid purchase request id.' });
      return;
    }
    idempotencyKey = rawKey;
    const existing = findPurchaseByIdempotencyKey(id, idempotencyKey);
    if (existing) {
      const wantedPackId = pack ? pack.id : MEGA_SPIN_PACK.id;
      if (existing.packId !== wantedPackId) {
        res.status(409).json({ error: 'This purchase request was already used for another item.' });
        return;
      }
      res.json({ profile: publicProfile(record), purchase: existing });
      return;
    }
  }
  const now = Date.now();
  if (!takeRate(`purchase:${id}`, 10, 60 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many purchases. Please wait before trying again.' });
    return;
  }
  if (now - lastPurchaseAt(id) < TEST_PURCHASE_COOLDOWN_MS) {
    res.status(429).json({ error: 'Please wait a moment before your next purchase.' });
    return;
  }
  if (recentPurchaseCount(id, now - 24 * 60 * 60 * 1000) >= TEST_PURCHASE_DAILY_LIMIT) {
    res.status(429).json({ error: 'Daily purchase limit reached. Come back tomorrow.' });
    return;
  }
  const currency = normalizeCurrency(req.body?.currency);
  const purchase = pack
    ? recordTestPurchase(record, pack, currency, idempotencyKey)
    : recordMegaSpinPurchase(record, currency, idempotencyKey);
  logEvent('purchase.test', {
    profileId: id,
    packId: purchase.packId,
    priceUsd: purchase.priceUsd,
    currency: purchase.currency,
    priceLocal: purchase.priceLocal
  });
  res.json({ profile: publicProfile(record), purchase });
});

/** Remove a profile from live games, rooms, sockets and storage. */
function eraseAccount(id: string): void {
  const active = activeGameFor(id);
  if (active) {
    if (active.state.local) abandonLocalGame(active, id, 'forfeit');
    else removeHumanFromGame(active, id, 'forfeit');
  }
  removeFromQueues(id);
  removeProfileFromRooms(id);
  pendingNotices.delete(id);
  profileGames.delete(id);
  const sockets = profileSockets.get(id);
  if (sockets) {
    for (const socketId of sockets) {
      const sock = io.sockets.sockets.get(socketId);
      if (!sock) continue;
      sock.emit('account:deleted');
      sock.disconnect(true);
    }
  }
  profileSockets.delete(id);
  deleteProfile(id);
  logEvent('account.delete', { profileId: id });
}

app.delete('/api/profile', requireAuth, (req, res) => {
  eraseAccount((req as AuthedRequest).profileId!);
  res.json({ ok: true });
});

/** Delete an email + password account from the public /delete-account page, without the app. */
app.post('/api/account/delete', (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!takeRate(`web-delete-ip:${ip}`, 10, 15 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many deletion requests. Please wait a few minutes and try again.' });
    return;
  }
  const emailCheck = validateEmail(req.body?.email);
  if (!emailCheck.ok) {
    res.status(400).json({ error: emailCheck.error });
    return;
  }
  if (!takeRate(`web-delete-email:${emailCheck.email}`, 5, 15 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many deletion requests. Please wait a few minutes and try again.' });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const target = findProfileByEmail(emailCheck.email);
  const valid = Boolean(target?.passwordHash && password.length <= 128 && verifyPassword(password, target.passwordHash));
  if (!target || !valid) {
    // Same answer for an unknown email and a wrong password, like sign-in.
    res.status(401).json({ error: 'Email or password is not correct.' });
    return;
  }
  eraseAccount(target.id);
  res.json({ ok: true });
});

/* ------------------------------ Daily rewards ----------------------------- */

app.post('/api/daily/wheel', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const record = getRecord(id)!;
  const mega = req.body?.mega === true;
  // Account-only switch: this profile never runs out of daily or Mega spins.
  const unlimited = record.daily.unlimitedSpins === true;
  const today = utcDayKey();
  const bonusSpins = record.daily.bonusSpinDay === today ? Math.max(0, record.daily.bonusSpins || 0) : 0;
  if (mega) {
    if (!unlimited && (record.daily.megaSpins || 0) <= 0) {
      res.status(409).json({
        error: 'You have no Mega spins left. Get three more from the Mega Wheel offer.',
        code: 'no_mega_spins'
      });
      return;
    }
  } else if (!unlimited && record.daily.lastWheelDate === today && bonusSpins <= 0) {
    res.status(409).json({
      error: "You already spun today's wheel. Come back tomorrow.",
      code: 'wheel_used'
    });
    return;
  }
  // crypto.randomInt is a cryptographic random number generator with no bias.
  const segmentIndex = pickWheelSegment(crypto.randomInt(0, DAILY_WHEEL_TOTAL_WEIGHT));
  const segment = DAILY_WHEEL_SEGMENTS[segmentIndex];
  const prize = mega ? megaSpinPrize(segment.chips) : segment.chips;
  if (mega) {
    if (!unlimited) record.daily.megaSpins = (record.daily.megaSpins || 0) - 1;
    record.daily.lastMegaWheelPrize = prize;
  } else {
    if (!unlimited) {
      if (record.daily.lastWheelDate === today) {
        // The free spin is used, so this spin spends an extra spin earned from adverts.
        record.daily.bonusSpins = bonusSpins - 1;
      } else {
        // First spin today: the free spin. Extra spins earned today wait for the next spin;
        // extra spins from an older day do not carry over.
        record.daily.lastWheelDate = today;
        record.daily.bonusSpins = bonusSpins;
        if (bonusSpins > 0) record.daily.bonusSpinDay = today;
      }
      record.daily.lastWheelPrize = segment.chips;
    }
    record.daily.spins = (record.daily.spins || 0) + 1;
  }
  record.chips += prize;
  saveRecord(record);
  sendProfile(record.id);
  res.json({ profile: publicProfile(record), segmentIndex, prize, label: segment.label });
});

app.post('/api/daily/claim', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const record = getRecord(id)!;
  const now = Date.now();
  const claim = claimableLoginReward(record.daily, now);
  if (!claim) {
    res.status(409).json({
      error: 'Today’s login reward is already claimed. Come back tomorrow.',
      code: 'claimed'
    });
    return;
  }
  record.chips += claim.reward.chips;
  record.daily.streak = claim.day;
  record.daily.lastClaimDate = utcDayKey(now);
  saveRecord(record);
  sendProfile(record.id);
  res.json({ profile: publicProfile(record), day: claim.day, reward: claim.reward });
});

/* -------------------------- Rewarded demo adverts ------------------------- */

interface AdSession {
  profileId: string;
  purpose: AdPurpose;
  mode: AdMode;
  durationsMs: number[];
  totalMs: number;
  startedAt: number;
  expiresAt: number;
}

interface AdMessages {
  limit: string;
  credit: string;
  tooMany: string;
  expired: string;
  incomplete: string;
}

/** Player-facing words for real adverts and for the house bonus breaks. */
const AD_MESSAGES: Record<AdMode, AdMessages> = {
  ads: {
    limit: 'You reached today’s ad reward limit. Come back tomorrow.',
    credit: 'Finish a paid game to earn an ad credit.',
    tooMany: 'Too many ad sessions. Please wait a moment.',
    expired: 'This ad session has ended. Please start again.',
    incomplete: 'The advert did not finish. Watch it to the end to get the reward.'
  },
  bonus: {
    limit: 'You reached today’s bonus break limit. Come back tomorrow.',
    credit: 'Finish a paid game to unlock a bonus break.',
    tooMany: 'Too many bonus breaks. Please wait a moment.',
    expired: 'This bonus break has ended. Please start again.',
    incomplete: 'The bonus breaks did not finish. Keep both open to the end.'
  }
};

function adMessages(mode: AdMode = REWARDED_ADS_ENABLED ? 'ads' : 'bonus'): AdMessages {
  return AD_MESSAGES[mode];
}

const adSessions = new Map<string, AdSession>();
const AD_SESSION_GRACE_MS = 3 * 60 * 1000;
/** Real rewarded advert sessions allow time for two adverts and the tap between them. */
const AD_REWARDED_SESSION_TTL_MS = 10 * 60 * 1000;
/** Small allowance for client timer drift, in favour of the player. */
const AD_EARLY_TOLERANCE_MS = 1500;
/** Advert lengths in milliseconds. Tests shorten them with these env values. */
const AD_MIN_MS = Math.max(1, Number(process.env.AD_MIN_MS) || AD_MIN_SECONDS * 1000);
const AD_MAX_MS = Math.max(AD_MIN_MS, Number(process.env.AD_MAX_MS) || AD_MAX_SECONDS * 1000);
const SPIN_AD_MIN_MS = Math.max(1, Number(process.env.SPIN_AD_MIN_MS) || SPIN_AD_MIN_SECONDS * 1000);
const SPIN_AD_MAX_MS = Math.max(SPIN_AD_MIN_MS, Number(process.env.SPIN_AD_MAX_MS) || SPIN_AD_MAX_SECONDS * 1000);
/** The advert for an extra daily spin can be watched once per UTC day. */
const SPIN_AD_DAILY_LIMIT = 1;

/** The first chip-ad claim each UTC day is free. Later claims need one credit each. */
function adClaimNeedsCredit(record: ProfileRecord, now: number): boolean {
  return adClaimsToday(record.daily, now) >= 1 && adCreditsToday(record.daily, now) <= 0;
}

/** Chip-ad claims left today: the free first claim, then one per earned ad credit. */
function adRemainingToday(record: ProfileRecord): number {
  const claims = adClaimsToday(record.daily);
  const claimsLeft = Math.max(0, AD_DAILY_LIMIT - claims);
  const freeLeft = claims === 0 ? 1 : 0;
  return Math.min(claimsLeft, freeLeft + adCreditsToday(record.daily));
}

/** Chip-ad view for status, start and complete responses. */
function adStatusFields(record: ProfileRecord) {
  return {
    reward: AD_REWARD_CHIPS,
    remainingToday: adRemainingToday(record),
    limit: AD_DAILY_LIMIT,
    claimedToday: adClaimsToday(record.daily),
    credits: adCreditsToday(record.daily)
  };
}

/** Extra-spin adverts left today: one, unless the account never runs out of spins. */
function spinAdRemainingToday(record: ProfileRecord): number {
  if (record.daily.unlimitedSpins === true) return 0;
  return record.daily.adSpinDay === utcDayKey() ? 0 : SPIN_AD_DAILY_LIMIT;
}

function pruneAdSessions(now: number): void {
  for (const [sessionId, session] of adSessions) {
    if (session.expiresAt <= now) adSessions.delete(sessionId);
  }
}

app.get('/api/ads/status', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const record = getRecord(id)!;
  res.json(adStatusFields(record));
});

app.post('/api/ads/start', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const record = getRecord(id)!;
  const now = Date.now();
  const mode: AdMode = REWARDED_ADS_ENABLED ? 'ads' : 'bonus';
  const text = adMessages(mode);
  const purpose: AdPurpose = req.body?.purpose === 'spin' ? 'spin' : 'chips';
  if (purpose === 'spin') {
    if (record.daily.unlimitedSpins === true) {
      res.status(409).json({ error: 'Your account already has unlimited spins.', code: 'unlimited_spins' });
      return;
    }
    if (spinAdRemainingToday(record) <= 0) {
      res.status(429).json({
        error: 'You already earned today’s extra spin. Come back tomorrow.',
        code: 'spin_ad_used'
      });
      return;
    }
  } else if (adClaimsToday(record.daily, now) >= AD_DAILY_LIMIT) {
    res.status(429).json({ error: text.limit, code: 'ad_limit' });
    return;
  } else if (adClaimNeedsCredit(record, now)) {
    res.status(429).json({ error: text.credit, code: 'ad_credit_required' });
    return;
  }
  if (!takeRate(`ads:${id}`, 10, 10 * 60 * 1000)) {
    res.status(429).json({ error: text.tooMany });
    return;
  }
  pruneAdSessions(now);
  // Real rewarded advert rewards need two full adverts. House bonus breaks keep their timed cards.
  const count = purpose === 'spin' ? SPIN_AD_COUNT : AD_COUNT;
  const minMs = purpose === 'spin' ? SPIN_AD_MIN_MS : AD_MIN_MS;
  const maxMs = purpose === 'spin' ? SPIN_AD_MAX_MS : AD_MAX_MS;
  const durationsMs =
    mode === 'ads' ? [] : Array.from({ length: count }, () => crypto.randomInt(minMs, maxMs + 1));
  const totalMs = durationsMs.reduce((sum, ms) => sum + ms, 0);
  const sessionId = crypto.randomBytes(12).toString('hex');
  adSessions.set(sessionId, {
    profileId: id,
    purpose,
    mode,
    durationsMs,
    totalMs,
    startedAt: now,
    expiresAt: now + (mode === 'ads' ? AD_REWARDED_SESSION_TTL_MS : totalMs + AD_SESSION_GRACE_MS)
  });
  const ads = durationsMs.map((ms, index) => ({ index: index + 1, seconds: ms / 1000 }));
  res.json({
    sessionId,
    purpose,
    mode,
    ads,
    reward: purpose === 'spin' ? 0 : AD_REWARD_CHIPS,
    remainingToday: purpose === 'spin' ? spinAdRemainingToday(record) : adRemainingToday(record),
    limit: purpose === 'spin' ? SPIN_AD_DAILY_LIMIT : AD_DAILY_LIMIT,
    claimedToday: adClaimsToday(record.daily, now),
    credits: adCreditsToday(record.daily, now)
  });
});

app.post('/api/ads/complete', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const record = getRecord(id)!;
  const now = Date.now();
  pruneAdSessions(now);
  const sessionId = String(req.body?.sessionId ?? '');
  const session = adSessions.get(sessionId);
  if (!session || session.profileId !== id) {
    res.status(400).json({ error: adMessages().expired, code: 'ad_expired' });
    return;
  }
  const text = adMessages(session.mode);
  const today = utcDayKey(now);
  const advertsWatched = Number(req.body?.advertsWatched ?? 0);
  const watchedAllAdverts = Number.isInteger(advertsWatched) && advertsWatched >= REWARDED_AD_COUNT;
  if (session.purpose === 'spin') {
    if (spinAdRemainingToday(record) <= 0) {
      adSessions.delete(sessionId);
      res.status(429).json({
        error: 'You already earned today’s extra spin. Come back tomorrow.',
        code: 'spin_ad_used'
      });
      return;
    }
    if (session.mode === 'ads' ? !watchedAllAdverts : now - session.startedAt + AD_EARLY_TOLERANCE_MS < session.totalMs) {
      res.status(400).json({ error: text.incomplete, code: 'ad_incomplete' });
      return;
    }
    adSessions.delete(sessionId);
    const held = record.daily.bonusSpinDay === today ? Math.max(0, record.daily.bonusSpins || 0) : 0;
    record.daily.adSpinDay = today;
    record.daily.bonusSpinDay = today;
    record.daily.bonusSpins = held + 1;
    saveRecord(record);
    sendProfile(record.id);
    logEvent('ads.spin', { profileId: id, bonusSpins: record.daily.bonusSpins });
    res.json({
      profile: publicProfile(record),
      purpose: 'spin',
      reward: 0,
      remainingToday: spinAdRemainingToday(record),
      limit: SPIN_AD_DAILY_LIMIT,
      claimedToday: adClaimsToday(record.daily, now),
      credits: adCreditsToday(record.daily, now)
    });
    return;
  }
  const chipClaimsToday = adClaimsToday(record.daily, now);
  if (chipClaimsToday >= AD_DAILY_LIMIT) {
    adSessions.delete(sessionId);
    res.status(429).json({ error: text.limit, code: 'ad_limit' });
    return;
  }
  if (adClaimNeedsCredit(record, now)) {
    adSessions.delete(sessionId);
    res.status(429).json({ error: text.credit, code: 'ad_credit_required' });
    return;
  }
  if (session.mode === 'ads') {
    if (!watchedAllAdverts) {
      res.status(400).json({ error: text.incomplete, code: 'ad_incomplete' });
      return;
    }
  } else if (now - session.startedAt + AD_EARLY_TOLERANCE_MS < session.totalMs) {
    res.status(400).json({
      error: 'The bonus breaks did not finish. Keep both open to the end.',
      code: 'ad_incomplete'
    });
    return;
  }
  adSessions.delete(sessionId);
  // The first claim each day is free. The second and third claims use one credit each.
  if (chipClaimsToday >= 1) consumeAdCredit(record.daily, now);
  record.daily.adDay = today;
  record.daily.adCount = chipClaimsToday + 1;
  record.chips += AD_REWARD_CHIPS;
  saveRecord(record);
  sendProfile(record.id);
  logEvent('ads.reward', { profileId: id, chips: AD_REWARD_CHIPS, claimsToday: record.daily.adCount });
  res.json({
    profile: publicProfile(record),
    purpose: 'chips',
    ...adStatusFields(record)
  });
});

/** A dismissed or failed rewarded advert gives no reward and frees the session. */
app.post('/api/ads/cancel', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const sessionId = String(req.body?.sessionId ?? '');
  const session = adSessions.get(sessionId);
  if (session && session.profileId === id) adSessions.delete(sessionId);
  res.json({ ok: true });
});

/* ------------------------------ Dice fairness ----------------------------- */

app.get('/api/fairness', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const record = getRecord(id)!;
  res.json({ algorithm: FAIR_ALGORITHM, games: record.fairGames ?? [] });
});

/* -------------------------- Email and Google sign-in ---------------------- */

const EMAIL_PATTERN = /^[a-z0-9._%+-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/;

function validateEmail(raw: unknown): { ok: true; email: string } | { ok: false; error: string } {
  const email = normalizeEmail(String(raw ?? ''));
  if (!email || email.length > 254 || email.includes('..') || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: 'Enter a valid email address.' };
  }
  return { ok: true, email };
}

function validateNewPassword(password: string): string | null {
  if (password.length < 8) return 'Use at least 8 characters for your password.';
  if (password.length > 128) return 'Password must be 128 characters or fewer.';
  return null;
}

/** Scrypt password hash with a random salt. Format: scrypt$salt$hash. */
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

function verifyPassword(password: string, stored: string): boolean {
  if (!stored.startsWith('scrypt$')) return false;
  const [, saltHex, hashHex] = stored.split('$');
  if (!saltHex || !hashHex || !/^[0-9a-f]+$/i.test(saltHex) || !/^[0-9a-f]+$/i.test(hashHex)) return false;
  try {
    const expected = Buffer.from(hashHex, 'hex');
    const actual = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function googleRedirectUri(req: express.Request): string | null {
  if (GOOGLE_REDIRECT_URI) return GOOGLE_REDIRECT_URI;
  if (APP_URL) return `${APP_URL}/api/auth/google/callback`;
  if (IS_PRODUCTION) return null;
  return `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
}

function microsoftRedirectUri(req: express.Request): string | null {
  if (MICROSOFT_REDIRECT_URI) return MICROSOFT_REDIRECT_URI;
  if (APP_URL) return `${APP_URL}/api/auth/microsoft/callback`;
  if (IS_PRODUCTION) return null;
  return `${req.protocol}://${req.get('host')}/api/auth/microsoft/callback`;
}

/** Sign this device in as target. Same-profile linking keeps the current token. */
function authSessionForDevice(
  currentRecord: ProfileRecord,
  currentToken: string,
  target: ProfileRecord
): { profile: Profile; token: string } {
  if (target.id === currentRecord.id) {
    return { profile: publicProfile(target), token: currentToken };
  }
  const token = rotateSessionToken(target);
  notifyAccountMoved(target.id);
  // The device leaves its old profile behind: release any seat that profile still holds.
  releaseSeatsForProfile(currentRecord.id);
  return { profile: publicProfile(target), token };
}

/** Create an email + password login on the current guest profile. */
app.post('/api/auth/email/register', requireAuth, async (req, res) => {
  const record = getRecord((req as AuthedRequest).profileId!)!;
  const token = req.header('x-session-token')!;
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!takeRate(`auth-email:${ip}`, 20, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many account attempts. Please wait a few minutes and try again.' });
    return;
  }
  const emailCheck = validateEmail(req.body?.email);
  if (!emailCheck.ok) {
    res.status(400).json({ error: emailCheck.error });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const passwordError = validateNewPassword(password);
  if (passwordError) {
    res.status(400).json({ error: passwordError });
    return;
  }
  if (record.email || record.passwordHash) {
    res.status(409).json({
      error: 'This account already has an email. Sign out first to use another email.',
      code: 'account_has_email'
    });
    return;
  }
  if (findProfileByEmail(emailCheck.email)) {
    res.status(409).json({
      error: 'An account already exists for this email. Sign in instead.',
      code: 'email_in_use'
    });
    return;
  }
  record.email = emailCheck.email;
  record.passwordHash = hashPassword(password);
  if (!linkAuthIdentity(record, 'email', emailCheck.email)) {
    record.email = null;
    record.passwordHash = null;
    res.status(409).json({
      error: 'An account already exists for this email. Sign in instead.',
      code: 'email_in_use'
    });
    return;
  }
  saveRecord(record);
  logEvent('account.email.create', { profileId: record.id });
  // Confirm the address with a one-time link when email delivery is set up.
  // Send it in the background so a slow or down email provider never delays sign-up.
  if (EMAIL_ENABLED) {
    const baseUrl = publicBaseUrl(req);
    if (baseUrl) {
      queueVerificationEmail(record, baseUrl);
    } else {
      logEvent('account.email.verify.send_failed', {
        profileId: record.id,
        status: 0,
        reason: 'no_public_url'
      });
    }
  }
  res.json({ profile: publicProfile(record), token });
});

/** Sign in with an email + password on this device. */
app.post('/api/auth/email/login', requireAuth, (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!takeRate(`auth-login-ip:${ip}`, 30, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes and try again.' });
    return;
  }
  const emailCheck = validateEmail(req.body?.email);
  if (!emailCheck.ok) {
    res.status(400).json({ error: emailCheck.error });
    return;
  }
  if (!takeRate(`auth-login-email:${emailCheck.email}`, 10, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many sign-in attempts for this email. Please wait a few minutes.' });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const target = findProfileByEmail(emailCheck.email);
  const valid = Boolean(target?.passwordHash && password.length <= 128 && verifyPassword(password, target.passwordHash));
  if (!target || !valid) {
    if (target && !target.passwordHash && (target.googleSub || target.microsoftSub)) {
      const provider = target.googleSub ? 'Google' : 'Microsoft';
      res.status(401).json({
        error: `This email uses ${provider} sign-in. Continue with ${provider} instead.`,
        code: provider === 'Google' ? 'use_google' : 'use_microsoft'
      });
      return;
    }
    res.status(401).json({ error: 'Email or password is not correct.' });
    return;
  }
  const currentRecord = getRecord((req as AuthedRequest).profileId!)!;
  const currentToken = req.header('x-session-token')!;
  const session = authSessionForDevice(currentRecord, currentToken, target);
  if (target.id !== currentRecord.id) logEvent('account.email.signin', { profileId: target.id });
  res.json(session);
});

/** Leave the signed-in account on this device and continue as a new guest. */
app.post('/api/auth/signout', requireAuth, (req, res) => {
  const record = getRecord((req as AuthedRequest).profileId!)!;
  if (!record.email && !record.googleSub && !record.microsoftSub && !record.passwordHash) {
    res.status(400).json({ error: 'This is already a guest account.', code: 'guest_account' });
    return;
  }
  const created = createProfile();
  rotateSessionToken(record);
  releaseSeatsForProfile(record.id);
  disconnectProfileSockets(record.id);
  logEvent('account.signout', { profileId: record.id });
  res.json({ profile: publicProfile(created.record), token: created.token });
});

/** Start Google OAuth. Returns the Google URL so the app can navigate to it. */
app.post('/api/auth/google/start', requireAuth, (req, res) => {
  if (!GOOGLE_AUTH_ENABLED) {
    res.status(503).json({
      error: 'Google sign-in is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.',
      code: 'google_not_configured'
    });
    return;
  }
  const profileId = (req as AuthedRequest).profileId!;
  if (!takeRate(`auth-google:${profileId}`, 10, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many Google sign-in attempts. Please wait a few minutes.' });
    return;
  }
  const redirectUri = googleRedirectUri(req);
  if (!redirectUri) {
    logEvent('auth.google.missing_base_url');
    res.status(503).json({ error: 'Sign-in is not available on this server yet.', code: 'signin_not_configured' });
    return;
  }
  const state = crypto.randomBytes(24).toString('base64url');
  googleOAuthStates.set(state, { profileId, redirectUri, expiresAt: Date.now() + 10 * 60 * 1000 });
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', GOOGLE_CLIENT_ID);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', state);
  url.searchParams.set('prompt', 'select_account');
  url.searchParams.set('access_type', 'online');
  res.json({ url: url.toString() });
});

/** Google redirects here after the player picks an account. */
app.get('/api/auth/google/callback', async (req, res) => {
  const fail = (code: string) => res.redirect(`/?auth_error=${encodeURIComponent(code)}`);
  const state = typeof req.query.state === 'string' ? req.query.state : '';
  const stored = state ? googleOAuthStates.get(state) : undefined;
  if (state) googleOAuthStates.delete(state);
  if (!stored || stored.expiresAt <= Date.now()) {
    fail('google_expired');
    return;
  }
  const oauthError = typeof req.query.error === 'string' ? req.query.error : '';
  if (oauthError) {
    fail(oauthError === 'access_denied' ? 'google_denied' : 'google_failed');
    return;
  }
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  if (!code) {
    fail('google_failed');
    return;
  }
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: stored.redirectUri,
        grant_type: 'authorization_code'
      }),
      signal: AbortSignal.timeout(10_000)
    });
    if (!tokenRes.ok) {
      logEvent('auth.google.token.fail', { status: tokenRes.status });
      fail('google_failed');
      return;
    }
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      fail('google_failed');
      return;
    }
    const infoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
      signal: AbortSignal.timeout(10_000)
    });
    if (!infoRes.ok) {
      logEvent('auth.google.userinfo.fail', { status: infoRes.status });
      fail('google_failed');
      return;
    }
    const info = (await infoRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean | string;
      name?: string;
      given_name?: string;
    };
    const sub = typeof info.sub === 'string' ? info.sub : '';
    const emailCheck = validateEmail(info.email);
    const verified = info.email_verified === true || info.email_verified === 'true';
    if (!sub || !emailCheck.ok || !verified) {
      fail('google_unverified');
      return;
    }

    let target = findProfileByGoogleSub(sub);
    let createdFresh = false;
    if (!target) {
      const byEmail = findProfileByEmail(emailCheck.email);
      if (byEmail) {
        const linkDecision = verifiedEmailLinkDecision(byEmail, 'google', sub);
        if (linkDecision !== 'link') {
          logEvent('auth.google.link_blocked', { reason: linkDecision });
          fail(linkDecision === 'password_conflict' ? 'google_password' : 'google_failed');
          return;
        }
        if (!linkAuthIdentity(byEmail, 'google', sub)) {
          fail('google_failed');
          return;
        }
        byEmail.googleSub = sub;
        if (!byEmail.email) byEmail.email = emailCheck.email;
        byEmail.emailVerified = true;
        saveRecord(byEmail);
        target = byEmail;
      } else {
        const current = getRecord(stored.profileId);
        const canAttach = Boolean(
          current && !current.email && !current.passwordHash && !current.googleSub && !current.microsoftSub
        );
        if (canAttach) {
          target = current!;
        } else {
          target = createProfile().record;
          createdFresh = true;
        }
        if (!linkAuthIdentity(target, 'google', sub) || !linkAuthIdentity(target, 'email', emailCheck.email)) {
          if (createdFresh) deleteProfile(target.id);
          fail('google_failed');
          return;
        }
        target.googleSub = sub;
        target.email = emailCheck.email;
        target.emailVerified = true;
        if (createdFresh) {
          const rawName =
            typeof info.given_name === 'string'
              ? info.given_name
              : typeof info.name === 'string'
                ? info.name
                : '';
          const nameCheck = validateDisplayName(rawName);
          if (nameCheck.ok) target.name = nameCheck.text;
        }
        saveRecord(target);
      }
    } else if (!target.email) {
      target.email = emailCheck.email;
      target.emailVerified = true;
      saveRecord(target);
    }

    const loginCode = crypto.randomBytes(24).toString('base64url');
    googleLoginCodes.set(loginCode, {
      profileId: target.id,
      initiatorId: stored.profileId,
      expiresAt: Date.now() + 2 * 60 * 1000
    });
    logEvent('auth.google.signin', { profileId: target.id, created: createdFresh });
    res.redirect(`/?google_login=${encodeURIComponent(loginCode)}`);
  } catch (error) {
    console.error('Google sign-in failed:', error instanceof Error ? error.message : error);
    fail('google_failed');
  }
});

/** Exchange the one-time code from the Google callback for this device's session. */
app.post('/api/auth/google/exchange', requireAuth, (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code : '';
  const entry = code ? googleLoginCodes.get(code) : undefined;
  if (code) googleLoginCodes.delete(code);
  if (!entry || entry.expiresAt <= Date.now()) {
    res.status(400).json({ error: 'Google sign-in expired. Please try again.', code: 'google_expired' });
    return;
  }
  const currentRecord = getRecord((req as AuthedRequest).profileId!)!;
  if (entry.initiatorId !== currentRecord.id) {
    logEvent('auth.google.exchange.rejected');
    res.status(400).json({ error: 'Google sign-in expired. Please try again.', code: 'google_expired' });
    return;
  }
  const target = getRecord(entry.profileId);
  if (!target) {
    res.status(404).json({ error: 'That account could not be found.', code: 'account_missing' });
    return;
  }
  const currentToken = req.header('x-session-token')!;
  const session = authSessionForDevice(currentRecord, currentToken, target);
  if (target.id !== currentRecord.id) logEvent('account.google.signin', { profileId: target.id });
  res.json(session);
});

/** Start Microsoft sign-in (Outlook, Hotmail, Live and Microsoft 365 accounts). */
app.post('/api/auth/microsoft/start', requireAuth, (req, res) => {
  if (!MICROSOFT_AUTH_ENABLED) {
    res.status(503).json({
      error: 'Microsoft sign-in is not set up on this server yet. Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.',
      code: 'microsoft_not_configured'
    });
    return;
  }
  const profileId = (req as AuthedRequest).profileId!;
  if (!takeRate(`auth-microsoft:${profileId}`, 10, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many Microsoft sign-in attempts. Please wait a few minutes.' });
    return;
  }
  const redirectUri = microsoftRedirectUri(req);
  if (!redirectUri) {
    logEvent('auth.microsoft.missing_base_url');
    res.status(503).json({ error: 'Sign-in is not available on this server yet.', code: 'signin_not_configured' });
    return;
  }
  const state = crypto.randomBytes(24).toString('base64url');
  microsoftOAuthStates.set(state, { profileId, redirectUri, expiresAt: Date.now() + 10 * 60 * 1000 });
  const url = new URL(`https://login.microsoftonline.com/${MICROSOFT_TENANT_ID}/oauth2/v2.0/authorize`);
  url.searchParams.set('client_id', MICROSOFT_CLIENT_ID);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_mode', 'query');
  url.searchParams.set('scope', 'openid email profile User.Read');
  url.searchParams.set('state', state);
  url.searchParams.set('prompt', 'select_account');
  res.json({ url: url.toString() });
});

/** Microsoft redirects here after the player signs in. */
app.get('/api/auth/microsoft/callback', async (req, res) => {
  const fail = (code: string) => res.redirect(`/?auth_error=${encodeURIComponent(code)}`);
  const state = typeof req.query.state === 'string' ? req.query.state : '';
  const stored = state ? microsoftOAuthStates.get(state) : undefined;
  if (state) microsoftOAuthStates.delete(state);
  if (!stored || stored.expiresAt <= Date.now()) {
    fail('microsoft_expired');
    return;
  }
  const oauthError = typeof req.query.error === 'string' ? req.query.error : '';
  if (oauthError) {
    fail(oauthError === 'access_denied' ? 'microsoft_denied' : 'microsoft_failed');
    return;
  }
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  if (!code) {
    fail('microsoft_failed');
    return;
  }
  try {
    const tokenRes = await fetch(`https://login.microsoftonline.com/${MICROSOFT_TENANT_ID}/oauth2/v2.0/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: MICROSOFT_CLIENT_ID,
        client_secret: MICROSOFT_CLIENT_SECRET,
        redirect_uri: stored.redirectUri,
        grant_type: 'authorization_code'
      }),
      signal: AbortSignal.timeout(10_000)
    });
    if (!tokenRes.ok) {
      logEvent('auth.microsoft.token.fail', { status: tokenRes.status });
      fail('microsoft_failed');
      return;
    }
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      fail('microsoft_failed');
      return;
    }
    const infoRes = await fetch(
      'https://graph.microsoft.com/v1.0/me?$select=id,mail,userPrincipalName,givenName,displayName',
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
        signal: AbortSignal.timeout(10_000)
      }
    );
    if (!infoRes.ok) {
      logEvent('auth.microsoft.userinfo.fail', { status: infoRes.status });
      fail('microsoft_failed');
      return;
    }
    const info = (await infoRes.json()) as {
      id?: string;
      mail?: string | null;
      userPrincipalName?: string | null;
      givenName?: string;
      displayName?: string;
    };
    const sub = typeof info.id === 'string' ? info.id : '';
    const emailCheck = validateEmail(info.mail || info.userPrincipalName || '');
    if (!sub || !emailCheck.ok) {
      fail('microsoft_unverified');
      return;
    }

    let target = findProfileByMicrosoftSub(sub);
    let createdFresh = false;
    if (!target) {
      const byEmail = findProfileByEmail(emailCheck.email);
      if (byEmail) {
        const linkDecision = verifiedEmailLinkDecision(byEmail, 'microsoft', sub);
        if (linkDecision !== 'link') {
          logEvent('auth.microsoft.link_blocked', { reason: linkDecision });
          fail(linkDecision === 'password_conflict' ? 'microsoft_password' : 'microsoft_failed');
          return;
        }
        if (!linkAuthIdentity(byEmail, 'microsoft', sub)) {
          fail('microsoft_failed');
          return;
        }
        byEmail.microsoftSub = sub;
        if (!byEmail.email) byEmail.email = emailCheck.email;
        byEmail.emailVerified = true;
        saveRecord(byEmail);
        target = byEmail;
      } else {
        const current = getRecord(stored.profileId);
        const canAttach = Boolean(
          current && !current.email && !current.passwordHash && !current.googleSub && !current.microsoftSub
        );
        if (canAttach) {
          target = current!;
        } else {
          target = createProfile().record;
          createdFresh = true;
        }
        if (!linkAuthIdentity(target, 'microsoft', sub) || !linkAuthIdentity(target, 'email', emailCheck.email)) {
          if (createdFresh) deleteProfile(target.id);
          fail('microsoft_failed');
          return;
        }
        target.microsoftSub = sub;
        target.email = emailCheck.email;
        target.emailVerified = true;
        if (createdFresh) {
          const rawName =
            typeof info.givenName === 'string'
              ? info.givenName
              : typeof info.displayName === 'string'
                ? info.displayName
                : '';
          const nameCheck = validateDisplayName(rawName);
          if (nameCheck.ok) target.name = nameCheck.text;
        }
        saveRecord(target);
      }
    } else if (!target.email) {
      target.email = emailCheck.email;
      target.emailVerified = true;
      saveRecord(target);
    }

    const loginCode = crypto.randomBytes(24).toString('base64url');
    microsoftLoginCodes.set(loginCode, {
      profileId: target.id,
      initiatorId: stored.profileId,
      expiresAt: Date.now() + 2 * 60 * 1000
    });
    logEvent('auth.microsoft.signin', { profileId: target.id, created: createdFresh });
    res.redirect(`/?microsoft_login=${encodeURIComponent(loginCode)}`);
  } catch (error) {
    console.error('Microsoft sign-in failed:', error instanceof Error ? error.message : error);
    fail('microsoft_failed');
  }
});

/** Exchange the one-time code from the Microsoft callback for this device's session. */
app.post('/api/auth/microsoft/exchange', requireAuth, (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code : '';
  const entry = code ? microsoftLoginCodes.get(code) : undefined;
  if (code) microsoftLoginCodes.delete(code);
  if (!entry || entry.expiresAt <= Date.now()) {
    res.status(400).json({ error: 'Microsoft sign-in expired. Please try again.', code: 'microsoft_expired' });
    return;
  }
  const currentRecord = getRecord((req as AuthedRequest).profileId!)!;
  if (entry.initiatorId !== currentRecord.id) {
    logEvent('auth.microsoft.exchange.rejected');
    res.status(400).json({ error: 'Microsoft sign-in expired. Please try again.', code: 'microsoft_expired' });
    return;
  }
  const target = getRecord(entry.profileId);
  if (!target) {
    res.status(404).json({ error: 'That account could not be found.', code: 'account_missing' });
    return;
  }
  const currentToken = req.header('x-session-token')!;
  const session = authSessionForDevice(currentRecord, currentToken, target);
  if (target.id !== currentRecord.id) logEvent('account.microsoft.signin', { profileId: target.id });
  res.json(session);
});

/* ---------------------------- Password reset ----------------------------- */

/**
 * Public base URL for links in emails. Production must have APP_URL (Render sets
 * RENDER_EXTERNAL_URL), so a forged Host header cannot poison email links.
 * Tests and local development fall back to the request host.
 */
function publicBaseUrl(req: express.Request): string | null {
  if (APP_URL) return APP_URL;
  if (IS_PRODUCTION) return null;
  return `${req.protocol}://${req.get('host')}`;
}

/** Queue the one-time reset email without making the caller wait for the provider. */
function queuePasswordResetEmail(record: ProfileRecord, baseUrl: string): void {
  const email = record.email ?? '';
  if (!EMAIL_ENABLED || !email) return;
  const token = crypto.randomBytes(32).toString('hex');
  createPasswordReset(record.id, hashToken(token), PASSWORD_RESET_TTL_MS);
  const resetUrl = `${baseUrl}/?reset_password=${encodeURIComponent(token)}`;
  const mail = renderPasswordResetEmail({
    resetUrl,
    expiresMinutes: PASSWORD_RESET_TTL_MINUTES,
    logoUrl: EMAIL_BRANDING.logoUrl,
    heroImageUrl: EMAIL_BRANDING.heroImageUrl,
    footerLine: EMAIL_BRANDING.footerLine,
    supportEmail: SUPPORT_EMAIL
  });
  void sendEmail({ to: email, ...mail })
    .then((sent) => {
      if (sent.ok) {
        logEvent('account.password.reset.sent', { profileId: record.id });
      } else {
        logEvent('account.password.reset.send_failed', {
          profileId: record.id,
          status: sent.status ?? 0,
          reason: sent.error ?? 'unknown'
        });
      }
    })
    .catch((error) => {
      logEvent('account.password.reset.send_failed', {
        profileId: record.id,
        status: 0,
        reason: error instanceof Error ? error.message.slice(0, 80) : 'unknown'
      });
    });
}

/** Email a one-time password reset link. The answer is the same for every address. */
app.post('/api/auth/password/forgot', (req, res) => {
  if (!EMAIL_ENABLED) {
    res.status(503).json({ error: 'Password reset by email is not available on this server yet.' });
    return;
  }
  const baseUrl = publicBaseUrl(req);
  if (!baseUrl) {
    logEvent('account.password.reset.send_failed', { status: 0, reason: 'no_public_url' });
    res.status(503).json({ error: 'Password reset by email is not available on this server yet.' });
    return;
  }
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!takeRate(`forgot-ip:${ip}`, 10, 15 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many password reset requests. Please wait a few minutes and try again.' });
    return;
  }
  const emailCheck = validateEmail(req.body?.email);
  if (!emailCheck.ok) {
    res.status(400).json({ error: emailCheck.error });
    return;
  }
  if (!takeRate(`forgot-email:${emailCheck.email}`, 5, 15 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many password reset requests. Please wait a few minutes and try again.' });
    return;
  }
  const record = findProfileByEmail(emailCheck.email);
  if (record) {
    // Send in the background so known and unknown addresses get the same fast answer.
    queuePasswordResetEmail(record, baseUrl);
  } else {
    logEvent('account.password.reset.requested', { found: false });
  }
  // Same answer for known and unknown addresses, so the route cannot test which emails have accounts.
  res.json({ ok: true });
});

/** Set a new password from a one-time reset link. Signs out every other device. */
app.post('/api/auth/password/reset', (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!takeRate(`reset-ip:${ip}`, 20, 15 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many password reset attempts. Please wait a few minutes and try again.' });
    return;
  }
  const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
  if (!/^[0-9a-f]{64}$/i.test(token)) {
    res.status(400).json({ error: 'That password reset link is not valid or has expired. Request a new one.' });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const passwordError = validateNewPassword(password);
  if (passwordError) {
    res.status(400).json({ error: passwordError });
    return;
  }
  const profileId = consumePasswordReset(hashToken(token));
  const record = profileId ? getRecord(profileId) : undefined;
  if (!record) {
    res.status(400).json({ error: 'That password reset link is not valid or has expired. Request a new one.' });
    return;
  }
  record.passwordHash = hashPassword(password);
  const newToken = rotateSessionToken(record);
  clearPasswordResets(record.id);
  notifyAccountMoved(record.id);
  logEvent('account.password.reset', { profileId: record.id });
  res.json({ profile: publicProfile(record), token: newToken });
});

/* -------------------------- Email verification --------------------------- */

/** Email a one-time verification link to the address on this profile. */
async function sendVerificationEmail(
  record: ProfileRecord,
  baseUrl: string
): Promise<{ ok: boolean; status?: number; error?: string }> {
  const email = record.email ?? '';
  if (!EMAIL_ENABLED || !email) return { ok: false, error: 'not_configured' };
  const token = crypto.randomBytes(32).toString('hex');
  createEmailVerification(record.id, email, hashToken(token), EMAIL_VERIFY_TTL_MS);
  const verifyUrl = `${baseUrl}/?verify_email=${encodeURIComponent(token)}`;
  const mail = renderVerifyEmail({
    verifyUrl,
    expiresHours: EMAIL_VERIFY_TTL_HOURS,
    logoUrl: EMAIL_BRANDING.logoUrl,
    heroImageUrl: EMAIL_BRANDING.heroImageUrl,
    footerLine: EMAIL_BRANDING.footerLine,
    supportEmail: SUPPORT_EMAIL
  });
  const sent = await sendEmail({ to: email, ...mail });
  if (sent.ok) {
    logEvent('account.email.verify.sent', { profileId: record.id });
  } else {
    logEvent('account.email.verify.send_failed', {
      profileId: record.id,
      status: sent.status ?? 0,
      reason: sent.error ?? 'unknown'
    });
  }
  return sent;
}

/**
 * Send a verification email without making the caller wait for the provider.
 * Sign-up uses this, so slow or failed email delivery never delays account creation.
 */
function queueVerificationEmail(record: ProfileRecord, baseUrl: string): void {
  void sendVerificationEmail(record, baseUrl).catch((error) => {
    logEvent('account.email.verify.send_failed', {
      profileId: record.id,
      status: 0,
      reason: error instanceof Error ? error.message.slice(0, 80) : 'unknown'
    });
  });
}

/** Send a new verification link to the signed-in account's email address. */
app.post('/api/auth/email/verify/resend', requireAuth, async (req, res) => {
  if (!EMAIL_ENABLED) {
    res.status(503).json({ error: 'Email verification is not available on this server yet.' });
    return;
  }
  const id = (req as AuthedRequest).profileId!;
  const baseUrl = publicBaseUrl(req);
  if (!baseUrl) {
    logEvent('account.email.verify.send_failed', { profileId: id, status: 0, reason: 'no_public_url' });
    res.status(503).json({ error: 'Email verification is not available on this server yet.' });
    return;
  }
  const record = getRecord(id)!;
  if (!record.email) {
    res.status(400).json({ error: 'Add an email address first.' });
    return;
  }
  if (record.emailVerified || record.googleSub || record.microsoftSub) {
    res.json({ ok: true, profile: publicProfile(record) });
    return;
  }
  if (!takeRate(`verify-email-send:${id}`, 3, 15 * 60 * 1000)) {
    res
      .status(429)
      .json({ error: 'Too many email verification requests. Please wait a few minutes and try again.' });
    return;
  }
  await sendVerificationEmail(record, baseUrl);
  res.json({ ok: true });
});

/** Confirm an email address from the one-time link. Works from any device. */
app.post('/api/auth/email/verify', requireAuth, (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!takeRate(`verify-email:${ip}`, 20, 15 * 60 * 1000)) {
    res
      .status(429)
      .json({ error: 'Too many email verification requests. Please wait a few minutes and try again.' });
    return;
  }
  const token = typeof req.body?.token === 'string' ? req.body.token.trim().toLowerCase() : '';
  if (!/^[0-9a-f]{64}$/.test(token)) {
    res.status(400).json({ error: 'That verification link is not valid or has expired. Request a new one.' });
    return;
  }
  const entry = consumeEmailVerification(hashToken(token));
  const record = entry ? getRecord(entry.profileId) : undefined;
  if (!entry || !record || !record.email || record.email !== entry.email) {
    res.status(400).json({ error: 'That verification link is not valid or has expired. Request a new one.' });
    return;
  }
  if (!record.emailVerified) {
    record.emailVerified = true;
    saveRecord(record);
    logEvent('account.email.verified', { profileId: record.id });
    // Other open tabs or devices of this account update at once.
    sendProfile(record.id);
  }
  const currentId = (req as AuthedRequest).profileId!;
  res.json({
    ok: true,
    profile: record.id === currentId ? publicProfile(record) : undefined
  });
});

/* --------------------------- Account recovery ---------------------------- */

/** Create (or replace) the one recovery code for this profile. The code is shown once. */
app.post('/api/account/recovery', requireAuth, (req, res) => {
  const id = (req as AuthedRequest).profileId!;
  const record = getRecord(id)!;
  if (!takeRate(`recovery-create:${id}`, 5, 60 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many recovery codes created. Please wait an hour.' });
    return;
  }
  const code = generateRecoveryCode();
  setRecoveryCode(record, code);
  logEvent('account.recovery.create', { profileId: id });
  res.json({ code, profile: publicProfile(record) });
});

/** Move the profile to a new device with its recovery code and a fresh session token. */
app.post('/api/account/recover', (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!takeRate(`recover:${ip}`, 10, 60 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many recovery attempts. Please wait an hour.' });
    return;
  }
  const code = normalizeRecoveryCode(String(req.body?.code ?? ''));
  if (code.length !== recoveryCodeLength()) {
    res.status(400).json({ error: 'Enter a valid 16-character recovery code.' });
    return;
  }
  const record = findProfileByRecoveryCode(code);
  if (!record) {
    res.status(404).json({ error: 'That recovery code is not valid.' });
    return;
  }
  const token = rotateSessionToken(record);
  const sockets = profileSockets.get(record.id);
  if (sockets) {
    for (const socketId of [...sockets]) {
      const sock = io.sockets.sockets.get(socketId);
      if (!sock) continue;
      sock.emit('account:moved');
      sock.disconnect(true);
    }
  }
  logEvent('account.recover', { profileId: record.id });
  res.json({ profile: publicProfile(record), token });
});

/* ------------------------------- Admin API ------------------------------- */

/** A named moderator session lasts 12 hours. */
const ADMIN_SESSION_MS = 12 * 60 * 60 * 1000;
const DUMMY_MODERATOR_HASH = hashPassword(crypto.randomBytes(16).toString('hex'));

interface AdminActor {
  /** Name written to report history and server logs. */
  name: string;
  /** True only for the shared ADMIN_TOKEN. Root can manage moderator accounts. */
  root: boolean;
  tokenHash?: string;
}

type AdminRequest = express.Request & { adminActor?: AdminActor };

function adminActor(req: express.Request): AdminActor {
  const actor = (req as AdminRequest).adminActor;
  if (!actor) throw new Error('Admin route is missing its guard.');
  return actor;
}

/** Accepts the root ADMIN_TOKEN or a signed-in named moderator's session token. */
const adminGuard: express.RequestHandler = (req, res, next) => {
  const rootGiven = String(req.header('x-admin-token') ?? '');
  const bearer = String(req.header('authorization') ?? '')
    .replace(/^Bearer\s+/i, '')
    .trim();
  let actor: AdminActor | null = null;
  if (ADMIN_TOKEN && rootGiven && secretsEqual(rootGiven, ADMIN_TOKEN)) {
    actor = { name: 'admin token', root: true };
  } else {
    for (const candidate of [rootGiven, bearer]) {
      if (!candidate || candidate.length > 200) continue;
      const tokenHash = hashToken(candidate);
      const moderator = getModeratorBySession(tokenHash);
      if (moderator) {
        actor = { name: `@${moderator.username}`, root: false, tokenHash };
        break;
      }
    }
  }
  if (!actor) {
    if (!ADMIN_TOKEN && moderatorCount() === 0) {
      res.status(503).json({ error: 'Admin access is turned off. Set ADMIN_TOKEN on the server.' });
      return;
    }
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!takeRate(`admin-fail:${ip}`, 20, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many failed admin attempts. Try again later.' });
      return;
    }
    logEvent('admin.auth.fail', { ip });
    res.status(403).json({ error: 'Admin sign-in is not valid.' });
    return;
  }
  (req as AdminRequest).adminActor = actor;
  next();
};

/** Only the shared admin token can add or remove moderator accounts. */
function requireRootAdmin(req: express.Request, res: express.Response): boolean {
  if (adminActor(req).root) return true;
  res.status(403).json({ error: 'Only the admin token can manage moderator accounts.' });
  return false;
}

app.post('/api/admin/login', (req, res) => {
  if (!ADMIN_TOKEN && moderatorCount() === 0) {
    res.status(503).json({ error: 'Admin access is turned off. Set ADMIN_TOKEN on the server.' });
    return;
  }
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!takeRate(`admin-login:${ip}`, 10, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many sign-in attempts. Try again later.' });
    return;
  }
  const username = String(req.body?.username ?? '').trim().toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const moderator = username ? getModeratorByUsername(username) : null;
  // Always run the slow password hash, even for an unknown username.
  const passwordOk =
    password.length > 0 &&
    password.length <= 128 &&
    verifyPassword(password, moderator?.passwordHash ?? DUMMY_MODERATOR_HASH);
  const valid = Boolean(moderator && passwordOk);
  if (!moderator || !valid) {
    logEvent('admin.login.fail', { ip, username });
    res.status(401).json({ error: 'Username or password is not valid.' });
    return;
  }
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + ADMIN_SESSION_MS;
  createModeratorSession(hashToken(token), moderator.id, expiresAt);
  markModeratorLogin(moderator.id);
  logEvent('admin.login', { moderator: moderator.username, ip });
  res.json({ ok: true, token, username: moderator.username, expiresAt });
});

app.post('/api/admin/logout', adminGuard, (req, res) => {
  const actor = adminActor(req);
  if (!actor.root && actor.tokenHash) deleteModeratorSession(actor.tokenHash);
  res.json({ ok: true });
});

function adminProfileView(record: ProfileRecord) {
  return {
    id: record.id,
    name: record.name,
    level: record.level,
    chips: record.chips,
    createdAt: record.createdAt,
    games: record.stats.games,
    wins: record.stats.wins,
    suspended: isSuspendedRecord(record),
    suspendedUntil: record.suspendedUntil ?? null,
    suspensionReason: record.suspensionReason ?? null
  };
}

function adminReportView(report: StoredReport) {
  const reporter = getRecord(report.reporterId);
  const target = getRecord(report.targetId);
  return {
    ...report,
    reporter: reporter ? adminProfileView(reporter) : null,
    target: target ? adminProfileView(target) : null
  };
}

app.get('/api/admin/overview', adminGuard, (req, res) => {
  const requested = String(req.query.status ?? 'open');
  const status: ReportStatus | 'all' =
    requested === 'resolved' || requested === 'dismissed' || requested === 'all' ? requested : 'open';
  const reports = listReports(status).map(adminReportView);
  const suspended = listSuspendedProfiles().map(adminProfileView);
  const actor = adminActor(req);
  res.json({
    status,
    reports,
    counts: reportCounts(),
    suspended,
    testCheckout: TEST_CHECKOUT_ENABLED,
    actor: { name: actor.name, root: actor.root }
  });
});

app.get('/api/admin/moderators', adminGuard, (req, res) => {
  if (!requireRootAdmin(req, res)) return;
  res.json({
    moderators: listModerators().map((moderator) => ({
      id: moderator.id,
      username: moderator.username,
      createdAt: moderator.createdAt,
      createdBy: moderator.createdBy,
      lastLoginAt: moderator.lastLoginAt
    }))
  });
});

app.post('/api/admin/moderators', adminGuard, (req, res) => {
  if (!requireRootAdmin(req, res)) return;
  const username = String(req.body?.username ?? '').trim().toLowerCase();
  if (!/^[a-z0-9_.-]{3,24}$/.test(username)) {
    res.status(400).json({
      error: 'Username must be 3–24 characters: letters, numbers, dot, dash or underscore.'
    });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 10 || password.length > 128) {
    res.status(400).json({ error: 'Moderator password must be 10–128 characters.' });
    return;
  }
  if (getModeratorByUsername(username)) {
    res.status(409).json({ error: 'That username is already taken.' });
    return;
  }
  const id = `mod_${crypto.randomBytes(8).toString('hex')}`;
  if (!createModerator(id, username, hashPassword(password), 'admin token')) {
    res.status(409).json({ error: 'That username is already taken.' });
    return;
  }
  logEvent('admin.moderator.create', { moderator: username });
  res.json({
    ok: true,
    moderator: {
      id,
      username,
      createdAt: Date.now(),
      createdBy: 'admin token',
      lastLoginAt: null
    }
  });
});

app.delete('/api/admin/moderators/:id', adminGuard, (req, res) => {
  if (!requireRootAdmin(req, res)) return;
  const id = String(req.params.id);
  const moderator = getModeratorById(id);
  if (!moderator || !deleteModerator(id)) {
    res.status(404).json({ error: 'Moderator not found.' });
    return;
  }
  logEvent('admin.moderator.delete', { moderator: moderator.username });
  res.json({ ok: true });
});

app.get('/api/admin/profiles', adminGuard, (req, res) => {
  const query = String(req.query.q ?? '').slice(0, 60);
  res.json({ profiles: searchProfiles(query).map(adminProfileView) });
});

app.post('/api/admin/reports/:id', adminGuard, (req, res) => {
  const status = req.body?.action === 'dismiss' ? 'dismissed' : 'resolved';
  const actor = adminActor(req);
  if (!resolveReport(String(req.params.id), status, actor.name)) {
    res.status(404).json({ error: 'Report not found.' });
    return;
  }
  logEvent('admin.report.resolve', { reportId: req.params.id, status, actor: actor.name });
  res.json({ ok: true });
});

app.post('/api/admin/profiles/:id/suspend', adminGuard, (req, res) => {
  const record = getRecord(String(req.params.id));
  if (!record) {
    res.status(404).json({ error: 'Profile not found.' });
    return;
  }
  const days = Math.min(365, Math.max(1, Math.round(Number(req.body?.days) || 3)));
  const reason =
    maskProfanity(
      String(req.body?.reason ?? '')
        .replace(/[\u0000-\u001f\u007f]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    ).slice(0, 120) || 'Breach of the Terms of Use';
  record.suspendedUntil = Date.now() + days * 24 * 60 * 60 * 1000;
  record.suspensionReason = reason;
  saveRecord(record);

  // Remove the player from live play right away.
  const game = activeGameFor(record.id);
  if (game) {
    if (game.state.local) abandonLocalGame(game, record.id, 'forfeit');
    else removeHumanFromGame(game, record.id, 'forfeit');
  }
  removeFromQueues(record.id);
  const sockets = profileSockets.get(record.id);
  if (sockets) {
    for (const socketId of [...sockets]) {
      const sock = io.sockets.sockets.get(socketId);
      if (!sock) continue;
      leaveRoom(sock);
      sock.emit('account:suspended', { suspendedUntil: record.suspendedUntil, reason });
    }
  }
  removeProfileFromRooms(record.id);
  sendProfile(record.id);
  logEvent('admin.suspend', { profileId: record.id, days, actor: adminActor(req).name });
  res.json({ ok: true, profile: adminProfileView(record) });
});

app.post('/api/admin/profiles/:id/unsuspend', adminGuard, (req, res) => {
  const record = getRecord(String(req.params.id));
  if (!record) {
    res.status(404).json({ error: 'Profile not found.' });
    return;
  }
  record.suspendedUntil = null;
  record.suspensionReason = null;
  saveRecord(record);
  sendProfile(record.id);
  logEvent('admin.unsuspend', { profileId: record.id, actor: adminActor(req).name });
  res.json({ ok: true, profile: adminProfileView(record) });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

/* Hashed build assets never change. HTML and service worker files must never
   be cached by a proxy, so phones pick up a new build on the next open. */
const assetGzipCache = new Map<string, { mtimeMs: number; buffer: Buffer }>();

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (!req.path.startsWith('/assets/') || !/\.(js|css)$/.test(req.path)) return next();
  if (!/\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) return next();
  const filePath = path.resolve(DIST_DIR, `.${req.path}`);
  if (!filePath.startsWith(`${DIST_DIR}${path.sep}`)) return next();
  let stat: fs.Stats;
  try {
    stat = fs.statSync(filePath);
  } catch {
    return next();
  }
  if (!stat.isFile()) return next();
  let entry = assetGzipCache.get(filePath);
  if (!entry || entry.mtimeMs !== stat.mtimeMs) {
    entry = { mtimeMs: stat.mtimeMs, buffer: zlib.gzipSync(fs.readFileSync(filePath), { level: 9 }) };
    assetGzipCache.set(filePath, entry);
  }
  res.setHeader(
    'Content-Type',
    req.path.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8'
  );
  res.setHeader('Content-Encoding', 'gzip');
  res.setHeader('Vary', 'Accept-Encoding');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Content-Length', String(entry.buffer.length));
  res.status(200);
  if (req.method === 'HEAD') res.end();
  else res.end(entry.buffer);
});

const staticHeaders = (res: express.Response, filePath: string) => {
  const name = path.basename(filePath);
  if (name === 'index.html' || name === 'sw.js' || name === 'registerSW.js' || name.endsWith('.webmanifest')) {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (
    filePath.includes(`${path.sep}legal${path.sep}`) ||
    filePath.includes(`${path.sep}content${path.sep}`)
  ) {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  } else {
    res.setHeader('Cache-Control', 'public, max-age=86400');
  }
};

/* Content and legal templates are rendered by the routes below. Do not serve
   the raw files with unreplaced placeholders at /content/*.html or /legal/*.html. */
app.use((req, res, next) => {
  let pathname = req.path;
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    res.status(400).type('text/plain').send('Bad request');
    return;
  }
  if (/^\/(?:content|legal)\/[^/]+\.html$/i.test(pathname)) {
    res.status(404).type('text/plain').send('Not found');
    return;
  }
  next();
});

app.use(express.static(DIST_DIR, { index: false, setHeaders: staticHeaders }));
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
if (PUBLIC_DIR !== DIST_DIR && fs.existsSync(PUBLIC_DIR)) {
  app.use(express.static(PUBLIC_DIR, { index: false, setHeaders: staticHeaders }));
}

/* Public legal pages, admin console and their files work before or after a build. */
function resolveAssetFile(...parts: string[]): string | null {
  const candidates = [path.join(DIST_DIR, ...parts), path.join(PUBLIC_DIR, ...parts)];
  return candidates.find((candidate) => fs.existsSync(candidate)) ?? null;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    if (ch === '&') return '&amp;';
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    if (ch === '"') return '&quot;';
    return '&#39;';
  });
}

function sendLegalPage(res: express.Response, name: 'privacy' | 'terms' | 'delete-account'): boolean {
  const file = resolveAssetFile('legal', `${name}.html`);
  if (!file) return false;
  const contact = SUPPORT_EMAIL ? escapeHtml(SUPPORT_EMAIL) : 'support contact not set up yet';
  const html = fs.readFileSync(file, 'utf8').replaceAll('{{SUPPORT_EMAIL}}', contact);
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.type('html').send(html);
  return true;
}

app.get('/privacy', (_req, res, next) => {
  if (!sendLegalPage(res, 'privacy')) next();
});

app.get('/terms', (_req, res, next) => {
  if (!sendLegalPage(res, 'terms')) next();
});

app.get('/delete-account', (_req, res, next) => {
  if (!sendLegalPage(res, 'delete-account')) next();
});

/* ------------------------ Guides and information pages -------------------- */

/**
 * Public guide and information pages. These are the only screens that carry
 * Google AdSense. The game itself loads no Google display adverts, which fixes
 * the AdSense policy issue "Google-served ads on screens without publisher
 * content" (29 Dec). Content files live in public/content/.
 */
const CONTENT_PAGES: Record<string, string> = {
  '/guides': 'guides',
  '/guides/how-to-play': 'how-to-play',
  '/guides/ludo-rules': 'ludo-rules',
  '/guides/ludo-strategy': 'ludo-strategy',
  '/guides/ludo-history': 'ludo-history',
  '/guides/ludo-board': 'ludo-board',
  '/guides/ludo-terms': 'ludo-terms',
  '/guides/ludo-odds': 'ludo-odds',
  '/guides/provably-fair-dice': 'provably-fair-dice',
  '/about': 'about',
  '/faq': 'faq'
};
/** Pages with enough original text for an advert. The guides hub and 404 are navigation pages. */
const AD_CONTENT_PAGES = new Set([
  'how-to-play',
  'ludo-rules',
  'ludo-strategy',
  'ludo-history',
  'ludo-board',
  'ludo-terms',
  'ludo-odds',
  'provably-fair-dice',
  'about',
  'faq'
]);
const SITEMAP_PATHS = ['/', ...Object.keys(CONTENT_PAGES), '/privacy', '/terms'];

/** Public origin for canonical links, the sitemap and robots.txt. */
function siteOrigin(req: express.Request): string {
  if (APP_URL) return APP_URL;
  const forwarded = String(req.headers['x-forwarded-proto'] ?? '').split(',')[0].trim();
  const proto = forwarded || req.protocol;
  const host = req.get('host');
  return host ? `${proto}://${host}` : '';
}

/** AdSense page code. Only added to guide and information pages. */
function adsenseHeadTags(): string {
  if (!ADSENSE_ACTIVE || !ADSENSE_CLIENT_ID) return '';
  return [
    `<meta name="google-adsense-account" content="${ADSENSE_CLIENT_ID}" />`,
    `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}" crossorigin="anonymous"></script>`
  ].join('\n    ');
}

/** One labelled 320×50 unit for a guide or information page, only when a slot ID is set. */
function adsenseUnitMarkup(extraClass = '', indent = '        '): string {
  if (!ADSENSE_ACTIVE || !ADSENSE_BANNER_SLOT_ID) return '';
  const className = extraClass ? `ad-box ${extraClass}` : 'ad-box';
  return [
    `<aside class="${className}" aria-label="Advertisement">`,
    '  <span class="ad-label">Advertisement</span>',
    `  <ins class="adsbygoogle" style="display:inline-block;width:320px;height:50px" data-ad-client="${ADSENSE_CLIENT_ID}" data-ad-slot="${ADSENSE_BANNER_SLOT_ID}"></ins>`,
    '</aside>'
  ].join(`\n${indent}`);
}

/** Loads the fill script once on a page that shows unit boxes. */
function adsenseUnitsScript(): string {
  if (!ADSENSE_ACTIVE || !ADSENSE_BANNER_SLOT_ID) return '';
  return '<script src="/content/content-ads.js" defer></script>';
}

/** Contact line for content pages: the support email when set, else the in-game report button. */
function supportContactMarkup(): string {
  if (!SUPPORT_EMAIL) return 'the Report button in the game';
  const safe = escapeHtml(SUPPORT_EMAIL);
  return `<a href="mailto:${safe}">${safe}</a>`;
}

function renderContentPage(req: express.Request, name: string): string | null {
  const file = resolveAssetFile('content', `${name}.html`);
  if (!file) return null;
  const origin = siteOrigin(req);
  const withAds = AD_CONTENT_PAGES.has(name);
  return fs
    .readFileSync(file, 'utf8')
    .replaceAll('{{ADSENSE_HEAD}}', withAds ? adsenseHeadTags() : '')
    .replaceAll('{{AD_UNIT_TOP}}', withAds ? adsenseUnitMarkup('ad-box-top', '      ') : '')
    .replaceAll('{{AD_UNIT}}', withAds ? [adsenseUnitMarkup(), adsenseUnitsScript()].filter(Boolean).join('\n        ') : '')
    .replaceAll('{{SUPPORT_CONTACT}}', supportContactMarkup())
    .replaceAll('{{SUPPORT_EMAIL}}', SUPPORT_EMAIL ? escapeHtml(SUPPORT_EMAIL) : 'support contact not set up yet')
    .replaceAll('{{PAGE_URL}}', escapeHtml(`${origin}${req.path}`))
    .replaceAll('{{APP_ORIGIN}}', escapeHtml(origin));
}

for (const [route, name] of Object.entries(CONTENT_PAGES)) {
  app.get(route, (req, res, next) => {
    const html = renderContentPage(req, name);
    if (html === null) {
      next();
      return;
    }
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.type('html').send(html);
  });
}

/* robots.txt and sitemap.xml for search engines. */
app.get('/robots.txt', (req, res) => {
  const origin = siteOrigin(req);
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin',
    'Disallow: /delete-account',
    'Disallow: /content/'
  ];
  if (origin) lines.push('', `Sitemap: ${origin}/sitemap.xml`);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.type('text/plain').send(`${lines.join('\n')}\n`);
});

app.get('/sitemap.xml', (req, res) => {
  const origin = siteOrigin(req);
  const urls = SITEMAP_PATHS.map(
    (route) => `  <url><loc>${escapeHtml(`${origin}${route}`)}</loc></url>`
  ).join('\n');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
  );
});

/* AdSense authorized sellers file. It exists when a valid AdSense client ID is set. */
app.get('/ads.txt', (_req, res) => {
  if (!ADSENSE_ACTIVE || !ADSENSE_CLIENT_ID) {
    res.status(404).type('text/plain').send('Not found');
    return;
  }
  const publisherId = ADSENSE_CLIENT_ID.slice('ca-pub-'.length);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.type('text/plain').send(`google.com, pub-${publisherId}, DIRECT, f08c47fec0942fa0\n`);
});

app.get(['/admin', '/admin/'], (_req, res, next) => {
  const file = resolveAssetFile('admin.html');
  if (!file) {
    next();
    return;
  }
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(file);
});

/* The game is one page at /. Unknown URLs get a real 404 page, so search engines
   and ad reviewers never see the app shell on an empty or broken address. */
app.get('/index.html', (_req, res) => {
  res.redirect(301, '/');
});

app.get('/', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(DIST_DIR, 'index.html'));
});

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
    next();
    return;
  }
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  const html = renderContentPage(req, '404');
  if (html !== null) {
    res.status(404).type('html').send(html);
    return;
  }
  res.status(404).type('text/plain').send('Not found');
});

/* Never leak stack traces. Malformed JSON gets a plain 400. */
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const error = err as { type?: string; status?: number; statusCode?: number; message?: string };
  if (error?.type === 'entity.parse.failed' || (err instanceof SyntaxError && (error.status ?? error.statusCode) === 400)) {
    res.status(400).json({ error: 'Invalid JSON body.' });
    return;
  }
  if (error?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Request body is too large.' });
    return;
  }
  console.error('Unhandled request error:', error?.message ?? err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

/* -------------------------------------------------------------------------- */
/*  Game runtime                                                              */
/* -------------------------------------------------------------------------- */

interface GameFairRuntime {
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string | null;
  contributions: Map<string, string>; // human profile id -> random device seed
  playerSeeds: number;
  rolls: number[];
}

interface GameRuntime {
  state: GameState;
  humanIds: string[];
  chat: ChatMessage[];
  fair: GameFairRuntime;
  turnTimer: NodeJS.Timeout | null;
  botTimer: NodeJS.Timeout | null;
  passTimer: NodeJS.Timeout | null;
  cleanupTimer: NodeJS.Timeout | null;
  seedTimer: NodeJS.Timeout | null;
  seedReady: boolean;
  pendingRollBy: string | null;
  offlineTimers: Map<string, NodeJS.Timeout>;
  offlineSince: Map<string, number>;
  epoch: number;
  /** Solo games only: true when first place can still take today's chip prize. */
  prizeEligible: boolean;
  /** Pending "it is your turn" phone reminder for an offline player. */
  pushTimer: NodeJS.Timeout | null;
  pushFor: string | null;
}

interface PersistedGame {
  state: GameState;
  humanIds: string[];
  chat: ChatMessage[];
  /** Solo games only: true when first place in this game can still take the daily 100-chip prize. */
  prizeEligible?: boolean;
  fair: {
    serverSeed: string;
    serverSeedHash: string;
    clientSeed: string | null;
    contributions: [string, string][];
    playerSeeds: number;
    rolls: number[];
  };
  offlineSince: [string, number][];
  seedReady: boolean;
  updatedAt: number;
}

interface RoomRuntime {
  state: RoomState;
  sockets: Map<string, string>; // human profile id -> socket id
  timer: NodeJS.Timeout | null;
  reserveTimers: Map<string, NodeJS.Timeout>;
}

interface PersistedRoom {
  state: RoomState;
  createdAt: number;
  updatedAt: number;
}

interface QueueEntry {
  profileId: string;
  socketId: string;
  joinedAt: number;
}

interface QueueRuntime {
  entries: QueueEntry[];
  tierId: string;
  mode: GameMode;
}

/** Game modes are opt-in; a missing or unknown value means Classic. */
function normalizeMode(value: unknown): GameMode {
  return value === 'killer' ? 'killer' : 'classic';
}

function gameMode(state: GameState): GameMode {
  return normalizeMode(state.mode);
}

/** True when a seat has no turns left: all home in Classic, home or removed in Killer. */
function playerIsDone(state: GameState, player: GamePlayer): boolean {
  return gameMode(state) === 'killer' ? allResolved(player) : allFinished(player);
}

const games = new Map<string, GameRuntime>();
const profileGames = new Map<string, string>();
const rooms = new Map<string, RoomRuntime>();
/** Finished private game id -> rematch room code, so a double tap reuses one room. */
const rematchRooms = new Map<string, string>();
const queues = new Map<string, QueueRuntime>();
const profileSockets = new Map<string, Set<string>>();
const pendingNotices = new Map<string, GameRemovedPayload>();
/** Last time a friend-online push went out for each sender:recipient pair. */
const friendOnlinePushAt = new Map<string, number>();
const FRIEND_ONLINE_PUSH_GAP_MS = 12 * 60 * 60 * 1000;
/** Last online count sent to clients, so a new socket joining the same total does not rebroadcast. */
let lastOnlineBroadcast = -1;

/** Send the number of connected players to every open socket when it changes. */
function broadcastOnlineCount(): void {
  const count = profileSockets.size;
  if (count === lastOnlineBroadcast) return;
  lastOnlineBroadcast = count;
  io.emit('online:count', count);
}

/** Tell every open socket for a profile that another device took over its session. */
function notifyAccountMoved(profileId: string): void {
  const sockets = profileSockets.get(profileId);
  if (!sockets) return;
  for (const socketId of [...sockets]) {
    const sock = io.sockets.sockets.get(socketId);
    if (!sock) continue;
    sock.emit('account:moved');
    sock.disconnect(true);
  }
}

/** Close every live socket for a profile after its session token is rotated. */
function disconnectProfileSockets(profileId: string): void {
  const sockets = profileSockets.get(profileId);
  if (!sockets) return;
  for (const socketId of [...sockets]) {
    io.sockets.sockets.get(socketId)?.disconnect(true);
  }
}

/** Release the queue, room and game seats a profile holds when it signs out or switches account. */
function releaseSeatsForProfile(profileId: string): void {
  removeFromQueues(profileId);
  leaveRoomsForProfile(profileId);
  const game = activeGameFor(profileId);
  if (!game) return;
  if (game.state.local) abandonLocalGame(game, profileId, 'forfeit');
  else removeHumanFromGame(game, profileId, 'forfeit');
}

const BOT_POOL = [
  { name: 'Rita Rivers', avatarId: 'avatar_vip', level: 4 },
  { name: 'Marco Gold', avatarId: 'avatar_tycoon', level: 6 },
  { name: 'Nia Spades', avatarId: 'avatar_roller', level: 3 },
  { name: 'Theo Bluff', avatarId: 'avatar_lucky', level: 5 },
  { name: 'Lola Luxe', avatarId: 'avatar_duchess', level: 7 },
  { name: 'Sam Seven', avatarId: 'avatar_ace', level: 2 }
];

const gameRoom = (id: string) => `game:${id}`;
const roomChannel = (code: string) => `room:${code}`;

function sendProfile(profileId: string): void {
  const record = getRecord(profileId);
  if (!record) return;
  const sockets = profileSockets.get(profileId);
  if (!sockets) return;
  const profile = publicProfile(record);
  for (const socketId of sockets) {
    io.to(socketId).emit('profile:update', profile);
  }
}

/** Send one-off events to every open socket of a profile. */
function emitToProfile(profileId: string, event: string, payload: unknown): void {
  const sockets = profileSockets.get(profileId);
  if (!sockets) return;
  for (const socketId of sockets) {
    io.to(socketId).emit(event, payload);
  }
}

/** Language saved by the device that turned push on for this profile. */
function profilePushLanguage(profileId: string): PushLanguage {
  return pushLanguage(getRecord(profileId)?.language);
}

/** Sends a notification to every device that turned push on for this profile. */
async function sendPushToProfile(profileId: string, payload: WebPushPayload): Promise<number> {
  if (!VAPID) return 0;
  const subscriptions = listPushSubscriptions(profileId);
  if (!subscriptions.length) return 0;
  let sent = 0;
  for (const sub of subscriptions) {
    const result = await sendWebPush(
      { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
      payload,
      VAPID
    );
    if (result.ok) sent += 1;
    if (result.expired) deletePushSubscriptionByEndpoint(sub.endpoint);
  }
  if (sent > 0) logEvent('push.sent', { profileId, tag: payload.tag ?? '', count: sent });
  return sent;
}

interface DailyReminderResult {
  /** Profiles with at least one subscribed device. */
  checked: number;
  /** Profiles that got a reminder in this sweep. */
  reminded: number;
  /** Devices the reminder reached. */
  sent: number;
}

/** Sends the daily bonus reminder to every player it is due for now. */
async function sendDailyBonusReminders(now: number = Date.now()): Promise<DailyReminderResult> {
  const profileIds = listPushProfileIds();
  let reminded = 0;
  let sent = 0;
  if (!VAPID) return { checked: profileIds.length, reminded, sent };
  for (const profileId of profileIds) {
    const record = getRecord(profileId);
    if (!record || isSuspendedRecord(record, now)) continue;
    if (!dailyBonusReminderDue(record.daily, record.timeZone, now)) continue;
    // Save the local day before sending, so two overlapping sweeps cannot send twice.
    markDailyReminderSent(record.daily, record.timeZone, now);
    saveRecord(record);
    reminded += 1;
    const reached = await sendPushToProfile(profileId, {
      title: 'Ludo Lotus',
      body: pushMessage(pushLanguage(record.language), 'daily-bonus'),
      url: '/',
      tag: 'daily-bonus'
    });
    sent += reached;
  }
  logEvent('push.daily-reminder', { checked: profileIds.length, reminded, sent });
  return { checked: profileIds.length, reminded, sent };
}

/** Fire-and-forget push. Does nothing when there is no key or no subscribed device. */
function sendPushToProfileSafe(profileId: string, payload: WebPushPayload): void {
  if (!VAPID || !hasPushSubscriptions(profileId)) return;
  void sendPushToProfile(profileId, payload).catch((error) => {
    console.error('Push failed.', error instanceof Error ? error.message : error);
  });
}

/** Tells friends who are offline (and have push on) that this player just came online. */
function notifyFriendsOnline(profileId: string): void {
  if (!VAPID) return;
  const record = getRecord(profileId);
  if (!record || isSuspendedRecord(record)) return;
  const now = Date.now();
  for (const friendId of record.friendIds ?? []) {
    if (profileSockets.has(friendId)) continue;
    const key = `${profileId}:${friendId}`;
    if (now - (friendOnlinePushAt.get(key) ?? 0) < FRIEND_ONLINE_PUSH_GAP_MS) continue;
    const friend = getRecord(friendId);
    if (!friend || (friend.blockedIds ?? []).includes(profileId)) continue;
    if (!hasPushSubscriptions(friendId)) continue;
    friendOnlinePushAt.set(key, now);
    sendPushToProfileSafe(friendId, {
      title: 'Ludo Lotus',
      body: pushMessage(pushLanguage(friend.language), 'friend-online', { name: record.name }),
      url: '/',
      tag: `friend-${profileId}`
    });
  }
}

/** The friend lists shown in the owner's own profile. */
function friendLists(profileId: string) {
  const view = publicProfile(getRecord(profileId)!);
  return { friends: view.friends, friendRequests: view.friendRequests, sentFriendRequests: view.sentFriendRequests };
}

function makeBotPlayer(color: PlayerColor, usedNames: Set<string>): GamePlayer {
  const choices = BOT_POOL.filter((b) => !usedNames.has(b.name));
  const pick = (choices.length ? choices : BOT_POOL)[crypto.randomInt(0, Math.max(1, choices.length || BOT_POOL.length))];
  usedNames.add(pick.name);
  return {
    id: newBotId(),
    name: pick.name,
    avatarId: pick.avatarId,
    level: pick.level,
    color,
    isBot: true,
    tokens: [-1, -1, -1, -1],
    captured: 0,
    connected: true,
    timeouts: 0
  };
}

function sortClockwise(players: GamePlayer[]): GamePlayer[] {
  return [...players].sort((a, b) => CLOCKWISE.indexOf(a.color) - CLOCKWISE.indexOf(b.color));
}

function humanPlayer(record: ProfileRecord, color: PlayerColor): GamePlayer {
  return {
    id: record.id,
    name: record.name,
    avatarId: record.equipped.avatar,
    level: record.level,
    color,
    isBot: false,
    tokens: [-1, -1, -1, -1],
    captured: 0,
    connected: true,
    timeouts: 0
  };
}

/** One seat in a pass-and-play game: a person at the table who shares the owner's phone. */
function localSeatPlayer(record: ProfileRecord, color: PlayerColor, index: number): GamePlayer {
  const persona = BOT_POOL[index % BOT_POOL.length];
  return {
    id: `local_${crypto.randomUUID().slice(0, 8)}`,
    name: index === 0 ? record.name : `Player ${index + 1}`,
    avatarId: index === 0 ? record.equipped.avatar : persona.avatarId,
    level: index === 0 ? record.level : 1,
    color,
    isBot: false,
    tokens: [-1, -1, -1, -1],
    captured: 0,
    connected: true,
    timeouts: 0
  };
}

/* ----------------------------- Player stats ----------------------------- */

/** Bots have no saved record, so give each bot persona steady career stats. */
function botStatsView(player: GamePlayer): PlayerStatsView {
  const baseName = player.name.replace(' (bot)', '');
  let hash = 2166136261;
  for (let i = 0; i < baseName.length; i += 1) {
    hash ^= baseName.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  const level = player.level || 1;
  const games = 30 + level * 9 + (hash % 25);
  const wins = Math.round((games * (16 + (hash % 25))) / 100);
  return {
    playerId: player.id,
    name: baseName,
    avatarId: player.avatarId,
    color: player.color,
    isBot: true,
    level,
    games,
    wins,
    losses: games - wins,
    winRate: Math.round((wins / games) * 100),
    kills: Math.round(games * (1.2 + ((hash >>> 8) % 20) / 10)),
    bestStreak: 1 + ((hash >>> 5) % Math.max(2, Math.min(6, level)))
  };
}

function statsViewFor(player: GamePlayer): PlayerStatsView {
  if (player.isBot) return botStatsView(player);
  const record = getRecord(player.id);
  if (!record) return botStatsView(player);
  const games = record.stats.games;
  const wins = Math.min(games, record.stats.wins);
  return {
    playerId: player.id,
    name: record.name,
    avatarId: record.equipped.avatar,
    color: player.color,
    isBot: false,
    level: record.level,
    games,
    wins,
    losses: Math.max(0, games - wins),
    winRate: games > 0 ? Math.round((wins / games) * 100) : 0,
    kills: record.stats.captured,
    bestStreak: record.stats.bestStreak
  };
}

function hasActiveGame(profileId: string): boolean {
  return profileGames.has(profileId);
}

function activeGameFor(profileId: string): GameRuntime | undefined {
  const gameId = profileGames.get(profileId);
  if (!gameId) return undefined;
  const game = games.get(gameId);
  if (!game || game.state.phase === 'finished') return undefined;
  return game;
}

function currentPlayer(game: GameRuntime): GamePlayer | undefined {
  return game.state.players.find((p) => p.color === game.state.turnColor);
}

/* --------------------------- Fair dice helpers --------------------------- */

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

/** Same formula as shared/fair.ts (checked there with WebCrypto). */
function fairDieFromSeeds(serverSeed: string, gameId: string, rollSeq: number, clientSeed: string): number {
  const key = Buffer.from(serverSeed, 'hex');
  for (let attempt = 0; attempt < 128; attempt += 1) {
    const digest = crypto
      .createHmac('sha256', key)
      .update(`${gameId}:${rollSeq}:${clientSeed}:${attempt}`)
      .digest();
    const value = digest.readUInt32BE(0);
    if (value < FAIR_REJECTION_LIMIT) return (value % 6) + 1;
  }
  throw new Error('Could not derive a fair die.');
}

/** Locks the public client seed on roll 1, mixing in every player seed received. */
function lockFairClientSeed(game: GameRuntime): void {
  if (game.fair.clientSeed) return;
  if (game.fair.contributions.size > 0) {
    const parts = [...game.fair.contributions.entries()]
      .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
      .map(([profileId, seed]) => `${profileId}:${seed}`);
    game.fair.clientSeed = sha256Hex(
      `ludo-royale-client-seed-v1|${game.state.id}|${parts.join('|')}`
    );
    game.fair.playerSeeds = game.fair.contributions.size;
  } else {
    // Fallback if no player device sent a seed before the first roll.
    game.fair.clientSeed = crypto.randomBytes(32).toString('hex');
    game.fair.playerSeeds = 0;
  }
  game.state.fair.clientSeed = game.fair.clientSeed;
  game.state.fair.playerSeeds = game.fair.playerSeeds;
}

function makeRuntime(
  players: GamePlayer[],
  tier: TableTier,
  opts: {
    quick: boolean;
    roomCode: string;
    humanIds: string[];
    isPrivate?: boolean;
    solo?: boolean;
    soloPrize?: number;
    prizeEligible?: boolean;
    local?: boolean;
    mode?: GameMode;
  }
): GameRuntime {
  const ordered = sortClockwise(players);
  const serverSeed = crypto.randomBytes(32).toString('hex');
  const isPrivate = Boolean(opts.isPrivate);
  const isSolo = Boolean(opts.solo);
  const isLocal = Boolean(opts.local);
  // Private rooms, pass and play and solo bot games have no entry fee and no prize pool.
  const freeTable = isPrivate || isSolo || isLocal;
  const state: GameState = {
    id: `g_${crypto.randomUUID()}`,
    roomCode: opts.roomCode,
    tierId: tier.id,
    entry: freeTable ? 0 : tier.entry,
    // Only human entries go into the prize pool. Bots play for fun and never mint chips.
    pot: freeTable ? 0 : tier.entry * Math.max(1, opts.humanIds.length),
    players: ordered,
    turnColor: ordered[0].color,
    phase: 'roll',
    dice: null,
    rollSeq: 0,
    legalMoves: [],
    // No turn clock runs until the seed ceremony ends and roll 1 is open.
    turnDeadline: 0,
    consecutiveSixes: 0,
    message: null,
    winnerId: null,
    quick: opts.quick,
    private: isPrivate,
    mode: normalizeMode(opts.mode),
    ...(isSolo ? { solo: true, soloPrize: Math.max(0, opts.soloPrize ?? 0) } : {}),
    ...(isLocal ? { local: true } : {}),
    fair: {
      algorithm: FAIR_ALGORITHM,
      serverSeedHash: sha256Hex(serverSeed),
      clientSeed: null,
      playerSeeds: 0,
      rollCount: 0
    },
    createdAt: Date.now()
  };
  return {
    state,
    humanIds: [...opts.humanIds],
    chat: [],
    fair: {
      serverSeed,
      serverSeedHash: state.fair.serverSeedHash,
      clientSeed: null,
      contributions: new Map(),
      playerSeeds: 0,
      rolls: []
    },
    turnTimer: null,
    botTimer: null,
    passTimer: null,
    cleanupTimer: null,
    seedTimer: null,
    seedReady: false,
    pendingRollBy: null,
    offlineTimers: new Map(),
    offlineSince: new Map(),
    epoch: 0,
    prizeEligible: Boolean(opts.prizeEligible),
    pushTimer: null,
    pushFor: null
  };
}

function attachHumansToGame(game: GameRuntime): void {
  const room = gameRoom(game.state.id);
  for (const playerId of game.humanIds) {
    profileGames.set(playerId, game.state.id);
    const sockets = profileSockets.get(playerId);
    if (!sockets) continue;
    for (const socketId of sockets) {
      const sock = io.sockets.sockets.get(socketId);
      if (sock) sock.join(room);
    }
  }
}

function emitGameStart(game: GameRuntime): void {
  game.state.serverNow = Date.now();
  const payload = { state: game.state, chat: game.chat };
  for (const playerId of game.humanIds) {
    const sockets = profileSockets.get(playerId);
    if (!sockets) continue;
    for (const socketId of sockets) {
      io.to(socketId).emit('game:start', payload);
    }
  }
}

function persistGame(game: GameRuntime): void {
  if (game.state.phase === 'finished' || !games.has(game.state.id)) {
    deleteLiveGame(game.state.id);
    return;
  }
  const snapshot: PersistedGame = {
    state: game.state,
    humanIds: game.humanIds,
    chat: game.chat,
    prizeEligible: game.prizeEligible,
    fair: {
      serverSeed: game.fair.serverSeed,
      serverSeedHash: game.fair.serverSeedHash,
      clientSeed: game.fair.clientSeed,
      contributions: [...game.fair.contributions.entries()],
      playerSeeds: game.fair.playerSeeds,
      rolls: game.fair.rolls
    },
    offlineSince: [...game.offlineSince.entries()],
    seedReady: game.seedReady,
    updatedAt: Date.now()
  };
  try {
    saveLiveGame(game.state.id, snapshot);
  } catch (error) {
    console.error('Could not save live game snapshot.', game.state.id, error);
  }
}

function launchGame(game: GameRuntime): void {
  games.set(game.state.id, game);
  attachHumansToGame(game);
  emitGameStart(game);
  persistGame(game);
  startSeedGate(game);
}

/** Hold roll 1 briefly so every human device can add its seed first. */
function startSeedGate(game: GameRuntime): void {
  if (game.seedReady) {
    scheduleTurn(game);
    return;
  }
  if (allHumanSeedsIn(game)) {
    finishSeedGate(game);
    return;
  }
  if (game.seedTimer) clearTimeout(game.seedTimer);
  game.seedTimer = setTimeout(() => finishSeedGate(game), SEED_WAIT_MS);
  game.seedTimer.unref?.();
}

function allHumanSeedsIn(game: GameRuntime): boolean {
  return game.humanIds.length > 0 && game.humanIds.every((id) => game.fair.contributions.has(id));
}

function finishSeedGate(game: GameRuntime): void {
  if (game.seedReady || game.state.phase === 'finished') return;
  if (game.seedTimer) {
    clearTimeout(game.seedTimer);
    game.seedTimer = null;
  }
  lockFairClientSeed(game);
  game.seedReady = true;
  game.state.turnDeadline = turnDeadlineIn(game, TURN_WAIT_MS);
  persistGame(game);
  emitState(game);
  scheduleTurn(game);
  const pending = game.pendingRollBy;
  game.pendingRollBy = null;
  const pendingSeat = currentPlayer(game);
  const pendingCanRoll = Boolean(
    pending &&
      (pendingSeat?.id === pending ||
        (game.state.local && !pendingSeat?.isBot && game.humanIds.includes(pending)))
  );
  if (pending && pendingCanRoll && game.state.phase === 'roll') {
    performRoll(game);
  }
}

function emitState(game: GameRuntime): void {
  game.state.serverNow = Date.now();
  persistGame(game);
  io.to(gameRoom(game.state.id)).emit('game:state', game.state);
}

function clearOfflineTimer(game: GameRuntime, profileId: string): void {
  const timer = game.offlineTimers.get(profileId);
  if (timer) clearTimeout(timer);
  game.offlineTimers.delete(profileId);
  game.offlineSince.delete(profileId);
}

function clearGameTimers(game: GameRuntime): void {
  game.epoch += 1;
  if (game.turnTimer) clearTimeout(game.turnTimer);
  if (game.botTimer) clearTimeout(game.botTimer);
  if (game.passTimer) clearTimeout(game.passTimer);
  if (game.seedTimer) clearTimeout(game.seedTimer);
  if (game.pushTimer) clearTimeout(game.pushTimer);
  for (const timer of game.offlineTimers.values()) clearTimeout(timer);
  game.turnTimer = null;
  game.botTimer = null;
  game.passTimer = null;
  game.seedTimer = null;
  game.pushTimer = null;
  game.pushFor = null;
  game.offlineTimers.clear();
  game.offlineSince.clear();
}

// Bots think at a natural pace. BOT_PACE lets local test runs speed that up
// without changing the 10-second human turn clock.
const BOT_PACE = Math.min(1, Math.max(0.02, Number(process.env.BOT_PACE) || 1));
// The short pause before an automatic pass. Override only for automated tests.
const NO_MOVES_WAIT_MS = Math.max(5, Number(process.env.NO_MOVES_WAIT_MS) || NO_MOVES_MS);
// The human turn clock. Override only for automated tests.
const TURN_WAIT_MS = Math.max(20, Number(process.env.TURN_WAIT_MS) || TURN_SECONDS * 1000);
// Hold a finished move on screen briefly before the next player can roll.
const PASS_DELAY_MS = Math.max(0, Number(process.env.TURN_PASS_MS ?? 1000));
// Wait this long before a phone reminder for an offline player whose turn it is.
const TURN_PUSH_DELAY_MS = Math.max(0, Number(process.env.TURN_PUSH_DELAY_MS ?? 4000));

/** Pass and play and solo games with one human have no turn clock; every other game uses the deadline. */
function turnDeadlineIn(game: GameRuntime, ms: number): number {
  return noTurnClock(game.state) ? 0 : Date.now() + ms;
}

/** Reminds an offline player on their phone that the table is waiting on their turn. */
function scheduleTurnPush(game: GameRuntime, profileId: string): void {
  if (!VAPID || game.pushTimer) return;
  game.pushFor = profileId;
  game.pushTimer = setTimeout(() => {
    game.pushTimer = null;
    if (game.pushFor !== profileId) return;
    game.pushFor = null;
    if (game.state.phase === 'finished' || game.state.local) return;
    const player = currentPlayer(game);
    if (!player || player.id !== profileId || player.isBot || player.connected) return;
    const sockets = profileSockets.get(profileId);
    if (sockets && sockets.size > 0) return;
    sendPushToProfileSafe(profileId, {
      title: 'Ludo Lotus',
      body: pushMessage(profilePushLanguage(profileId), 'turn'),
      url: '/',
      tag: `turn-${game.state.id}`
    });
  }, TURN_PUSH_DELAY_MS);
  game.pushTimer.unref?.();
}

function scheduleTurn(game: GameRuntime): void {
  if (game.state.phase === 'finished' || !game.seedReady || game.passTimer) return;
  if (game.turnTimer) clearTimeout(game.turnTimer);
  if (game.botTimer) clearTimeout(game.botTimer);
  // A phone reminder armed for the previous player is stale once a new turn starts.
  if (game.pushTimer) clearTimeout(game.pushTimer);
  game.turnTimer = null;
  game.botTimer = null;
  game.pushTimer = null;
  game.pushFor = null;
  const epoch = (game.epoch += 1);
  const local = Boolean(game.state.local);
  const untimed = noTurnClock(game.state);
  const player = currentPlayer(game);

  // Pass and play and a table with one human and only bots wait for the human:
  // no turn clock. A roll with no legal move still passes on by itself.
  if (untimed) {
    if (game.state.phase === 'no-moves') {
      game.botTimer = setTimeout(() => {
        if (game.epoch === epoch) passTurn(game);
      }, NO_MOVES_WAIT_MS);
    }
  } else {
    const delay = Math.max(0, game.state.turnDeadline - Date.now());
    game.turnTimer = setTimeout(() => {
      if (game.epoch === epoch) onTurnTimeout(game);
    }, delay + 20);
  }

  // Bots (and disconnected humans outside pass and play) play automatically.
  // After a roll, wait past the dice rattle so every player can read the number
  // before the bot moves or passes.
  if (player && (player.isBot || (!local && !player.connected))) {
    const botDelay =
      (game.state.phase === 'roll'
        ? 950 + Math.random() * 350
        : 2200 + Math.random() * 400) * BOT_PACE;
    game.botTimer = setTimeout(() => {
      if (game.epoch === epoch) botAct(game);
    }, botDelay);
  }

  // A player who is offline when their turn starts gets one phone reminder.
  if (!local && !game.state.private && player && !player.isBot && !player.connected) {
    scheduleTurnPush(game, player.id);
  }
}

// Safety net: a live, seeded game always has its turn clock or a hand-over
// timer armed. If a table is ever left without one, or a clock runs well past
// its deadline, re-arm it and say so in the log so no turn can sit still.
setInterval(() => {
  const now = Date.now();
  for (const game of games.values()) {
    const state = game.state;
    if (!games.has(state.id) || state.phase === 'finished' || !game.seedReady) continue;
    // Pass and play and solo games with one human have no clock to re-arm.
    if (noTurnClock(state)) continue;
    const stuck =
      !game.turnTimer && !game.passTimer && !game.seedTimer
        ? 'no timer'
        : !game.passTimer && state.turnDeadline > 0 && now - state.turnDeadline > 2500
          ? 'overdue'
          : '';
    if (!stuck) continue;
    logEvent('game.timer.rearmed', {
      gameId: state.id,
      phase: state.phase,
      turn: state.turnColor,
      why: stuck
    });
    scheduleTurn(game);
  }
}, 5000).unref?.();

/** Send a table chat line to each socket in the game room, except players who blocked the sender. */
function emitGameChat(game: GameRuntime, message: ChatMessage): void {
  const socketsInRoom = io.sockets.adapter.rooms.get(gameRoom(game.state.id));
  if (!socketsInRoom) return;
  for (const socketId of socketsInRoom) {
    const sock = io.sockets.sockets.get(socketId);
    if (!sock) continue;
    const viewerId = sock.data.profileId as string | undefined;
    if (!viewerId) continue;
    if (message.playerId !== 'system' && viewerId !== message.playerId) {
      const viewer = getRecord(viewerId);
      if (viewer?.blockedIds?.includes(message.playerId)) continue;
    }
    sock.emit('game:chat', message);
  }
}

function addSystemMessage(game: GameRuntime, player: GamePlayer, text: string): void {
  const message: ChatMessage = {
    id: `sys_${crypto.randomUUID()}`,
    playerId: 'system',
    name: 'Table',
    color: player.color,
    avatarId: player.avatarId,
    text,
    kind: 'system',
    ts: Date.now()
  };
  game.chat.push(message);
  if (game.chat.length > 100) game.chat.shift();
  persistGame(game);
  emitGameChat(game, message);
}

function onTurnTimeout(game: GameRuntime): void {
  const state = game.state;
  if (!games.has(state.id) || state.phase === 'finished') return;
  const player = currentPlayer(game);
  if (!player) return;
  // A table without a turn clock never times a human out.
  if (noTurnClock(state)) return;

  // One turn clock covers the whole turn: roll if needed, then play the best move.
  const autoPlay = () => {
    const phaseNow = (): 'roll' | 'move' | 'no-moves' | 'finished' => state.phase;
    if (phaseNow() === 'roll') {
      performRoll(game);
      if (phaseNow() !== 'move') return;
    }
    if (phaseNow() === 'move') {
      const move = pickBestMove(state.legalMoves);
      if (move) performMove(game, move.tokenIndex);
      else passTurn(game);
    } else if (phaseNow() === 'no-moves') {
      passTurn(game);
    }
  };

  // Bots, disconnected seats and no-move passes never use a timeout.
  if (player.isBot || !player.connected || state.phase === 'no-moves') {
    autoPlay();
    return;
  }

  player.timeouts = (player.timeouts ?? 0) + 1;
  if (player.timeouts > MAX_TIMEOUTS) {
    removeHumanFromGame(game, player.id, 'timeouts');
    return;
  }

  addSystemMessage(
    game,
    player,
    `${player.name} timed out (${player.timeouts}/${MAX_TIMEOUTS}).${
      player.timeouts === MAX_TIMEOUTS ? ' Next timeout removes them.' : ''
    }`
  );
  autoPlay();
}

/** Acts for bots and for humans who are offline (their seat is held for a while). */
function botAct(game: GameRuntime): void {
  const state = game.state;
  if (!games.has(state.id) || state.phase === 'finished') return;
  const player = currentPlayer(game);
  if (!player || (!player.isBot && player.connected)) return;
  if (state.phase === 'roll') {
    performRoll(game);
  } else if (state.phase === 'move') {
    const move = pickBestMove(state.legalMoves);
    if (move) performMove(game, move.tokenIndex);
  } else if (state.phase === 'no-moves') {
    passTurn(game);
  }
}

function performRoll(game: GameRuntime): void {
  const state = game.state;
  if (state.phase !== 'roll' || !game.seedReady) return;
  const player = currentPlayer(game);
  if (!player) return;

  // Every roll is derived only from the committed server seed, the public
  // client seed, the game ID and the roll number. Board state is not an input.
  lockFairClientSeed(game);
  state.rollSeq += 1;
  const die = fairDieFromSeeds(
    game.fair.serverSeed,
    state.id,
    state.rollSeq,
    game.fair.clientSeed as string
  );
  game.fair.rolls.push(die);
  state.fair.clientSeed = game.fair.clientSeed;
  state.fair.playerSeeds = game.fair.playerSeeds;
  state.fair.rollCount = game.fair.rolls.length;
  state.dice = die;

  if (die === 6) state.consecutiveSixes += 1;
  else state.consecutiveSixes = 0;

  if (state.consecutiveSixes >= 3) {
    state.phase = 'no-moves';
    state.legalMoves = [];
    state.turnDeadline = turnDeadlineIn(game, NO_MOVES_WAIT_MS);
    state.message = 'Three 6s in a row — the turn passes.';
    emitState(game);
    scheduleTurn(game);
    return;
  }

  const moves = legalMovesFor(player, state.players, die);
  if (moves.length) {
    state.phase = 'move';
    state.legalMoves = moves;
    state.turnDeadline = turnDeadlineIn(game, TURN_WAIT_MS);
    state.message = die === 6 ? 'A six! Pick a token to move.' : null;
  } else {
    state.phase = 'no-moves';
    state.legalMoves = [];
    state.turnDeadline = turnDeadlineIn(game, NO_MOVES_WAIT_MS);
    state.message = die === 6 ? 'Rolled a 6 — no token can move.' : 'No token can move.';
  }
  emitState(game);
  scheduleTurn(game);
}

function performMove(game: GameRuntime, tokenIndex: number): void {
  const state = game.state;
  if (state.phase !== 'move') return;
  const player = currentPlayer(game);
  if (!player) return;
  const move = state.legalMoves.find((m) => m.tokenIndex === tokenIndex);
  if (!move) return;

  const die = state.dice ?? 0;
  const captureCount = move.captures.length;
  const mode = gameMode(state);
  applyMove(state.players, player.color, move, mode);

  if (mode === 'killer') {
    for (const capture of move.captures) {
      const victim = state.players.find((p) => p.color === capture.color);
      if (victim && allResolved(victim)) {
        addSystemMessage(game, victim, `${victim.name} is out of counters.`);
      }
    }
    if (allResolved(player)) {
      if (state.players.every((p) => allResolved(p))) {
        finishGame(game);
        return;
      }
      addSystemMessage(game, player, `${player.name} has no counters left on the board.`);
      passTurn(game);
      return;
    }
  } else if (allFinished(player)) {
    playerFinished(game, player);
    return;
  }

  const extraTurn = die === 6 || captureCount > 0 || move.finishes;
  if (extraTurn) {
    if (die !== 6) state.consecutiveSixes = 0;
    state.phase = 'roll';
    state.legalMoves = [];
    state.turnDeadline = turnDeadlineIn(game, TURN_WAIT_MS);
    state.message = move.finishes
      ? 'Token home! Roll again.'
      : captureCount > 0
        ? 'Capture! Roll again.'
        : 'A six! Roll again.';
    emitState(game);
    scheduleTurn(game);
    return;
  }

  passTurn(game);
}

function passTurn(game: GameRuntime, message = 'Turn over — next player up.'): void {
  const state = game.state;
  if (state.phase === 'finished') return;
  // A no-move roll already sat on the table. A played move gets a short hold so
  // every player sees the roll and sees the token land before the turn moves.
  const delay = state.phase === 'no-moves' ? 0 : PASS_DELAY_MS;

  game.epoch += 1;
  if (game.turnTimer) clearTimeout(game.turnTimer);
  if (game.botTimer) clearTimeout(game.botTimer);
  if (game.passTimer) clearTimeout(game.passTimer);
  game.turnTimer = null;
  game.botTimer = null;
  game.passTimer = null;

  const handOver = () => {
    if (state.phase === 'finished' || !games.has(state.id)) return;
    state.turnColor = nextColor(state.players, state.turnColor, gameMode(state));
    state.phase = 'roll';
    state.dice = null;
    state.legalMoves = [];
    state.consecutiveSixes = 0;
    state.message = null;
    state.turnDeadline = turnDeadlineIn(game, TURN_WAIT_MS);
    emitState(game);
    scheduleTurn(game);
  };

  if (delay <= 0) {
    handOver();
    return;
  }

  state.legalMoves = [];
  state.message = message;
  // No clock runs during the hand-over. handOver() starts the next player's
  // timer only when they can roll.
  state.turnDeadline = 0;
  emitState(game);
  game.passTimer = setTimeout(() => {
    game.passTimer = null;
    handOver();
  }, delay);
  game.passTimer.unref?.();
}

/**
 * A player brought all four tokens home. The first one takes first place and
 * the prize pool; the game plays on until a second player finishes (second place),
 * unless only one player or no human is left in the race.
 */
function playerFinished(game: GameRuntime, player: GamePlayer): void {
  const state = game.state;
  const firstPlace = !state.winnerId;
  if (firstPlace) state.winnerId = player.id;
  const racing = state.players.filter((p) => !allFinished(p));
  const humansRacing = racing.filter((p) => !p.isBot);
  if (!firstPlace || racing.length <= 1 || humansRacing.length === 0) {
    finishGame(game);
    return;
  }
  addSystemMessage(game, player, `${player.name} finished first! The game plays on for second place.`);
  passTurn(game, `${player.name} finished first — play on for second place.`);
}

function finishGame(game: GameRuntime): void {
  const state = game.state;
  if (state.phase === 'finished') return;

  const mode = gameMode(state);
  let ordered: GamePlayer[];
  if (mode === 'killer') {
    // Killer is over when every counter is home or removed. Most counters home
    // wins; most jumps breaks a tie, then fewest lost, progress and seat order.
    ordered = killerRanking(state.players);
    state.winnerId = ordered[0]?.id ?? null;
  } else {
    ordered = [...state.players].sort((a, b) => {
      if (a.id === state.winnerId) return -1;
      if (b.id === state.winnerId) return 1;
      const byFinished = finishedCount(b) - finishedCount(a);
      if (byFinished !== 0) return byFinished;
      return progressScore(b) - progressScore(a);
    });
  }
  const first = state.players.find((p) => p.id === state.winnerId) ?? null;
  state.phase = 'finished';
  state.legalMoves = [];
  state.turnDeadline = 0;
  state.message = first
    ? mode === 'killer'
      ? `${first.name} wins with ${finishedCount(first)} counters home!`
      : `${first.name} takes first place!`
    : 'Game over.';
  clearGameTimers(game);
  lockFairClientSeed(game);

  const tier = getTier(state.tierId);

  const standings: Standing[] = ordered.map((p, index) => ({
    playerId: p.id,
    name: p.name,
    color: p.color,
    avatarId: p.avatarId,
    isBot: p.isBot,
    finished: finishedCount(p),
    progress: progressScore(p),
    jumps: p.captured,
    removed: removedCount(p),
    placement: index + 1,
    won: p.id === state.winnerId
  }));

  // Second place gets the entry fee back out of the prize pool. Bots, solo games and private rooms get nothing.
  const secondStanding = standings.find((s) => s.placement === 2);
  const second = secondStanding ? state.players.find((p) => p.id === secondStanding.playerId) : undefined;
  const secondRefund = !state.private && !state.solo && second && !second.isBot ? state.entry : 0;

  const rewards: Record<string, EndReward> = {};
  const changedHumans: string[] = [];

  for (const p of state.players) {
    const standing = standings.find((s) => s.playerId === p.id)!;
    const won = p.id === state.winnerId;

    if (p.isBot) {
      rewards[p.id] = {
        playerId: p.id,
        won,
        placement: standing.placement,
        chipsDelta: 0,
        xpGained: 0,
        levelBefore: p.level,
        levelAfter: p.level,
        levelUpChips: 0,
        refund: 0
      };
      continue;
    }

    const record = getRecord(p.id);
    if (!record) {
      rewards[p.id] = {
        playerId: p.id,
        won,
        placement: standing.placement,
        chipsDelta: 0,
        xpGained: 0,
        levelBefore: p.level,
        levelAfter: p.level,
        levelUpChips: 0,
        refund: 0
      };
      continue;
    }

    if (state.private) {
      // Private rooms are for fun only: no chips, no XP, no level-up bonus, no stats.
      rewards[p.id] = {
        playerId: p.id,
        won,
        placement: standing.placement,
        chipsDelta: 0,
        xpGained: 0,
        levelBefore: record.level,
        levelAfter: record.level,
        levelUpChips: 0,
        refund: 0
      };
      changedHumans.push(p.id);
      continue;
    }

    if (state.solo) {
      // Solo games against bots are free. First place pays the daily chip prize
      // while the prize is open; the first win of the day takes it.
      // Solo play has a flat XP reward: table XP bonuses belong to paid tables.
      const levelBefore = record.level;
      const xpGained = won ? 150 : 40;
      let chipsDelta = 0;
      if (won) {
        record.stats.wins += 1;
        record.stats.streak += 1;
        record.stats.bestStreak = Math.max(record.stats.bestStreak, record.stats.streak);
        if (game.prizeEligible && state.soloPrize && state.soloPrize > 0 && grantBotPrize(record.daily)) {
          record.chips += state.soloPrize;
          record.stats.chipsWon += state.soloPrize;
          chipsDelta = state.soloPrize;
        }
      } else {
        record.stats.streak = 0;
      }
      record.stats.games += 1;
      record.stats.captured += p.captured;
      record.xp += xpGained;
      record.level = levelFromXp(record.xp);
      const levelUpBonus = levelUpChipsBetween(levelBefore, record.level);
      record.chips += levelUpBonus;
      rewards[p.id] = {
        playerId: p.id,
        won,
        placement: standing.placement,
        chipsDelta,
        xpGained,
        levelBefore,
        levelAfter: record.level,
        levelUpChips: levelUpBonus,
        refund: 0
      };
      changedHumans.push(p.id);
      continue;
    }

    const levelBefore = record.level;
    const xpGained = (won ? 150 : 40) + (tier?.xpBonus ?? 0);
    let chipsDelta = -state.entry;
    let refund = 0;

    if (won) {
      // The winner takes the prize pool minus the entry fee paid back to second place.
      const prize = Math.max(0, state.pot - secondRefund);
      record.chips += prize;
      record.stats.wins += 1;
      record.stats.chipsWon += prize;
      record.stats.streak += 1;
      record.stats.bestStreak = Math.max(record.stats.bestStreak, record.stats.streak);
      chipsDelta = prize - state.entry;
    } else if (standing.placement === 2 && secondRefund > 0) {
      // Second place gets the buy-in back.
      record.chips += secondRefund;
      record.stats.streak = 0;
      refund = secondRefund;
      chipsDelta = secondRefund - state.entry;
    } else {
      record.stats.streak = 0;
    }
    record.stats.games += 1;
    record.stats.captured += p.captured;
    record.xp += xpGained;
    record.level = levelFromXp(record.xp);
    const levelUpBonus = levelUpChipsBetween(levelBefore, record.level);
    record.chips += levelUpBonus;
    // Each finished paid game earns one ad credit for chip adverts, up to two a day:
    // the first claim each UTC day is free, and claims two and three need one credit each.
    grantAdCredit(record.daily);

    rewards[p.id] = {
      playerId: p.id,
      won,
      placement: standing.placement,
      chipsDelta,
      xpGained,
      levelBefore,
      levelAfter: record.level,
      levelUpChips: levelUpBonus,
      refund
    };
    changedHumans.push(p.id);
  }

  if (changedHumans.length) {
    const fairBase: Omit<FairGameRecord, 'won'> = {
      id: state.id,
      tierId: state.tierId,
      finishedAt: Date.now(),
      playerCount: state.players.length,
      algorithm: FAIR_ALGORITHM,
      serverSeed: game.fair.serverSeed,
      serverSeedHash: game.fair.serverSeedHash,
      clientSeed: game.fair.clientSeed as string,
      playerSeeds: game.fair.playerSeeds,
      rolls: [...game.fair.rolls]
    };
    transaction(() => {
      for (const profileId of changedHumans) {
        const record = getRecord(profileId);
        if (!record) continue;
        const won = rewards[profileId]?.won ?? false;
        record.fairGames = [{ ...fairBase, won }, ...(record.fairGames ?? [])].slice(0, 12);
        saveRecord(record);
      }
      deleteLiveGame(state.id);
    });
  } else {
    deleteLiveGame(state.id);
  }

  for (const profileId of game.humanIds) {
    // A player who left with first place early may already sit at a new table.
    if (profileGames.get(profileId) === state.id) profileGames.delete(profileId);
    pendingNotices.delete(profileId);
  }
  for (const profileId of changedHumans) sendProfile(profileId);
  logEvent('game.finish', { gameId: state.id, winnerId: state.winnerId, humans: changedHumans.length });

  state.serverNow = Date.now();
  const payload: GameEndPayload = { state, standings, rewards };
  io.to(gameRoom(state.id)).emit('game:end', payload);

  game.cleanupTimer = setTimeout(() => {
    const current = games.get(state.id);
    if (current === game) games.delete(state.id);
    rematchRooms.delete(state.id);
  }, 2 * 60 * 1000);
}

function removeHumanFromGame(
  game: GameRuntime,
  profileId: string,
  reason: 'forfeit' | 'timeouts' | 'disconnected',
  sourceSocketId?: string
): void {
  const state = game.state;
  const player = state.players.find((p) => p.id === profileId && !p.isBot);
  if (!player) return;

  // A seat that already finished has no turns left. Never replace it with a bot
  // or count it as a loss: the seat stays for the final payout.
  if (playerIsDone(state, player)) {
    clearOfflineTimer(game, profileId);
    player.connected = false;
    if (profileGames.get(profileId) === state.id) profileGames.delete(profileId);
    if (reason === 'forfeit' && sourceSocketId) {
      io.sockets.sockets.get(sourceSocketId)?.leave(gameRoom(state.id));
    }
    addSystemMessage(
      game,
      player,
      gameMode(state) === 'killer'
        ? `${player.name} left the table with no counters on the board.`
        : `${player.name} left the table with first place.`
    );
    emitState(game);
    return;
  }

  clearOfflineTimer(game, profileId);
  const oldName = player.name;
  player.isBot = true;
  // Give the bot a fresh id so it cannot expose or collide with the real profile.
  player.id = newBotId();
  player.connected = true;
  player.name = `${oldName} (bot)`;
  game.humanIds = game.humanIds.filter((id) => id !== profileId);
  profileGames.delete(profileId);

  // Settle the abandoned seat: one loss, no XP, and the entry stays in the prize pool.
  // Private rooms are casual: no stats change and no chips are lost.
  const isPrivateGame = state.private;
  lockFairClientSeed(game);
  try {
    transaction(() => {
      const record = getRecord(profileId);
      if (record) {
        if (!isPrivateGame) {
          record.stats.games += 1;
          record.stats.streak = 0;
          record.stats.captured += player.captured;
        }
        const fairRecord: FairGameRecord = {
          id: state.id,
          tierId: state.tierId,
          finishedAt: Date.now(),
          playerCount: state.players.length,
          won: false,
          algorithm: FAIR_ALGORITHM,
          serverSeed: game.fair.serverSeed,
          serverSeedHash: game.fair.serverSeedHash,
          clientSeed: game.fair.clientSeed as string,
          playerSeeds: game.fair.playerSeeds,
          rolls: [...game.fair.rolls]
        };
        record.fairGames = [fairRecord, ...(record.fairGames ?? [])].slice(0, 12);
        saveRecord(record);
      }
      persistGame(game);
    });
  } catch (error) {
    console.error('Could not settle abandoned player record.', profileId, error);
  }
  if (getRecord(profileId)) sendProfile(profileId);

  const entryNote = isPrivateGame || state.solo ? '' : ' Your entry stayed in the prize pool.';
  const notice: GameRemovedPayload = {
    reason,
    gameId: state.id,
    message:
      reason === 'timeouts'
        ? `You timed out ${MAX_TIMEOUTS + 1} times and a bot took over your seat.${entryNote}`
        : reason === 'disconnected'
          ? `You were offline too long and a bot took over your seat.${entryNote}`
          : `You left the game. A bot took over your seat.${entryNote}`
  };

  const sockets = profileSockets.get(profileId);
  const hasSockets = Boolean(sockets && sockets.size > 0);
  if (reason !== 'forfeit' && !hasSockets) pendingNotices.set(profileId, notice);
  if (sockets) {
    for (const socketId of sockets) {
      const sock = io.sockets.sockets.get(socketId);
      if (!sock) continue;
      if (reason !== 'forfeit' || sock.id !== sourceSocketId) sock.emit('game:removed', notice);
      sock.leave(gameRoom(state.id));
    }
  }

  if (game.humanIds.length === 0) {
    clearGameTimers(game);
    if (game.cleanupTimer) clearTimeout(game.cleanupTimer);
    deleteLiveGame(state.id);
    games.delete(state.id);
    logEvent('game.abandoned', { gameId: state.id, reason });
    return;
  }

  // If the removed player's clock had just run out, give the bot a fresh clock.
  if (state.turnColor === player.color && state.phase !== 'no-moves') {
    state.turnDeadline = turnDeadlineIn(game, TURN_WAIT_MS);
  }

  emitState(game);
  addSystemMessage(
    game,
    player,
    reason === 'timeouts'
      ? `${oldName} was removed after ${MAX_TIMEOUTS + 1} timeouts. A bot takes over.`
      : reason === 'disconnected'
        ? `${oldName} stayed offline. A bot takes over their seat.`
        : `${oldName} left. A bot takes over.`
  );
  // With first place set and no human left racing for it, second place is settled now.
  if (state.winnerId && state.players.every((p) => p.isBot || allFinished(p))) {
    finishGame(game);
    return;
  }
  scheduleTurn(game);
}

/** Closes a pass-and-play game with no payout and returns the owner to the lobby. */
function abandonLocalGame(game: GameRuntime, profileId: string, reason: 'forfeit' | 'disconnected'): void {
  const state = game.state;
  clearGameTimers(game);
  if (game.cleanupTimer) clearTimeout(game.cleanupTimer);
  if (profileGames.get(profileId) === state.id) profileGames.delete(profileId);
  pendingNotices.delete(profileId);
  deleteLiveGame(state.id);
  games.delete(state.id);
  const notice: GameRemovedPayload = {
    reason,
    gameId: state.id,
    message: reason === 'forfeit' ? 'You left the game.' : 'The pass and play game was closed.'
  };
  const sockets = profileSockets.get(profileId);
  if (sockets) {
    for (const socketId of sockets) io.to(socketId).emit('game:removed', notice);
  }
  logEvent('game.local.close', { gameId: state.id, reason });
}

/** Marks a human seat offline and replaces it with a bot after the reconnect grace period. */
function markPlayerOffline(game: GameRuntime, profileId: string): void {
  const player = game.state.players.find((p) => p.id === profileId && !p.isBot);
  if (!player || !game.humanIds.includes(profileId)) return;
  if (player.connected === false && game.offlineTimers.has(profileId)) return;
  player.connected = false;
  const now = Date.now();
  game.offlineSince.set(profileId, now);
  // The seat has no turns left to cover: no bot takeover.
  if (playerIsDone(game.state, player)) {
    emitState(game);
    return;
  }
  const existing = game.offlineTimers.get(profileId);
  if (existing) clearTimeout(existing);
  const graceSeconds = Math.round(DISCONNECT_GRACE_MS / 1000);
  const timer = setTimeout(() => {
    const current = games.get(game.state.id);
    if (current !== game) return;
    if (game.state.phase === 'finished') return;
    const still = game.state.players.find((p) => p.id === profileId && !p.isBot);
    if (!still || still.connected) return;
    logEvent('player.replace.bot', { gameId: game.state.id, profileId, reason: 'disconnected' });
    removeHumanFromGame(game, profileId, 'disconnected');
  }, DISCONNECT_GRACE_MS);
  timer.unref?.();
  game.offlineTimers.set(profileId, timer);
  logEvent('game.seat.offline', {
    gameId: game.state.id,
    profileId,
    phase: game.state.phase,
    turn: game.state.turnColor,
    myTurn: game.state.turnColor === player.color,
    clockLeftMs: Math.max(0, game.state.turnDeadline - now)
  });
  addSystemMessage(game, player, `${player.name} disconnected. Their seat is held for ${graceSeconds}s so they can rejoin.`);
  emitState(game);
  scheduleTurn(game);
}

/** Returns a reconnecting human to their seat if the grace period has not ended. */
function markPlayerOnline(game: GameRuntime, profileId: string): boolean {
  const player = game.state.players.find((p) => p.id === profileId && !p.isBot);
  if (!player || !game.humanIds.includes(profileId)) return false;
  const wasOffline = !player.connected;
  const offlineAt = game.offlineSince.get(profileId);
  clearOfflineTimer(game, profileId);
  player.connected = true;
  if (wasOffline) {
    logEvent('game.seat.online', {
      gameId: game.state.id,
      profileId,
      phase: game.state.phase,
      turn: game.state.turnColor,
      offlineMs: offlineAt ? Date.now() - offlineAt : 0
    });
    addSystemMessage(game, player, `${player.name} is back at the table.`);
    if (
      currentPlayer(game)?.id === profileId &&
      game.state.phase !== 'no-moves' &&
      game.state.phase !== 'finished' &&
      !game.passTimer
    ) {
      game.state.turnDeadline = turnDeadlineIn(game, TURN_WAIT_MS);
    }
    emitState(game);
    scheduleTurn(game);
  }
  return true;
}

function newBotId(): string {
  return `bot_${crypto.randomUUID().slice(0, 8)}`;
}

function humanSeat(record: ProfileRecord, color: PlayerColor, connected = true): RoomSeat {
  return {
    id: record.id,
    name: record.name,
    avatarId: record.equipped.avatar,
    level: record.level,
    color,
    isBot: false,
    connected
  };
}

function botRoomSeat(player: GamePlayer): RoomSeat {
  return {
    id: player.id,
    name: player.name.replace(/ \(bot\)$/, ''),
    avatarId: player.avatarId,
    level: player.level,
    color: player.color,
    isBot: true,
    connected: true
  };
}

function openRoom(
  hostId: string,
  tierId: string,
  players: RoomSeat[],
  sockets: Map<string, string>,
  mode: GameMode = 'classic'
): RoomRuntime {
  const code = generateRoomCode();
  const room: RoomRuntime = {
    state: {
      code,
      hostId,
      tierId,
      entry: 0,
      players,
      maxPlayers: 4,
      fillBots: false,
      mode: normalizeMode(mode),
      createdAt: Date.now()
    },
    sockets,
    timer: null,
    reserveTimers: new Map()
  };
  room.timer = setTimeout(() => {
    if (rooms.get(code) === room) closeRoom(room, 'The room expired after 30 minutes of waiting.');
  }, 30 * 60 * 1000);
  room.timer.unref?.();
  rooms.set(code, room);
  return room;
}

function takeSeatColor(seats: RoomSeat[]): PlayerColor | null {
  const used = new Set(seats.map((s) => s.color));
  return ROOM_SEAT_COLORS.find((color) => !used.has(color)) ?? null;
}

function generateRoomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 40; attempt += 1) {
    let code = '';
    for (let i = 0; i < 5; i += 1) code += alphabet[crypto.randomInt(0, alphabet.length)];
    if (!rooms.has(code)) return code;
  }
  // Same five-character shape as the join form expects. The room limit is far
  // below 9,000, so this loop always finds a free code.
  for (let n = 0; n < 9000; n += 1) {
    const code = `R${1000 + ((crypto.randomInt(0, 9000) + n) % 9000)}`;
    if (!rooms.has(code)) return code;
  }
  return `R${crypto.randomInt(1000, 10000)}`;
}

function persistRoom(room: RoomRuntime): void {
  if (!rooms.has(room.state.code)) {
    deleteLiveRoom(room.state.code);
    return;
  }
  const snapshot: PersistedRoom = {
    state: room.state,
    createdAt: room.state.createdAt,
    updatedAt: Date.now()
  };
  try {
    saveLiveRoom(room.state.code, snapshot);
  } catch (error) {
    console.error('Could not save live room snapshot.', room.state.code, error);
  }
}

function broadcastRoom(room: RoomRuntime): void {
  persistRoom(room);
  io.to(roomChannel(room.state.code)).emit('room:update', room.state);
}

function closeRoom(room: RoomRuntime, message: string): void {
  if (room.timer) clearTimeout(room.timer);
  for (const timer of room.reserveTimers.values()) clearTimeout(timer);
  room.reserveTimers.clear();
  rooms.delete(room.state.code);
  deleteLiveRoom(room.state.code);
  io.to(roomChannel(room.state.code)).emit('room:closed', { message } satisfies RoomClosedPayload);
}

function clearRoomReserve(room: RoomRuntime, profileId: string): void {
  const timer = room.reserveTimers.get(profileId);
  if (timer) clearTimeout(timer);
  room.reserveTimers.delete(profileId);
}

function removeSeatFromRoom(room: RoomRuntime, profileId: string): boolean {
  clearRoomReserve(room, profileId);
  const before = room.state.players.length;
  room.state.players = room.state.players.filter((p) => p.id !== profileId || p.isBot);
  if (room.state.players.length === before) return false;
  const humans = room.state.players.filter((p) => !p.isBot);
  if (humans.length === 0) {
    closeRoom(room, 'The room was closed.');
    return true;
  }
  if (room.state.hostId === profileId) room.state.hostId = humans[0].id;
  broadcastRoom(room);
  return true;
}

/** Hold a disconnected room seat for a while so the player can come back. */
function scheduleRoomReserve(room: RoomRuntime, profileId: string): void {
  clearRoomReserve(room, profileId);
  const code = room.state.code;
  const timer = setTimeout(() => {
    room.reserveTimers.delete(profileId);
    const current = rooms.get(code);
    if (current !== room || room.sockets.has(profileId)) return;
    const seat = room.state.players.find((p) => p.id === profileId && !p.isBot);
    if (!seat) return;
    removeSeatFromRoom(room, profileId);
  }, ROOM_RESERVE_MS);
  timer.unref?.();
  room.reserveTimers.set(profileId, timer);
}

/** Detach a socket on disconnect but keep the human seat reserved. */
function detachRoomSocket(socket: Socket): void {
  const code = socket.data.roomCode as string | undefined;
  if (!code) return;
  const room = rooms.get(code);
  const profileId = socket.data.profileId as string;
  socket.data.roomCode = undefined;
  socket.leave(roomChannel(code));
  if (!room) return;
  if (room.sockets.get(profileId) !== socket.id) return;
  room.sockets.delete(profileId);
  const seat = room.state.players.find((p) => p.id === profileId && !p.isBot);
  if (!seat) {
    broadcastRoom(room);
    return;
  }
  seat.connected = false;
  scheduleRoomReserve(room, profileId);
  broadcastRoom(room);
}

/** Explicit leave: remove the seat right away. */
function leaveRoom(socket: Socket): void {
  const code = socket.data.roomCode as string | undefined;
  if (!code) return;
  const room = rooms.get(code);
  const profileId = socket.data.profileId as string;
  socket.data.roomCode = undefined;
  socket.leave(roomChannel(code));
  if (!room) return;

  if (room.sockets.get(profileId) === socket.id) room.sockets.delete(profileId);
  if (room.sockets.has(profileId)) {
    broadcastRoom(room);
    return;
  }
  removeSeatFromRoom(room, profileId);
}

/** Remove a deleted account from any private room seat list. */
function removeProfileFromRooms(profileId: string): void {
  for (const room of [...rooms.values()]) {
    removeSeatFromRoom(room, profileId);
  }
}

/** Take a profile out of every room, across all tabs. */
function leaveRoomsForProfile(profileId: string, keepCode?: string): void {
  const sockets = profileSockets.get(profileId);
  if (sockets) {
    for (const socketId of sockets) {
      const sock = io.sockets.sockets.get(socketId);
      if (!sock) continue;
      const code = sock.data.roomCode as string | undefined;
      if (!code || code === keepCode) continue;
      sock.data.roomCode = undefined;
      sock.leave(roomChannel(code));
    }
  }
  for (const room of [...rooms.values()]) {
    if (room.state.code === keepCode) continue;
    if (room.sockets.get(profileId)) room.sockets.delete(profileId);
    removeSeatFromRoom(room, profileId);
  }
}

/** Reattach a reconnecting socket to its reserved room seat. */
function resumeRoomForSocket(socket: Socket, profileId: string): RoomState | null {
  for (const room of rooms.values()) {
    const seat = room.state.players.find((p) => p.id === profileId && !p.isBot);
    if (!seat) continue;
    const code = room.state.code;
    if (socket.data.roomCode && socket.data.roomCode !== code) leaveRoom(socket);
    clearRoomReserve(room, profileId);
    seat.connected = true;
    room.sockets.set(profileId, socket.id);
    socket.data.roomCode = code;
    socket.join(roomChannel(code));
    broadcastRoom(room);
    return room.state;
  }
  return null;
}

function isQueued(profileId: string): boolean {
  for (const queue of queues.values()) {
    if (queue.entries.some((entry) => entry.profileId === profileId)) return true;
  }
  return false;
}

const queueKey = (tierId: string, mode: GameMode) => `${tierId}:${mode}`;

/** What a waiting player needs to show the search state. */
function queueSnapshot(tierId: string, queue: QueueRuntime) {
  return {
    tierId,
    mode: queue.mode,
    players: queue.entries.length,
    /** Seats still open before the four-player table can start. */
    needed: Math.max(0, QUICK_MATCH_PLAYERS - queue.entries.length),
    fillAt: null as number | null,
    fillMs: 0,
    serverNow: Date.now()
  };
}

function broadcastQueue(tierId: string, queue: QueueRuntime): void {
  const payload = queueSnapshot(tierId, queue);
  for (const entry of queue.entries) {
    const sock = io.sockets.sockets.get(entry.socketId);
    if (sock) sock.emit('queue:update', payload);
  }
}

function removeFromQueues(profileId: string): void {
  for (const [key, queue] of [...queues.entries()]) {
    const before = queue.entries.length;
    queue.entries = queue.entries.filter((e) => e.profileId !== profileId);
    if (queue.entries.length === before) continue;
    if (queue.entries.length === 0) {
      queues.delete(key);
      continue;
    }
    broadcastQueue(queue.tierId, queue);
  }
}

function startQuickMatch(tierId: string, mode: GameMode): void {
  const key = queueKey(tierId, mode);
  const queue = queues.get(key);
  if (!queue) return;

  const tier = getTier(tierId);
  if (!tier) {
    queues.delete(key);
    return;
  }
  const valid: { entry: QueueEntry; record: ProfileRecord; socket: Socket }[] = [];
  const seenProfiles = new Set<string>();
  for (const entry of queue.entries.slice(0, QUICK_MATCH_PLAYERS)) {
    if (seenProfiles.has(entry.profileId)) continue;
    const sock = io.sockets.sockets.get(entry.socketId);
    const record = getRecord(entry.profileId);
    let error: string | null = null;
    if (!sock) error = null; // They are gone. Nothing to tell them.
    else if (!record) error = 'Your session has expired. Please reload the app.';
    else if (isSuspendedRecord(record)) error = suspensionError(record);
    else if (hasActiveGame(record.id)) error = 'You are already in a game.';
    else if (record.level < tier.minLevel) error = `Reach level ${tier.minLevel} to play at the ${tier.name}.`;
    else if (record.chips < tier.entry) error = 'Not enough chips for this table.';

    if (!sock) continue;
    if (error || !record) {
      sock.emit('queue:error', { message: error ?? 'Could not join the table.' });
      continue;
    }
    seenProfiles.add(entry.profileId);
    valid.push({ entry, record, socket: sock });
    if (valid.length >= QUICK_MATCH_PLAYERS) break;
  }

  if (valid.length < QUICK_MATCH_PLAYERS) {
    // Competitive tables need four real players. No bot ever fills a Quick Match seat:
    // players who want to face bots use the solo bot mode instead.
    queue.entries = valid.map((v) => v.entry);
    if (queue.entries.length === 0) {
      queues.delete(key);
      return;
    }
    broadcastQueue(tierId, queue);
    return;
  }

  queues.delete(key);
  // Every seat holds a real player, so the prize pool is the full four entries.
  const humans = valid.slice(0, QUICK_MATCH_PLAYERS);
  const players: GamePlayer[] = humans.map(({ record }, index) => humanPlayer(record, CLOCKWISE[index]));
  transaction(() => {
    for (const { record } of humans) {
      record.chips -= tier.entry;
      saveRecord(record);
    }
  });

  const code = `Q${crypto.randomInt(1000, 10000)}`;
  const game = makeRuntime(players, tier, {
    quick: true,
    roomCode: code,
    humanIds: humans.map((h) => h.record.id),
    mode
  });

  for (const h of humans) sendProfile(h.record.id);
  launchGame(game);
}

function startBotMatch(socket: Socket, tier: TableTier, mode: GameMode = 'classic'): { ok: boolean; error?: string } {
  const record = getRecord(socket.data.profileId as string);
  if (!record) return { ok: false, error: 'Your session has expired.' };
  const blocked = suspensionError(record);
  if (blocked) return { ok: false, error: blocked };
  if (hasActiveGame(record.id)) return { ok: false, error: 'Finish your current game first.' };

  leaveRoomsForProfile(record.id);
  removeFromQueues(record.id);
  // Solo games against bots are free. Each UTC day the first win pays the
  // 100-chip prize in Classic and Killer alike; losses and later wins are
  // free play with no prize.
  const prizeEligible = botPrizeAvailable(record.daily);

  const usedNames = new Set<string>();
  const players: GamePlayer[] = [humanPlayer(record, 'red')];
  for (const color of CLOCKWISE) {
    if (color === 'red') continue;
    players.push(makeBotPlayer(color, usedNames));
  }
  const code = `B${crypto.randomInt(1000, 10000)}`;
  const game = makeRuntime(players, tier, {
    quick: false,
    roomCode: code,
    humanIds: [record.id],
    solo: true,
    soloPrize: prizeEligible ? BOT_WIN_REWARD : 0,
    prizeEligible,
    mode
  });
  sendProfile(record.id);
  socket.data.roomCode = undefined;
  launchGame(game);
  return { ok: true };
}

/* -------------------------------------------------------------------------- */
/*  Socket.IO                                                                 */
/* -------------------------------------------------------------------------- */

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  const record = findProfileByToken(typeof token === 'string' ? token : '');
  if (!record) {
    next(new Error('unauthorized'));
    return;
  }
  touchSession(record);
  socket.data.profileId = record.id;
  next();
});

io.on('connection', (socket) => {
  const profileId = socket.data.profileId as string;
  let sockets = profileSockets.get(profileId);
  if (!sockets) {
    sockets = new Set();
    profileSockets.set(profileId, sockets);
  }
  sockets.add(socket.id);
  broadcastOnlineCount();
  // First live socket for this profile: let friends with push on know they are online.
  if (sockets.size === 1) notifyFriendsOnline(profileId);

  const respond = (ack: ((res: Ack) => void) | undefined, res: Ack) => {
    if (typeof ack === 'function') ack(res);
  };

  /* Lobby presence: how many players have the app open right now. */
  socket.on('online:get', (_payload: unknown, ack?: (res: Ack & { count?: number }) => void) => {
    respond(ack, { ok: true, count: profileSockets.size });
  });

  /* ----------------------------- Matchmaking ----------------------------- */

  socket.on('queue:join', (payload: { tierId?: string; mode?: string }, ack?: (res: Ack) => void) => {
    if (!allowSocket(profileId, 'queue', 8, 10_000)) {
      return respond(ack, { ok: false, error: 'Too many requests. Please wait a moment.' });
    }
    const mode = normalizeMode(payload?.mode);
    const tier = getTier(String(payload?.tierId ?? ''));
    if (!tier) return respond(ack, { ok: false, error: 'That table does not exist.' });
    const record = getRecord(profileId);
    if (!record) return respond(ack, { ok: false, error: 'Your session has expired.' });
    const suspendedNotice = suspensionError(record);
    if (suspendedNotice) return respond(ack, { ok: false, error: suspendedNotice });
    if (hasActiveGame(profileId)) return respond(ack, { ok: false, error: 'Finish your current game first.' });
    if (record.level < tier.minLevel) {
      return respond(ack, { ok: false, error: `Reach level ${tier.minLevel} to play at the ${tier.name}.` });
    }
    if (record.chips < tier.entry) {
      return respond(ack, { ok: false, error: 'Not enough chips for this table.' });
    }

    leaveRoomsForProfile(profileId);
    removeFromQueues(profileId);

    const now = Date.now();
    const key = queueKey(tier.id, mode);
    let queue = queues.get(key);
    if (!queue) {
      queue = { entries: [], tierId: tier.id, mode };
      queues.set(key, queue);
    }
    if (queue.entries.length >= QUICK_MATCH_PLAYERS) {
      return respond(ack, { ok: false, error: 'That table is filling. Try again in a moment.' });
    }

    queue.entries.push({ profileId, socketId: socket.id, joinedAt: now });
    respond(ack, { ok: true, ...queueSnapshot(tier.id, queue) });
    broadcastQueue(tier.id, queue);

    // A Quick Match table starts only when all four seats hold real players.
    if (queue.entries.length >= QUICK_MATCH_PLAYERS) {
      setImmediate(() => startQuickMatch(tier.id, mode));
    }
  });

  socket.on('queue:leave', (_payload: unknown, ack?: (res: Ack) => void) => {
    removeFromQueues(profileId);
    respond(ack, { ok: true });
  });

  socket.on('bots:start', (payload: { tierId?: string; mode?: string }, ack?: (res: Ack) => void) => {
    if (!allowSocket(profileId, 'bots:start', 20, 10_000)) {
      return respond(ack, { ok: false, error: 'Too many requests. Please wait a moment.' });
    }
    const tier = getTier(String(payload?.tierId ?? ''));
    if (!tier) return respond(ack, { ok: false, error: 'That table does not exist.' });
    const mode = normalizeMode(payload?.mode);
    const result = startBotMatch(socket, tier, mode);
    respond(ack, result);
  });

  /* ------------------------------ Pass and play -------------------------- */

  socket.on(
    'local:start',
    (payload: { tierId?: string; humans?: number; fillBots?: boolean; mode?: string }, ack?: (res: Ack) => void) => {
      if (!allowSocket(profileId, 'local:start', 10, 10_000)) {
        return respond(ack, { ok: false, error: 'Too many requests. Please wait a moment.' });
      }
      const record = getRecord(profileId);
      if (!record) return respond(ack, { ok: false, error: 'Your session has expired.' });
      const suspendedNotice = suspensionError(record);
      if (suspendedNotice) return respond(ack, { ok: false, error: suspendedNotice });
      if (hasActiveGame(profileId)) {
        return respond(ack, { ok: false, error: 'Finish your current game first.' });
      }
      const humans = Math.min(4, Math.max(2, Math.round(Number(payload?.humans) || 2)));
      const fillBots = Boolean(payload?.fillBots);
      const mode = normalizeMode(payload?.mode);
      const tier = getTier(String(payload?.tierId ?? '')) ?? getTier('fremont');
      if (!tier) return respond(ack, { ok: false, error: 'That table does not exist.' });

      leaveRoomsForProfile(profileId);
      removeFromQueues(profileId);

      const usedNames = new Set<string>();
      const players: GamePlayer[] = ROOM_SEAT_COLORS.slice(0, humans).map((color, index) =>
        localSeatPlayer(record, color, index)
      );
      if (fillBots) {
        for (const color of ROOM_SEAT_COLORS) {
          if (players.length >= 4) break;
          if (players.some((p) => p.color === color)) continue;
          players.push(makeBotPlayer(color, usedNames));
        }
      }
      const game = makeRuntime(players, tier, {
        quick: false,
        roomCode: `L${crypto.randomInt(1000, 10000)}`,
        humanIds: [record.id],
        isPrivate: true,
        local: true,
        mode
      });
      socket.data.roomCode = undefined;
      respond(ack, { ok: true });
      launchGame(game);
    }
  );

  /* ------------------------------ Private rooms ------------------------- */

  socket.on('room:create', (payload: { tierId?: string; mode?: string }, ack?: (res: Ack) => void) => {
    if (!allowSocket(profileId, 'room:create', 10, 10 * 60 * 1000)) {
      return respond(ack, { ok: false, error: 'Too many rooms created. Please wait a few minutes.' });
    }
    if (rooms.size >= 500) return respond(ack, { ok: false, error: 'Too many open rooms right now. Try again shortly.' });
    const mode = normalizeMode(payload?.mode);
    const tier = getTier(String(payload?.tierId ?? ''));
    if (!tier) return respond(ack, { ok: false, error: 'That table does not exist.' });
    const record = getRecord(profileId);
    if (!record) return respond(ack, { ok: false, error: 'Your session has expired.' });
    const suspendedNotice = suspensionError(record);
    if (suspendedNotice) return respond(ack, { ok: false, error: suspendedNotice });
    if (hasActiveGame(profileId)) return respond(ack, { ok: false, error: 'Finish your current game first.' });
    // Private rooms are free to set up, so there is no level or chip gate here.

    leaveRoomsForProfile(profileId);
    removeFromQueues(profileId);

    const room = openRoom(
      record.id,
      tier.id,
      [humanSeat(record, ROOM_SEAT_COLORS[0])],
      new Map([[profileId, socket.id]]),
      mode
    );
    const code = room.state.code;
    socket.data.roomCode = code;
    socket.join(roomChannel(code));
    persistRoom(room);
    respond(ack, { ok: true, room: room.state });
  });

  socket.on('room:resume', (_payload: unknown, ack?: (res: Ack & { room?: RoomState }) => void) => {
    const room = resumeRoomForSocket(socket, profileId);
    if (!room) return respond(ack, { ok: true });
    respond(ack, { ok: true, room });
  });

  socket.on('room:join', (payload: { code?: string }, ack?: (res: Ack) => void) => {
    if (!allowSocket(profileId, 'room:join', 15, 10_000)) {
      return respond(ack, { ok: false, error: 'Too many requests. Please wait a moment.' });
    }
    const code = String(payload?.code ?? '').trim().toUpperCase();
    if (!code) return respond(ack, { ok: false, error: 'Enter a room code.' });
    const room = rooms.get(code);
    if (!room) return respond(ack, { ok: false, error: 'Room not found. Check the code and try again.' });

    const record = getRecord(profileId);
    if (!record) return respond(ack, { ok: false, error: 'Your session has expired.' });
    const suspendedNotice = suspensionError(record);
    if (suspendedNotice) return respond(ack, { ok: false, error: suspendedNotice });
    if (hasActiveGame(profileId)) return respond(ack, { ok: false, error: 'Finish your current game first.' });

    // One profile, one seat: take over the existing seat instead of adding another.
    const existingSeat = room.state.players.find((p) => p.id === profileId && !p.isBot);
    if (existingSeat) {
      leaveRoomsForProfile(profileId, code);
      removeFromQueues(profileId);
      clearRoomReserve(room, profileId);
      existingSeat.connected = true;
      existingSeat.name = record.name;
      existingSeat.avatarId = record.equipped.avatar;
      existingSeat.level = record.level;
      room.sockets.set(profileId, socket.id);
      socket.data.roomCode = code;
      socket.join(roomChannel(code));
      broadcastRoom(room);
      return respond(ack, { ok: true, room: room.state });
    }

    if (room.state.players.length >= room.state.maxPlayers) {
      return respond(ack, { ok: false, error: 'This room is full.' });
    }

    leaveRoomsForProfile(profileId, code);
    removeFromQueues(profileId);

    const color = takeSeatColor(room.state.players);
    if (!color) return respond(ack, { ok: false, error: 'This room is full.' });
    room.state.players.push(humanSeat(record, color));
    room.sockets.set(profileId, socket.id);
    socket.data.roomCode = code;
    socket.join(roomChannel(code));
    broadcastRoom(room);
    respond(ack, { ok: true, room: room.state });
  });

  socket.on('room:addBot', (_payload: unknown, ack?: (res: Ack) => void) => {
    const code = socket.data.roomCode as string | undefined;
    const room = code ? rooms.get(code) : undefined;
    if (!room) return respond(ack, { ok: false, error: 'You are not in a room.' });
    if (room.state.hostId !== profileId) return respond(ack, { ok: false, error: 'Only the host can add bots.' });
    if (room.state.players.length >= room.state.maxPlayers) {
      return respond(ack, { ok: false, error: 'The room is already full.' });
    }
    const color = takeSeatColor(room.state.players);
    if (!color) return respond(ack, { ok: false, error: 'There are no free seats.' });
    const usedNames = new Set(room.state.players.map((p) => p.name));
    if (!allowSocket(profileId, 'room:addBot', 30, 60_000)) {
      return respond(ack, { ok: false, error: 'Too many requests. Please wait a moment.' });
    }
    const bot = makeBotPlayer(color, usedNames);
    room.state.players.push(botRoomSeat(bot));
    broadcastRoom(room);
    respond(ack, { ok: true, room: room.state });
  });

  socket.on('room:fillBots', (payload: { enabled?: boolean }, ack?: (res: Ack) => void) => {
    const code = socket.data.roomCode as string | undefined;
    const room = code ? rooms.get(code) : undefined;
    if (!room) return respond(ack, { ok: false, error: 'You are not in a room.' });
    if (room.state.hostId !== profileId) {
      return respond(ack, { ok: false, error: 'Only the host can change bot seats.' });
    }
    room.state.fillBots = Boolean(payload?.enabled);
    broadcastRoom(room);
    respond(ack, { ok: true, room: room.state });
  });

  socket.on('room:leave', (_payload: unknown, ack?: (res: Ack) => void) => {
    leaveRoom(socket);
    respond(ack, { ok: true });
  });

  socket.on('room:start', (_payload: unknown, ack?: (res: Ack) => void) => {
    const code = socket.data.roomCode as string | undefined;
    const room = code ? rooms.get(code) : undefined;
    if (!room) return respond(ack, { ok: false, error: 'You are not in a room.' });
    if (room.state.hostId !== profileId) return respond(ack, { ok: false, error: 'Only the host can start the game.' });
    const roomMode = normalizeMode(room.state.mode);
    if (room.state.players.length < 2) {
      return respond(ack, { ok: false, error: 'Add a friend or a bot before you start.' });
    }

    const tier = getTier(room.state.tierId);
    if (!tier) return respond(ack, { ok: false, error: 'This room has an unknown table.' });

    // Defensive: every human profile can hold only one seat at the table.
    const seenHumans = new Set<string>();
    const humanSeats: RoomSeat[] = [];
    for (const seat of room.state.players) {
      if (seat.isBot) continue;
      if (seenHumans.has(seat.id)) continue;
      seenHumans.add(seat.id);
      humanSeats.push(seat);
    }
    for (const seat of humanSeats) {
      const record = getRecord(seat.id);
      if (!record) return respond(ack, { ok: false, error: `${seat.name} is no longer available.` });
      const blocked = suspensionError(record);
      if (blocked) return respond(ack, { ok: false, error: `${seat.name}: ${blocked}` });
      if (!seat.connected) {
        return respond(ack, { ok: false, error: `${seat.name} is reconnecting. Wait for them or try again shortly.` });
      }
      if (hasActiveGame(seat.id)) {
        return respond(ack, { ok: false, error: `${seat.name} is already in another game.` });
      }
    }

    // Host choice: fill every open seat with a bot so a private table can start
    // with 2, 3 or 4 people. Bots pay no entry and win nothing. Do this only
    // after the human seats pass validation, so a rejected start leaves no bots.
    if (room.state.fillBots) {
      const usedNames = new Set(room.state.players.map((p) => p.name));
      for (const color of ROOM_SEAT_COLORS) {
        if (room.state.players.length >= room.state.maxPlayers) break;
        if (room.state.players.some((p) => p.color === color)) continue;
        room.state.players.push(botRoomSeat(makeBotPlayer(color, usedNames)));
      }
    }
    for (const seat of humanSeats) {
      leaveRoomsForProfile(seat.id, room.state.code);
      removeFromQueues(seat.id);
    }

    const players: GamePlayer[] = room.state.players.map((seat) => {
      if (seat.isBot) {
        return {
          id: seat.id,
          name: seat.name,
          avatarId: seat.avatarId,
          level: seat.level,
          color: seat.color,
          isBot: true,
          tokens: [-1, -1, -1, -1],
          captured: 0,
          connected: true,
          timeouts: 0
        };
      }
      const record = getRecord(seat.id)!;
      return humanPlayer(record, seat.color);
    });

    if (room.timer) clearTimeout(room.timer);
    for (const timer of room.reserveTimers.values()) clearTimeout(timer);
    room.reserveTimers.clear();
    rooms.delete(room.state.code);
    deleteLiveRoom(room.state.code);

    const game = makeRuntime(players, tier, {
      quick: false,
      roomCode: room.state.code,
      humanIds: humanSeats.map((s) => s.id),
      isPrivate: true,
      mode: roomMode
    });
    for (const socketId of room.sockets.values()) {
      const sock = io.sockets.sockets.get(socketId);
      if (!sock) continue;
      sock.leave(roomChannel(room.state.code));
      if (sock.data.roomCode === room.state.code) sock.data.roomCode = undefined;
    }

    respond(ack, { ok: true });
    launchGame(game);
  });

  /* -------------------------------- Gameplay ----------------------------- */

  socket.on('player:stats', (payload: { playerId?: string }, ack?: (res: Ack) => void) => {
    const targetId = String(payload?.playerId ?? '');
    const game = activeGameFor(profileId);
    const seated = game?.state.players.find((p) => p.id === targetId);
    if (seated) return respond(ack, { ok: true, stats: statsViewFor(seated) });
    if (targetId === profileId) {
      const record = getRecord(profileId);
      if (record) {
        const self = {
          id: record.id,
          name: record.name,
          avatarId: record.equipped.avatar,
          level: record.level,
          color: 'red' as PlayerColor,
          isBot: false,
          tokens: [],
          captured: 0,
          connected: true,
          timeouts: 0
        };
        return respond(ack, { ok: true, stats: statsViewFor(self) });
      }
    }
    respond(ack, { ok: false, error: 'That player is not at your table.' });
  });

  socket.on('friend:add', (payload: { playerId?: string }, ack?: (res: Ack) => void) => {
    const targetId = String(payload?.playerId ?? '');
    const record = getRecord(profileId);
    if (!record) return respond(ack, { ok: false, error: 'Your session has expired.' });
    if (targetId === profileId) {
      return respond(ack, { ok: false, error: 'You cannot add yourself.' });
    }
    const game = activeGameFor(profileId);
    const seated = game?.state.players.find((p) => p.id === targetId);
    if (!seated) {
      return respond(ack, { ok: false, error: 'You can add players from your current table.' });
    }
    const target = getRecord(targetId);
    if (!target) {
      return respond(ack, { ok: false, error: 'Bots cannot be added as friends.' });
    }
    if (!allowSocket(profileId, 'friend', 20, 60_000)) {
      return respond(ack, { ok: false, error: 'Too many requests. Please wait a moment.' });
    }
    if (!Array.isArray(record.friendIds)) record.friendIds = [];
    if (!Array.isArray(record.friendRequestIn)) record.friendRequestIn = [];
    if (!Array.isArray(record.friendRequestOut)) record.friendRequestOut = [];
    if (!Array.isArray(target.friendIds)) target.friendIds = [];
    if (!Array.isArray(target.friendRequestIn)) target.friendRequestIn = [];
    if (!Array.isArray(target.friendRequestOut)) target.friendRequestOut = [];
    if (record.friendIds.includes(targetId)) {
      return respond(ack, { ok: true, status: 'friends', ...friendLists(profileId) });
    }
    if ((record.blockedIds ?? []).includes(targetId)) {
      return respond(ack, { ok: false, error: 'Unblock this player before adding them as a friend.' });
    }
    if ((target.blockedIds ?? []).includes(profileId)) {
      return respond(ack, { ok: false, error: 'This player cannot receive friend requests right now.' });
    }
    const me = { playerId: record.id, name: record.name, avatarId: record.equipped.avatar, level: record.level };
    // They already asked: this tap accepts their request.
    if (record.friendRequestIn.includes(targetId)) {
      record.friendRequestIn = record.friendRequestIn.filter((id) => id !== targetId);
      record.friendRequestOut = record.friendRequestOut.filter((id) => id !== targetId);
      target.friendRequestOut = target.friendRequestOut.filter((id) => id !== profileId);
      target.friendRequestIn = target.friendRequestIn.filter((id) => id !== profileId);
      if (!record.friendIds.includes(targetId)) record.friendIds.push(targetId);
      if (!target.friendIds.includes(profileId)) target.friendIds.push(profileId);
      saveRecord(record);
      saveRecord(target);
      sendProfile(profileId);
      sendProfile(targetId);
      emitToProfile(targetId, 'friend:accepted', me);
      return respond(ack, { ok: true, status: 'accepted', ...friendLists(profileId) });
    }
    // Already asked and still waiting for an answer.
    if (record.friendRequestOut.includes(targetId)) {
      return respond(ack, { ok: true, status: 'pending', ...friendLists(profileId) });
    }
    record.friendRequestOut.push(targetId);
    target.friendRequestIn = [...target.friendRequestIn.filter((id) => id !== profileId), profileId];
    saveRecord(record);
    saveRecord(target);
    sendProfile(profileId);
    sendProfile(targetId);
    emitToProfile(targetId, 'friend:request', me);
    if (!profileSockets.has(targetId)) {
      sendPushToProfileSafe(targetId, {
        title: 'Ludo Lotus',
        body: pushMessage(pushLanguage(target.language), 'friend-request', { name: record.name }),
        url: '/',
        tag: 'friend-request'
      });
    }
    respond(ack, { ok: true, status: 'pending', ...friendLists(profileId) });
  });

  socket.on('friend:respond', (payload: { playerId?: string; action?: string }, ack?: (res: Ack) => void) => {
    const fromId = String(payload?.playerId ?? '');
    const action = payload?.action === 'accept' ? 'accept' : payload?.action === 'decline' ? 'decline' : null;
    const record = getRecord(profileId);
    if (!record) return respond(ack, { ok: false, error: 'Your session has expired.' });
    if (!action) return respond(ack, { ok: false, error: 'Choose to accept or decline.' });
    if (!allowSocket(profileId, 'friend-respond', 30, 60_000)) {
      return respond(ack, { ok: false, error: 'Too many requests. Please wait a moment.' });
    }
    if (!Array.isArray(record.friendRequestIn)) record.friendRequestIn = [];
    if (!record.friendRequestIn.includes(fromId)) {
      return respond(ack, { ok: false, error: 'That friend request is no longer available.' });
    }
    record.friendRequestIn = record.friendRequestIn.filter((id) => id !== fromId);
    record.friendRequestOut = (record.friendRequestOut ?? []).filter((id) => id !== fromId);
    const other = getRecord(fromId);
    if (other) {
      other.friendRequestOut = (other.friendRequestOut ?? []).filter((id) => id !== profileId);
      other.friendRequestIn = (other.friendRequestIn ?? []).filter((id) => id !== profileId);
      if (action === 'accept') {
        if (!Array.isArray(record.friendIds)) record.friendIds = [];
        if (!Array.isArray(other.friendIds)) other.friendIds = [];
        if (!record.friendIds.includes(fromId)) record.friendIds.push(fromId);
        if (!other.friendIds.includes(profileId)) other.friendIds.push(profileId);
      }
      saveRecord(other);
      sendProfile(fromId);
    }
    saveRecord(record);
    sendProfile(profileId);
    if (action === 'accept' && other) {
      emitToProfile(fromId, 'friend:accepted', {
        playerId: record.id,
        name: record.name,
        avatarId: record.equipped.avatar,
        level: record.level
      });
      if (!profileSockets.has(fromId)) {
        sendPushToProfileSafe(fromId, {
          title: 'Ludo Lotus',
          body: pushMessage(pushLanguage(other.language), 'friend-accepted', { name: record.name }),
          url: '/',
          tag: 'friend-accepted'
        });
      }
    }
    respond(ack, { ok: true, action, ...friendLists(profileId) });
  });

  socket.on('friend:cancel', (payload: { playerId?: string }, ack?: (res: Ack) => void) => {
    const targetId = String(payload?.playerId ?? '');
    const record = getRecord(profileId);
    if (!record) return respond(ack, { ok: false, error: 'Your session has expired.' });
    const before = record.friendRequestOut ?? [];
    if (before.includes(targetId)) {
      record.friendRequestOut = before.filter((id) => id !== targetId);
      saveRecord(record);
      sendProfile(profileId);
      const target = getRecord(targetId);
      if (target && (target.friendRequestIn ?? []).includes(profileId)) {
        target.friendRequestIn = (target.friendRequestIn ?? []).filter((id) => id !== profileId);
        saveRecord(target);
        sendProfile(targetId);
      }
    }
    respond(ack, { ok: true, sentFriendRequests: publicProfile(record).sentFriendRequests });
  });

  socket.on('friend:remove', (payload: { playerId?: string }, ack?: (res: Ack) => void) => {
    const targetId = String(payload?.playerId ?? '');
    const record = getRecord(profileId);
    if (!record) return respond(ack, { ok: false, error: 'Your session has expired.' });
    const friendIds = (record.friendIds ?? []).filter((id) => id !== targetId);
    const out = (record.friendRequestOut ?? []).filter((id) => id !== targetId);
    const inn = (record.friendRequestIn ?? []).filter((id) => id !== targetId);
    const changed =
      friendIds.length !== (record.friendIds ?? []).length ||
      out.length !== (record.friendRequestOut ?? []).length ||
      inn.length !== (record.friendRequestIn ?? []).length;
    if (changed) {
      record.friendIds = friendIds;
      record.friendRequestOut = out;
      record.friendRequestIn = inn;
      saveRecord(record);
      sendProfile(profileId);
      const target = getRecord(targetId);
      if (target) {
        const nextFriends = (target.friendIds ?? []).filter((id) => id !== profileId);
        const nextOut = (target.friendRequestOut ?? []).filter((id) => id !== profileId);
        const nextIn = (target.friendRequestIn ?? []).filter((id) => id !== profileId);
        if (
          nextFriends.length !== (target.friendIds ?? []).length ||
          nextOut.length !== (target.friendRequestOut ?? []).length ||
          nextIn.length !== (target.friendRequestIn ?? []).length
        ) {
          target.friendIds = nextFriends;
          target.friendRequestOut = nextOut;
          target.friendRequestIn = nextIn;
          saveRecord(target);
          sendProfile(targetId);
        }
      }
    }
    respond(ack, { ok: true, ...friendLists(profileId) });
  });

  /* ------------------------------ Moderation ----------------------------- */

  socket.on('moderation:block', (payload: { playerId?: string }, ack?: (res: Ack) => void) => {
    const targetId = String(payload?.playerId ?? '');
    const record = getRecord(profileId);
    if (!record) return respond(ack, { ok: false, error: 'Your session has expired.' });
    if (targetId === profileId) return respond(ack, { ok: false, error: 'You cannot block yourself.' });
    const target = getRecord(targetId);
    if (!target) return respond(ack, { ok: false, error: 'Bots cannot be blocked.' });
    const game = activeGameFor(profileId);
    const seated = game?.state.players.some((p) => p.id === targetId);
    if (!seated) return respond(ack, { ok: false, error: 'You can only block players from your current table.' });
    if (!Array.isArray(record.blockedIds)) record.blockedIds = [];
    if (!record.blockedIds.includes(targetId)) {
      record.blockedIds.push(targetId);
      saveRecord(record);
      sendProfile(profileId);
    }
    logEvent('moderation.block', { profileId, targetId });
    respond(ack, { ok: true, blocked: publicProfile(record).blocked });
  });

  socket.on('moderation:unblock', (payload: { playerId?: string }, ack?: (res: Ack) => void) => {
    const targetId = String(payload?.playerId ?? '');
    const record = getRecord(profileId);
    if (!record) return respond(ack, { ok: false, error: 'Your session has expired.' });
    const before = record.blockedIds ?? [];
    const next = before.filter((id) => id !== targetId);
    if (next.length !== before.length) {
      record.blockedIds = next;
      saveRecord(record);
      sendProfile(profileId);
    }
    respond(ack, { ok: true, blocked: publicProfile(record).blocked });
  });

  socket.on(
    'moderation:report',
    (payload: { playerId?: string; reason?: string; messageId?: string }, ack?: (res: Ack) => void) => {
      const targetId = String(payload?.playerId ?? '');
      const record = getRecord(profileId);
      if (!record) return respond(ack, { ok: false, error: 'Your session has expired.' });
      if (!allowSocket(profileId, 'report', 5, 60 * 60 * 1000)) {
        return respond(ack, { ok: false, error: 'Too many reports. Please wait before reporting again.' });
      }
      const game = activeGameFor(profileId);
      const seated = game?.state.players.find((p) => p.id === targetId && !p.isBot);
      if (!seated || !game) {
        return respond(ack, { ok: false, error: 'You can only report players from your current table.' });
      }
      const reason =
        maskProfanity(
          String(payload?.reason ?? 'Unspecified')
            .replace(/[\u0000-\u001f\u007f]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
        ).slice(0, 200) || 'Unspecified';
      const messageId = payload?.messageId ? String(payload.messageId).slice(0, 80) : null;
      const message = messageId ? game.chat.find((m) => m.id === messageId) : undefined;
      const report = recordReport({
        reporterId: profileId,
        targetId,
        gameId: game.state.id,
        messageId,
        text: message ? message.text : '',
        reason
      });
      logEvent('moderation.report', {
        reportId: report.id,
        reporterId: profileId,
        targetId,
        gameId: game.state.id,
        reason
      });
      respond(ack, { ok: true });
    }
  );

  socket.on('game:resume', (_payload: unknown, ack?: (res: Ack) => void) => {
    const game = activeGameFor(profileId);
    if (!game) {
      const notice = pendingNotices.get(profileId);
      if (notice) {
        pendingNotices.delete(profileId);
        return respond(ack, { ok: true, removed: notice });
      }
      return respond(ack, { ok: true });
    }
    if (game.state.local) {
      // Pass and play: the owner's socket controls every local seat.
      socket.join(gameRoom(game.state.id));
      game.state.serverNow = Date.now();
      return respond(ack, { ok: true, state: game.state, chat: [] });
    }
    if (!markPlayerOnline(game, profileId)) return respond(ack, { ok: true });
    socket.join(gameRoom(game.state.id));
    game.state.serverNow = Date.now();
    // A player never receives stored chat or emoji from someone they blocked.
    const blockedIds = getRecord(profileId)?.blockedIds ?? [];
    const chat = blockedIds.length
      ? game.chat.filter((line) => line.playerId === 'system' || !blockedIds.includes(line.playerId))
      : game.chat;
    respond(ack, { ok: true, state: game.state, chat });
  });

  socket.on('game:roll', (_payload: unknown, ack?: (res: Ack) => void) => {
    if (!allowSocket(profileId, 'game:act', 25, 5000)) {
      return respond(ack, { ok: false, error: 'Too many actions. Please slow down.' });
    }
    const game = activeGameFor(profileId);
    if (!game) return respond(ack, { ok: false, error: 'No active game.' });
    const state = game.state;
    const player = currentPlayer(game);
    if (state.phase !== 'roll') return respond(ack, { ok: false, error: 'You cannot roll right now.' });
    const canAct = Boolean(player && (player.id === profileId || (state.local && !player.isBot)));
    if (!player || !canAct) return respond(ack, { ok: false, error: 'It is not your turn.' });
    if (!player.connected) return respond(ack, { ok: false, error: 'Reconnect before you roll.' });
    if (!game.seedReady) {
      // The roll waits for the seed ceremony, then lands without another tap.
      game.pendingRollBy = profileId;
      return respond(ack, { ok: true });
    }
    performRoll(game);
    respond(ack, { ok: true });
  });

  socket.on('fair:contribute', (payload: { gameId?: string; seed?: string }, ack?: (res: Ack) => void) => {
    const game = activeGameFor(profileId);
    if (!game) return respond(ack, { ok: false, error: 'No active game.' });
    if (String(payload?.gameId ?? '') !== game.state.id) {
      return respond(ack, { ok: false, error: 'That game is not active.' });
    }
    const player = game.state.players.find((p) => p.id === profileId && !p.isBot);
    const localOwner = Boolean(game.state.local) && game.humanIds.includes(profileId);
    if (!player && !localOwner) return respond(ack, { ok: false, error: 'You are not seated at this table.' });
    if (game.fair.clientSeed) return respond(ack, { ok: true, locked: true });
    const seed = String(payload?.seed ?? '').trim().toLowerCase();
    if (!/^[0-9a-f]{32,64}$/.test(seed)) {
      return respond(ack, { ok: false, error: 'Client seed must be 32–64 hex characters.' });
    }
    if (!game.fair.contributions.has(profileId)) game.fair.contributions.set(profileId, seed);
    persistGame(game);
    if (!game.seedReady && allHumanSeedsIn(game)) finishSeedGate(game);
    respond(ack, { ok: true });
  });

  socket.on('game:move', (payload: { tokenIndex?: number }, ack?: (res: Ack) => void) => {
    if (!allowSocket(profileId, 'game:act', 25, 5000)) {
      return respond(ack, { ok: false, error: 'Too many actions. Please slow down.' });
    }
    const game = activeGameFor(profileId);
    if (!game) return respond(ack, { ok: false, error: 'No active game.' });
    const state = game.state;
    const player = currentPlayer(game);
    if (state.phase !== 'move') return respond(ack, { ok: false, error: 'No move is open right now.' });
    const canAct = Boolean(player && (player.id === profileId || (state.local && !player.isBot)));
    if (!player || !canAct) return respond(ack, { ok: false, error: 'It is not your turn.' });
    if (!player.connected) return respond(ack, { ok: false, error: 'Reconnect before you move.' });
    const tokenIndex = Number(payload?.tokenIndex);
    if (!Number.isInteger(tokenIndex) || !state.legalMoves.some((m) => m.tokenIndex === tokenIndex)) {
      return respond(ack, { ok: false, error: 'That token cannot move.' });
    }
    performMove(game, tokenIndex);
    respond(ack, { ok: true });
  });

  socket.on('game:chat', (payload: { text?: string; kind?: string }, ack?: (res: Ack) => void) => {
    const game = activeGameFor(profileId);
    if (!game) return respond(ack, { ok: false, error: 'No active game.' });
    const player = game.state.players.find((p) => p.id === profileId && !p.isBot);
    if (!player) return respond(ack, { ok: false, error: 'You are not seated at this table.' });
    const chatRecord = getRecord(profileId);
    const chatBlocked = chatRecord ? suspensionError(chatRecord) : null;
    if (chatBlocked) return respond(ack, { ok: false, error: chatBlocked });

    const now = Date.now();
    const last = lastChatAt.get(profileId) ?? 0;
    if (now - last < 650) return respond(ack, { ok: false, error: 'One message at a time.' });

    const raw = typeof payload?.text === 'string' ? payload.text : '';
    const kind: 'text' | 'phrase' = payload?.kind === 'phrase' && QUICK_PHRASES.includes(raw.trim()) ? 'phrase' : 'text';
    const textCheck = validateChatText(raw, kind);
    if (!textCheck.ok) return respond(ack, { ok: false, error: textCheck.error });
    const text = textCheck.text;

    lastChatAt.set(profileId, now);
    const message: ChatMessage = {
      id: `c_${crypto.randomUUID()}`,
      playerId: player.id,
      name: player.name,
      color: player.color,
      avatarId: player.avatarId,
      text,
      kind,
      ts: now
    };
    game.chat.push(message);
    if (game.chat.length > 100) game.chat.shift();
    persistGame(game);
    emitGameChat(game, message);
    respond(ack, { ok: true });
  });

  socket.on('game:emoji', (payload: { emojiId?: string; targetId?: string }, ack?: (res: Ack) => void) => {
    const game = activeGameFor(profileId);
    if (!game) return respond(ack, { ok: false, error: 'No active game.' });
    if (game.state.phase === 'finished') return respond(ack, { ok: false, error: 'This game has ended.' });
    const player = game.state.players.find((p) => p.id === profileId && !p.isBot);
    if (!player) return respond(ack, { ok: false, error: 'You are not seated at this table.' });
    const record = getRecord(profileId);
    if (!record) return respond(ack, { ok: false, error: 'Your session has expired.' });
    const chatBlocked = suspensionError(record);
    if (chatBlocked) return respond(ack, { ok: false, error: chatBlocked });

    const emoji = getGameEmoji(String(payload?.emojiId ?? ''));
    if (!emoji) return respond(ack, { ok: false, error: 'That emoji is not available.' });

    const target = game.state.players.find((p) => p.id === String(payload?.targetId ?? ''));
    if (!target || target.id === player.id) {
      return respond(ack, { ok: false, error: 'Pick another player first.' });
    }

    const now = Date.now();
    const last = lastChatAt.get(profileId) ?? 0;
    if (now - last < 650) return respond(ack, { ok: false, error: 'One message at a time.' });
    if (record.chips < emoji.cost) {
      return respond(ack, {
        ok: false,
        error: `Not enough chips. This emoji costs ${emoji.cost} chips.`
      });
    }

    transaction(() => {
      record.chips -= emoji.cost;
      saveRecord(record);
    });
    lastChatAt.set(profileId, now);
    const message: ChatMessage = {
      id: `c_${crypto.randomUUID()}`,
      playerId: player.id,
      name: player.name,
      color: player.color,
      avatarId: player.avatarId,
      text: emoji.emoji,
      kind: 'emoji',
      emojiId: emoji.id,
      targetId: target.id,
      targetName: target.name,
      ts: now
    };
    game.chat.push(message);
    if (game.chat.length > 100) game.chat.shift();
    persistGame(game);
    emitGameChat(game, message);
    sendProfile(profileId);
    respond(ack, { ok: true });
  });

  socket.on('game:forfeit', (_payload: unknown, ack?: (res: Ack) => void) => {
    const game = activeGameFor(profileId);
    if (!game) {
      profileGames.delete(profileId);
      return respond(ack, { ok: true });
    }
    if (game.state.local) {
      abandonLocalGame(game, profileId, 'forfeit');
      return respond(ack, { ok: true });
    }
    removeHumanFromGame(game, profileId, 'forfeit', socket.id);
    respond(ack, { ok: true });
  });

  socket.on('game:rematch', (payload: { gameId?: string }, ack?: (res: Ack & { room?: RoomState }) => void) => {
    if (!allowSocket(profileId, 'game:rematch', 5, 60 * 1000)) {
      return respond(ack, { ok: false, error: 'Too many requests. Please wait a moment.' });
    }
    const gameId = String(payload?.gameId ?? '');
    const oldGame = games.get(gameId);
    if (!oldGame || oldGame.state.phase !== 'finished' || !oldGame.state.private) {
      return respond(ack, { ok: false, error: 'That private game is no longer open for a rematch.' });
    }
    if (oldGame.state.local) {
      return respond(ack, { ok: false, error: 'Start a new pass and play game from the lobby.' });
    }
    const requester = getRecord(profileId);
    if (!requester || !oldGame.humanIds.includes(profileId)) {
      return respond(ack, { ok: false, error: 'You were not in that private game.' });
    }
    const blocked = suspensionError(requester);
    if (blocked) return respond(ack, { ok: false, error: blocked });
    if (hasActiveGame(profileId)) {
      return respond(ack, { ok: false, error: 'Finish your current game first.' });
    }

    // A double tap returns the same rematch room instead of opening a second one.
    const existingCode = rematchRooms.get(gameId);
    if (existingCode) {
      const existing = rooms.get(existingCode);
      const existingSeat = existing?.state.players.find((p) => p.id === profileId && !p.isBot);
      if (existing && existingSeat) {
        removeFromQueues(profileId);
        if (socket.data.roomCode !== existingCode) leaveRoom(socket);
        existingSeat.connected = true;
        clearRoomReserve(existing, profileId);
        existing.sockets.set(profileId, socket.id);
        socket.data.roomCode = existingCode;
        socket.join(roomChannel(existingCode));
        broadcastRoom(existing);
        respond(ack, { ok: true, room: existing.state });
        return;
      }
      rematchRooms.delete(gameId);
    }

    const tier = getTier(oldGame.state.tierId);
    if (!tier) return respond(ack, { ok: false, error: 'That table no longer exists.' });
    if (rooms.size >= 500) {
      return respond(ack, { ok: false, error: 'Too many open rooms right now. Try again shortly.' });
    }

    // Bring back the same table: the requester, every other human still online
    // and free, and the bots from the finished game. Guests who left are skipped.
    const seatedElsewhere = new Set<string>();
    for (const other of rooms.values()) {
      for (const seat of other.state.players) if (!seat.isBot) seatedElsewhere.add(seat.id);
    }
    const roomMode = normalizeMode(oldGame.state.mode);
    const seats: RoomSeat[] = [];
    const socketFor = new Map<string, string>();
    for (const player of oldGame.state.players) {
      if (player.isBot) {
        seats.push(botRoomSeat(player));
        continue;
      }
      if (player.id === profileId) {
        seats.push(humanSeat(requester, player.color));
        socketFor.set(requester.id, socket.id);
        continue;
      }
      const record = getRecord(player.id);
      if (!record || isSuspendedRecord(record)) continue;
      if (seatedElsewhere.has(record.id) || hasActiveGame(record.id) || isQueued(record.id)) {
        continue;
      }
      const sockets = profileSockets.get(record.id);
      const onlineId = sockets ? [...sockets].find((id) => io.sockets.sockets.has(id)) : undefined;
      if (!onlineId) continue;
      seats.push(humanSeat(record, player.color));
      socketFor.set(record.id, onlineId);
    }
    // Check everything before leaving the requester's current room or queue.
    if (!seats.some((seat) => !seat.isBot && seat.id === requester.id)) {
      return respond(ack, { ok: false, error: 'Could not set up the rematch. Try again.' });
    }

    leaveRoom(socket);
    removeFromQueues(profileId);

    const room = openRoom(requester.id, tier.id, seats, socketFor, roomMode);
    const code = room.state.code;
    rematchRooms.set(gameId, code);
    for (const socketId of socketFor.values()) {
      const sock = io.sockets.sockets.get(socketId);
      if (!sock) continue;
      sock.data.roomCode = code;
      sock.join(roomChannel(code));
    }
    persistRoom(room);
    broadcastRoom(room);
    logEvent('room.rematch', {
      room: code,
      fromGame: gameId,
      host: profileId,
      humans: socketFor.size
    });
    respond(ack, { ok: true, room: room.state });
  });

  /* ------------------------------- Disconnect ----------------------------- */

  socket.on('disconnect', () => {
    const set = profileSockets.get(profileId);
    if (set) {
      set.delete(socket.id);
      if (set.size === 0) profileSockets.delete(profileId);
    }
    broadcastOnlineCount();
    const lastSocket = !profileSockets.has(profileId);

    if (!lastSocket) {
      // Another tab or device is still connected. Move the room binding if needed.
      const code = socket.data.roomCode as string | undefined;
      if (code) {
        const room = rooms.get(code);
        if (room && room.sockets.get(profileId) === socket.id) {
          const nextId = [...(profileSockets.get(profileId) ?? [])][0];
          const nextSock = nextId ? io.sockets.sockets.get(nextId) : undefined;
          if (nextId && nextSock) {
            room.sockets.set(profileId, nextId);
            nextSock.data.roomCode = code;
            nextSock.join(roomChannel(code));
          } else {
            room.sockets.delete(profileId);
          }
        }
      }
      return;
    }

    removeFromQueues(profileId);
    if (socket.data.roomCode) detachRoomSocket(socket);
    const game = activeGameFor(profileId);
    if (game) {
      // A pass and play game closes when the phone drops it: there is no clock or entry fee.
      if (game.state.local) abandonLocalGame(game, profileId, 'disconnected');
      else markPlayerOffline(game, profileId);
    }
  });
});

/* -------------------------------------------------------------------------- */
/*  Restore after a restart                                                   */
/* -------------------------------------------------------------------------- */

function restoreRuntime(): void {
  for (const { id, data } of loadLiveGames()) {
    const snap = data as Partial<PersistedGame>;
    if (!snap?.state || !Array.isArray(snap.state.players) || snap.state.phase === 'finished') {
      deleteLiveGame(id);
      continue;
    }
    const state = snap.state;
    state.private = Boolean(state.private);
    state.mode = normalizeMode(state.mode);
    // Pass and play games have no clock and no entry fees; a restart simply closes them.
    if (state.local) {
      deleteLiveGame(id);
      continue;
    }
    const humanIds = (snap.humanIds ?? []).filter((pid) => {
      const seat = state.players.find((p) => p.id === pid && !p.isBot);
      return Boolean(seat) && Boolean(getRecord(pid));
    });
    const game: GameRuntime = {
      state,
      humanIds,
      chat: Array.isArray(snap.chat) ? snap.chat : [],
      fair: {
        serverSeed: snap.fair?.serverSeed ?? crypto.randomBytes(32).toString('hex'),
        serverSeedHash: snap.fair?.serverSeedHash ?? state.fair.serverSeedHash,
        clientSeed: snap.fair?.clientSeed ?? null,
        contributions: new Map(
          Array.isArray(snap.fair?.contributions) ? snap.fair!.contributions : []
        ),
        playerSeeds: snap.fair?.playerSeeds ?? 0,
        rolls: Array.isArray(snap.fair?.rolls) ? snap.fair!.rolls : []
      },
      turnTimer: null,
      botTimer: null,
      passTimer: null,
      cleanupTimer: null,
      seedTimer: null,
      seedReady: Boolean(snap.seedReady),
      pendingRollBy: null,
      offlineTimers: new Map(),
      offlineSince: new Map(),
      epoch: 0,
      prizeEligible: Boolean(snap.prizeEligible),
      pushTimer: null,
      pushFor: null
    };
    const storedOffline = new Map<string, number>(snap.offlineSince ?? []);
    for (const player of state.players) {
      if (player.isBot) {
        if (player.id.startsWith('p_')) player.id = newBotId();
        player.connected = true;
        continue;
      }
      if (!humanIds.includes(player.id)) {
        player.isBot = true;
        player.id = newBotId();
        player.connected = true;
        player.name = player.name.endsWith(' (bot)') ? player.name : `${player.name} (bot)`;
        continue;
      }
      profileGames.set(player.id, state.id);
      player.connected = false;
      game.offlineSince.set(player.id, storedOffline.get(player.id) ?? Date.now());
    }
    games.set(state.id, game);
    // A snapshot taken during the hand-over pause has no clock. Finish the
    // hand-over now so a restart never stalls the next player or adds a timeout.
    if (state.phase === 'move' && state.legalMoves.length === 0) {
      state.turnColor = nextColor(state.players, state.turnColor, gameMode(state));
      state.phase = 'roll';
      state.dice = null;
      state.consecutiveSixes = 0;
      state.message = null;
    }
    state.turnDeadline = turnDeadlineIn(
      game,
      state.phase === 'no-moves' ? NO_MOVES_WAIT_MS : TURN_WAIT_MS
    );

    for (const pid of [...humanIds]) {
      const seat = state.players.find((p) => p.id === pid && !p.isBot);
      if (seat && playerIsDone(state, seat)) continue;
      const offlineAt = game.offlineSince.get(pid) ?? Date.now();
      const remaining = Math.max(0, DISCONNECT_GRACE_MS - (Date.now() - offlineAt));
      const timer = setTimeout(() => {
        const current = games.get(state.id);
        if (current !== game || game.state.phase === 'finished') return;
        const still = game.state.players.find((p) => p.id === pid && !p.isBot);
        if (!still || still.connected) return;
        removeHumanFromGame(game, pid, 'disconnected');
      }, remaining);
      timer.unref?.();
      game.offlineTimers.set(pid, timer);
    }
    persistGame(game);
    if (game.seedReady) scheduleTurn(game);
    else startSeedGate(game);
    logEvent('game.restore', { gameId: state.id, humans: humanIds.length });
  }

  for (const { code, data } of loadLiveRooms()) {
    const snap = data as Partial<PersistedRoom>;
    if (!snap?.state || !Array.isArray(snap.state.players)) {
      deleteLiveRoom(code);
      continue;
    }
    snap.state.entry = 0;
    snap.state.mode = normalizeMode(snap.state.mode);
    const room: RoomRuntime = {
      state: snap.state,
      sockets: new Map(),
      timer: null,
      reserveTimers: new Map()
    };
    room.state.players = room.state.players
      .filter((seat) => seat.isBot || Boolean(getRecord(seat.id)))
      .map((seat) =>
        seat.isBot
          ? { ...seat, id: seat.id.startsWith('p_') ? newBotId() : seat.id, connected: true }
          : { ...seat, connected: false }
      );
    const humans = room.state.players.filter((seat) => !seat.isBot);
    if (!humans.length) {
      deleteLiveRoom(code);
      continue;
    }
    if (!humans.some((seat) => seat.id === room.state.hostId)) room.state.hostId = humans[0].id;
    const remaining = Math.max(0, 30 * 60 * 1000 - (Date.now() - room.state.createdAt));
    room.timer = setTimeout(() => {
      if (rooms.get(code) === room) closeRoom(room, 'The room expired after 30 minutes of waiting.');
    }, remaining);
    rooms.set(code, room);
    for (const seat of humans) {
      if (!seat.connected) scheduleRoomReserve(room, seat.id);
    }
    persistRoom(room);
    logEvent('room.restore', { code });
  }
}

/* -------------------------------------------------------------------------- */
/*  Start and graceful shutdown                                               */
/* -------------------------------------------------------------------------- */

restoreRuntime();

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Ludo Lotus server running on http://0.0.0.0:${PORT}`);
});

let shuttingDown = false;
function shutdown(signal: string): void {
  if (shuttingDown) return;
  shuttingDown = true;
  logEvent('shutdown', { signal, games: games.size, rooms: rooms.size });
  for (const game of games.values()) persistGame(game);
  for (const room of rooms.values()) persistRoom(room);
  for (const game of games.values()) clearGameTimers(game);
  for (const room of rooms.values()) {
    if (room.timer) clearTimeout(room.timer);
    for (const timer of room.reserveTimers.values()) clearTimeout(timer);
  }
  const finish = () => {
    try {
      closeDb();
    } catch {
      // Closing an already closed database is fine.
    }
    process.exit(0);
  };
  io.close(() => {
    server.close(() => finish());
  });
  setTimeout(finish, 3000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// These exports help local simulation scripts and keep the catalog referenced.
export { CHIP_PACKS, STORE_ITEMS };
