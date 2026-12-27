import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import type { ChipPack, FairGameRecord, FriendSummary, Profile } from '../shared/types';
import { DEFAULT_EQUIPPED, DEFAULT_OWNED, MEGA_SPIN_PACK, STARTING_CHIPS } from '../shared/catalog';
import { computeDailyStatus, freshDailyRecord, type DailyRecord } from '../shared/daily';
import { localPrice } from '../shared/currency';

export interface ProfileRecord
  extends Omit<
    Profile,
    | 'daily'
    | 'friends'
    | 'friendRequests'
    | 'sentFriendRequests'
    | 'blocked'
    | 'hasRecoveryCode'
    | 'suspendedUntil'
    | 'suspensionReason'
    | 'email'
    | 'emailVerified'
    | 'hasPassword'
    | 'hasGoogle'
    | 'hasMicrosoft'
  > {
  /** SHA-256 of the bearer token. The plain token is only ever held by the device. */
  tokenHash: string;
  /** Sliding session expiry. A valid session is extended on use. */
  sessionExpiresAt: number;
  daily: DailyRecord;
  /** Time zone name of the device that turned push on, for the local-time daily reminder. */
  timeZone?: string | null;
  /** App language chosen on the device that turned push on. Push text uses it. */
  language?: string | null;
  fairGames: FairGameRecord[];
  friendIds: string[];
  /** Player ids who asked to be friends with this profile. */
  friendRequestIn: string[];
  /** Player ids this profile asked to be friends with. */
  friendRequestOut: string[];
  blockedIds: string[];
  suspendedUntil?: number | null;
  suspensionReason?: string | null;
  email?: string | null;
  /** One-way scrypt hash of the email password. Never sent to any client. */
  passwordHash?: string | null;
  /** Google account subject ID ("sub"). Never sent to any client. */
  googleSub?: string | null;
  /** Microsoft account subject ID. Never sent to any client. */
  microsoftSub?: string | null;
  /** True once the email address was confirmed, or came from Google or Microsoft sign-in. */
  emailVerified?: boolean | null;
}

export interface PurchaseRecord {
  id: string;
  profileId: string;
  packId: string;
  chips: number;
  priceUsd: number;
  /** Currency shown and charged for this purchase. */
  currency: string;
  /** Price in the purchase currency. */
  priceLocal: number;
  test: true;
  createdAt: number;
}

export interface ModerationReport {
  id: string;
  reporterId: string;
  targetId: string;
  gameId: string | null;
  messageId: string | null;
  text: string;
  reason: string;
  createdAt: number;
}

export type ReportStatus = 'open' | 'resolved' | 'dismissed';

export interface StoredReport extends ModerationReport {
  status: ReportStatus;
  handledBy: string | null;
  handledAt: number | null;
}

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(process.cwd(), 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_FILE = path.join(DATA_DIR, process.env.DB_FILE || 'ludo.sqlite');
const LEGACY_JSON = path.join(DATA_DIR, 'db.json');

/** Sessions stay valid for this long after the last use. */
export const SESSION_TTL_MS =
  Math.max(1, Number(process.env.SESSION_TTL_DAYS) || 180) * 24 * 60 * 60 * 1000;

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export const sqlite = new DatabaseSync(DB_FILE);
sqlite.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA busy_timeout = 5000;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    token_hash TEXT NOT NULL UNIQUE,
    data TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS profiles_token_hash_idx ON profiles(token_hash);

  CREATE TABLE IF NOT EXISTS purchases (
    id TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    pack_id TEXT NOT NULL,
    chips INTEGER NOT NULL,
    price_usd REAL NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    price_local REAL,
    test INTEGER NOT NULL DEFAULT 1,
    idempotency_key TEXT,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS purchases_profile_idx ON purchases(profile_id, created_at);

  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    reporter_id TEXT NOT NULL,
    target_id TEXT NOT NULL,
    game_id TEXT,
    message_id TEXT,
    text TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    handled_by TEXT,
    handled_at INTEGER
  );
  CREATE INDEX IF NOT EXISTS reports_target_idx ON reports(target_id, created_at);

  CREATE TABLE IF NOT EXISTS moderators (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    created_by TEXT NOT NULL,
    last_login_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS moderator_sessions (
    token_hash TEXT PRIMARY KEY,
    moderator_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS moderator_sessions_moderator_idx ON moderator_sessions(moderator_id);

  CREATE TABLE IF NOT EXISTS recovery_codes (
    code_hash TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL UNIQUE,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS password_resets (
    token_hash TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS password_resets_profile_idx ON password_resets(profile_id);

  CREATE TABLE IF NOT EXISTS email_verifications (
    token_hash TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    email TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS email_verifications_profile_idx ON email_verifications(profile_id);

  CREATE TABLE IF NOT EXISTS auth_identities (
    provider TEXT NOT NULL,
    identifier TEXT NOT NULL,
    profile_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (provider, identifier),
    UNIQUE (provider, profile_id)
  );
  CREATE INDEX IF NOT EXISTS auth_identities_profile_idx ON auth_identities(profile_id);

  CREATE TABLE IF NOT EXISTS live_games (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS live_rooms (
    code TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS push_subscriptions (
    endpoint TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS push_subscriptions_profile_idx ON push_subscriptions(profile_id);

  CREATE TABLE IF NOT EXISTS meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

// Older databases were created before moderation status columns existed.
const reportColumns = (sqlite.prepare('PRAGMA table_info(reports)').all() as { name: string }[]).map(
  (column) => column.name
);
if (!reportColumns.includes('status')) {
  sqlite.exec("ALTER TABLE reports ADD COLUMN status TEXT NOT NULL DEFAULT 'open'");
}
if (!reportColumns.includes('handled_by')) sqlite.exec('ALTER TABLE reports ADD COLUMN handled_by TEXT');
if (!reportColumns.includes('handled_at')) sqlite.exec('ALTER TABLE reports ADD COLUMN handled_at INTEGER');

// Older databases predate local-currency purchase columns. Add them before preparing statements.
const purchaseColumns = (sqlite.prepare('PRAGMA table_info(purchases)').all() as { name: string }[]).map(
  (column) => column.name
);
if (!purchaseColumns.includes('currency')) {
  sqlite.exec("ALTER TABLE purchases ADD COLUMN currency TEXT NOT NULL DEFAULT 'USD'");
}
if (!purchaseColumns.includes('price_local')) {
  sqlite.exec('ALTER TABLE purchases ADD COLUMN price_local REAL');
  sqlite.exec('UPDATE purchases SET price_local = price_usd WHERE price_local IS NULL');
}
if (!purchaseColumns.includes('idempotency_key')) {
  sqlite.exec('ALTER TABLE purchases ADD COLUMN idempotency_key TEXT');
}
// One purchase row per checkout attempt. Old rows have NULL and are not compared.
sqlite.exec(
  'CREATE UNIQUE INDEX IF NOT EXISTS purchases_idem_idx ON purchases(profile_id, idempotency_key)'
);

const cache = new Map<string, ProfileRecord>();
const PROFILE_CACHE_LIMIT = 500;

/** Keep only a bounded number of profiles in memory; SQLite holds the rest. */
function cacheRecord(record: ProfileRecord): void {
  cache.delete(record.id);
  cache.set(record.id, record);
  while (cache.size > PROFILE_CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined || oldest === record.id) break;
    cache.delete(oldest);
  }
}

const stmtGetProfile = sqlite.prepare('SELECT data FROM profiles WHERE id = ?');
const stmtGetProfileIdByToken = sqlite.prepare('SELECT id FROM profiles WHERE token_hash = ?');
const stmtUpsertProfile = sqlite.prepare(`
  INSERT INTO profiles (id, token_hash, data, updated_at)
  VALUES (?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    token_hash = excluded.token_hash,
    data = excluded.data,
    updated_at = excluded.updated_at
`);
const stmtDeleteProfile = sqlite.prepare('DELETE FROM profiles WHERE id = ?');
const stmtAllProfileIds = sqlite.prepare('SELECT id FROM profiles');
const stmtInsertPurchase = sqlite.prepare(`
  INSERT INTO purchases (id, profile_id, pack_id, chips, price_usd, currency, price_local, test, idempotency_key, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
`);
const stmtGetPurchaseByIdem = sqlite.prepare(
  'SELECT id, profile_id, pack_id, chips, price_usd, currency, price_local, test, created_at FROM purchases WHERE profile_id = ? AND idempotency_key = ?'
);
const stmtCountPurchasesSince = sqlite.prepare(
  'SELECT COUNT(*) AS count FROM purchases WHERE profile_id = ? AND created_at >= ?'
);
const stmtLastPurchaseAt = sqlite.prepare(
  'SELECT MAX(created_at) AS last FROM purchases WHERE profile_id = ?'
);
const stmtDeletePurchases = sqlite.prepare('DELETE FROM purchases WHERE profile_id = ?');
const stmtInsertReport = sqlite.prepare(`
  INSERT INTO reports (id, reporter_id, target_id, game_id, message_id, text, reason, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);
const stmtDeleteReports = sqlite.prepare(
  'DELETE FROM reports WHERE reporter_id = ? OR target_id = ?'
);
const stmtListReports = sqlite.prepare(
  `SELECT id, reporter_id, target_id, game_id, message_id, text, reason, created_at, status, handled_by, handled_at
   FROM reports ORDER BY created_at DESC LIMIT 200`
);
const stmtListReportsByStatus = sqlite.prepare(
  `SELECT id, reporter_id, target_id, game_id, message_id, text, reason, created_at, status, handled_by, handled_at
   FROM reports WHERE status = ? ORDER BY created_at DESC LIMIT 200`
);
const stmtResolveReport = sqlite.prepare(
  'UPDATE reports SET status = ?, handled_by = ?, handled_at = ? WHERE id = ?'
);
const stmtReportCounts = sqlite.prepare('SELECT status, COUNT(*) AS count FROM reports GROUP BY status');
const stmtListPurchases = sqlite.prepare(
  'SELECT id, profile_id, pack_id, chips, price_usd, currency, price_local, test, created_at FROM purchases WHERE profile_id = ? ORDER BY created_at DESC LIMIT 200'
);
const stmtInsertRecovery = sqlite.prepare(
  'INSERT INTO recovery_codes (code_hash, profile_id, created_at) VALUES (?, ?, ?)'
);
const stmtDeleteRecoveryByProfile = sqlite.prepare('DELETE FROM recovery_codes WHERE profile_id = ?');
const stmtGetRecovery = sqlite.prepare('SELECT profile_id FROM recovery_codes WHERE code_hash = ?');
const stmtGetRecoveryByProfile = sqlite.prepare('SELECT profile_id FROM recovery_codes WHERE profile_id = ?');
const stmtDeleteExpiredPasswordResets = sqlite.prepare('DELETE FROM password_resets WHERE expires_at <= ?');
const stmtDeletePasswordResetsByProfile = sqlite.prepare('DELETE FROM password_resets WHERE profile_id = ?');
const stmtGetPasswordReset = sqlite.prepare(
  'SELECT profile_id, expires_at FROM password_resets WHERE token_hash = ?'
);
const stmtDeletePasswordReset = sqlite.prepare('DELETE FROM password_resets WHERE token_hash = ?');
const stmtInsertPasswordReset = sqlite.prepare(
  'INSERT INTO password_resets (token_hash, profile_id, created_at, expires_at) VALUES (?, ?, ?, ?)'
);
const stmtDeleteExpiredEmailVerifications = sqlite.prepare(
  'DELETE FROM email_verifications WHERE expires_at <= ?'
);
const stmtDeleteEmailVerificationsByProfile = sqlite.prepare(
  'DELETE FROM email_verifications WHERE profile_id = ?'
);
const stmtGetEmailVerification = sqlite.prepare(
  'SELECT profile_id, email, expires_at FROM email_verifications WHERE token_hash = ?'
);
const stmtDeleteEmailVerification = sqlite.prepare('DELETE FROM email_verifications WHERE token_hash = ?');
const stmtInsertEmailVerification = sqlite.prepare(
  'INSERT INTO email_verifications (token_hash, profile_id, email, created_at, expires_at) VALUES (?, ?, ?, ?, ?)'
);
const stmtGetIdentityProfile = sqlite.prepare(
  'SELECT profile_id FROM auth_identities WHERE provider = ? AND identifier = ?'
);
const stmtInsertIdentity = sqlite.prepare(
  'INSERT INTO auth_identities (provider, identifier, profile_id, created_at) VALUES (?, ?, ?, ?)'
);
const stmtDeleteIdentityForProfile = sqlite.prepare(
  'DELETE FROM auth_identities WHERE profile_id = ? AND provider = ?'
);
const stmtDeleteProfileIdentities = sqlite.prepare('DELETE FROM auth_identities WHERE profile_id = ?');
const stmtCountReportsSince = sqlite.prepare(
  'SELECT COUNT(*) AS count FROM reports WHERE reporter_id = ? AND created_at >= ?'
);
const stmtUpsertGame = sqlite.prepare(`
  INSERT INTO live_games (id, data, updated_at) VALUES (?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at
`);
const stmtDeleteGame = sqlite.prepare('DELETE FROM live_games WHERE id = ?');
const stmtAllGames = sqlite.prepare('SELECT id, data FROM live_games');
const stmtUpsertRoom = sqlite.prepare(`
  INSERT INTO live_rooms (code, data, updated_at) VALUES (?, ?, ?)
  ON CONFLICT(code) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at
`);
const stmtDeleteRoom = sqlite.prepare('DELETE FROM live_rooms WHERE code = ?');
const stmtAllRooms = sqlite.prepare('SELECT code, data FROM live_rooms');
const stmtGetMeta = sqlite.prepare('SELECT value FROM meta WHERE key = ?');
const stmtSetMeta = sqlite.prepare(
  'INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
);
const stmtUpsertPush = sqlite.prepare(`
  INSERT INTO push_subscriptions (endpoint, profile_id, p256dh, auth, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?)
  ON CONFLICT(endpoint) DO UPDATE SET
    profile_id = excluded.profile_id,
    p256dh = excluded.p256dh,
    auth = excluded.auth,
    updated_at = excluded.updated_at
`);
const stmtDeletePush = sqlite.prepare(
  'DELETE FROM push_subscriptions WHERE profile_id = ? AND endpoint = ?'
);
const stmtDeletePushByEndpoint = sqlite.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?');
const stmtDeleteAllPush = sqlite.prepare('DELETE FROM push_subscriptions WHERE profile_id = ?');
const stmtListPush = sqlite.prepare(
  'SELECT endpoint, p256dh, auth, created_at FROM push_subscriptions WHERE profile_id = ? ORDER BY created_at ASC'
);
const stmtCountPush = sqlite.prepare(
  'SELECT COUNT(*) AS count FROM push_subscriptions WHERE profile_id = ?'
);
const stmtListPushProfileIds = sqlite.prepare('SELECT DISTINCT profile_id FROM push_subscriptions');

function refreshSession(record: ProfileRecord): void {
  record.sessionExpiresAt = Date.now() + SESSION_TTL_MS;
}

function sanitizeRecord(raw: Partial<ProfileRecord>): ProfileRecord {
  const now = Date.now();
  const record = raw as ProfileRecord;
  if (!record.daily || typeof record.daily !== 'object') record.daily = freshDailyRecord();
  if (!Array.isArray(record.fairGames)) record.fairGames = [];
  if (!Array.isArray(record.friendIds)) record.friendIds = [];
  if (!Array.isArray(record.friendRequestIn)) record.friendRequestIn = [];
  if (!Array.isArray(record.friendRequestOut)) record.friendRequestOut = [];
  if (!Array.isArray(record.blockedIds)) record.blockedIds = [];
  if (!Array.isArray(record.owned)) record.owned = [...DEFAULT_OWNED];
  if (!record.equipped || typeof record.equipped !== 'object') record.equipped = { ...DEFAULT_EQUIPPED };
  if (!record.stats || typeof record.stats !== 'object') {
    record.stats = { games: 0, wins: 0, chipsWon: 0, bestStreak: 0, streak: 0, captured: 0 };
  }
  if (typeof record.sessionExpiresAt !== 'number') record.sessionExpiresAt = now + SESSION_TTL_MS;
  if (typeof record.suspendedUntil !== 'number') record.suspendedUntil = null;
  if (typeof record.suspensionReason !== 'string') record.suspensionReason = null;
  if (typeof record.email !== 'string') record.email = null;
  if (typeof record.passwordHash !== 'string') record.passwordHash = null;
  if (typeof record.googleSub !== 'string') record.googleSub = null;
  if (typeof record.microsoftSub !== 'string') record.microsoftSub = null;
  return record;
}

function parseProfileRow(data: string): ProfileRecord | undefined {
  try {
    return sanitizeRecord(JSON.parse(data) as Partial<ProfileRecord>);
  } catch (error) {
    console.error('Skipping unreadable profile row.', error);
    return undefined;
  }
}

/**
 * Move an existing JSON database into SQLite once. The old file is kept as
 * db.json.migrated so nothing is lost. Plain tokens are replaced by hashes.
 */
function migrateLegacyJson(): void {
  if (stmtGetMeta.get('migrated_json') || !fs.existsSync(LEGACY_JSON)) return;
  let parsed: { profiles?: Record<string, Partial<ProfileRecord> & { token?: string }>; purchases?: PurchaseRecord[] };
  try {
    parsed = JSON.parse(fs.readFileSync(LEGACY_JSON, 'utf8'));
  } catch (error) {
    console.error('Legacy data/db.json is unreadable. It was left in place for manual recovery.', error);
    return;
  }
  const now = Date.now();
  const profiles = parsed.profiles ?? {};
  transaction(() => {
    for (const legacy of Object.values(profiles)) {
      if (!legacy || typeof legacy.id !== 'string') continue;
      let tokenHash: string;
      if (typeof legacy.token === 'string' && legacy.token.length > 0) {
        tokenHash = hashToken(legacy.token);
      } else if (typeof legacy.tokenHash === 'string') {
        tokenHash = legacy.tokenHash;
      } else {
        tokenHash = hashToken(crypto.randomBytes(32).toString('hex'));
      }
      const { token: _token, ...rest } = legacy;
      const record = sanitizeRecord({ ...rest, tokenHash, sessionExpiresAt: now + SESSION_TTL_MS } as ProfileRecord);
      cacheRecord(record);
      stmtUpsertProfile.run(record.id, record.tokenHash, JSON.stringify(record), now);
    }
    for (const purchase of parsed.purchases ?? []) {
      if (!purchase?.id || !purchase.profileId) continue;
      const currency = typeof purchase.currency === 'string' ? purchase.currency : 'USD';
      stmtInsertPurchase.run(
        purchase.id,
        purchase.profileId,
        purchase.packId,
        purchase.chips,
        purchase.priceUsd,
        currency,
        typeof purchase.priceLocal === 'number' ? purchase.priceLocal : localPrice(purchase.priceUsd, currency),
        null,
        purchase.createdAt ?? now
      );
    }
    stmtSetMeta.run('migrated_json', String(now));
  });
  try {
    fs.renameSync(LEGACY_JSON, path.join(DATA_DIR, 'db.json.migrated'));
  } catch (error) {
    console.error('Could not rename the legacy db.json after migration.', error);
  }
  console.log(`Migrated ${Object.keys(profiles).length} profiles from data/db.json to SQLite.`);
}

/** Runs fn inside one SQLite transaction. */
/** Reads a small server-side setting saved in the meta table. */
export function getMetaValue(key: string): string | undefined {
  const row = stmtGetMeta.get(key) as { value: string } | undefined;
  return row?.value;
}

export function setMetaValue(key: string, value: string): void {
  stmtSetMeta.run(key, value);
}

/* --------------------------- Push subscriptions -------------------------- */

/** One browser or device that agreed to receive push notifications for a profile. */
export interface PushSubscriptionRow {
  endpoint: string;
  p256dh: string;
  auth: string;
  createdAt: number;
}

/** A profile keeps at most this many push subscriptions; new devices replace the oldest. */
export const MAX_PUSH_SUBSCRIPTIONS = 10;

/** Saves one device subscription. An endpoint always belongs to the last profile that used it. */
export function savePushSubscription(
  profileId: string,
  sub: { endpoint: string; p256dh: string; auth: string }
): void {
  const now = Date.now();
  transaction(() => {
    stmtUpsertPush.run(sub.endpoint, profileId, sub.p256dh, sub.auth, now, now);
    const keep = (stmtListPush.all(profileId) as { endpoint: string }[]).slice(-MAX_PUSH_SUBSCRIPTIONS);
    const keepSet = new Set(keep.map((row) => row.endpoint));
    for (const row of stmtListPush.all(profileId) as { endpoint: string }[]) {
      if (!keepSet.has(row.endpoint)) stmtDeletePushByEndpoint.run(row.endpoint);
    }
  });
}

export function deletePushSubscription(profileId: string, endpoint: string): boolean {
  return Number(stmtDeletePush.run(profileId, endpoint).changes) > 0;
}

export function deletePushSubscriptionByEndpoint(endpoint: string): void {
  stmtDeletePushByEndpoint.run(endpoint);
}

export function listPushSubscriptions(profileId: string): PushSubscriptionRow[] {
  const rows = stmtListPush.all(profileId) as { endpoint: string; p256dh: string; auth: string; created_at: number }[];
  return rows.map((row) => ({
    endpoint: row.endpoint,
    p256dh: row.p256dh,
    auth: row.auth,
    createdAt: row.created_at
  }));
}

export function hasPushSubscriptions(profileId: string): boolean {
  const row = stmtCountPush.get(profileId) as { count: number } | undefined;
  return Boolean(row && row.count > 0);
}

export function deleteAllPushSubscriptions(profileId: string): void {
  stmtDeleteAllPush.run(profileId);
}

/** Profile ids with at least one subscribed device, for the daily reminder sweep. */
export function listPushProfileIds(): string[] {
  return (stmtListPushProfileIds.all() as { profile_id: string }[]).map((row) => row.profile_id);
}

export function transaction<T>(fn: () => T): T {
  sqlite.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    sqlite.exec('COMMIT');
    return result;
  } catch (error) {
    try {
      sqlite.exec('ROLLBACK');
    } catch {
      // The transaction was already closed by SQLite.
    }
    throw error;
  }
}

export function getRecord(id: string): ProfileRecord | undefined {
  const cached = cache.get(id);
  if (cached) return cached;
  const row = stmtGetProfile.get(id) as { data: string } | undefined;
  if (!row) return undefined;
  const record = parseProfileRow(row.data);
  if (record) cacheRecord(record);
  return record;
}

export function findProfileByToken(token: string | undefined | null): ProfileRecord | undefined {
  if (!token || typeof token !== 'string' || token.length > 256) return undefined;
  const row = stmtGetProfileIdByToken.get(hashToken(token)) as { id: string } | undefined;
  if (!row) return undefined;
  const record = getRecord(row.id);
  if (!record) return undefined;
  if (typeof record.sessionExpiresAt === 'number' && record.sessionExpiresAt < Date.now()) {
    return undefined;
  }
  return record;
}

/** Extends the session after a successful use. */
export function touchSession(record: ProfileRecord): void {
  const before = record.sessionExpiresAt;
  refreshSession(record);
  if (Math.abs(record.sessionExpiresAt - before) > 60 * 1000) saveRecord(record);
}

export function saveRecord(record: ProfileRecord): void {
  cacheRecord(record);
  stmtUpsertProfile.run(record.id, record.tokenHash, JSON.stringify(record), Date.now());
}

export function createProfile(): { record: ProfileRecord; token: string } {
  const id = `p_${crypto.randomBytes(8).toString('hex')}`;
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  const record: ProfileRecord = {
    id,
    tokenHash: hashToken(token),
    sessionExpiresAt: now + SESSION_TTL_MS,
    name: `Player ${crypto.randomInt(1000, 10000)}`,
    level: 1,
    xp: 0,
    chips: STARTING_CHIPS,
    owned: [...DEFAULT_OWNED],
    equipped: { ...DEFAULT_EQUIPPED },
    vaultUnlocked: false,
    stats: {
      games: 0,
      wins: 0,
      chipsWon: 0,
      bestStreak: 0,
      streak: 0,
      captured: 0
    },
    daily: freshDailyRecord(),
    timeZone: null,
    language: null,
    fairGames: [],
    friendIds: [],
    friendRequestIn: [],
    friendRequestOut: [],
    blockedIds: [],
    suspendedUntil: null,
    suspensionReason: null,
    email: null,
    emailVerified: false,
    passwordHash: null,
    googleSub: null,
    microsoftSub: null,
    createdAt: now
  };
  saveRecord(record);
  return { record, token };
}

function summariesFor(ids: string[]): FriendSummary[] {
  const out: FriendSummary[] = [];
  const seen = new Set<string>();
  for (const id of ids ?? []) {
    if (seen.has(id)) continue;
    const other = getRecord(id);
    if (!other) continue;
    seen.add(id);
    out.push({
      playerId: other.id,
      name: other.name,
      avatarId: other.equipped.avatar,
      level: other.level
    });
  }
  return out;
}

export function publicProfile(record: ProfileRecord): Profile {
  const {
    tokenHash: _tokenHash,
    sessionExpiresAt: _sessionExpiresAt,
    daily,
    timeZone: _timeZone,
    language: _language,
    fairGames: _fairGames,
    friendIds,
    friendRequestIn,
    friendRequestOut,
    blockedIds,
    passwordHash: _passwordHash,
    googleSub: _googleSub,
    microsoftSub: _microsoftSub,
    ...profile
  } = record;
  return {
    ...profile,
    email: record.email ?? null,
    hasPassword: Boolean(record.passwordHash),
    hasGoogle: Boolean(record.googleSub),
    hasMicrosoft: Boolean(record.microsoftSub),
    emailVerified: Boolean(record.emailVerified || record.googleSub || record.microsoftSub),
    suspendedUntil: record.suspendedUntil ?? null,
    suspensionReason: record.suspensionReason ?? null,
    hasRecoveryCode: Boolean(stmtGetRecoveryByProfile.get(record.id)),
    friends: summariesFor(friendIds ?? []),
    friendRequests: summariesFor(friendRequestIn ?? []),
    sentFriendRequests: summariesFor(friendRequestOut ?? []),
    blocked: summariesFor(blockedIds ?? []),
    daily: computeDailyStatus(daily)
  };
}

interface PurchaseRow {
  id: string;
  profile_id: string;
  pack_id: string;
  chips: number;
  price_usd: number;
  currency: string | null;
  price_local: number | null;
  test: number;
  created_at: number;
}

function purchaseFromRow(row: PurchaseRow): PurchaseRecord {
  const currency = row.currency || 'USD';
  return {
    id: row.id,
    profileId: row.profile_id,
    packId: row.pack_id,
    chips: row.chips,
    priceUsd: row.price_usd,
    currency,
    priceLocal: row.price_local ?? localPrice(row.price_usd, currency),
    test: true,
    createdAt: row.created_at
  };
}

/** Find the purchase already made for a checkout attempt, if any. */
export function findPurchaseByIdempotencyKey(
  profileId: string,
  idempotencyKey: string
): PurchaseRecord | undefined {
  const row = stmtGetPurchaseByIdem.get(profileId, idempotencyKey) as unknown as PurchaseRow | undefined;
  return row ? purchaseFromRow(row) : undefined;
}

export function recordTestPurchase(
  record: ProfileRecord,
  pack: ChipPack,
  currencyCode = 'USD',
  idempotencyKey: string | null = null
): PurchaseRecord {
  const currency = String(currencyCode || 'USD').trim().toUpperCase();
  const purchase: PurchaseRecord = {
    id: `order_${crypto.randomBytes(6).toString('hex')}`,
    profileId: record.id,
    packId: pack.id,
    chips: pack.chips,
    priceUsd: pack.priceUsd,
    currency,
    priceLocal: localPrice(pack.priceUsd, currency),
    test: true,
    createdAt: Date.now()
  };
  transaction(() => {
    record.chips += pack.chips;
    record.vaultUnlocked = true;
    saveRecord(record);
    stmtInsertPurchase.run(
      purchase.id,
      purchase.profileId,
      purchase.packId,
      purchase.chips,
      purchase.priceUsd,
      purchase.currency,
      purchase.priceLocal,
      idempotencyKey,
      purchase.createdAt
    );
  });
  return purchase;
}

/** Add paid Mega Wheel spins to a profile and save the purchase row. */
export function recordMegaSpinPurchase(
  record: ProfileRecord,
  currencyCode = 'USD',
  idempotencyKey: string | null = null
): PurchaseRecord {
  const currency = String(currencyCode || 'USD').trim().toUpperCase();
  const purchase: PurchaseRecord = {
    id: `order_${crypto.randomBytes(6).toString('hex')}`,
    profileId: record.id,
    packId: MEGA_SPIN_PACK.id,
    chips: 0,
    priceUsd: MEGA_SPIN_PACK.priceUsd,
    currency,
    priceLocal: localPrice(MEGA_SPIN_PACK.priceUsd, currency),
    test: true,
    createdAt: Date.now()
  };
  transaction(() => {
    record.daily.megaSpins = Math.max(0, record.daily.megaSpins || 0) + MEGA_SPIN_PACK.spins;
    saveRecord(record);
    stmtInsertPurchase.run(
      purchase.id,
      purchase.profileId,
      purchase.packId,
      purchase.chips,
      purchase.priceUsd,
      purchase.currency,
      purchase.priceLocal,
      idempotencyKey,
      purchase.createdAt
    );
  });
  return purchase;
}

export function recentPurchaseCount(profileId: string, since: number): number {
  const row = stmtCountPurchasesSince.get(profileId, since) as { count: number } | undefined;
  return row?.count ?? 0;
}

export function lastPurchaseAt(profileId: string): number {
  const row = stmtLastPurchaseAt.get(profileId) as { last: number | null } | undefined;
  return row?.last ?? 0;
}

/* --------------------------- Account recovery ---------------------------- */

const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const RECOVERY_LENGTH = 16;

/** Create a readable 16-character recovery code in four groups. */
export function generateRecoveryCode(): string {
  let raw = '';
  for (let i = 0; i < RECOVERY_LENGTH; i += 1) {
    raw += RECOVERY_ALPHABET[crypto.randomInt(0, RECOVERY_ALPHABET.length)];
  }
  return raw.match(/.{1,4}/g)!.join('-');
}

/** Uppercase and remove spaces or dashes so people can type the code freely. */
export function normalizeRecoveryCode(raw: string): string {
  return String(raw ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function setRecoveryCode(record: ProfileRecord, code: string): void {
  const normalized = normalizeRecoveryCode(code);
  transaction(() => {
    stmtDeleteRecoveryByProfile.run(record.id);
    stmtInsertRecovery.run(hashToken(normalized), record.id, Date.now());
  });
}

export function findProfileByRecoveryCode(code: string): ProfileRecord | undefined {
  const normalized = normalizeRecoveryCode(code);
  if (normalized.length !== RECOVERY_LENGTH) return undefined;
  const row = stmtGetRecovery.get(hashToken(normalized)) as { profile_id: string } | undefined;
  if (!row) return undefined;
  return getRecord(row.profile_id);
}

export function recoveryCodeLength(): number {
  return RECOVERY_LENGTH;
}

/* ---------------------------- Password reset ----------------------------- */

/** Store one new reset token hash for a profile. Older tokens for that profile stop working. */
export function createPasswordReset(profileId: string, tokenHash: string, ttlMs: number): void {
  const now = Date.now();
  const expiresAt = now + Math.max(1000, ttlMs);
  transaction(() => {
    stmtDeleteExpiredPasswordResets.run(now);
    stmtDeletePasswordResetsByProfile.run(profileId);
    stmtInsertPasswordReset.run(tokenHash, profileId, now, expiresAt);
  });
}

/** Use a reset token once. Returns the profile id while the token is valid and not expired. */
export function consumePasswordReset(tokenHash: string): string | undefined {
  return transaction(() => {
    const row = stmtGetPasswordReset.get(tokenHash) as
      | { profile_id: string; expires_at: number }
      | undefined;
    if (!row) return undefined;
    stmtDeletePasswordReset.run(tokenHash);
    if (row.expires_at <= Date.now()) return undefined;
    return row.profile_id;
  });
}

/** Drop every reset token for a profile, for example after a password change. */
export function clearPasswordResets(profileId: string): void {
  stmtDeletePasswordResetsByProfile.run(profileId);
}

/* --------------------------- Email verification -------------------------- */

/** Store one new verification token hash for a profile and its email. Older links stop working. */
export function createEmailVerification(
  profileId: string,
  email: string,
  tokenHash: string,
  ttlMs: number
): void {
  const now = Date.now();
  const expiresAt = now + Math.max(1000, ttlMs);
  transaction(() => {
    stmtDeleteExpiredEmailVerifications.run(now);
    stmtDeleteEmailVerificationsByProfile.run(profileId);
    stmtInsertEmailVerification.run(tokenHash, profileId, email, now, expiresAt);
  });
}

/** Use a verification token once. Returns the profile id and email while it is valid. */
export function consumeEmailVerification(
  tokenHash: string
): { profileId: string; email: string } | undefined {
  return transaction(() => {
    const row = stmtGetEmailVerification.get(tokenHash) as
      | { profile_id: string; email: string; expires_at: number }
      | undefined;
    if (!row) return undefined;
    stmtDeleteEmailVerification.run(tokenHash);
    if (row.expires_at <= Date.now()) return undefined;
    return { profileId: row.profile_id, email: row.email };
  });
}

/** Drop every verification link for a profile, for example when the email changes. */
export function clearEmailVerifications(profileId: string): void {
  stmtDeleteEmailVerificationsByProfile.run(profileId);
}

/** Issue a new session token and invalidate the old one. */
export function rotateSessionToken(record: ProfileRecord): string {
  const token = crypto.randomBytes(32).toString('hex');
  record.tokenHash = hashToken(token);
  record.sessionExpiresAt = Date.now() + SESSION_TTL_MS;
  saveRecord(record);
  return token;
}

/* --------------------------- Email and Google auth ------------------------ */

/** Lowercase and trim an email address for storage and lookups. */
export function normalizeEmail(raw: string): string {
  return String(raw ?? '').trim().toLowerCase();
}

/** Find the profile that owns an email login. */
export function findProfileByEmail(email: string): ProfileRecord | undefined {
  const normalized = normalizeEmail(email);
  if (!normalized) return undefined;
  const row = stmtGetIdentityProfile.get('email', normalized) as { profile_id: string } | undefined;
  if (!row) return undefined;
  return getRecord(row.profile_id);
}

/** Find the profile linked to a Google account subject ID. */
export function findProfileByGoogleSub(sub: string): ProfileRecord | undefined {
  if (!sub) return undefined;
  const row = stmtGetIdentityProfile.get('google', sub) as { profile_id: string } | undefined;
  if (!row) return undefined;
  return getRecord(row.profile_id);
}

/** Find the profile linked to a Microsoft account ID. */
export function findProfileByMicrosoftSub(sub: string): ProfileRecord | undefined {
  if (!sub) return undefined;
  const row = stmtGetIdentityProfile.get('microsoft', sub) as { profile_id: string } | undefined;
  if (!row) return undefined;
  return getRecord(row.profile_id);
}

/**
 * Link one sign-in identity (email, Google or Microsoft subject) to a profile.
 * Returns false when another profile already owns that identity.
 */
export function linkAuthIdentity(
  record: ProfileRecord,
  provider: 'email' | 'google' | 'microsoft',
  identifier: string
): boolean {
  const value = provider === 'email' ? normalizeEmail(identifier) : identifier;
  if (!value) return false;
  const existing = stmtGetIdentityProfile.get(provider, value) as { profile_id: string } | undefined;
  if (existing && existing.profile_id !== record.id) return false;
  if (existing?.profile_id === record.id) return true;
  transaction(() => {
    stmtDeleteIdentityForProfile.run(record.id, provider);
    stmtInsertIdentity.run(provider, value, record.id, Date.now());
  });
  return true;
}

/* ------------------------- Admin and data export -------------------------- */

interface ReportRow {
  id: string;
  reporter_id: string;
  target_id: string;
  game_id: string | null;
  message_id: string | null;
  text: string;
  reason: string;
  created_at: number;
  status: string;
  handled_by: string | null;
  handled_at: number | null;
}

function mapReport(row: ReportRow): StoredReport {
  return {
    id: row.id,
    reporterId: row.reporter_id,
    targetId: row.target_id,
    gameId: row.game_id,
    messageId: row.message_id,
    text: row.text,
    reason: row.reason,
    createdAt: row.created_at,
    status: (row.status === 'resolved' || row.status === 'dismissed' ? row.status : 'open') as ReportStatus,
    handledBy: row.handled_by ?? null,
    handledAt: row.handled_at ?? null
  };
}

export function listReports(status: ReportStatus | 'all'): StoredReport[] {
  const rows =
    status === 'all'
      ? (stmtListReports.all() as unknown as ReportRow[])
      : (stmtListReportsByStatus.all(status) as unknown as ReportRow[]);
  return rows.map(mapReport);
}

export function resolveReport(id: string, status: 'resolved' | 'dismissed', handledBy: string): boolean {
  const result = stmtResolveReport.run(status, handledBy, Date.now(), id);
  return Number(result.changes) > 0;
}

export function reportCounts(): Record<ReportStatus, number> {
  const counts: Record<ReportStatus, number> = { open: 0, resolved: 0, dismissed: 0 };
  const rows = stmtReportCounts.all() as { status: string; count: number }[];
  for (const row of rows) {
    if (row.status === 'open' || row.status === 'resolved' || row.status === 'dismissed') {
      counts[row.status] = row.count;
    }
  }
  return counts;
}

/* ------------------------------- Moderators ------------------------------- */

export interface ModeratorRecord {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: number;
  createdBy: string;
  lastLoginAt: number | null;
}

interface ModeratorRow {
  id: string;
  username: string;
  password_hash: string;
  created_at: number;
  created_by: string;
  last_login_at: number | null;
}

function mapModerator(row: ModeratorRow): ModeratorRecord {
  return {
    id: row.id,
    username: row.username,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
    createdBy: row.created_by,
    lastLoginAt: row.last_login_at ?? null
  };
}

const stmtInsertModerator = sqlite.prepare(
  'INSERT INTO moderators (id, username, password_hash, created_at, created_by, last_login_at) VALUES (?, ?, ?, ?, ?, NULL)'
);
const stmtGetModeratorByUsername = sqlite.prepare('SELECT * FROM moderators WHERE username = ?');
const stmtGetModeratorById = sqlite.prepare('SELECT * FROM moderators WHERE id = ?');
const stmtListModerators = sqlite.prepare('SELECT * FROM moderators ORDER BY username ASC');
const stmtCountModerators = sqlite.prepare('SELECT COUNT(*) AS count FROM moderators');
const stmtDeleteModerator = sqlite.prepare('DELETE FROM moderators WHERE id = ?');
const stmtMarkModeratorLogin = sqlite.prepare('UPDATE moderators SET last_login_at = ? WHERE id = ?');
const stmtInsertModeratorSession = sqlite.prepare(
  'INSERT INTO moderator_sessions (token_hash, moderator_id, created_at, expires_at) VALUES (?, ?, ?, ?)'
);
const stmtGetModeratorSession = sqlite.prepare(
  'SELECT moderator_id, expires_at FROM moderator_sessions WHERE token_hash = ?'
);
const stmtDeleteModeratorSession = sqlite.prepare('DELETE FROM moderator_sessions WHERE token_hash = ?');
const stmtDeleteModeratorSessions = sqlite.prepare('DELETE FROM moderator_sessions WHERE moderator_id = ?');
const stmtPurgeModeratorSessions = sqlite.prepare('DELETE FROM moderator_sessions WHERE expires_at <= ?');

export function moderatorCount(): number {
  const row = stmtCountModerators.get() as { count: number } | undefined;
  return row?.count ?? 0;
}

export function listModerators(): ModeratorRecord[] {
  return (stmtListModerators.all() as unknown as ModeratorRow[]).map(mapModerator);
}

export function getModeratorByUsername(username: string): ModeratorRecord | null {
  const row = stmtGetModeratorByUsername.get(username) as ModeratorRow | undefined;
  return row ? mapModerator(row) : null;
}

export function getModeratorById(id: string): ModeratorRecord | null {
  const row = stmtGetModeratorById.get(id) as ModeratorRow | undefined;
  return row ? mapModerator(row) : null;
}

/** Inserts a named moderator. Returns false when the username is taken. */
export function createModerator(
  id: string,
  username: string,
  passwordHash: string,
  createdBy: string
): boolean {
  try {
    stmtInsertModerator.run(id, username, passwordHash, Date.now(), createdBy);
    return true;
  } catch {
    return false;
  }
}

export function deleteModerator(id: string): boolean {
  return transaction(() => {
    stmtDeleteModeratorSessions.run(id);
    return Number(stmtDeleteModerator.run(id).changes) > 0;
  });
}

export function markModeratorLogin(id: string): void {
  stmtMarkModeratorLogin.run(Date.now(), id);
}

export function createModeratorSession(tokenHash: string, moderatorId: string, expiresAt: number): void {
  stmtPurgeModeratorSessions.run(Date.now());
  stmtInsertModeratorSession.run(tokenHash, moderatorId, Date.now(), expiresAt);
}

/** Finds the moderator for a live session token hash, or null when expired. */
export function getModeratorBySession(tokenHash: string): ModeratorRecord | null {
  const row = stmtGetModeratorSession.get(tokenHash) as
    | { moderator_id: string; expires_at: number }
    | undefined;
  if (!row) return null;
  if (row.expires_at <= Date.now()) {
    stmtDeleteModeratorSession.run(tokenHash);
    return null;
  }
  return getModeratorById(row.moderator_id);
}

export function deleteModeratorSession(tokenHash: string): void {
  stmtDeleteModeratorSession.run(tokenHash);
}

export function listPurchases(profileId: string): PurchaseRecord[] {
  const rows = stmtListPurchases.all(profileId) as unknown as PurchaseRow[];
  return rows.map(purchaseFromRow);
}

/** Every profile with a suspension still in force, for the moderation console. */
export function listSuspendedProfiles(now = Date.now()): ProfileRecord[] {
  const rows = stmtAllProfileIds.all() as { id: string }[];
  const out: ProfileRecord[] = [];
  for (const row of rows) {
    const record = getRecord(row.id);
    if (record && typeof record.suspendedUntil === 'number' && record.suspendedUntil > now) {
      out.push(record);
    }
  }
  return out;
}

/** Find profiles by id or display name for the moderation console. */
export function searchProfiles(query: string): ProfileRecord[] {
  const needle = query.trim().toLowerCase();
  const rows = stmtAllProfileIds.all() as { id: string }[];
  const out: ProfileRecord[] = [];
  for (const row of rows) {
    const record = getRecord(row.id);
    if (!record) continue;
    if (
      needle &&
      !record.id.toLowerCase().includes(needle) &&
      !record.name.toLowerCase().includes(needle)
    ) {
      continue;
    }
    out.push(record);
    if (out.length >= 50) break;
  }
  return out;
}

export function recentReportCount(reporterId: string, since: number): number {
  const row = stmtCountReportsSince.get(reporterId, since) as { count: number } | undefined;
  return row?.count ?? 0;
}

export function recordReport(report: Omit<ModerationReport, 'id' | 'createdAt'>): ModerationReport {
  const full: ModerationReport = {
    ...report,
    id: `rep_${crypto.randomBytes(8).toString('hex')}`,
    createdAt: Date.now()
  };
  stmtInsertReport.run(
    full.id,
    full.reporterId,
    full.targetId,
    full.gameId,
    full.messageId,
    full.text,
    full.reason,
    full.createdAt
  );
  return full;
}

/** Deletes a profile and every personal link to it. */
export function deleteProfile(id: string): boolean {
  const record = getRecord(id);
  if (!record) return false;
  transaction(() => {
    const ids = (stmtAllProfileIds.all() as { id: string }[]).map((row) => row.id);
    for (const otherId of ids) {
      if (otherId === id) continue;
      const other = getRecord(otherId);
      if (!other) continue;
      const friendIds = (other.friendIds ?? []).filter((value) => value !== id);
      const requestIn = (other.friendRequestIn ?? []).filter((value) => value !== id);
      const requestOut = (other.friendRequestOut ?? []).filter((value) => value !== id);
      const blockedIds = (other.blockedIds ?? []).filter((value) => value !== id);
      if (
        friendIds.length !== (other.friendIds ?? []).length ||
        requestIn.length !== (other.friendRequestIn ?? []).length ||
        requestOut.length !== (other.friendRequestOut ?? []).length ||
        blockedIds.length !== (other.blockedIds ?? []).length
      ) {
        other.friendIds = friendIds;
        other.friendRequestIn = requestIn;
        other.friendRequestOut = requestOut;
        other.blockedIds = blockedIds;
        saveRecord(other);
      }
    }
    stmtDeleteReports.run(id, id);
    stmtDeletePurchases.run(id);
    stmtDeleteRecoveryByProfile.run(id);
    stmtDeletePasswordResetsByProfile.run(id);
    stmtDeleteEmailVerificationsByProfile.run(id);
    stmtDeleteProfileIdentities.run(id);
    stmtDeleteAllPush.run(id);
    stmtDeleteProfile.run(id);
    cache.delete(id);
  });
  return true;
}

/* ------------------------------ Live runtime ----------------------------- */

export function saveLiveGame(id: string, data: unknown): void {
  stmtUpsertGame.run(id, JSON.stringify(data), Date.now());
}

export function deleteLiveGame(id: string): void {
  stmtDeleteGame.run(id);
}

export function loadLiveGames(): { id: string; data: unknown }[] {
  const rows = stmtAllGames.all() as { id: string; data: string }[];
  const out: { id: string; data: unknown }[] = [];
  for (const row of rows) {
    try {
      out.push({ id: row.id, data: JSON.parse(row.data) });
    } catch (error) {
      console.error('Skipping unreadable live game snapshot.', row.id, error);
      stmtDeleteGame.run(row.id);
    }
  }
  return out;
}

export function saveLiveRoom(code: string, data: unknown): void {
  stmtUpsertRoom.run(code, JSON.stringify(data), Date.now());
}

export function deleteLiveRoom(code: string): void {
  stmtDeleteRoom.run(code);
}

export function loadLiveRooms(): { code: string; data: unknown }[] {
  const rows = stmtAllRooms.all() as { code: string; data: string }[];
  const out: { code: string; data: unknown }[] = [];
  for (const row of rows) {
    try {
      out.push({ code: row.code, data: JSON.parse(row.data) });
    } catch (error) {
      console.error('Skipping unreadable live room snapshot.', row.code, error);
      stmtDeleteRoom.run(row.code);
    }
  }
  return out;
}

export function profileCount(): number {
  const row = sqlite.prepare('SELECT COUNT(*) AS count FROM profiles').get() as { count: number } | undefined;
  return row?.count ?? 0;
}

export function dbHealthy(): boolean {
  try {
    stmtGetMeta.get('health');
    return true;
  } catch {
    return false;
  }
}

export function closeDb(): void {
  try {
    sqlite.close();
  } catch {
    // Already closed.
  }
}

migrateLegacyJson();
