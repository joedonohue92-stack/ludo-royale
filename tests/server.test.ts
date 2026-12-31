import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import crypto from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { io, type Socket } from 'socket.io-client';
import type { Ack, GameEndPayload, GameState, RoomState } from '../shared/types';
import { localTimeParts, utcDayKey } from '../shared/daily';
import { pushMessage } from '../shared/pushText';
import { CURRENCIES, PACK_PRICE_TIERS_USD, formatLocalPrice, localPrice } from '../shared/currency';
import { DAILY_WHEEL_SEGMENTS, STARTING_CHIPS } from '../shared/catalog';
import { verifiedEmailLinkDecision } from '../shared/authLinking';

test('local prices use familiar price points instead of raw exchange rates', () => {
  assert.equal(localPrice(0.99, 'USD'), 0.99);
  assert.equal(localPrice(1.99, 'USD'), 1.99);
  assert.equal(formatLocalPrice(0.99, 'GBP'), '£0.99');
  assert.equal(formatLocalPrice(1.99, 'GBP'), '£1.99');
  assert.equal(localPrice(0.99, 'EUR'), 0.99);
  assert.equal(localPrice(0.99, 'INR'), 99);
  assert.equal(localPrice(0.99, 'JPY'), 150);
  assert.equal(localPrice(0.99, 'CAD'), 1.49);
  assert.equal(localPrice(39.99, 'NGN'), 64000);
  for (const currency of CURRENCIES) {
    for (const usd of PACK_PRICE_TIERS_USD) {
      const price = localPrice(usd, currency.code);
      assert.ok(Number.isFinite(price) && price > 0, `${currency.code} $${usd} -> ${price}`);
      if (currency.decimals === 2) {
        assert.equal(Number(price.toFixed(2)), price, `${currency.code} $${usd} should have whole cents`);
      } else {
        assert.equal(Number.isInteger(price), true, `${currency.code} $${usd} should be a whole unit`);
      }
    }
  }
});

interface TestServer {
  url: string;
  port: number;
  dataDir: string;
  child: ChildProcess;
  logs: () => string;
  stop: () => Promise<void>;
}

async function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const address = srv.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      srv.close(() => resolve(port));
    });
  });
}

async function startServer(
  env: Record<string, string> = {},
  reuse?: { dataDir: string; port: number }
): Promise<TestServer> {
  const dataDir = reuse?.dataDir ?? (await mkdtemp(path.join(os.tmpdir(), 'ludo-test-')));
  const port = reuse?.port ?? (await freePort());
  let output = '';
  const child = spawn(process.execPath, ['--import', 'tsx', 'server/index.ts'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      DATA_DIR: dataDir,
      PORT: String(port),
      BOT_PACE: '0.05',
      TURN_WAIT_MS: '2500',
      TURN_PASS_MS: '10',
      NO_MOVES_WAIT_MS: '30',
      DISCONNECT_GRACE_MS: '1200',
      ROOM_RESERVE_MS: '1200',
      SEED_WAIT_MS: '120',
      NODE_ENV: 'test',
      ...env
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  child.stdout?.on('data', (chunk) => {
    output += chunk.toString();
  });
  child.stderr?.on('data', (chunk) => {
    output += chunk.toString();
  });

  const url = `http://127.0.0.1:${port}`;
  const server: TestServer = {
    url,
    port,
    dataDir,
    child,
    logs: () => output,
    stop: async () => {
      if (child.exitCode !== null) {
        if (!reuse) await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
        return;
      }
      child.kill('SIGTERM');
      await new Promise<void>((resolve) => {
        const timer = setTimeout(() => {
          child.kill('SIGKILL');
          resolve();
        }, 4000);
        child.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
      });
      if (!reuse) await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
    }
  };

  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`Server exited early:\n${output}`);
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return server;
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  await server.stop();
  throw new Error(`Server did not become ready:\n${output}`);
}

async function createSession(url: string, token = ''): Promise<{ token: string; profile: { id: string; chips: number } }> {
  const res = await fetch(`${url}/api/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(token ? { token } : {})
  });
  assert.equal(res.status, 200);
  return (await res.json()) as { token: string; profile: { id: string; chips: number } };
}

async function getProfile(url: string, token: string) {
  const res = await fetch(`${url}/api/profile`, { headers: { 'x-session-token': token } });
  return {
    status: res.status,
    body: (await res.json()) as {
      profile: {
        id: string;
        name: string;
        chips: number;
        stats: { games: number; wins: number };
        daily: {
          adCredits: number;
          adChipAvailable: boolean;
          botPrizeAvailable: boolean;
        };
        friends: { playerId: string; name: string }[];
        friendRequests: { playerId: string; name: string }[];
        sentFriendRequests: { playerId: string; name: string }[];
        blocked: unknown[];
        suspendedUntil: number | null;
        suspensionReason: string | null;
        hasRecoveryCode: boolean;
        emailVerified: boolean;
      };
    }
  };
}

function waitForEvent<T>(
  socket: Socket,
  event: string,
  predicate?: (data: T) => boolean,
  timeoutMs = 6000
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(event, handler);
      reject(new Error(`Timed out waiting for ${event}`));
    }, timeoutMs);
    const handler = (data: T) => {
      if (predicate && !predicate(data)) return;
      clearTimeout(timer);
      socket.off(event, handler);
      resolve(data);
    };
    socket.on(event, handler);
  });
}

async function connectSocket(url: string, token: string): Promise<Socket> {
  const socket = io(url, { auth: { token }, transports: ['websocket'], reconnection: false, forceNew: true });
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Socket connect timeout')), 6000);
    socket.once('connect', () => {
      clearTimeout(timer);
      resolve();
    });
    socket.once('connect_error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
  });
  return socket;
}

function emitAck<T extends Ack = Ack>(socket: Socket, event: string, payload: unknown = {}): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Ack timeout for ${event}`)), 6000);
    socket.emit(event, payload, (res: T) => {
      clearTimeout(timer);
      resolve(res);
    });
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitUntil(check: () => Promise<boolean> | boolean, timeoutMs = 6000): Promise<void> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await check()) return;
    await sleep(80);
  }
  throw new Error('Condition was not met in time.');
}

/** Decrypts an aes128gcm Web Push body the way the subscribed browser would. */
function decryptPushBody(body: Buffer, keys: { p256dh: string; auth: string }, ecdh: crypto.ECDH): string {
  const toBuffer = (value: string) => Buffer.from(value.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
  const salt = body.subarray(0, 16);
  const keyIdLength = body.readUInt8(20);
  const asPublic = body.subarray(21, 21 + keyIdLength);
  const ciphertext = body.subarray(21 + keyIdLength);
  const uaPublic = toBuffer(keys.p256dh);
  const sharedSecret = ecdh.computeSecret(asPublic);
  const keyInfo = Buffer.concat([Buffer.from('WebPush: info\0', 'ascii'), uaPublic, asPublic]);
  const ikm = Buffer.from(crypto.hkdfSync('sha256', sharedSecret, toBuffer(keys.auth), keyInfo, 32));
  const cek = Buffer.from(
    crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0', 'ascii'), 16)
  );
  const nonce = Buffer.from(
    crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0', 'ascii'), 12)
  );
  const tag = ciphertext.subarray(ciphertext.length - 16);
  const data = ciphertext.subarray(0, ciphertext.length - 16);
  const decipher = crypto.createDecipheriv('aes-128-gcm', cek, nonce);
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([decipher.update(data), decipher.final()]);
  return plaintext.subarray(0, plaintext.length - 1).toString('utf8');
}

test('one seat per profile, human-only pot, reconnect before bot takeover', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());

  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const sa = await connectSocket(server.url, a.token);
  const sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });

  const created = await emitAck<Ack & { room?: RoomState }>(sa, 'room:create', { tierId: 'fremont' });
  assert.equal(created.ok, true);
  const code = created.room!.code;
  assert.equal(created.room!.players.length, 1);

  // Same profile joins its own room again: still one seat.
  const again = await emitAck<Ack & { room?: RoomState }>(sa, 'room:join', { code });
  assert.equal(again.ok, true);
  assert.equal(again.room!.players.length, 1);

  // Same profile from a second socket: still one seat.
  const sa2 = await connectSocket(server.url, a.token);
  const again2 = await emitAck<Ack & { room?: RoomState }>(sa2, 'room:join', { code });
  assert.equal(again2.ok, true);
  assert.equal(again2.room!.players.length, 1);
  sa2.disconnect();

  const joined = await emitAck<Ack & { room?: RoomState }>(sb, 'room:join', { code });
  assert.equal(joined.ok, true);
  assert.equal(joined.room!.players.length, 2);

  // Fill the two remaining seats with bots.
  for (let index = 0; index < 2; index += 1) {
    const bot = await emitAck<Ack & { room?: RoomState }>(sa, 'room:addBot');
    assert.equal(bot.ok, true, JSON.stringify(bot));
  }

  const startPromise = waitForEvent<{ state: GameState }>(sa, 'game:start');
  const startPromiseB = waitForEvent<{ state: GameState }>(sb, 'game:start');
  const started = await emitAck(sa, 'room:start');
  assert.equal(started.ok, true, JSON.stringify(started));
  const [{ state: stateA }, { state: stateB }] = await Promise.all([startPromise, startPromiseB]);
  assert.equal(stateA.id, stateB.id);
  assert.equal(stateA.players.filter((p) => !p.isBot).length, 2);
  assert.equal(stateA.players.length, 4);
  // Private rooms are free play: no entry, no pot and no rewards.
  assert.equal(stateA.private, true);
  assert.equal(stateA.entry, 0);
  assert.equal(stateA.pot, 0);

  // Neither human was charged.
  const [profileA, profileB] = await Promise.all([getProfile(server.url, a.token), getProfile(server.url, b.token)]);
  assert.equal(profileA.body.profile.chips, STARTING_CHIPS);
  assert.equal(profileB.body.profile.chips, STARTING_CHIPS);

  // Both devices add a fair seed so the ceremony locks the client seed.
  const seed = 'ab'.repeat(16);
  await emitAck(sa, 'fair:contribute', { gameId: stateA.id, seed });
  await emitAck(sb, 'fair:contribute', { gameId: stateA.id, seed });
  await sleep(250);

  // B disconnects: seat is held and marked offline, never replaced immediately.
  const offlineSeen = waitForEvent<GameState>(
    sa,
    'game:state',
    (state) => state.id === stateA.id && state.players.some((p) => p.id === b.profile.id && !p.connected && !p.isBot)
  );
  sb.disconnect();
  const offlineState = await offlineSeen;
  const bSeatOffline = offlineState.players.find((p) => p.id === b.profile.id);
  assert.ok(bSeatOffline);
  assert.equal(bSeatOffline!.isBot, false);
  assert.equal(bSeatOffline!.connected, false);

  // B reconnects inside the grace window and takes the same seat back.
  const sb2 = await connectSocket(server.url, b.token);
  const resume = await emitAck<Ack & { state?: GameState; removed?: unknown }>(sb2, 'game:resume');
  assert.equal(resume.ok, true);
  assert.ok(resume.state, 'expected the held game seat back');
  assert.equal(resume.state!.id, stateA.id);
  const bBack = resume.state!.players.find((p) => p.id === b.profile.id);
  assert.equal(bBack!.isBot, false);
  assert.equal(bBack!.connected, true);
  assert.equal(resume.removed, undefined);

  // B disconnects again and stays away past the grace window. A bot takes over.
  sb2.disconnect();
  await waitUntil(async () => {
    const res = await fetch(`${server.url}/api/fairness`, { headers: { 'x-session-token': b.token } });
    const body = (await res.json()) as { games: { id: string; won: boolean }[] };
    return body.games.some((game) => game.id === stateA.id && game.won === false);
  }, 5000);

  const sb3 = await connectSocket(server.url, b.token);
  const removedResume = await emitAck<Ack & { removed?: { reason: string; message: string }; state?: GameState }>(
    sb3,
    'game:resume'
  );
  assert.equal(removedResume.ok, true);
  assert.equal(removedResume.state, undefined);
  assert.ok(removedResume.removed, 'expected a removed notice after bot takeover');
  assert.equal(removedResume.removed!.reason, 'disconnected');
  assert.match(removedResume.removed!.message, /bot took over/i);
  sb3.disconnect();

  // The abandoned private seat keeps a verifiable fairness record but no stats or chip loss.
  const fairness = (await (
    await fetch(`${server.url}/api/fairness`, { headers: { 'x-session-token': b.token } })
  ).json()) as { games: { id: string; won: boolean }[] };
  assert.ok(fairness.games.some((game) => game.id === stateA.id && game.won === false));
  const bAfter = await getProfile(server.url, b.token);
  assert.equal(bAfter.body.profile.stats.games, 0);
  assert.equal(bAfter.body.profile.chips, STARTING_CHIPS);
});

test('private rooms are free at any level: no entry fee and no pot', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const sa = await connectSocket(server.url, a.token);
  const sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });

  // Level 1 players can open and join a top-room private lobby for free.
  const created = await emitAck<Ack & { room?: RoomState }>(sa, 'room:create', { tierId: 'highroller' });
  assert.equal(created.ok, true, JSON.stringify(created));
  assert.equal(created.room!.entry, 0);
  const joined = await emitAck<Ack & { room?: RoomState }>(sb, 'room:join', { code: created.room!.code });
  assert.equal(joined.ok, true, JSON.stringify(joined));
  assert.equal(joined.room!.entry, 0);

  const startA = waitForEvent<{ state: GameState }>(sa, 'game:start');
  const startB = waitForEvent<{ state: GameState }>(sb, 'game:start');
  const started = await emitAck(sa, 'room:start');
  assert.equal(started.ok, true, JSON.stringify(started));
  const [{ state: stateA }, { state: stateB }] = await Promise.all([startA, startB]);
  assert.equal(stateA.private, true);
  assert.equal(stateA.entry, 0);
  assert.equal(stateA.pot, 0);
  assert.equal(stateA.tierId, 'highroller');
  assert.equal(stateB.private, true);

  const [profileA, profileB] = await Promise.all([getProfile(server.url, a.token), getProfile(server.url, b.token)]);
  assert.equal(profileA.body.profile.chips, STARTING_CHIPS);
  assert.equal(profileB.body.profile.chips, STARTING_CHIPS);
});

test('HTTP hardening, purchase limits, test checkout gate and account deletion', async (t) => {
  const server = await startServer({ TEST_PURCHASES_ENABLED: '1', TEST_PURCHASE_DAILY_LIMIT: '1' });
  t.after(() => server.stop());

  // Security headers.
  const health = await fetch(`${server.url}/api/health`);
  const healthBody = (await health.json()) as { ok: boolean; db: boolean };
  assert.equal(health.status, 200);
  assert.equal(healthBody.ok, true);
  assert.equal(healthBody.db, true);
  assert.match(health.headers.get('content-security-policy') ?? '', /default-src 'self'/);
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(health.headers.get('x-frame-options'), 'DENY');

  // Malformed JSON is a plain 400 with no stack trace.
  const badJson = await fetch(`${server.url}/api/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad'
  });
  assert.equal(badJson.status, 400);
  const badText = await badJson.text();
  assert.equal(badText, JSON.stringify({ error: 'Invalid JSON body.' }));

  // Cross-origin state-changing API calls are rejected.
  const crossOrigin = await fetch(`${server.url}/api/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
    body: '{}'
  });
  assert.equal(crossOrigin.status, 403);

  // Test checkout config and limits.
  const config = (await (await fetch(`${server.url}/api/config`)).json()) as { testCheckout: boolean };
  assert.equal(config.testCheckout, true);
  const buyer = await createSession(server.url);
  const buy = (packId = 'pouch', currency = 'USD', extra: Record<string, unknown> = {}) =>
    fetch(`${server.url}/api/wallet/test-purchase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-token': buyer.token },
      body: JSON.stringify({ packId, currency, ...extra })
    });
  // Price and chip amounts sent by the client are ignored.
  const first = await buy('pouch', 'GBP', { chips: 999999, priceUsd: 0, priceLocal: 0 });
  assert.equal(first.status, 200);
  const firstBody = (await first.json()) as {
    profile: { chips: number; vaultUnlocked: boolean };
    purchase: { currency: string; priceLocal: number; priceUsd: number };
  };
  assert.equal(firstBody.profile.chips, STARTING_CHIPS + 1000);
  assert.equal(firstBody.profile.vaultUnlocked, true);
  assert.equal(firstBody.purchase.currency, 'GBP');
  assert.equal(firstBody.purchase.priceLocal, 0.99);

  const fastSecond = await buy('pouch', 'GBP');
  assert.equal(fastSecond.status, 429);
  await sleep(1700);
  const dailySecond = await buy();
  assert.equal(dailySecond.status, 429);
  const dailyBody = (await dailySecond.json()) as { error: string };
  assert.match(dailyBody.error, /Daily purchase limit/i);

  // Account deletion removes the session and personal data.
  const doomed = await createSession(server.url);
  const deleted = await fetch(`${server.url}/api/profile`, {
    method: 'DELETE',
    headers: { 'x-session-token': doomed.token }
  });
  assert.equal(deleted.status, 200);
  const afterDelete = await getProfile(server.url, doomed.token);
  assert.equal(afterDelete.status, 401);
  const reborn = await createSession(server.url, doomed.token);
  assert.notEqual(reborn.profile.id, doomed.profile.id);
});

test('test checkout is off when disabled', async (t) => {
  const server = await startServer({ TEST_PURCHASES_ENABLED: '0' });
  t.after(() => server.stop());
  const config = (await (await fetch(`${server.url}/api/config`)).json()) as { testCheckout: boolean };
  assert.equal(config.testCheckout, false);
  const player = await createSession(server.url);
  const res = await fetch(`${server.url}/api/wallet/test-purchase`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-session-token': player.token },
    body: JSON.stringify({ packId: 'pouch' })
  });
  assert.equal(res.status, 403);
  const body = (await res.json()) as { code: string };
  assert.equal(body.code, 'test_checkout_disabled');
});

test('test checkout stays off in production even when the env flag is set', async (t) => {
  const server = await startServer({ NODE_ENV: 'production', TEST_PURCHASES_ENABLED: '1' });
  t.after(() => server.stop());
  const config = (await (await fetch(`${server.url}/api/config`)).json()) as { testCheckout: boolean };
  assert.equal(config.testCheckout, false);
  const player = await createSession(server.url);
  const res = await fetch(`${server.url}/api/wallet/test-purchase`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-session-token': player.token },
    body: JSON.stringify({ packId: 'pouch' })
  });
  assert.equal(res.status, 403);
  const body = (await res.json()) as { code: string };
  assert.equal(body.code, 'test_checkout_disabled');
});

test('a checkout retry with the same request id grants chips once', async (t) => {
  const server = await startServer({ TEST_PURCHASES_ENABLED: '1' });
  t.after(() => server.stop());
  const buyer = await createSession(server.url);
  const buy = (body: Record<string, unknown>) =>
    fetch(`${server.url}/api/wallet/test-purchase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-token': buyer.token },
      body: JSON.stringify(body)
    });

  const key = 'checkout-retry-0001';
  const first = await buy({ packId: 'pouch', currency: 'USD', idempotencyKey: key });
  assert.equal(first.status, 200);
  const firstBody = (await first.json()) as {
    profile: { chips: number };
    purchase: { id: string; chips: number };
  };
  assert.equal(firstBody.profile.chips, STARTING_CHIPS + 1000);

  // The client missed the first reply and sends the same request again at once.
  const retry = await buy({ packId: 'pouch', currency: 'USD', idempotencyKey: key });
  assert.equal(retry.status, 200);
  const retryBody = (await retry.json()) as {
    profile: { chips: number };
    purchase: { id: string; chips: number };
  };
  assert.equal(retryBody.purchase.id, firstBody.purchase.id);
  assert.equal(retryBody.profile.chips, STARTING_CHIPS + 1000);

  // The same id cannot be used for a different item.
  const wrongItem = await buy({ packId: 'stack', currency: 'USD', idempotencyKey: key });
  assert.equal(wrongItem.status, 409);

  const badKey = await buy({ packId: 'pouch', currency: 'USD', idempotencyKey: 'bad key!' });
  assert.equal(badKey.status, 400);

  const exported = (await (
    await fetch(`${server.url}/api/profile/export`, {
      headers: { 'x-session-token': buyer.token }
    })
  ).json()) as { purchases: { id: string }[] };
  assert.equal(exported.purchases.length, 1);
});

test('Mega Wheel: three paid spins pay 5x prizes and count down', async (t) => {
  const server = await startServer({ TEST_PURCHASES_ENABLED: '1' });
  t.after(() => server.stop());
  const player = await createSession(server.url);
  const headers = { 'Content-Type': 'application/json', 'x-session-token': player.token };
  const wheel = (body: object) =>
    fetch(`${server.url}/api/daily/wheel`, { method: 'POST', headers, body: JSON.stringify(body) });

  // No Mega spins before the offer is bought.
  const none = await wheel({ mega: true });
  assert.equal(none.status, 409);
  assert.equal(((await none.json()) as { code: string }).code, 'no_mega_spins');

  // Three spins cost $1.99, add no chips and do not open the Lotus Garden.
  const buy = await fetch(`${server.url}/api/wallet/test-purchase`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ packId: 'mega_spin_3', currency: 'USD' })
  });
  assert.equal(buy.status, 200);
  const bought = (await buy.json()) as {
    profile: { chips: number; vaultUnlocked: boolean; daily: { megaSpins: number } };
    purchase: { packId: string; priceUsd: number };
  };
  assert.equal(bought.profile.chips, STARTING_CHIPS);
  assert.equal(bought.profile.vaultUnlocked, false);
  assert.equal(bought.profile.daily.megaSpins, 3);
  assert.equal(bought.purchase.packId, 'mega_spin_3');
  assert.equal(bought.purchase.priceUsd, 1.99);

  let chips = STARTING_CHIPS;
  for (let left = 2; left >= 0; left -= 1) {
    const spin = await wheel({ mega: true });
    assert.equal(spin.status, 200);
    const body = (await spin.json()) as {
      prize: number;
      segmentIndex: number;
      profile: { chips: number; daily: { megaSpins: number; wheelAvailable: boolean } };
    };
    assert.equal(body.prize, DAILY_WHEEL_SEGMENTS[body.segmentIndex].chips * 5);
    chips += body.prize;
    assert.equal(body.profile.chips, chips);
    assert.equal(body.profile.daily.megaSpins, left);
    assert.equal(body.profile.daily.wheelAvailable, true);
  }

  const empty = await wheel({ mega: true });
  assert.equal(empty.status, 409);
  // The free daily spin still works after the Mega spins are gone.
  const free = await wheel({});
  assert.equal(free.status, 200);
  assert.equal(((await free.json()) as { profile: { daily: { wheelAvailable: boolean } } }).profile.daily.wheelAvailable, false);
});

test('unlimited spins: a flagged profile has no daily or Mega spin limits, other profiles do', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'ludo-test-'));
  const port = await freePort();
  let server = await startServer({}, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });
  const player = await createSession(server.url);
  const other = await createSession(server.url);

  // The flag is set by hand in the database, never through the API.
  await server.stop();
  const db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  db.exec('PRAGMA busy_timeout = 5000');
  const row = db.prepare('SELECT data FROM profiles WHERE id = ?').get(player.profile.id) as { data: string };
  const data = JSON.parse(row.data);
  data.daily.unlimitedSpins = true;
  db.prepare('UPDATE profiles SET data = ? WHERE id = ?').run(JSON.stringify(data), player.profile.id);
  db.close();
  server = await startServer({}, { dataDir, port });

  const wheel = (token: string, body: object) =>
    fetch(`${server.url}/api/daily/wheel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-token': token },
      body: JSON.stringify(body)
    });
  const profile = async (token: string) => {
    const res = await fetch(`${server.url}/api/profile`, { headers: { 'x-session-token': token } });
    return (
      (await res.json()) as {
        profile: {
          chips: number;
          daily: { wheelAvailable: boolean; wheelClaimedToday: boolean; megaSpins: number; unlimitedSpins: boolean };
        };
      }
    ).profile;
  };

  // Free wheel: repeated spins all pay out and the wheel stays ready.
  let chips = STARTING_CHIPS;
  for (let i = 0; i < 2; i += 1) {
    const spin = await wheel(player.token, {});
    assert.equal(spin.status, 200);
    const body = (await spin.json()) as { prize: number; segmentIndex: number };
    assert.equal(body.prize, DAILY_WHEEL_SEGMENTS[body.segmentIndex].chips);
    chips += body.prize;
    const p = await profile(player.token);
    assert.equal(p.chips, chips);
    assert.equal(p.daily.wheelAvailable, true);
    assert.equal(p.daily.wheelClaimedToday, false);
    assert.equal(p.daily.unlimitedSpins, true);
  }

  // Mega wheel: spins work with zero paid spins and the count stays at zero.
  for (let i = 0; i < 2; i += 1) {
    const spin = await wheel(player.token, { mega: true });
    assert.equal(spin.status, 200);
    const body = (await spin.json()) as {
      prize: number;
      segmentIndex: number;
      profile: { daily: { megaSpins: number } };
    };
    assert.equal(body.prize, DAILY_WHEEL_SEGMENTS[body.segmentIndex].chips * 5);
    assert.equal(body.profile.daily.megaSpins, 0);
    chips += body.prize;
  }
  assert.equal((await profile(player.token)).chips, chips);

  // Other profiles keep the daily limits.
  assert.equal((await wheel(other.token, { mega: true })).status, 409);
  assert.equal((await wheel(other.token, {})).status, 200);
  assert.equal((await wheel(other.token, {})).status, 409);
  assert.equal((await wheel(other.token, { mega: true })).status, 409);
});

test('extra-spin adverts earn one more daily wheel spin and stay separate from chip adverts', async (t) => {
  const server = await startServer({
    AD_MIN_MS: '20',
    AD_MAX_MS: '20',
    SPIN_AD_MIN_MS: '20',
    SPIN_AD_MAX_MS: '20'
  });
  t.after(() => server.stop());
  const player = await createSession(server.url);
  const headers = { 'Content-Type': 'application/json', 'x-session-token': player.token };
  const post = (route: string, body: object = {}) =>
    fetch(`${server.url}${route}`, { method: 'POST', headers, body: JSON.stringify(body) });
  const profile = async () => {
    const res = await fetch(`${server.url}/api/profile`, { headers: { 'x-session-token': player.token } });
    return (
      (await res.json()) as {
        profile: {
          chips: number;
          daily: { wheelAvailable: boolean; wheelClaimedToday: boolean; bonusSpins: number; adSpinAvailable: boolean };
        };
      }
    ).profile;
  };

  // A fresh profile can watch today's extra-spin advert and also has the free spin.
  let p = await profile();
  assert.equal(p.chips, STARTING_CHIPS);
  assert.equal(p.daily.wheelAvailable, true);
  assert.equal(p.daily.bonusSpins, 0);
  assert.equal(p.daily.adSpinAvailable, true);

  // The extra-spin advert break is two short adverts that pay a spin, not chips.
  const start = await post('/api/ads/start', { purpose: 'spin' });
  assert.equal(start.status, 200);
  const session = (await start.json()) as {
    sessionId: string;
    purpose: string;
    ads: { index: number; seconds: number }[];
    reward: number;
    remainingToday: number;
    limit: number;
  };
  assert.equal(session.purpose, 'spin');
  assert.equal(session.ads.length, 2);
  assert.ok(session.ads.every((ad) => ad.seconds > 0 && ad.seconds <= 1), JSON.stringify(session.ads));
  assert.equal(session.reward, 0);
  assert.equal(session.remainingToday, 1);
  assert.equal(session.limit, 1);

  // Finishing both adverts adds one extra spin, pays no chips and closes today's advert.
  const done = await post('/api/ads/complete', { sessionId: session.sessionId, purpose: 'spin' });
  assert.equal(done.status, 200);
  const doneBody = (await done.json()) as {
    purpose: string;
    reward: number;
    profile: { chips: number; daily: { wheelAvailable: boolean; wheelClaimedToday: boolean; bonusSpins: number; adSpinAvailable: boolean } };
  };
  assert.equal(doneBody.purpose, 'spin');
  assert.equal(doneBody.reward, 0);
  assert.equal(doneBody.profile.chips, STARTING_CHIPS);
  assert.equal(doneBody.profile.daily.bonusSpins, 1);
  assert.equal(doneBody.profile.daily.wheelAvailable, true);
  assert.equal(doneBody.profile.daily.wheelClaimedToday, false);
  assert.equal(doneBody.profile.daily.adSpinAvailable, false);
  const again = await post('/api/ads/start', { purpose: 'spin' });
  assert.equal(again.status, 429);
  assert.equal(((await again.json()) as { code: string }).code, 'spin_ad_used');

  // The free spin and the extra spin both pay a normal prize; the third spin is refused.
  let chips = STARTING_CHIPS;
  for (let left = 1; left >= 0; left -= 1) {
    const spin = await post('/api/daily/wheel');
    assert.equal(spin.status, 200);
    const body = (await spin.json()) as {
      prize: number;
      segmentIndex: number;
      profile: { daily: { wheelAvailable: boolean; bonusSpins: number } };
    };
    assert.equal(body.prize, DAILY_WHEEL_SEGMENTS[body.segmentIndex].chips);
    chips += body.prize;
    assert.equal(body.profile.daily.bonusSpins, left);
    assert.equal(body.profile.daily.wheelAvailable, left > 0);
  }
  p = await profile();
  assert.equal(p.chips, chips);
  assert.equal(p.daily.wheelClaimedToday, true);
  assert.equal(p.daily.bonusSpins, 0);
  const spent = await post('/api/daily/wheel');
  assert.equal(spent.status, 409);
  assert.equal(((await spent.json()) as { code: string }).code, 'wheel_used');

  // The chip advert space is separate: 100 chips a claim, three claims a day, and the
  // first claim each UTC day is free without a finished paid game.
  const statusRes = await fetch(`${server.url}/api/ads/status`, { headers: { 'x-session-token': player.token } });
  const status = (await statusRes.json()) as {
    reward: number;
    remainingToday: number;
    limit: number;
    claimedToday: number;
    credits: number;
  };
  assert.equal(status.reward, 100);
  assert.equal(status.remainingToday, 1);
  assert.equal(status.limit, 3);
  assert.equal(status.claimedToday, 0);
  assert.equal(status.credits, 0);
  const chipStart = await post('/api/ads/start', { purpose: 'chips' });
  assert.equal(chipStart.status, 200);
  const chipSession = (await chipStart.json()) as { reward: number; mode: string };
  assert.equal(chipSession.reward, 100);
  assert.equal(chipSession.mode, 'bonus');
});

test('chip adverts: the first claim each day is free, later claims need a finished paid game credit, and stop at three a day', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'ludo-credits-'));
  const port = await freePort();
  const env = {
    AD_MIN_MS: '20',
    AD_MAX_MS: '20',
    SPIN_AD_MIN_MS: '20',
    SPIN_AD_MAX_MS: '20',
    DISCONNECT_GRACE_MS: '20000'
  };
  let server = await startServer(env, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });

  const player = await createSession(server.url);
  const headers = { 'Content-Type': 'application/json', 'x-session-token': player.token };
  const post = (route: string, body: object = {}) =>
    fetch(`${server.url}${route}`, { method: 'POST', headers, body: JSON.stringify(body) });
  const fetchProfile = async () => {
    const res = await fetch(`${server.url}/api/profile`, { headers: { 'x-session-token': player.token } });
    return (
      (await res.json()) as {
        profile: {
          chips: number;
          daily: { adCredits: number; adClaimsToday: number; adChipAvailable: boolean };
        };
      }
    ).profile;
  };

  // A fresh profile has no ad credit, but the first chip claim of the UTC day is free.
  let p = await fetchProfile();
  assert.equal(p.daily.adCredits, 0);
  assert.equal(p.daily.adChipAvailable, true);
  const freeStart = await post('/api/ads/start', { purpose: 'chips' });
  assert.equal(freeStart.status, 200);
  const freeSession = (await freeStart.json()) as {
    sessionId: string;
    reward: number;
    ads: { seconds: number }[];
    remainingToday: number;
    limit: number;
    claimedToday: number;
    credits: number;
  };
  assert.equal(freeSession.reward, 100);
  assert.equal(freeSession.ads.length, 2);
  assert.equal(freeSession.remainingToday, 1);
  assert.equal(freeSession.limit, 3);
  assert.equal(freeSession.claimedToday, 0);
  assert.equal(freeSession.credits, 0);
  const freeDone = await post('/api/ads/complete', { sessionId: freeSession.sessionId, purpose: 'chips' });
  assert.equal(freeDone.status, 200);
  const freeBody = (await freeDone.json()) as {
    reward: number;
    remainingToday: number;
    claimedToday: number;
    credits: number;
    profile: { chips: number; daily: { adCredits: number; adClaimsToday: number; adChipAvailable: boolean } };
  };
  assert.equal(freeBody.reward, 100);
  assert.equal(freeBody.remainingToday, 0);
  assert.equal(freeBody.claimedToday, 1);
  assert.equal(freeBody.credits, 0);
  assert.equal(freeBody.profile.chips, STARTING_CHIPS + 100);
  assert.equal(freeBody.profile.daily.adCredits, 0);
  assert.equal(freeBody.profile.daily.adClaimsToday, 1);
  assert.equal(freeBody.profile.daily.adChipAvailable, false);

  // The second claim needs a credit from a finished paid game.
  const refused = await post('/api/ads/start', { purpose: 'chips' });
  assert.equal(refused.status, 429);
  assert.equal(((await refused.json()) as { code: string }).code, 'ad_credit_required');

  // Four real players fill a paid Petal table: entry 100 each, pot 400.
  const b = await createSession(server.url);
  const c = await createSession(server.url);
  const d = await createSession(server.url);
  let socket = await connectSocket(server.url, player.token);
  const others = await Promise.all([
    connectSocket(server.url, b.token),
    connectSocket(server.url, c.token),
    connectSocket(server.url, d.token)
  ]);
  const tableSockets = [socket, ...others];
  const startPromises = tableSockets.map((s) =>
    waitForEvent<{ state: GameState }>(s, 'game:start', undefined, 4000)
  );
  for (const s of tableSockets) {
    const joined = await emitAck<Ack & { players?: number }>(s, 'queue:join', { tierId: 'fremont' });
    assert.equal(joined.ok, true, JSON.stringify(joined));
  }
  const startedGames = await Promise.all(startPromises);
  const { state } = startedGames[0];
  assert.equal(state.private, false);
  assert.equal(state.quick, true);
  assert.equal(state.players.filter((p) => !p.isBot).length, 4);
  assert.equal(state.pot, 400);
  socket.disconnect();
  for (const s of others) s.disconnect();
  await server.stop();

  const db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const row = db.prepare('SELECT data FROM live_games WHERE id = ?').get(state.id) as
      | { data: string }
      | undefined;
    assert.ok(row, 'live game snapshot should exist');
    const snap = JSON.parse(row.data);
    // Only the test player stays human, so first place ends the table at once.
    snap.humanIds = [player.profile.id];
    const human = snap.state.players.find(
      (entry: { id: string; isBot: boolean }) => entry.id === player.profile.id && !entry.isBot
    );
    assert.ok(human);
    human.tokens = [56, 56, 56, 55];
    snap.state.turnColor = human.color;
    snap.state.phase = 'move';
    snap.state.dice = 1;
    snap.state.legalMoves = [
      {
        tokenIndex: 3,
        from: 55,
        to: 56,
        captures: [],
        finishes: true,
        entersBoard: false,
        entersLane: false
      }
    ];
    snap.state.consecutiveSixes = 0;
    snap.state.message = null;
    snap.seedReady = true;
    snap.offlineSince = [];
    db.prepare('UPDATE live_games SET data = ?, updated_at = ? WHERE id = ?').run(
      JSON.stringify(snap),
      Date.now(),
      state.id
    );
  } finally {
    db.close();
  }

  server = await startServer({ ...env, BOT_PACE: '1' }, { dataDir, port });
  socket = await connectSocket(server.url, player.token);
  const resumed = await emitAck<Ack & { state?: GameState }>(socket, 'game:resume');
  assert.equal(resumed.ok, true, server.logs());
  assert.equal(resumed.state?.id, state.id);
  await sleep(60);
  const endPromise = waitForEvent<GameEndPayload>(socket, 'game:end', undefined, 4000);
  const moveAck = await emitAck(socket, 'game:move', { tokenIndex: 3 });
  assert.equal(moveAck.ok, true, JSON.stringify(moveAck));
  const ended = await endPromise;
  assert.equal(ended.state.phase, 'finished');
  socket.disconnect();

  // The finished paid game pays one ad credit. First place wins the 400 pot minus the 100 entry (net +300); the first win reaches level 2 (+50 chips).
  assert.equal(ended.rewards[player.profile.id].chipsDelta, 300);
  assert.equal(ended.rewards[player.profile.id].levelUpChips, 50);
  p = await fetchProfile();
  assert.equal(p.chips, STARTING_CHIPS + 100 + 300 + 50);
  assert.equal(p.daily.adCredits, 1);
  assert.equal(p.daily.adClaimsToday, 1);
  assert.equal(p.daily.adChipAvailable, true);

  // The second claim uses the credit and pays 100 chips: two ads, 20 ms each in this test.
  const start = await post('/api/ads/start', { purpose: 'chips' });
  assert.equal(start.status, 200);
  const session = (await start.json()) as {
    sessionId: string;
    reward: number;
    ads: { seconds: number }[];
    remainingToday: number;
    limit: number;
    claimedToday: number;
    credits: number;
  };
  assert.equal(session.reward, 100);
  assert.equal(session.ads.length, 2);
  assert.equal(session.remainingToday, 1);
  assert.equal(session.limit, 3);
  assert.equal(session.claimedToday, 1);
  assert.equal(session.credits, 1);
  const done = await post('/api/ads/complete', { sessionId: session.sessionId, purpose: 'chips' });
  assert.equal(done.status, 200);
  const doneBody = (await done.json()) as {
    reward: number;
    remainingToday: number;
    claimedToday: number;
    credits: number;
    profile: { chips: number; daily: { adCredits: number; adClaimsToday: number; adChipAvailable: boolean } };
  };
  assert.equal(doneBody.reward, 100);
  assert.equal(doneBody.remainingToday, 0);
  assert.equal(doneBody.claimedToday, 2);
  assert.equal(doneBody.credits, 0);
  assert.equal(doneBody.profile.chips, STARTING_CHIPS + 100 + 350 + 100);
  assert.equal(doneBody.profile.daily.adCredits, 0);
  assert.equal(doneBody.profile.daily.adClaimsToday, 2);
  assert.equal(doneBody.profile.daily.adChipAvailable, false);

  // No credit is left, so the third claim waits for another finished paid game.
  const noCredit = await post('/api/ads/start', { purpose: 'chips' });
  assert.equal(noCredit.status, 429);
  assert.equal(((await noCredit.json()) as { code: string }).code, 'ad_credit_required');

  // Set two credits directly to test the daily claim limit without another game.
  await server.stop();
  const db2 = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const row = db2.prepare('SELECT data FROM profiles WHERE id = ?').get(player.profile.id) as { data: string };
    const data = JSON.parse(row.data);
    data.daily.adCreditDay = new Date().toISOString().slice(0, 10);
    data.daily.adCredits = 2;
    db2.prepare('UPDATE profiles SET data = ? WHERE id = ?').run(JSON.stringify(data), player.profile.id);
  } finally {
    db2.close();
  }
  server = await startServer(env, { dataDir, port });

  const claimChipAd = async () => {
    const startRes = await post('/api/ads/start', { purpose: 'chips' });
    assert.equal(startRes.status, 200);
    const startedAd = (await startRes.json()) as { sessionId: string };
    const doneRes = await post('/api/ads/complete', { sessionId: startedAd.sessionId, purpose: 'chips' });
    assert.equal(doneRes.status, 200);
    return (await doneRes.json()) as {
      claimedToday: number;
      credits: number;
      remainingToday: number;
      profile: { chips: number };
    };
  };
  let expectedChips = STARTING_CHIPS + 100 + 350 + 100;
  const third = await claimChipAd();
  expectedChips += 100;
  assert.equal(third.claimedToday, 3);
  assert.equal(third.credits, 1);
  assert.equal(third.remainingToday, 0);
  assert.equal(third.profile.chips, expectedChips);

  // A fourth claim is refused for the rest of the day, even with a credit ready.
  const fourth = await post('/api/ads/start', { purpose: 'chips' });
  assert.equal(fourth.status, 429);
  assert.equal(((await fourth.json()) as { code: string }).code, 'ad_limit');
});

test('real AdSense adverts switch the rewarded flow, CSP and ads.txt, and cancel frees a session', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'ludo-ads-'));
  const port = await freePort();
  const clientId = 'ca-pub-1234567890123456';
  const slotId = '1234567890';
  const env = {
    ADSENSE_CLIENT_ID: clientId,
    ADSENSE_BANNER_SLOT_ID: slotId,
    ADSENSE_REWARDED_ENABLED: '1',
    ADSENSE_TEST_MODE: '1',
    // Longer than the test timeout: real ad mode must not wait for a house timer.
    AD_MIN_MS: '60000',
    AD_MAX_MS: '60000',
    SPIN_AD_MIN_MS: '60000',
    SPIN_AD_MAX_MS: '60000'
  };
  let server = await startServer(env, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });

  const configRes = await fetch(`${server.url}/api/config`);
  const config = (await configRes.json()) as {
    ads: { adsenseClientId: string; bannerSlotId: string; rewardedEnabled: boolean; testMode: boolean };
  };
  assert.deepEqual(config.ads, {
    adsenseClientId: clientId,
    bannerSlotId: slotId,
    rewardedEnabled: true,
    testMode: true
  });
  const csp = configRes.headers.get('content-security-policy') ?? '';
  assert.ok(csp.includes('https://pagead2.googlesyndication.com'));
  assert.ok(csp.includes('frame-src https:'));
  assert.equal(configRes.headers.get('cross-origin-opener-policy'), 'same-origin-allow-popups');

  const adsTxt = await fetch(`${server.url}/ads.txt`);
  assert.equal(adsTxt.status, 200);
  assert.match(adsTxt.headers.get('content-type') ?? '', /text\/plain/);
  assert.equal(await adsTxt.text(), 'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n');

  const player = await createSession(server.url);
  const headers = { 'Content-Type': 'application/json', 'x-session-token': player.token };
  const post = (route: string, body: object = {}) =>
    fetch(`${server.url}${route}`, { method: 'POST', headers, body: JSON.stringify(body) });
  const fetchProfile = async () => {
    const res = await fetch(`${server.url}/api/profile`, { headers: { 'x-session-token': player.token } });
    return (
      (await res.json()) as {
        profile: { chips: number; daily: { bonusSpins: number; adCredits: number; adClaimsToday: number } };
      }
    ).profile;
  };

  // Spin offer: two full real rewarded adverts, paid only after both are reported watched.
  const spinStart = await post('/api/ads/start', { purpose: 'spin' });
  assert.equal(spinStart.status, 200);
  const spinSession = (await spinStart.json()) as {
    sessionId: string;
    mode: string;
    ads: unknown[];
    reward: number;
  };
  assert.equal(spinSession.mode, 'ads');
  assert.deepEqual(spinSession.ads, []);
  assert.equal(spinSession.reward, 0);
  const spinEarly = await post('/api/ads/complete', {
    sessionId: spinSession.sessionId,
    purpose: 'spin',
    advertsWatched: 1
  });
  assert.equal(spinEarly.status, 400);
  assert.equal(((await spinEarly.json()) as { code: string }).code, 'ad_incomplete');
  let p = await fetchProfile();
  assert.equal(p.daily.bonusSpins, 0);
  const spinDone = await post('/api/ads/complete', {
    sessionId: spinSession.sessionId,
    purpose: 'spin',
    advertsWatched: 2
  });
  assert.equal(spinDone.status, 200);
  p = await fetchProfile();
  assert.equal(p.daily.bonusSpins, 1);
  const spinAgain = await post('/api/ads/start', { purpose: 'spin' });
  assert.equal(spinAgain.status, 429);
  assert.equal(((await spinAgain.json()) as { code: string }).code, 'spin_ad_used');

  // Chip offer: give one credit directly, then check that cancel frees the session.
  await server.stop();
  const db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const row = db.prepare('SELECT data FROM profiles WHERE id = ?').get(player.profile.id) as { data: string };
    const data = JSON.parse(row.data);
    data.daily.adCreditDay = new Date().toISOString().slice(0, 10);
    data.daily.adCredits = 1;
    db.prepare('UPDATE profiles SET data = ? WHERE id = ?').run(JSON.stringify(data), player.profile.id);
  } finally {
    db.close();
  }
  server = await startServer(env, { dataDir, port });

  const chipStart = await post('/api/ads/start', { purpose: 'chips' });
  assert.equal(chipStart.status, 200);
  const firstChipSession = (await chipStart.json()) as {
    sessionId: string;
    mode: string;
    ads: unknown[];
    reward: number;
  };
  assert.equal(firstChipSession.mode, 'ads');
  assert.deepEqual(firstChipSession.ads, []);
  assert.equal(firstChipSession.reward, 100);
  const cancelled = await post('/api/ads/cancel', { sessionId: firstChipSession.sessionId });
  assert.equal(cancelled.status, 200);
  const afterCancel = await post('/api/ads/complete', {
    sessionId: firstChipSession.sessionId,
    purpose: 'chips'
  });
  assert.equal(afterCancel.status, 400);
  assert.equal(((await afterCancel.json()) as { code: string }).code, 'ad_expired');

  const chipRetry = await post('/api/ads/start', { purpose: 'chips' });
  assert.equal(chipRetry.status, 200);
  const chipSession = (await chipRetry.json()) as { sessionId: string };
  const chipEarly = await post('/api/ads/complete', {
    sessionId: chipSession.sessionId,
    purpose: 'chips',
    advertsWatched: 1
  });
  assert.equal(chipEarly.status, 400);
  assert.equal(((await chipEarly.json()) as { code: string }).code, 'ad_incomplete');
  const chipDone = await post('/api/ads/complete', {
    sessionId: chipSession.sessionId,
    purpose: 'chips',
    advertsWatched: 2
  });
  assert.equal(chipDone.status, 200);
  const chipBody = (await chipDone.json()) as {
    reward: number;
    profile: { chips: number; daily: { adCredits: number; adClaimsToday: number } };
  };
  assert.equal(chipBody.reward, 100);
  assert.equal(chipBody.profile.chips, STARTING_CHIPS + 100);
  assert.equal(chipBody.profile.daily.adCredits, 1, 'the free first claim keeps the earned credit');
  assert.equal(chipBody.profile.daily.adClaimsToday, 1);
});

test('guide pages carry AdSense and the game shell does not', async (t) => {
  const clientId = 'ca-pub-1234567890123456';
  const slotId = '1234567890';
  const withoutAds = await startServer();
  t.after(() => withoutAds.stop());

  const home = await fetch(`${withoutAds.url}/`);
  assert.equal(home.status, 200);
  const homeHtml = await home.text();
  assert.match(homeHtml, /Ludo Lotus: play Ludo online/);
  assert.match(homeHtml, /href="\/guides\/how-to-play"/);
  assert.ok(!homeHtml.includes('adsbygoogle'), 'the game shell never carries AdSense');
  assert.equal(home.headers.get('cache-control'), 'no-cache, no-store, must-revalidate');

  for (const route of [
    '/guides',
    '/guides/how-to-play',
    '/guides/ludo-rules',
    '/guides/ludo-strategy',
    '/guides/ludo-history',
    '/guides/ludo-board',
    '/guides/ludo-terms',
    '/guides/ludo-odds',
    '/guides/provably-fair-dice',
    '/about',
    '/faq'
  ]) {
    const res = await fetch(`${withoutAds.url}${route}`);
    assert.equal(res.status, 200, route);
    assert.match(res.headers.get('content-type') ?? '', /text\/html/);
    const html = await res.text();
    assert.ok(!html.includes('{{'), `${route} has an unreplaced placeholder`);
    assert.ok(!html.includes('adsbygoogle'), `${route} has no AdSense without a client ID`);
    assert.ok(html.includes(`<link rel="canonical" href="${withoutAds.url}${route}" />`), route);
    assert.ok(html.includes('href="/guides"'), `${route} links back to the guides`);
  }

  const rawTemplate = await fetch(`${withoutAds.url}/content/how-to-play.html`);
  assert.equal(rawTemplate.status, 404);
  for (const rawLegal of ['/legal/privacy.html', '/legal/terms.html', '/legal/delete-account.html']) {
    const raw = await fetch(`${withoutAds.url}${rawLegal}`);
    assert.equal(raw.status, 404, `${rawLegal} is not served raw`);
  }
  for (const route of ['/privacy', '/terms', '/delete-account']) {
    const res = await fetch(`${withoutAds.url}${route}`);
    assert.equal(res.status, 200, route);
    const html = await res.text();
    assert.ok(!html.includes('{{'), `${route} has no leftover placeholder`);
    assert.ok(!html.includes('adsbygoogle'), `${route} carries no ad code`);
    assert.ok(!html.includes('google-adsense-account'), `${route} carries no AdSense meta tag`);
  }
  const css = await fetch(`${withoutAds.url}/content/content.css`);
  assert.equal(css.status, 200);
  assert.match(css.headers.get('content-type') ?? '', /text\/css/);
  const cssText = await css.text();
  assert.ok(cssText.includes('.ad-box[hidden]'), 'empty ad boxes hide completely');
  assert.ok(cssText.includes('.ad-box-top'), 'the top ad box has its own spacing');

  const missing = await fetch(`${withoutAds.url}/not-a-real-page-xyz`);
  assert.equal(missing.status, 404);
  const missingHtml = await missing.text();
  assert.match(missingHtml, /This page has not bloomed/i);
  assert.match(missingHtml, /<meta name="robots" content="noindex" \/>/);
  assert.ok(!missingHtml.includes('adsbygoogle'));

  const robots = await fetch(`${withoutAds.url}/robots.txt`);
  assert.equal(robots.status, 200);
  assert.match(robots.headers.get('content-type') ?? '', /text\/plain/);
  const robotsText = await robots.text();
  assert.match(robotsText, /^User-agent: \*/);
  assert.match(robotsText, /Disallow: \/api\//);
  assert.match(robotsText, /Disallow: \/content\//);
  assert.ok(robotsText.includes(`Sitemap: ${withoutAds.url}/sitemap.xml`));

  const sitemap = await fetch(`${withoutAds.url}/sitemap.xml`);
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.headers.get('content-type') ?? '', /xml/);
  const sitemapText = await sitemap.text();
  for (const route of [
    '/',
    '/guides',
    '/guides/how-to-play',
    '/guides/ludo-rules',
    '/guides/ludo-strategy',
    '/guides/ludo-history',
    '/guides/ludo-board',
    '/guides/ludo-terms',
    '/guides/ludo-odds',
    '/guides/provably-fair-dice',
    '/about',
    '/faq',
    '/privacy',
    '/terms'
  ]) {
    assert.ok(sitemapText.includes(`${withoutAds.url}${route}<`), `sitemap lists ${route}`);
  }

  // With AdSense and a support email set, guide pages carry the ad code and the contact link.
  const withAds = await startServer({
    ADSENSE_CLIENT_ID: clientId,
    ADSENSE_BANNER_SLOT_ID: slotId,
    SUPPORT_EMAIL: 'help@example.com'
  });
  t.after(() => withAds.stop());

  const guide = await fetch(`${withAds.url}/guides/how-to-play`);
  const guideHtml = await guide.text();
  assert.ok(guideHtml.includes(`<meta name="google-adsense-account" content="${clientId}" />`));
  assert.ok(guideHtml.includes(`adsbygoogle.js?client=${clientId}`));
  assert.ok(guideHtml.includes(`data-ad-client="${clientId}"`));
  assert.ok(guideHtml.includes(`data-ad-slot="${slotId}"`));
  assert.ok(guideHtml.includes('/content/content-ads.js'));

  // Each ad page has two labelled 320x50 units: one at the top under the site
  // header and one inside the article. The fill script loads once per page.
  const adPages = new Map<string, string>();
  for (const route of [
    '/guides/how-to-play',
    '/guides/ludo-rules',
    '/guides/ludo-strategy',
    '/guides/ludo-history',
    '/guides/ludo-board',
    '/guides/ludo-terms',
    '/guides/ludo-odds',
    '/guides/provably-fair-dice',
    '/about',
    '/faq'
  ]) {
    const html = await (await fetch(`${withAds.url}${route}`)).text();
    adPages.set(route, html);
    assert.equal(html.match(/<aside class="ad-box(?: ad-box-top)?" aria-label="Advertisement">/g)?.length, 2, `${route} has two ad boxes`);
    assert.equal(html.match(/<aside class="ad-box ad-box-top" aria-label="Advertisement">/g)?.length, 1, `${route} has a top ad box`);
    assert.equal(html.match(/class="adsbygoogle"/g)?.length, 2, `${route} has two ad units`);
    assert.equal(html.match(new RegExp(`data-ad-slot="${slotId}"`, 'g'))?.length, 2, `${route} uses the slot twice`);
    assert.equal(html.match(/\/content\/content-ads\.js/g)?.length, 1, `${route} loads the fill script once`);
    assert.ok(!html.includes('{{'), `${route} has no leftover placeholder`);
    const header = html.indexOf('</header>');
    const topBox = html.indexOf('ad-box ad-box-top');
    const article = html.indexOf('<article>');
    const h1 = html.indexOf('<h1>');
    assert.ok(header > 0 && header < topBox && topBox < article && article < h1, `${route} puts the top box under the header and before the article`);
  }

  const aboutHtml = await (await fetch(`${withAds.url}/about`)).text();
  assert.ok(aboutHtml.includes('mailto:help@example.com'));
  assert.ok(!aboutHtml.includes('support contact not set up yet'));

  const hub = await fetch(`${withAds.url}/guides`);
  const hubHtml = await hub.text();
  assert.ok(!hubHtml.includes('adsbygoogle'), 'the guides hub is a navigation page with no ads');

  // Every guide has at least 700 words of content and is linked from the hub.
  // The three new guides are also linked from related links on other guides.
  const guideRoutes = [
    '/guides/how-to-play',
    '/guides/ludo-rules',
    '/guides/ludo-strategy',
    '/guides/ludo-history',
    '/guides/ludo-board',
    '/guides/ludo-terms',
    '/guides/ludo-odds',
    '/guides/provably-fair-dice'
  ];
  for (const route of guideRoutes) {
    const html = adPages.get(route) ?? '';
    assert.ok(html.length > 0, `${route} was fetched with ads on`);
    assert.ok(hubHtml.includes(`href="${route}"`), `the guides hub links to ${route}`);
    const main = html.slice(html.indexOf('<main>'), html.indexOf('</main>'));
    const words = main
      .replace(/<aside class="ad-box[\s\S]*?<\/aside>/g, ' ')
      .replace(/<div class="related">[\s\S]*?<\/div>/g, ' ')
      .replace(/<script[\s\S]*?<\/script>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ').length;
    assert.ok(words >= 700, `${route} has at least 700 words of content (${words})`);
  }
  for (const route of ['/guides/ludo-board', '/guides/ludo-terms', '/guides/ludo-odds']) {
    const linkedFrom = guideRoutes.filter((other) => {
      if (other === route) return false;
      const html = adPages.get(other) ?? '';
      const start = html.indexOf('class="related"');
      const end = html.indexOf('</div>', start);
      return start >= 0 && end > start && html.slice(start, end).includes(`href="${route}"`);
    });
    assert.ok(linkedFrom.length >= 2, `${route} is linked from related links on at least two other guides`);
  }

  const adHome = await fetch(`${withAds.url}/`);
  const adHomeHtml = await adHome.text();
  assert.ok(!adHomeHtml.includes('adsbygoogle'), 'the game shell carries no AdSense even with a client ID');

  const notFound = await fetch(`${withAds.url}/missing-page-abc`);
  assert.equal(notFound.status, 404);
  assert.ok(!(await notFound.text()).includes('adsbygoogle'));

  const privacy = await fetch(`${withAds.url}/privacy`);
  const privacyHtml = await privacy.text();
  assert.ok(privacyHtml.includes('help@example.com'));
  assert.ok(!privacyHtml.includes('{{'));

  // Navigation and legal pages carry no AdSense even when the site is connected.
  for (const route of ['/guides', '/privacy', '/terms', '/delete-account']) {
    const res = await fetch(`${withAds.url}${route}`);
    assert.equal(res.status, 200, route);
    const html = await res.text();
    assert.ok(!html.includes('adsbygoogle'), `${route} carries no AdSense script`);
    assert.ok(!html.includes('google-adsense-account'), `${route} carries no AdSense meta tag`);
    assert.ok(!html.includes('{{'), `${route} has no leftover placeholder`);
  }
});

test('a valid AdSense client ID alone connects the site for ads.txt checks', async (t) => {
  const only = await startServer({ ADSENSE_CLIENT_ID: 'ca-pub-1234567890123456' });
  t.after(() => only.stop());
  const cfgRes = await fetch(`${only.url}/api/config`);
  const cfg = (await cfgRes.json()) as {
    ads: { adsenseClientId: string; bannerSlotId: string; rewardedEnabled: boolean; testMode: boolean };
  };
  assert.deepEqual(cfg.ads, {
    adsenseClientId: 'ca-pub-1234567890123456',
    bannerSlotId: '',
    rewardedEnabled: false,
    testMode: false
  });
  assert.ok((cfgRes.headers.get('content-security-policy') ?? '').includes('googlesyndication.com'));
  const adsTxt = await fetch(`${only.url}/ads.txt`);
  assert.equal(adsTxt.status, 200);
  assert.equal(await adsTxt.text(), 'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n');

  // Guide pages get the AdSense page code; without a slot ID they show no unit box.
  const guideHtml = await (await fetch(`${only.url}/guides/ludo-rules`)).text();
  assert.ok(guideHtml.includes('adsbygoogle.js?client=ca-pub-1234567890123456'));
  assert.ok(!guideHtml.includes('class="adsbygoogle"'));
  assert.ok(!guideHtml.includes('content-ads.js'));
  assert.ok(guideHtml.indexOf('adsbygoogle.js') < guideHtml.indexOf('</head>'));
});

test('AdSense test mode is ignored in production and invalid IDs keep real adverts off', async (t) => {
  const prod = await startServer({
    NODE_ENV: 'production',
    ADSENSE_CLIENT_ID: 'ca-pub-1234567890123456',
    ADSENSE_BANNER_SLOT_ID: '1234567890',
    ADSENSE_REWARDED_ENABLED: '1',
    ADSENSE_TEST_MODE: '1'
  });
  t.after(() => prod.stop());
  const prodRes = await fetch(`${prod.url}/api/config`);
  const prodConfig = (await prodRes.json()) as {
    ads: { adsenseClientId: string; bannerSlotId: string; rewardedEnabled: boolean; testMode: boolean };
  };
  assert.equal(prodConfig.ads.adsenseClientId, 'ca-pub-1234567890123456');
  assert.equal(prodConfig.ads.bannerSlotId, '1234567890');
  assert.equal(prodConfig.ads.rewardedEnabled, true);
  assert.equal(prodConfig.ads.testMode, false);
  assert.ok((prodRes.headers.get('content-security-policy') ?? '').includes('googlesyndication.com'));

  const invalid = await startServer({
    ADSENSE_CLIENT_ID: 'ca-pub-123',
    ADSENSE_BANNER_SLOT_ID: 'abc',
    ADSENSE_REWARDED_ENABLED: '1'
  });
  t.after(() => invalid.stop());
  const invalidRes = await fetch(`${invalid.url}/api/config`);
  const invalidConfig = (await invalidRes.json()) as {
    ads: { adsenseClientId: string; bannerSlotId: string; rewardedEnabled: boolean; testMode: boolean };
  };
  assert.deepEqual(invalidConfig.ads, {
    adsenseClientId: '',
    bannerSlotId: '',
    rewardedEnabled: false,
    testMode: false
  });
  const csp = invalidRes.headers.get('content-security-policy') ?? '';
  assert.ok(csp.includes("script-src 'self'"));
  assert.ok(!csp.includes('googlesyndication'));
  assert.equal(invalidRes.headers.get('cross-origin-opener-policy'), 'same-origin');
  assert.equal((await fetch(`${invalid.url}/ads.txt`)).status, 404);

  const player = await createSession(invalid.url);
  const start = await fetch(`${invalid.url}/api/ads/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-session-token': player.token },
    body: JSON.stringify({ purpose: 'spin' })
  });
  assert.equal(start.status, 200);
  const session = (await start.json()) as { mode: string; ads: unknown[] };
  assert.equal(session.mode, 'bonus');
  assert.equal(session.ads.length, 2);
});

test('a direct sponsor banner and guide-page AdSense settings stay separate', async (t) => {
  const server = await startServer({
    LOBBY_AD_IMAGE: '/ads/sponsor.jpg',
    LOBBY_AD_URL: 'https://sponsor.example/offer',
    LOBBY_AD_ALT: 'Sponsor offer',
    ADSENSE_CLIENT_ID: 'ca-pub-1234567890123456',
    ADSENSE_BANNER_SLOT_ID: '1234567890'
  });
  t.after(() => server.stop());
  const res = await fetch(`${server.url}/api/config`);
  const config = (await res.json()) as {
    lobbyAd: { image: string; url: string; alt: string } | null;
    ads: { adsenseClientId: string; bannerSlotId: string; rewardedEnabled: boolean; testMode: boolean };
  };
  assert.equal(config.lobbyAd?.image, '/ads/sponsor.jpg');
  assert.equal(config.lobbyAd?.alt, 'Sponsor offer');
  // The lobby banner uses the direct sponsor only; the AdSense slot is for the guide pages.
  assert.equal(config.ads.adsenseClientId, 'ca-pub-1234567890123456');
  assert.equal(config.ads.bannerSlotId, '1234567890');
  assert.equal(config.ads.rewardedEnabled, false);
  assert.ok((res.headers.get('content-security-policy') ?? '').includes('googlesyndication.com'));
  assert.equal((await fetch(`${server.url}/ads.txt`)).status, 200);
});

test('quick match needs all four real players and never fills seats with bots', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());
  const sessions = await Promise.all([
    createSession(server.url),
    createSession(server.url),
    createSession(server.url),
    createSession(server.url)
  ]);
  const sockets = await Promise.all(sessions.map((s) => connectSocket(server.url, s.token)));
  t.after(() => {
    for (const socket of sockets) socket.disconnect();
  });
  const [sa, sb, sc, sd] = sockets;

  // One, two and three real players wait with no clock and no bots.
  let starts = 0;
  const onStart = () => {
    starts += 1;
  };
  for (const socket of [sa, sb, sc]) socket.on('game:start', onStart);
  for (let i = 0; i < 3; i += 1) {
    const joined = await emitAck<Ack & { players?: number; fillAt?: number | null }>(sockets[i], 'queue:join', {
      tierId: 'fremont'
    });
    assert.equal(joined.ok, true, JSON.stringify(joined));
    assert.equal(joined.players, i + 1);
    assert.equal(joined.fillAt, null);
  }
  await sleep(600);
  assert.equal(starts, 0, 'a table with one to three humans must not start');
  for (const socket of [sa, sb, sc]) socket.off('game:start', onStart);
  for (let i = 0; i < 3; i += 1) {
    assert.equal((await getProfile(server.url, sessions[i].token)).body.profile.chips, STARTING_CHIPS);
  }

  // When one player backs out, the others see the queue drop again.
  const dropPromise = waitForEvent<{ tierId: string; players: number }>(
    sa,
    'queue:update',
    (payload) => payload.players === 2
  );
  await emitAck(sc, 'queue:leave');
  await dropPromise;

  // The fourth real player fills the last seat: the game starts for all four at once.
  const startPromises = sockets.map((socket) =>
    waitForEvent<{ state: GameState }>(socket, 'game:start', undefined, 4000)
  );
  const rejoined = await emitAck<Ack & { players?: number }>(sc, 'queue:join', { tierId: 'fremont' });
  assert.equal(rejoined.ok, true, JSON.stringify(rejoined));
  assert.equal(rejoined.players, 3);
  const finalJoin = await emitAck<Ack & { players?: number }>(sd, 'queue:join', { tierId: 'fremont' });
  assert.equal(finalJoin.ok, true, JSON.stringify(finalJoin));
  const started = await Promise.all(startPromises);
  const state = started[0].state;
  for (const entry of started) assert.equal(entry.state.id, state.id);
  assert.equal(state.quick, true);
  assert.equal(state.players.length, 4);
  assert.equal(state.players.filter((p) => !p.isBot).length, 4, 'quick match must use four real players');
  assert.equal(state.entry, 100);
  assert.equal(state.pot, 400);
  const profiles = await Promise.all(sessions.map((s) => getProfile(server.url, s.token)));
  for (const profile of profiles) {
    assert.equal(profile.body.profile.chips, STARTING_CHIPS - 100);
    assert.equal(profile.body.profile.daily.adCredits, 0);
  }
});

test('play bots is free solo play: the first win each day pays 100 chips, later games are free play and never grant ad credit', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'ludo-solo-'));
  const port = await freePort();
  const env = { DISCONNECT_GRACE_MS: '20000' };
  let server = await startServer(env, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });

  const player = await createSession(server.url);
  let socket = await connectSocket(server.url, player.token);
  const startPromise = waitForEvent<{ state: GameState }>(socket, 'game:start');
  const started = await emitAck(socket, 'bots:start', { tierId: 'fremont' });
  assert.equal(started.ok, true, JSON.stringify(started));
  const { state } = await startPromise;
  assert.equal(state.solo, true);
  assert.equal(state.private, false);
  assert.equal(state.players.length, 4);
  assert.equal(state.players.filter((p) => !p.isBot).length, 1);
  assert.equal(state.entry, 0);
  assert.equal(state.pot, 0);
  assert.equal(state.soloPrize, 100);

  // Entry is free and the prize is open at the start of the first game of the day.
  let profile = await getProfile(server.url, player.token);
  assert.equal(profile.body.profile.chips, STARTING_CHIPS);
  assert.equal(profile.body.profile.daily.botPrizeAvailable, true);
  socket.disconnect();
  await server.stop();

  // Put the human one step from home so the game reaches first place quickly.
  const db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const row = db.prepare('SELECT data FROM live_games WHERE id = ?').get(state.id) as
      | { data: string }
      | undefined;
    assert.ok(row, 'live game snapshot should exist');
    const snap = JSON.parse(row.data);
    const human = snap.state.players.find((entry: { id: string }) => entry.id === player.profile.id);
    assert.ok(human);
    human.tokens = [56, 56, 56, 55];
    snap.state.turnColor = human.color;
    snap.state.phase = 'move';
    snap.state.dice = 1;
    snap.state.legalMoves = [
      { tokenIndex: 3, from: 55, to: 56, captures: [], finishes: true, entersBoard: false, entersLane: false }
    ];
    snap.state.consecutiveSixes = 0;
    snap.state.message = null;
    snap.seedReady = true;
    snap.offlineSince = [];
    db.prepare('UPDATE live_games SET data = ?, updated_at = ? WHERE id = ?').run(
      JSON.stringify(snap),
      Date.now(),
      state.id
    );
  } finally {
    db.close();
  }

  server = await startServer({ ...env, BOT_PACE: '1' }, { dataDir, port });
  socket = await connectSocket(server.url, player.token);
  const resumed = await emitAck<Ack & { state?: GameState }>(socket, 'game:resume');
  assert.equal(resumed.ok, true, server.logs());
  await sleep(60);
  const endPromise = waitForEvent<GameEndPayload>(socket, 'game:end', undefined, 4000);
  const moveAck = await emitAck(socket, 'game:move', { tokenIndex: 3 });
  assert.equal(moveAck.ok, true, JSON.stringify(moveAck));
  const ended = await endPromise;
  assert.equal(ended.state.phase, 'finished');
  assert.equal(ended.state.winnerId, player.profile.id);

  // First place pays the 100-chip prize plus the usual first-win level-up bonus; no ad credit.
  const reward = ended.rewards[player.profile.id];
  assert.equal(reward.won, true);
  assert.equal(reward.chipsDelta, 100);
  assert.equal(reward.refund, 0);
  assert.ok(reward.xpGained > 0);
  assert.equal(reward.levelUpChips, 50);
  profile = await getProfile(server.url, player.token);
  assert.equal(profile.body.profile.chips, STARTING_CHIPS + 100 + 50);
  assert.equal(profile.body.profile.daily.adCredits, 0);
  assert.equal(profile.body.profile.daily.adChipAvailable, true, 'the first chip claim is free without a game');
  assert.equal(profile.body.profile.stats.games, 1);
  assert.equal(profile.body.profile.daily.botPrizeAvailable, false, 'the first win took today’s prize');

  // One prize win a day: the next game is free play and carries no prize.
  const secondStart = waitForEvent<{ state: GameState }>(socket, 'game:start');
  const second = await emitAck(socket, 'bots:start', { tierId: 'fremont' });
  assert.equal(second.ok, true, JSON.stringify(second));
  const secondState = (await secondStart).state;
  assert.equal(secondState.solo, true);
  assert.equal(secondState.soloPrize, 0);
  assert.equal(secondState.entry, 0);
  assert.equal(secondState.players.length, 4);
  profile = await getProfile(server.url, player.token);
  assert.equal(profile.body.profile.daily.botPrizeAvailable, false);
  const forfeitSecond = await emitAck(socket, 'game:forfeit');
  assert.equal(forfeitSecond.ok, true, JSON.stringify(forfeitSecond));
  socket.disconnect();

  // A previous day's prize win does not close today's prize.
  await server.stop();
  const db2 = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const row = db2.prepare('SELECT data FROM profiles WHERE id = ?').get(player.profile.id) as { data: string };
    const data = JSON.parse(row.data);
    data.daily.botWinDay = '2020-01-01';
    db2.prepare('UPDATE profiles SET data = ? WHERE id = ?').run(JSON.stringify(data), player.profile.id);
  } finally {
    db2.close();
  }
  server = await startServer(env, { dataDir, port });
  const socket2 = await connectSocket(server.url, player.token);
  t.after(() => socket2.disconnect());
  profile = await getProfile(server.url, player.token);
  assert.equal(profile.body.profile.daily.botPrizeAvailable, true);
  const thirdStart = waitForEvent<{ state: GameState }>(socket2, 'game:start');
  const third = await emitAck(socket2, 'bots:start', { tierId: 'fremont' });
  assert.equal(third.ok, true, JSON.stringify(third));
  const thirdState = (await thirdStart).state;
  assert.equal(thirdState.solo, true);
  assert.equal(thirdState.soloPrize, 100);
  assert.equal(thirdState.entry, 0);
  assert.equal(thirdState.players.length, 4);
  profile = await getProfile(server.url, player.token);
  assert.equal(profile.body.profile.daily.botPrizeAvailable, true);
});

test('friend requests wait for an answer and only an accept links both players', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const sa = await connectSocket(server.url, a.token);
  const sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });

  // Four players share one paid table, which lets them add each other as friends.
  const c = await createSession(server.url);
  const d = await createSession(server.url);
  const sc = await connectSocket(server.url, c.token);
  const sd = await connectSocket(server.url, d.token);
  t.after(() => {
    sc.disconnect();
    sd.disconnect();
  });
  const tableSockets = [sa, sb, sc, sd];
  const starts = tableSockets.map((socket) =>
    waitForEvent<{ state: GameState }>(socket, 'game:start', undefined, 4000)
  );
  for (const socket of tableSockets) {
    const joined = await emitAck(socket, 'queue:join', { tierId: 'fremont' });
    assert.equal(joined.ok, true, JSON.stringify(joined));
  }
  await Promise.all(starts);

  const ids = (list: { playerId: string }[]) => list.map((entry) => entry.playerId);
  const lists = async (token: string) => (await getProfile(server.url, token)).body.profile;

  // A asks B: B gets a request, but neither player is a friend yet.
  const requestEvent = waitForEvent<{ playerId: string }>(sb, 'friend:request');
  const sent = await emitAck<Ack & { status?: string; friends?: { playerId: string }[]; sentFriendRequests?: { playerId: string }[] }>(
    sa,
    'friend:add',
    { playerId: b.profile.id }
  );
  assert.equal(sent.ok, true, JSON.stringify(sent));
  assert.equal(sent.status, 'pending');
  assert.deepEqual(ids(sent.sentFriendRequests ?? []), [b.profile.id]);
  assert.deepEqual(sent.friends ?? [], []);
  assert.equal((await requestEvent).playerId, a.profile.id);
  let la = await lists(a.token);
  let lb = await lists(b.token);
  assert.deepEqual(ids(la.friends), []);
  assert.deepEqual(ids(lb.friends), []);
  assert.deepEqual(ids(la.sentFriendRequests), [b.profile.id]);
  assert.deepEqual(ids(lb.friendRequests), [a.profile.id]);

  // A second tap does not add a duplicate request.
  const again = await emitAck<Ack & { status?: string; sentFriendRequests?: { playerId: string }[] }>(sa, 'friend:add', {
    playerId: b.profile.id
  });
  assert.equal(again.ok, true);
  assert.equal(again.status, 'pending');
  assert.equal((again.sentFriendRequests ?? []).length, 1);

  // B declines: both sides go back to empty lists, and the old request cannot be answered again.
  const declined = await emitAck<Ack & { friends?: { playerId: string }[]; friendRequests?: { playerId: string }[] }>(
    sb,
    'friend:respond',
    { playerId: a.profile.id, action: 'decline' }
  );
  assert.equal(declined.ok, true, JSON.stringify(declined));
  assert.deepEqual(declined.friendRequests ?? [], []);
  assert.deepEqual(declined.friends ?? [], []);
  la = await lists(a.token);
  lb = await lists(b.token);
  assert.deepEqual(ids(la.sentFriendRequests), []);
  assert.deepEqual(ids(lb.friendRequests), []);
  assert.deepEqual(ids(la.friends), []);
  assert.deepEqual(ids(lb.friends), []);
  const stale = await emitAck(sb, 'friend:respond', { playerId: a.profile.id, action: 'accept' });
  assert.equal(stale.ok, false);

  // A asks again; B accepts: both players are friends and the sender is told.
  const second = await emitAck<Ack & { status?: string }>(sa, 'friend:add', { playerId: b.profile.id });
  assert.equal(second.ok, true, JSON.stringify(second));
  assert.equal(second.status, 'pending');
  const acceptedNotice = waitForEvent<{ playerId: string }>(sa, 'friend:accepted');
  const accepted = await emitAck<Ack & { friends?: { playerId: string }[]; friendRequests?: { playerId: string }[] }>(
    sb,
    'friend:respond',
    { playerId: a.profile.id, action: 'accept' }
  );
  assert.equal(accepted.ok, true, JSON.stringify(accepted));
  assert.deepEqual(ids(accepted.friends ?? []), [a.profile.id]);
  assert.equal((await acceptedNotice).playerId, b.profile.id);
  la = await lists(a.token);
  lb = await lists(b.token);
  assert.deepEqual(ids(la.friends), [b.profile.id]);
  assert.deepEqual(ids(lb.friends), [a.profile.id]);
  assert.deepEqual(ids(la.sentFriendRequests), []);
  assert.deepEqual(ids(lb.friendRequests), []);

  // Removing the friend clears both lists.
  const removed = await emitAck(sa, 'friend:remove', { playerId: b.profile.id });
  assert.equal(removed.ok, true, JSON.stringify(removed));
  la = await lists(a.token);
  lb = await lists(b.token);
  assert.deepEqual(ids(la.friends), []);
  assert.deepEqual(ids(lb.friends), []);
});

test('a private room holds a disconnected seat until the reserve window ends', async (t) => {
  const server = await startServer({ ROOM_RESERVE_MS: '1100' });
  t.after(() => server.stop());
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const sa = await connectSocket(server.url, a.token);
  const sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });

  const created = await emitAck<Ack & { room?: RoomState }>(sa, 'room:create', { tierId: 'fremont' });
  assert.equal(created.ok, true);
  const code = created.room!.code;
  const joined = await emitAck<Ack & { room?: RoomState }>(sb, 'room:join', { code });
  assert.equal(joined.ok, true);

  const heldUpdate = waitForEvent<RoomState>(
    sa,
    'room:update',
    (room) => room.code === code && room.players.some((p) => p.id === b.profile.id && !p.connected)
  );
  sb.disconnect();
  const held = await heldUpdate;
  const seat = held.players.find((p) => p.id === b.profile.id);
  assert.ok(seat, 'seat should be reserved while the player can reconnect');
  assert.equal(seat!.isBot, false);
  assert.equal(seat!.connected, false);

  const sb2 = await connectSocket(server.url, b.token);
  const resumed = await emitAck<Ack & { room?: RoomState }>(sb2, 'room:resume');
  assert.equal(resumed.ok, true);
  assert.ok(resumed.room, 'room:resume should return the reserved room');
  const backSeat = resumed.room!.players.find((p) => p.id === b.profile.id);
  assert.equal(backSeat!.connected, true);

  const goneUpdate = waitForEvent<RoomState>(
    sa,
    'room:update',
    (room) => room.code === code && !room.players.some((p) => p.id === b.profile.id),
    5000
  );
  sb2.disconnect();
  const gone = await goneUpdate;
  assert.equal(gone.players.length, 1);
  assert.equal(gone.players[0].id, a.profile.id);
});

test('timeouts remove the player from a timed game, settle one loss and send a notice', async (t) => {
  const server = await startServer({
    TURN_WAIT_MS: '240',
    NO_MOVES_WAIT_MS: '20',
    TURN_PASS_MS: '10',
    SEED_WAIT_MS: '20',
    DISCONNECT_GRACE_MS: '20000'
  });
  t.after(() => server.stop());
  const seats = await Promise.all([0, 1, 2, 3].map(() => createSession(server.url)));
  const sockets = await Promise.all(seats.map((seat) => connectSocket(server.url, seat.token)));
  t.after(() => {
    for (const socket of sockets) socket.disconnect();
  });

  const starts = sockets.map((socket) =>
    waitForEvent<{ state: GameState }>(socket, 'game:start', undefined, 6000)
  );
  for (const socket of sockets) {
    const joined = await emitAck(socket, 'queue:join', { tierId: 'fremont' });
    assert.equal(joined.ok, true, JSON.stringify(joined));
  }
  const [{ state }] = await Promise.all(starts);
  assert.equal(state.players.filter((p) => !p.isBot).length, 4, 'a timed table needs real players');

  // A move is rejected while the dice have not been rolled.
  const badMove = await emitAck(sockets[0], 'game:move', { tokenIndex: 0 });
  assert.equal(badMove.ok, false);
  assert.match(badMove.error ?? '', /No move is open/i);

  // Seats 2–4 play at once, so only the first seat lets its turn clock run out.
  for (let index = 1; index < sockets.length; index += 1) {
    const seatId = seats[index].profile.id;
    sockets[index].on('game:state', (next: GameState) => {
      if (next.phase === 'finished') return;
      const mine = next.players.find((player) => player.id === seatId);
      if (!mine || mine.color !== next.turnColor) return;
      if (next.phase === 'roll') {
        sockets[index].emit('game:roll', {}, () => undefined);
      } else if (next.phase === 'move' && next.legalMoves[0]) {
        sockets[index].emit(
          'game:move',
          { tokenIndex: next.legalMoves[0].tokenIndex },
          () => undefined
        );
      }
    });
  }

  const removed = await waitForEvent<{ reason: string; message: string }>(
    sockets[0],
    'game:removed',
    undefined,
    30_000
  );
  assert.equal(removed.reason, 'timeouts');
  assert.match(removed.message, /timed out/i);
  assert.match(removed.message, /entry stayed in the prize pool/i);

  const profile = await getProfile(server.url, seats[0].token);
  assert.equal(profile.body.profile.chips, STARTING_CHIPS - 100, 'the entry stayed in the prize pool');
  assert.ok(profile.body.profile.stats.games >= 1);
  const fairness = (await (
    await fetch(`${server.url}/api/fairness`, { headers: { 'x-session-token': seats[0].token } })
  ).json()) as { games: { id: string; won: boolean }[] };
  assert.ok(fairness.games.some((game) => game.id === state.id && game.won === false));
});

test('a table with one human and only bots has no turn clock', async (t) => {
  const server = await startServer({
    TURN_WAIT_MS: '160',
    NO_MOVES_WAIT_MS: '20',
    SEED_WAIT_MS: '20'
  });
  t.after(() => server.stop());

  // Play bots: one human and three bots never time the human out.
  const solo = await createSession(server.url);
  const soloSocket = await connectSocket(server.url, solo.token);
  t.after(() => soloSocket.disconnect());
  const soloStates: GameState[] = [];
  soloSocket.on('game:start', (payload: { state: GameState }) => soloStates.push(payload.state));
  soloSocket.on('game:state', (next: GameState) => soloStates.push(next));
  assert.equal((await emitAck(soloSocket, 'bots:start', { tierId: 'fremont' })).ok, true);
  await sleep(120);
  const soloSeeded = soloStates[soloStates.length - 1];
  assert.equal(soloSeeded.solo, true);
  assert.equal(soloSeeded.players.filter((p) => !p.isBot).length, 1);
  assert.equal(soloSeeded.phase, 'roll');
  assert.equal(soloSeeded.turnDeadline, 0, 'the human turn has no clock');
  const soloSeen = soloStates.length;
  await sleep(600);
  assert.equal(soloStates.length, soloSeen, 'no clock auto-plays or passes the human turn');
  const rolled = await emitAck(soloSocket, 'game:roll');
  assert.equal(rolled.ok, true, JSON.stringify(rolled));
  const profile = await getProfile(server.url, solo.token);
  assert.equal(profile.body.profile.stats.games, 0, 'the human seat is still in the game');
  assert.equal((await emitAck(soloSocket, 'game:forfeit')).ok, true);

  // A private room with the host and one bot also has no clock.
  const host = await createSession(server.url);
  const hostSocket = await connectSocket(server.url, host.token);
  t.after(() => hostSocket.disconnect());
  const roomStates: GameState[] = [];
  hostSocket.on('game:start', (payload: { state: GameState }) => roomStates.push(payload.state));
  hostSocket.on('game:state', (next: GameState) => roomStates.push(next));
  const created = await emitAck<Ack & { room?: RoomState }>(hostSocket, 'room:create', { tierId: 'fremont' });
  assert.equal(created.ok, true, JSON.stringify(created));
  assert.equal((await emitAck(hostSocket, 'room:addBot')).ok, true);
  assert.equal((await emitAck(hostSocket, 'room:start')).ok, true);
  await sleep(120);
  const roomSeeded = roomStates[roomStates.length - 1];
  assert.equal(roomSeeded.private, true);
  assert.equal(roomSeeded.players.filter((p) => !p.isBot).length, 1);
  assert.equal(roomSeeded.turnDeadline, 0, 'a one-human bot table has no clock');
  const roomSeen = roomStates.length;
  await sleep(500);
  assert.equal(roomStates.length, roomSeen, 'the bot waits for the human, not a clock');
  assert.equal((await emitAck(hostSocket, 'game:forfeit')).ok, true);
});

test('offensive names and chat contact sharing are rejected by the server', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());
  const player = await createSession(server.url);
  const rename = (name: string) =>
    fetch(`${server.url}/api/profile`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-session-token': player.token },
      body: JSON.stringify({ name })
    });

  const badName = await rename('Sh1tHead');
  assert.equal(badName.status, 400);
  assert.match(((await badName.json()) as { error: string }).error, /offensive/i);

  const badContactName = await rename('Discord King');
  assert.equal(badContactName.status, 400);

  const goodName = await rename('Rita Rivers');
  assert.equal(goodName.status, 200);
  assert.equal(((await goodName.json()) as { profile: { name: string } }).profile.name, 'Rita Rivers');

  const socket = await connectSocket(server.url, player.token);
  t.after(() => socket.disconnect());
  const startPromise = waitForEvent<{ state: GameState }>(socket, 'game:start');
  const started = await emitAck(socket, 'bots:start', { tierId: 'fremont' });
  assert.equal(started.ok, true, JSON.stringify(started));
  await startPromise;

  const profane = await emitAck(socket, 'game:chat', { text: 'you are a b1tch', kind: 'text' });
  assert.equal(profane.ok, false);
  assert.match(profane.error ?? '', /friendly|offensive/i);

  const contact = await emitAck(socket, 'game:chat', { text: 'add me on snap: john99', kind: 'text' });
  assert.equal(contact.ok, false);
  assert.match(contact.error ?? '', /contact details/i);

  const friendly = await emitAck(socket, 'game:chat', { text: 'Good luck!', kind: 'text' });
  assert.equal(friendly.ok, true, JSON.stringify(friendly));
});

test('table emojis cost chips, broadcast to the table and reject bad ids', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());
  const player = await createSession(server.url);
  const socket = await connectSocket(server.url, player.token);
  t.after(() => socket.disconnect());

  const startPromise = waitForEvent<{ state: GameState }>(socket, 'game:start');
  const started = await emitAck(socket, 'bots:start', { tierId: 'fremont' });
  assert.equal(started.ok, true, JSON.stringify(started));
  const { state } = await startPromise;
  const opponent = state.players.find((p) => p.id !== player.profile.id);
  assert.ok(opponent);

  // Solo games are free, so no entry was taken.
  const before = await getProfile(server.url, player.token);
  assert.equal(before.body.profile.chips, STARTING_CHIPS);

  const bad = await emitAck(socket, 'game:emoji', { emojiId: 'not-an-emoji' });
  assert.equal(bad.ok, false);
  assert.match(bad.error ?? '', /not available/i);
  assert.equal((await getProfile(server.url, player.token)).body.profile.chips, STARTING_CHIPS);

  const noTarget = await emitAck(socket, 'game:emoji', { emojiId: 'laugh' });
  assert.equal(noTarget.ok, false);
  assert.match(noTarget.error ?? '', /pick another player/i);
  assert.equal((await getProfile(server.url, player.token)).body.profile.chips, STARTING_CHIPS);

  const seenPromise = waitForEvent<{
    kind: string;
    text: string;
    emojiId?: string;
    targetId?: string;
    targetName?: string;
    playerId: string;
  }>(socket, 'game:chat', (message) => message.kind === 'emoji');
  const sent = await emitAck(socket, 'game:emoji', { emojiId: 'laugh', targetId: opponent.id });
  assert.equal(sent.ok, true, JSON.stringify(sent));
  const seen = await seenPromise;
  assert.equal(seen.text, '\u{1F602}');
  assert.equal(seen.emojiId, 'laugh');
  assert.equal(seen.playerId, player.profile.id);
  assert.equal(seen.targetId, opponent.id);
  assert.equal(seen.targetName, opponent.name);
  assert.equal((await getProfile(server.url, player.token)).body.profile.chips, STARTING_CHIPS - 5);

  // The shared chat rate limit also covers emojis.
  const tooFast = await emitAck(socket, 'game:emoji', { emojiId: 'jackpot', targetId: opponent.id });
  assert.equal(tooFast.ok, false);
  assert.match(tooFast.error ?? '', /one message at a time/i);

  await sleep(700);
  const costly = await emitAck(socket, 'game:emoji', { emojiId: 'jackpot', targetId: opponent.id });
  assert.equal(costly.ok, true, JSON.stringify(costly));
  assert.equal((await getProfile(server.url, player.token)).body.profile.chips, STARTING_CHIPS - 15);
});

test('blocking a player hides their chat and emoji on the server, including chat history', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const sa = await connectSocket(server.url, a.token);
  const sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });

  const created = await emitAck<Ack & { room?: RoomState }>(sa, 'room:create', { tierId: 'fremont' });
  assert.equal(created.ok, true, JSON.stringify(created));
  const joined = await emitAck<Ack & { room?: RoomState }>(sb, 'room:join', { code: created.room!.code });
  assert.equal(joined.ok, true, JSON.stringify(joined));
  const startA = waitForEvent<{ state: GameState }>(sa, 'game:start');
  const startB = waitForEvent<{ state: GameState }>(sb, 'game:start');
  assert.equal((await emitAck(sa, 'room:start')).ok, true);
  await Promise.all([startA, startB]);

  // A blocks B from the current table.
  const blocked = await emitAck(sa, 'moderation:block', { playerId: b.profile.id });
  assert.equal(blocked.ok, true, JSON.stringify(blocked));

  type SeenChat = { playerId: string; kind: string; text: string };
  const aChat: SeenChat[] = [];
  sa.on('game:chat', (message: SeenChat) => aChat.push(message));

  // B still sees their own chat; A does not receive it at all.
  const bOwnChat = waitForEvent<SeenChat>(
    sb,
    'game:chat',
    (message) => message.playerId === b.profile.id && message.text === 'hello there'
  );
  assert.equal((await emitAck(sb, 'game:chat', { text: 'hello there', kind: 'text' })).ok, true);
  await bOwnChat;
  await sleep(300);
  assert.equal(
    aChat.some((message) => message.playerId === b.profile.id),
    false,
    'blocked chat reached the blocker'
  );

  // A's own chat still reaches both players.
  const aChatSeenByB = waitForEvent<SeenChat>(
    sb,
    'game:chat',
    (message) => message.playerId === a.profile.id && message.text === 'good luck'
  );
  assert.equal((await emitAck(sa, 'game:chat', { text: 'good luck', kind: 'text' })).ok, true);
  await aChatSeenByB;

  // B's emoji is hidden from A too, and its cost still applies.
  await sleep(700);
  const bOwnEmoji = waitForEvent<SeenChat>(
    sb,
    'game:chat',
    (message) => message.playerId === b.profile.id && message.kind === 'emoji'
  );
  const emoji = await emitAck(sb, 'game:emoji', { emojiId: 'laugh', targetId: a.profile.id });
  assert.equal(emoji.ok, true, JSON.stringify(emoji));
  await bOwnEmoji;
  await sleep(300);
  assert.equal(
    aChat.some((message) => message.playerId === b.profile.id),
    false,
    'blocked emoji reached the blocker'
  );
  assert.equal((await getProfile(server.url, b.token)).body.profile.chips, STARTING_CHIPS - 5);

  // Reloading the table does not bring stored chat or emoji from the blocked player back.
  const resumed = await emitAck<Ack & { chat?: SeenChat[] }>(sa, 'game:resume');
  assert.equal(resumed.ok, true, JSON.stringify(resumed));
  const history = resumed.chat ?? [];
  assert.equal(
    history.some((message) => message.playerId === b.profile.id),
    false,
    'chat history included a blocked player'
  );
  assert.ok(history.some((message) => message.playerId === a.profile.id && message.text === 'good luck'));
});

test('verified provider sign-in never merges into an email and password account', () => {
  const passwordHash = 'scrypt$salt$hash';
  // An unverified email + password account must not be taken over by a provider login.
  assert.equal(verifiedEmailLinkDecision({ passwordHash }, 'google', 'google-1'), 'password_conflict');
  assert.equal(verifiedEmailLinkDecision({ passwordHash }, 'microsoft', 'ms-1'), 'password_conflict');
  assert.equal(
    verifiedEmailLinkDecision({ passwordHash, googleSub: 'google-1' }, 'google', 'google-1'),
    'password_conflict'
  );
  // A different subject for the same provider must not replace an existing link.
  assert.equal(verifiedEmailLinkDecision({ googleSub: 'google-1' }, 'google', 'google-2'), 'provider_conflict');
  assert.equal(verifiedEmailLinkDecision({ microsoftSub: 'ms-1' }, 'microsoft', 'ms-2'), 'provider_conflict');
  // Verified provider accounts can still link across Google and Microsoft by email.
  assert.equal(verifiedEmailLinkDecision({ googleSub: 'google-1' }, 'google', 'google-1'), 'link');
  assert.equal(verifiedEmailLinkDecision({ googleSub: 'google-1' }, 'microsoft', 'ms-1'), 'link');
  assert.equal(verifiedEmailLinkDecision({}, 'google', 'google-9'), 'link');
});

test('email sign-up, sign-in, guest progress and sign-out', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());

  const a = await createSession(server.url);
  const jsonHeaders = { 'Content-Type': 'application/json' };
  const register = await fetch(`${server.url}/api/auth/email/register`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': a.token },
    body: JSON.stringify({ email: 'Player@Example.com', password: 'correct-horse-battery' })
  });
  assert.equal(register.status, 200, await register.clone().text());
  const registered = (await register.json()) as {
    profile: { id: string; email: string | null; hasPassword: boolean; hasGoogle: boolean };
    token: string;
  };
  assert.equal(registered.profile.id, a.profile.id);
  assert.equal(registered.profile.email, 'player@example.com');
  assert.equal(registered.profile.hasPassword, true);
  assert.equal(registered.profile.hasGoogle, false);
  assert.equal(registered.token, a.token, 'linking on the same device keeps the session token');

  // A second guest cannot claim the same email, and weak passwords are rejected.
  const b = await createSession(server.url);
  const duplicate = await fetch(`${server.url}/api/auth/email/register`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': b.token },
    body: JSON.stringify({ email: 'player@example.com', password: 'another-password' })
  });
  assert.equal(duplicate.status, 409);
  assert.equal(((await duplicate.json()) as { code?: string }).code, 'email_in_use');
  const weak = await fetch(`${server.url}/api/auth/email/register`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': b.token },
    body: JSON.stringify({ email: 'new@example.com', password: 'short' })
  });
  assert.equal(weak.status, 400);

  // Wrong password fails with a generic error.
  const wrong = await fetch(`${server.url}/api/auth/email/login`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': b.token },
    body: JSON.stringify({ email: 'player@example.com', password: 'not-the-password' })
  });
  assert.equal(wrong.status, 401);
  assert.match(((await wrong.json()) as { error: string }).error, /not correct/i);

  // Signing in from B moves B to A's account and signs out A's old token.
  const login = await fetch(`${server.url}/api/auth/email/login`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': b.token },
    body: JSON.stringify({ email: 'PLAYER@example.com', password: 'correct-horse-battery' })
  });
  assert.equal(login.status, 200, await login.clone().text());
  const signedIn = (await login.json()) as {
    profile: { id: string; email: string | null };
    token: string;
  };
  assert.equal(signedIn.profile.id, a.profile.id);
  assert.equal(signedIn.profile.email, 'player@example.com');
  assert.notEqual(signedIn.token, a.token);
  assert.equal((await getProfile(server.url, a.token)).status, 401);
  assert.equal((await getProfile(server.url, signedIn.token)).status, 200);

  // Same-device sign-in keeps the existing token.
  const again = await fetch(`${server.url}/api/auth/email/login`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': signedIn.token },
    body: JSON.stringify({ email: 'player@example.com', password: 'correct-horse-battery' })
  });
  assert.equal(again.status, 200);
  assert.equal(((await again.json()) as { token: string }).token, signedIn.token);

  // Sign out starts a fresh guest and invalidates the signed-in token.
  const signout = await fetch(`${server.url}/api/auth/signout`, {
    method: 'POST',
    headers: { 'x-session-token': signedIn.token }
  });
  assert.equal(signout.status, 200);
  const guest = (await signout.json()) as {
    profile: { id: string; email: string | null; hasPassword: boolean };
    token: string;
  };
  assert.notEqual(guest.profile.id, a.profile.id);
  assert.equal(guest.profile.email, null);
  assert.equal(guest.profile.hasPassword, false);
  assert.equal((await getProfile(server.url, signedIn.token)).status, 401);
  assert.equal((await getProfile(server.url, guest.token)).status, 200);
  const guestSignOut = await fetch(`${server.url}/api/auth/signout`, {
    method: 'POST',
    headers: { 'x-session-token': guest.token }
  });
  assert.equal(guestSignOut.status, 400);

  // Google sign-in, email password reset and email verification are off without keys.
  const config = (await (await fetch(`${server.url}/api/config`)).json()) as {
    googleAuth: boolean;
    passwordResetEnabled: boolean;
    emailEnabled: boolean;
  };
  assert.equal(config.googleAuth, false);
  assert.equal(config.passwordResetEnabled, false);
  assert.equal(config.emailEnabled, false);
  const verifyOff = await fetch(`${server.url}/api/auth/email/verify/resend`, {
    method: 'POST',
    headers: { 'x-session-token': guest.token }
  });
  assert.equal(verifyOff.status, 503);
  assert.match(((await verifyOff.json()) as { error: string }).error, /not available on this server yet/i);
  const forgotOff = await fetch(`${server.url}/api/auth/password/forgot`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ email: 'player@example.com' })
  });
  assert.equal(forgotOff.status, 503);
  assert.match(((await forgotOff.json()) as { error: string }).error, /not available on this server yet/i);
  const googleStart = await fetch(`${server.url}/api/auth/google/start`, {
    method: 'POST',
    headers: { 'x-session-token': guest.token }
  });
  assert.equal(googleStart.status, 503);
});

test('signing out or switching account releases the old profile seat at once', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());
  const jsonHeaders = { 'Content-Type': 'application/json' };

  // Room seat: signing out removes the old account from a waiting room right away.
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const registerA = await fetch(`${server.url}/api/auth/email/register`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': a.token },
    body: JSON.stringify({ email: 'seat-owner-a@example.com', password: 'correct-horse-battery' })
  });
  assert.equal(registerA.status, 200, await registerA.clone().text());
  const sa = await connectSocket(server.url, a.token);
  const sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });
  const room = await emitAck<Ack & { room?: RoomState }>(sa, 'room:create', { tierId: 'fremont' });
  assert.equal(room.ok, true, JSON.stringify(room));
  const joined = await emitAck<Ack & { room?: RoomState }>(sb, 'room:join', { code: room.room!.code });
  assert.equal(joined.ok, true, JSON.stringify(joined));
  const roomAfterSignOut = waitForEvent<RoomState>(
    sb,
    'room:update',
    (next) => next.code === room.room!.code && next.players.length === 1
  );
  const signOutA = await fetch(`${server.url}/api/auth/signout`, {
    method: 'POST',
    headers: { 'x-session-token': a.token }
  });
  assert.equal(signOutA.status, 200);
  const leftRoom = await roomAfterSignOut;
  assert.equal(leftRoom.players[0]!.id, b.profile.id);
  assert.equal(leftRoom.hostId, b.profile.id);
  assert.notEqual(((await signOutA.json()) as { profile: { id: string } }).profile.id, a.profile.id);

  // Game seat: signing out hands the old account's seat to a bot at once.
  const c = await createSession(server.url);
  const d = await createSession(server.url);
  const registerC = await fetch(`${server.url}/api/auth/email/register`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': c.token },
    body: JSON.stringify({ email: 'seat-owner-c@example.com', password: 'correct-horse-battery' })
  });
  assert.equal(registerC.status, 200, await registerC.clone().text());
  const sc = await connectSocket(server.url, c.token);
  const sd = await connectSocket(server.url, d.token);
  t.after(() => {
    sc.disconnect();
    sd.disconnect();
  });
  const cRoom = await emitAck<Ack & { room?: RoomState }>(sc, 'room:create', { tierId: 'fremont' });
  assert.equal(cRoom.ok, true, JSON.stringify(cRoom));
  assert.equal((await emitAck(sd, 'room:join', { code: cRoom.room!.code })).ok, true);
  const startC = waitForEvent<{ state: GameState }>(sc, 'game:start');
  const startD = waitForEvent<{ state: GameState }>(sd, 'game:start');
  assert.equal((await emitAck(sc, 'room:start')).ok, true);
  const [{ state: gameState }] = await Promise.all([startC, startD]);
  const cName = gameState.players.find((p) => p.id === c.profile.id)!.name;
  const cRemoved = waitForEvent<{ reason?: string; message?: string }>(
    sc,
    'game:removed',
    (payload) => payload.reason === 'forfeit'
  );
  const dSeesBot = waitForEvent<GameState>(
    sd,
    'game:state',
    (state) => state.id === gameState.id && state.players.some((p) => p.isBot && p.name === `${cName} (bot)`)
  );
  const signOutC = await fetch(`${server.url}/api/auth/signout`, {
    method: 'POST',
    headers: { 'x-session-token': c.token }
  });
  assert.equal(signOutC.status, 200);
  const removed = await cRemoved;
  assert.match(removed.message ?? '', /bot took over/i);
  await dSeesBot;

  // Account switch: signing in as another account releases the old guest's game seat too.
  const e = await createSession(server.url);
  const registerE = await fetch(`${server.url}/api/auth/email/register`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': e.token },
    body: JSON.stringify({ email: 'switch-target@example.com', password: 'correct-horse-battery' })
  });
  assert.equal(registerE.status, 200, await registerE.clone().text());
  const f = await createSession(server.url);
  const g = await createSession(server.url);
  const sf = await connectSocket(server.url, f.token);
  const sg = await connectSocket(server.url, g.token);
  t.after(() => {
    sf.disconnect();
    sg.disconnect();
  });
  const gRoom = await emitAck<Ack & { room?: RoomState }>(sg, 'room:create', { tierId: 'fremont' });
  assert.equal(gRoom.ok, true, JSON.stringify(gRoom));
  assert.equal((await emitAck(sf, 'room:join', { code: gRoom.room!.code })).ok, true);
  const startG = waitForEvent<{ state: GameState }>(sg, 'game:start');
  const startF = waitForEvent<{ state: GameState }>(sf, 'game:start');
  assert.equal((await emitAck(sg, 'room:start')).ok, true);
  const [{ state: switchGame }] = await Promise.all([startG, startF]);
  const gName = switchGame.players.find((p) => p.id === g.profile.id)!.name;
  const gRemoved = waitForEvent<{ reason?: string }>(sg, 'game:removed', (payload) => payload.reason === 'forfeit');
  const fSeesBot = waitForEvent<GameState>(
    sf,
    'game:state',
    (state) => state.id === switchGame.id && state.players.some((p) => p.isBot && p.name === `${gName} (bot)`)
  );
  const login = await fetch(`${server.url}/api/auth/email/login`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': g.token },
    body: JSON.stringify({ email: 'switch-target@example.com', password: 'correct-horse-battery' })
  });
  assert.equal(login.status, 200, await login.clone().text());
  await gRemoved;
  await fSeesBot;
});

test('password reset emails a one-time link and changes the password', async (t) => {
  const mails: Array<{
    headers: http.IncomingHttpHeaders;
    body: { from: string; to: string[]; subject: string; html: string; text: string; reply_to?: string };
  }> = [];
  const mailServer = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      mails.push({ headers: req.headers, body: JSON.parse(raw) });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: 'test-email' }));
    });
  });
  await new Promise<void>((resolve) => mailServer.listen(0, '127.0.0.1', () => resolve()));
  t.after(() => new Promise<void>((resolve) => mailServer.close(() => resolve())));
  const mailPort = (mailServer.address() as AddressInfo).port;

  const server = await startServer({
    RESEND_API_KEY: 're_test_key',
    EMAIL_FROM: 'Ludo Lotus <no-reply@example.com>',
    EMAIL_REPLY_TO: 'support@example.com',
    EMAIL_LOGO_URL: 'https://cdn.example.com/logo.png',
    EMAIL_HERO_IMAGE_URL: 'https://cdn.example.com/hero.png',
    EMAIL_FOOTER_LINE: 'Ludo Lotus Ltd, 1 Example Street',
    SUPPORT_EMAIL: 'help@example.com',
    APP_URL: 'https://play.example.com',
    EMAIL_API_URL: `http://127.0.0.1:${mailPort}/emails`
  });
  t.after(() => server.stop());

  const jsonHeaders = { 'Content-Type': 'application/json' };
  const post = (pathname: string, body: unknown) =>
    fetch(`${server.url}${pathname}`, { method: 'POST', headers: jsonHeaders, body: JSON.stringify(body) });

  const config = (await (await fetch(`${server.url}/api/config`)).json()) as { passwordResetEnabled: boolean };
  assert.equal(config.passwordResetEnabled, true);

  const owner = await createSession(server.url);
  const other = await createSession(server.url);
  const register = await fetch(`${server.url}/api/auth/email/register`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': owner.token },
    body: JSON.stringify({ email: 'reset@example.com', password: 'old-password-1' })
  });
  assert.equal(register.status, 200, await register.clone().text());
  // Registration sends the verification email in the background; reset emails follow it.
  for (let i = 0; i < 200 && mails.length < 1; i += 1) await sleep(20);
  assert.equal(mails.length, 1);
  assert.equal(mails[0]!.body.subject, 'Verify your Ludo Lotus email address');

  // Unknown address: same answer as a known address, and no new email.
  const unknown = await post('/api/auth/password/forgot', { email: 'nobody@example.com' });
  assert.equal(unknown.status, 200);
  assert.deepEqual(await unknown.json(), { ok: true });
  assert.equal(mails.length, 1);
  assert.equal((await post('/api/auth/password/forgot', { email: 'not-an-email' })).status, 400);

  // Known address: same answer, one email with the reset link and all template slots.
  // The email is sent in the background, so wait for it to arrive.
  const known = await post('/api/auth/password/forgot', { email: 'RESET@example.com' });
  assert.equal(known.status, 200);
  assert.deepEqual(await known.json(), { ok: true });
  for (let i = 0; i < 200 && mails.length < 2; i += 1) await sleep(20);
  assert.equal(mails.length, 2);
  const mail = mails[1]!;
  assert.equal(mail.headers.authorization, 'Bearer re_test_key');
  assert.equal(mail.headers['user-agent'], 'LudoLotus/1.0');
  assert.equal(mail.body.from, 'Ludo Lotus <no-reply@example.com>');
  assert.deepEqual(mail.body.to, ['reset@example.com']);
  assert.equal(mail.body.subject, 'Reset your Ludo Lotus password');
  assert.equal(mail.body.reply_to, 'support@example.com');
  assert.ok(mail.body.html.includes('https://cdn.example.com/logo.png'));
  assert.ok(mail.body.html.includes('https://cdn.example.com/hero.png'));
  assert.ok(mail.body.html.includes('Ludo Lotus Ltd, 1 Example Street'));
  assert.ok(mail.body.html.includes('help@example.com'));
  const linkMatch = mail.body.text.match(/https:\/\/play\.example\.com\/\?reset_password=([0-9a-f]{64})/);
  assert.ok(linkMatch, mail.body.text);
  const token = linkMatch![1]!;
  assert.ok(mail.body.html.includes(`https://play.example.com/?reset_password=${token}`));

  // Only the hash is stored. Add an expired token to check that old links fail.
  const expired = crypto.randomBytes(32).toString('hex');
  const sha256 = (value: string) => crypto.createHash('sha256').update(value).digest('hex');
  const db = new DatabaseSync(path.join(server.dataDir, 'ludo.sqlite'));
  try {
    const rows = db.prepare('SELECT token_hash FROM password_resets').all() as Array<{ token_hash: string }>;
    assert.equal(rows.length, 1);
    assert.equal(rows[0]!.token_hash, sha256(token));
    assert.notEqual(rows[0]!.token_hash, token);
    db.prepare(
      'INSERT INTO password_resets (token_hash, profile_id, created_at, expires_at) VALUES (?, ?, ?, ?)'
    ).run(sha256(expired), owner.profile.id, Date.now() - 60_000, Date.now() - 1000);
  } finally {
    db.close();
  }
  const expiredRes = await post('/api/auth/password/reset', { token: expired, password: 'new-password-1' });
  assert.equal(expiredRes.status, 400);
  assert.match(((await expiredRes.json()) as { error: string }).error, /not valid or has expired/i);

  // Bad links and weak passwords are rejected, and the valid link still works afterwards.
  assert.equal((await post('/api/auth/password/reset', { token: 'ab', password: 'new-password-1' })).status, 400);
  assert.equal((await post('/api/auth/password/reset', { token, password: 'short' })).status, 400);
  assert.equal((await getProfile(server.url, owner.token)).status, 200);

  // Valid reset: new session, old session and old password stop working.
  const reset = await post('/api/auth/password/reset', { token, password: 'new-password-1' });
  assert.equal(reset.status, 200, await reset.clone().text());
  const after = (await reset.json()) as {
    profile: { id: string; email: string | null; hasPassword: boolean };
    token: string;
  };
  assert.equal(after.profile.id, owner.profile.id);
  assert.equal(after.profile.email, 'reset@example.com');
  assert.equal(after.profile.hasPassword, true);
  assert.notEqual(after.token, owner.token);
  assert.equal((await getProfile(server.url, owner.token)).status, 401);
  assert.equal((await getProfile(server.url, after.token)).status, 200);

  // Email sign-in always starts from a guest device session.
  const login = async (email: string, password: string) => {
    const device = await createSession(server.url);
    const res = await fetch(`${server.url}/api/auth/email/login`, {
      method: 'POST',
      headers: { ...jsonHeaders, 'x-session-token': device.token },
      body: JSON.stringify({ email, password })
    });
    return res;
  };

  // The link is single use.
  assert.equal((await post('/api/auth/password/reset', { token, password: 'new-password-2' })).status, 400);
  assert.equal((await login('reset@example.com', 'old-password-1')).status, 401);
  const newLogin = await login('reset@example.com', 'new-password-1');
  assert.equal(newLogin.status, 200, await newLogin.clone().text());
  assert.equal(((await newLogin.json()) as { profile: { id: string } }).profile.id, owner.profile.id);
  assert.equal((await getProfile(server.url, after.token)).status, 401, 'another device signing in signs out the old session');

  // A new request replaces the older link.
  assert.equal((await post('/api/auth/password/forgot', { email: 'reset@example.com' })).status, 200);
  for (let i = 0; i < 200 && mails.length < 3; i += 1) await sleep(20);
  assert.equal(mails.length, 3);
  assert.equal((await post('/api/auth/password/forgot', { email: 'reset@example.com' })).status, 200);
  for (let i = 0; i < 200 && mails.length < 4; i += 1) await sleep(20);
  assert.equal(mails.length, 4);
  const firstToken = mails[2]!.body.text.match(/\?reset_password=([0-9a-f]{64})/)![1]!;
  const secondToken = mails[3]!.body.text.match(/\?reset_password=([0-9a-f]{64})/)![1]!;
  assert.equal((await post('/api/auth/password/reset', { token: firstToken, password: 'new-password-3' })).status, 400);
  const secondUse = await post('/api/auth/password/reset', { token: secondToken, password: 'new-password-3' });
  assert.equal(secondUse.status, 200, await secondUse.clone().text());
  assert.equal((await login('reset@example.com', 'new-password-1')).status, 401);
  assert.equal((await login('reset@example.com', 'new-password-3')).status, 200);

  // The other account was not touched.
  assert.equal((await getProfile(server.url, other.token)).status, 200);
});

test('email verification sends a one-time link and marks the email verified', async (t) => {
  const mails: Array<{ body: { to: string[]; subject: string; html: string; text: string } }> = [];
  const mailServer = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      mails.push({ body: JSON.parse(raw) });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: 'test-email' }));
    });
  });
  await new Promise<void>((resolve) => mailServer.listen(0, '127.0.0.1', () => resolve()));
  t.after(() => new Promise<void>((resolve) => mailServer.close(() => resolve())));
  const mailPort = (mailServer.address() as AddressInfo).port;

  const server = await startServer({
    RESEND_API_KEY: 're_test_key',
    EMAIL_FROM: 'Ludo Lotus <no-reply@example.com>',
    APP_URL: 'https://play.example.com',
    EMAIL_API_URL: `http://127.0.0.1:${mailPort}/emails`
  });
  t.after(() => server.stop());

  const jsonHeaders = { 'Content-Type': 'application/json' };
  const config = (await (await fetch(`${server.url}/api/config`)).json()) as {
    emailEnabled: boolean;
    passwordResetEnabled: boolean;
  };
  assert.equal(config.emailEnabled, true);
  assert.equal(config.passwordResetEnabled, true);

  const register = async (sessionToken: string, email: string) => {
    const res = await fetch(`${server.url}/api/auth/email/register`, {
      method: 'POST',
      headers: { ...jsonHeaders, 'x-session-token': sessionToken },
      body: JSON.stringify({ email, password: 'a-good-password' })
    });
    assert.equal(res.status, 200, await res.clone().text());
    return (await res.json()) as {
      profile: { id: string; email: string | null; emailVerified: boolean };
      token: string;
    };
  };
  const resend = (sessionToken: string) =>
    fetch(`${server.url}/api/auth/email/verify/resend`, {
      method: 'POST',
      headers: { 'x-session-token': sessionToken }
    });
  const verify = (sessionToken: string, token: string) =>
    fetch(`${server.url}/api/auth/email/verify`, {
      method: 'POST',
      headers: { ...jsonHeaders, 'x-session-token': sessionToken },
      body: JSON.stringify({ token })
    });
  const linkToken = (index: number) => {
    const match = mails[index]!.body.text.match(/https:\/\/play\.example\.com\/\?verify_email=([0-9a-f]{64})/);
    assert.ok(match, mails[index]!.body.text);
    return match![1]!;
  };
  // Sign-up sends the verification email in the background, so wait for it to arrive.
  const waitForMails = async (count: number) => {
    for (let i = 0; i < 200 && mails.length < count; i += 1) await sleep(20);
    assert.equal(mails.length >= count, true, `expected ${count} emails, got ${mails.length}`);
  };

  // Signing up with an email sends one verification link and leaves the email unverified.
  const first = await createSession(server.url);
  const firstAccount = await register(first.token, 'first@example.com');
  assert.equal(firstAccount.profile.email, 'first@example.com');
  assert.equal(firstAccount.profile.emailVerified, false);
  await waitForMails(1);
  assert.equal(mails.length, 1);
  assert.deepEqual(mails[0]!.body.to, ['first@example.com']);
  assert.equal(mails[0]!.body.subject, 'Verify your Ludo Lotus email address');
  const firstToken = linkToken(0);
  assert.ok(mails[0]!.body.html.includes(`https://play.example.com/?verify_email=${firstToken}`));

  // Only the token hash is stored. Expired links and links for another address fail.
  const sha256 = (value: string) => crypto.createHash('sha256').update(value).digest('hex');
  const expired = crypto.randomBytes(32).toString('hex');
  const wrongEmail = crypto.randomBytes(32).toString('hex');
  const db = new DatabaseSync(path.join(server.dataDir, 'ludo.sqlite'));
  try {
    const rows = db.prepare('SELECT token_hash, profile_id, email FROM email_verifications').all() as Array<{
      token_hash: string;
      profile_id: string;
      email: string;
    }>;
    assert.equal(rows.length, 1);
    assert.equal(rows[0]!.token_hash, sha256(firstToken));
    assert.notEqual(rows[0]!.token_hash, firstToken);
    assert.equal(rows[0]!.profile_id, firstAccount.profile.id);
    assert.equal(rows[0]!.email, 'first@example.com');
    const insert = db.prepare(
      'INSERT INTO email_verifications (token_hash, profile_id, email, created_at, expires_at) VALUES (?, ?, ?, ?, ?)'
    );
    insert.run(sha256(expired), firstAccount.profile.id, 'first@example.com', Date.now() - 60_000, Date.now() - 1000);
    insert.run(sha256(wrongEmail), firstAccount.profile.id, 'other@example.com', Date.now(), Date.now() + 60_000);
  } finally {
    db.close();
  }
  const expiredRes = await verify(first.token, expired);
  assert.equal(expiredRes.status, 400);
  assert.match(((await expiredRes.json()) as { error: string }).error, /not valid or has expired/i);
  assert.equal((await verify(first.token, 'ab')).status, 400);
  assert.equal((await verify(first.token, wrongEmail)).status, 400);

  // Opening the link on another device marks the account verified without switching that device into it.
  const otherDevice = await createSession(server.url);
  const crossDevice = await verify(otherDevice.token, firstToken);
  assert.equal(crossDevice.status, 200, await crossDevice.clone().text());
  const crossBody = (await crossDevice.json()) as { ok: boolean; profile?: { id: string } };
  assert.equal(crossBody.ok, true);
  assert.equal(crossBody.profile, undefined);
  assert.equal((await getProfile(server.url, otherDevice.token)).body.profile.email, null);
  assert.equal((await getProfile(server.url, first.token)).body.profile.emailVerified, true);
  // The link works only once.
  assert.equal((await verify(first.token, firstToken)).status, 400);

  // Same-device links return the updated profile. A new link replaces the older one.
  const second = await createSession(server.url);
  const secondAccount = await register(second.token, 'second@example.com');
  await waitForMails(2);
  assert.equal(mails.length, 2);
  const oldToken = linkToken(1);
  assert.equal((await resend(second.token)).status, 200);
  assert.equal((await resend(second.token)).status, 200);
  assert.equal((await resend(second.token)).status, 200);
  assert.equal(mails.length, 5);
  const limited = await resend(second.token);
  assert.equal(limited.status, 429);
  assert.match(((await limited.json()) as { error: string }).error, /Too many email verification requests/i);
  assert.equal(mails.length, 5);
  const latestToken = linkToken(4);
  assert.equal((await verify(second.token, oldToken)).status, 400, 'a newer link replaces older links');
  const own = await verify(second.token, latestToken);
  assert.equal(own.status, 200, await own.clone().text());
  const ownBody = (await own.json()) as { ok: boolean; profile?: { id: string; emailVerified: boolean } };
  assert.equal(ownBody.profile?.id, secondAccount.profile.id);
  assert.equal(ownBody.profile?.emailVerified, true);
  // Verified accounts do not get more emails, and the badge does not need a sign-out.
  assert.equal((await resend(second.token)).status, 200);
  assert.equal(mails.length, 5);

  // A guest has no email address to verify.
  const guest = await createSession(server.url);
  const noEmail = await resend(guest.token);
  assert.equal(noEmail.status, 400);
  assert.match(((await noEmail.json()) as { error: string }).error, /Add an email address first/i);
});

test('email sign-up returns at once and sends the verification email in the background', async (t) => {
  const mails: Array<{ body: { to: string[]; subject: string } }> = [];
  let mode: 'slow' | 'fail' = 'slow';
  let responded = 0;
  const mailServer = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      mails.push({ body: JSON.parse(raw) });
      if (mode === 'fail') {
        responded += 1;
        res.writeHead(503, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'provider down' }));
        return;
      }
      // Hold the provider reply so a sign-up that waited for it would be late.
      setTimeout(() => {
        responded += 1;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ id: 'test-email' }));
      }, 1200);
    });
  });
  await new Promise<void>((resolve) => mailServer.listen(0, '127.0.0.1', () => resolve()));
  t.after(() => new Promise<void>((resolve) => mailServer.close(() => resolve())));
  const mailPort = (mailServer.address() as AddressInfo).port;

  const server = await startServer({
    RESEND_API_KEY: 're_test_key',
    EMAIL_FROM: 'Ludo Lotus <no-reply@example.com>',
    APP_URL: 'https://play.example.com',
    EMAIL_API_URL: `http://127.0.0.1:${mailPort}/emails`
  });
  t.after(() => server.stop());

  const jsonHeaders = { 'Content-Type': 'application/json' };
  const register = async (email: string) => {
    const device = await createSession(server.url);
    const started = Date.now();
    const res = await fetch(`${server.url}/api/auth/email/register`, {
      method: 'POST',
      headers: { ...jsonHeaders, 'x-session-token': device.token },
      body: JSON.stringify({ email, password: 'a-good-password' })
    });
    const elapsed = Date.now() - started;
    assert.equal(res.status, 200, await res.clone().text());
    return { device, elapsed, body: (await res.json()) as { profile: { email: string | null } } };
  };

  // Sign-up answers while the email provider has not replied yet.
  const first = await register('slow@example.com');
  assert.equal(first.body.profile.email, 'slow@example.com');
  assert.equal(responded, 0, 'sign-up must not wait for the email provider');
  assert.ok(first.elapsed < 900, `sign-up took ${first.elapsed} ms`);
  for (let i = 0; i < 200 && responded < 1; i += 1) await sleep(20);
  assert.equal(responded, 1);
  assert.equal(mails.length, 1);
  assert.equal(mails[0]!.body.subject, 'Verify your Ludo Lotus email address');

  // A failing email provider does not break sign-up either; the failure is logged.
  mode = 'fail';
  const second = await register('failed-mail@example.com');
  assert.equal(second.body.profile.email, 'failed-mail@example.com');
  assert.ok(second.elapsed < 900, `sign-up took ${second.elapsed} ms`);
  assert.equal((await getProfile(server.url, second.device.token)).status, 200);
  for (let i = 0; i < 200 && !server.logs().includes('account.email.verify.send_failed'); i += 1) {
    await sleep(20);
  }
  assert.ok(server.logs().includes('account.email.verify.send_failed'), server.logs());
});

test('password reset answers at once for known and unknown addresses while the email provider is slow or down', async (t) => {
  const mails: Array<{ body: { to: string[]; subject: string; text: string } }> = [];
  let mode: 'ok' | 'slow' | 'fail' = 'ok';
  const mailServer = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      mails.push({ body: JSON.parse(raw) });
      if (mode === 'fail') {
        res.writeHead(503, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'provider down' }));
        return;
      }
      const reply = () => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ id: 'test-email' }));
      };
      if (mode === 'slow') setTimeout(reply, 1200);
      else reply();
    });
  });
  await new Promise<void>((resolve) => mailServer.listen(0, '127.0.0.1', () => resolve()));
  t.after(() => new Promise<void>((resolve) => mailServer.close(() => resolve())));
  const mailPort = (mailServer.address() as AddressInfo).port;

  const server = await startServer({
    RESEND_API_KEY: 're_test_key',
    EMAIL_FROM: 'Ludo Lotus <no-reply@example.com>',
    APP_URL: 'https://play.example.com',
    EMAIL_API_URL: `http://127.0.0.1:${mailPort}/emails`
  });
  t.after(() => server.stop());

  const jsonHeaders = { 'Content-Type': 'application/json' };
  const forgot = async (email: string) => {
    const started = Date.now();
    const res = await fetch(`${server.url}/api/auth/password/forgot`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email })
    });
    const elapsed = Date.now() - started;
    return { status: res.status, body: await res.json(), elapsed };
  };
  const resetMails = () => mails.filter((mail) => mail.body.subject === 'Reset your Ludo Lotus password');

  // Create a real email account first.
  const device = await createSession(server.url);
  const register = await fetch(`${server.url}/api/auth/email/register`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': device.token },
    body: JSON.stringify({ email: 'slow-reset@example.com', password: 'a-good-password-1' })
  });
  assert.equal(register.status, 200, await register.clone().text());
  for (let i = 0; i < 200 && mails.length < 1; i += 1) await sleep(20);
  assert.equal(mails.length, 1, 'the verification mail is sent');

  // With a slow provider, a known address still gets the same fast answer as an unknown one.
  mode = 'slow';
  const known = await forgot('slow-reset@example.com');
  assert.equal(known.status, 200);
  assert.deepEqual(known.body, { ok: true });
  assert.ok(known.elapsed < 900, `known-address request took ${known.elapsed} ms`);
  const unknown = await forgot('nobody@example.com');
  assert.equal(unknown.status, 200);
  assert.deepEqual(unknown.body, known.body);
  assert.ok(unknown.elapsed < 900, `unknown-address request took ${unknown.elapsed} ms`);
  // The reset email still arrives after the route answered, and only for the known address.
  for (let i = 0; i < 200 && resetMails().length < 1; i += 1) await sleep(20);
  assert.equal(resetMails().length, 1);
  assert.deepEqual(resetMails()[0]!.body.to, ['slow-reset@example.com']);
  assert.match(resetMails()[0]!.body.text, /https:\/\/play\.example\.com\/\?reset_password=[0-9a-f]{64}/);
  for (let i = 0; i < 200 && !server.logs().includes('account.password.reset.sent'); i += 1) await sleep(20);
  assert.ok(server.logs().includes('account.password.reset.sent'), server.logs());
  assert.equal(resetMails().length, 1, 'the unknown address gets no email');

  // A failing provider also does not delay or break the answer; the failure is logged.
  mode = 'fail';
  const failed = await forgot('slow-reset@example.com');
  assert.equal(failed.status, 200);
  assert.deepEqual(failed.body, { ok: true });
  assert.ok(failed.elapsed < 900, `request while the provider is down took ${failed.elapsed} ms`);
  for (let i = 0; i < 200 && !server.logs().includes('account.password.reset.send_failed'); i += 1) await sleep(20);
  assert.ok(server.logs().includes('account.password.reset.send_failed'), server.logs());
});

test('production refuses email links and sign-in callbacks built from a forged Host header', async (t) => {
  const mails: Array<{ body: { to: string[]; subject: string } }> = [];
  const mailServer = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      mails.push({ body: JSON.parse(raw) });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: 'test-email' }));
    });
  });
  await new Promise<void>((resolve) => mailServer.listen(0, '127.0.0.1', () => resolve()));
  t.after(() => new Promise<void>((resolve) => mailServer.close(() => resolve())));
  const mailPort = (mailServer.address() as AddressInfo).port;

  const server = await startServer({
    NODE_ENV: 'production',
    APP_URL: '',
    RENDER_EXTERNAL_URL: '',
    RESEND_API_KEY: 're_test_key',
    EMAIL_FROM: 'Ludo Lotus <no-reply@example.com>',
    EMAIL_API_URL: `http://127.0.0.1:${mailPort}/emails`,
    GOOGLE_CLIENT_ID: 'test-google-client',
    GOOGLE_CLIENT_SECRET: 'test-google-secret'
  });
  t.after(() => server.stop());

  const forged = { 'Content-Type': 'application/json', Host: 'evil.example' };

  // Forgot password cannot send a link that points at the attacker's host.
  const forgot = await fetch(`${server.url}/api/auth/password/forgot`, {
    method: 'POST',
    headers: forged,
    body: JSON.stringify({ email: 'victim@example.com' })
  });
  assert.equal(forgot.status, 503);
  assert.deepEqual(await forgot.json(), {
    error: 'Password reset by email is not available on this server yet.'
  });

  // Sign-up still works, but no verification link is built from the Host header.
  const device = await createSession(server.url);
  const register = await fetch(`${server.url}/api/auth/email/register`, {
    method: 'POST',
    headers: { ...forged, 'x-session-token': device.token },
    body: JSON.stringify({ email: 'victim@example.com', password: 'a-good-password-1' })
  });
  assert.equal(register.status, 200, await register.clone().text());
  const resend = await fetch(`${server.url}/api/auth/email/verify/resend`, {
    method: 'POST',
    headers: { ...forged, 'x-session-token': device.token }
  });
  assert.equal(resend.status, 503);

  // OAuth start does not return a redirect URI built from the forged Host either.
  const google = await fetch(`${server.url}/api/auth/google/start`, {
    method: 'POST',
    headers: { ...forged, 'x-session-token': device.token }
  });
  assert.equal(google.status, 503);
  assert.deepEqual(await google.json(), {
    error: 'Sign-in is not available on this server yet.',
    code: 'signin_not_configured'
  });

  await sleep(100);
  assert.equal(mails.length, 0, 'no email may be built from a forged Host header');
  assert.ok(server.logs().includes('no_public_url'), server.logs());
  assert.ok(!server.logs().includes('evil.example'), 'the forged Host must not be used');
});

test('public account deletion page deletes an email account without the app', async (t) => {
  const server = await startServer({ SUPPORT_EMAIL: 'help@example.com' });
  t.after(() => server.stop());

  // The page and its script are public and show the support contact.
  const page = await fetch(`${server.url}/delete-account`);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /Delete your account/);
  assert.match(html, /help@example\.com/);
  assert.match(html, /\/legal\/delete-account\.js/);
  assert.ok(!html.includes('{{SUPPORT_EMAIL}}'));
  const script = await fetch(`${server.url}/legal/delete-account.js`);
  assert.equal(script.status, 200);
  assert.match(await script.text(), /\/api\/account\/delete/);

  const jsonHeaders = { 'Content-Type': 'application/json' };
  const device = await createSession(server.url);
  const register = await fetch(`${server.url}/api/auth/email/register`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': device.token },
    body: JSON.stringify({ email: 'webdelete@example.com', password: 'a-good-password' })
  });
  assert.equal(register.status, 200, await register.clone().text());

  const erase = (email: string, password: string) =>
    fetch(`${server.url}/api/account/delete`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email, password })
    });

  // Same answer for a wrong password and an unknown address; nothing is deleted.
  const wrong = await erase('webdelete@example.com', 'wrong-password-1');
  assert.equal(wrong.status, 401);
  const wrongBody = (await wrong.json()) as { error: string };
  assert.match(wrongBody.error, /not correct/i);
  const unknown = await erase('nobody@example.com', 'a-good-password');
  assert.equal(unknown.status, 401);
  assert.deepEqual(await unknown.json(), wrongBody);
  assert.equal((await erase('not-an-email', 'a-good-password')).status, 400);
  assert.equal((await getProfile(server.url, device.token)).status, 200);

  // The correct password deletes the account, ends its session and frees the email.
  const erased = await erase('WEBDELETE@example.com', 'a-good-password');
  assert.equal(erased.status, 200, await erased.clone().text());
  assert.deepEqual(await erased.json(), { ok: true });
  assert.equal((await getProfile(server.url, device.token)).status, 401);
  assert.equal((await erase('webdelete@example.com', 'a-good-password')).status, 401);
  const again = await createSession(server.url);
  const reuse = await fetch(`${server.url}/api/auth/email/register`, {
    method: 'POST',
    headers: { ...jsonHeaders, 'x-session-token': again.token },
    body: JSON.stringify({ email: 'webdelete@example.com', password: 'another-good-password' })
  });
  assert.equal(reuse.status, 200, await reuse.clone().text());
});

test('lobby online count follows the number of connected players', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const sa = await connectSocket(server.url, a.token);
  t.after(() => sa.disconnect());
  const first = await emitAck<Ack & { count?: number }>(sa, 'online:get');
  assert.equal(first.ok, true);
  assert.equal(first.count, 1);

  // Another player joining sends the new count to the lobby sockets still open.
  const secondCount = waitForEvent<number>(sa, 'online:count', (count) => count === 2);
  const sb = await connectSocket(server.url, b.token);
  assert.equal(await secondCount, 2);
  const fromNew = await emitAck<Ack & { count?: number }>(sb, 'online:get');
  assert.equal(fromNew.count, 2);

  // A second tab or device for the same player does not count as a new player.
  const sa2 = await connectSocket(server.url, a.token);
  const samePlayer = await emitAck<Ack & { count?: number }>(sa2, 'online:get');
  assert.equal(samePlayer.count, 2);

  // Leaving lowers the count; the player's other tab still counts as online.
  const afterBLeaves = waitForEvent<number>(sa, 'online:count', (count) => count === 1);
  sb.disconnect();
  assert.equal(await afterBLeaves, 1);
  sa2.disconnect();
  await sleep(120);
  const stillOne = await emitAck<Ack & { count?: number }>(sa, 'online:get');
  assert.equal(stillOne.count, 1);
});

test('Google sign-in start builds the OAuth URL when keys are set', async (t) => {
  const server = await startServer({
    GOOGLE_CLIENT_ID: 'test-client-id',
    GOOGLE_CLIENT_SECRET: 'test-client-secret',
    GOOGLE_REDIRECT_URI: 'https://play.example.com/api/auth/google/callback'
  });
  t.after(() => server.stop());
  const config = (await (await fetch(`${server.url}/api/config`)).json()) as { googleAuth: boolean };
  assert.equal(config.googleAuth, true);
  const player = await createSession(server.url);
  const start = await fetch(`${server.url}/api/auth/google/start`, {
    method: 'POST',
    headers: { 'x-session-token': player.token }
  });
  assert.equal(start.status, 200, await start.clone().text());
  const body = (await start.json()) as { url: string };
  const url = new URL(body.url);
  assert.equal(url.origin, 'https://accounts.google.com');
  assert.equal(url.searchParams.get('client_id'), 'test-client-id');
  assert.equal(url.searchParams.get('redirect_uri'), 'https://play.example.com/api/auth/google/callback');
  assert.equal(url.searchParams.get('response_type'), 'code');
  assert.match(url.searchParams.get('scope') ?? '', /email/);
  assert.ok(url.searchParams.get('state'));
});

test('Microsoft sign-in start builds the OAuth URL when keys are set', async (t) => {
  const server = await startServer({
    MICROSOFT_CLIENT_ID: 'test-ms-client-id',
    MICROSOFT_CLIENT_SECRET: 'test-ms-client-secret',
    MICROSOFT_TENANT_ID: 'common',
    MICROSOFT_REDIRECT_URI: 'https://play.example.com/api/auth/microsoft/callback'
  });
  t.after(() => server.stop());
  const config = (await (await fetch(`${server.url}/api/config`)).json()) as {
    microsoftAuth: boolean;
  };
  assert.equal(config.microsoftAuth, true);
  const player = await createSession(server.url);
  const start = await fetch(`${server.url}/api/auth/microsoft/start`, {
    method: 'POST',
    headers: { 'x-session-token': player.token }
  });
  assert.equal(start.status, 200, await start.clone().text());
  const body = (await start.json()) as { url: string };
  const url = new URL(body.url);
  assert.equal(url.origin, 'https://login.microsoftonline.com');
  assert.equal(url.pathname, '/common/oauth2/v2.0/authorize');
  assert.equal(url.searchParams.get('client_id'), 'test-ms-client-id');
  assert.equal(url.searchParams.get('redirect_uri'), 'https://play.example.com/api/auth/microsoft/callback');
  assert.equal(url.searchParams.get('response_type'), 'code');
  assert.match(url.searchParams.get('scope') ?? '', /User\.Read/);
  assert.ok(url.searchParams.get('state'));
});

test('recovery codes, data export, legal pages and the admin moderation console', async (t) => {
  const server = await startServer({ ADMIN_TOKEN: 'test-admin-token', SUPPORT_EMAIL: 'help@example.com' });
  t.after(() => server.stop());

  // Public legal pages, admin page and support email config.
  const config = (await (await fetch(`${server.url}/api/config`)).json()) as { supportEmail: string };
  assert.equal(config.supportEmail, 'help@example.com');
  const privacy = await fetch(`${server.url}/privacy`);
  assert.equal(privacy.status, 200);
  const privacyHtml = await privacy.text();
  assert.match(privacyHtml, /Privacy Policy/);
  assert.match(privacyHtml, /help@example\.com/);
  const terms = await fetch(`${server.url}/terms`);
  assert.equal(terms.status, 200);
  assert.match(await terms.text(), /Terms of Use/);
  const adminPage = await fetch(`${server.url}/admin`);
  assert.equal(adminPage.status, 200);
  assert.match(await adminPage.text(), /Moderation console/);

  // Recovery code: create on A, restore on a fresh guest device.
  const a = await createSession(server.url);
  const recovery = await fetch(`${server.url}/api/account/recovery`, {
    method: 'POST',
    headers: { 'x-session-token': a.token }
  });
  assert.equal(recovery.status, 200);
  const created = (await recovery.json()) as { code: string; profile: { hasRecoveryCode: boolean } };
  assert.match(created.code, /^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/);
  assert.equal(created.profile.hasRecoveryCode, true);

  const newDevice = await createSession(server.url);
  assert.notEqual(newDevice.profile.id, a.profile.id);
  const recover = await fetch(`${server.url}/api/account/recover`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: created.code.toLowerCase().replace(/-/g, ' ') })
  });
  assert.equal(recover.status, 200);
  const moved = (await recover.json()) as { profile: { id: string }; token: string };
  assert.equal(moved.profile.id, a.profile.id);
  assert.notEqual(moved.token, a.token);

  // The old token is signed out and the new one works.
  assert.equal((await getProfile(server.url, a.token)).status, 401);
  assert.equal((await getProfile(server.url, moved.token)).status, 200);

  // Data export includes profile, purchases and fairness history.
  const exported = await fetch(`${server.url}/api/profile/export`, {
    headers: { 'x-session-token': moved.token }
  });
  assert.equal(exported.status, 200);
  const exportBody = (await exported.json()) as {
    profile: { id: string };
    purchases: unknown[];
    fairGames: unknown[];
  };
  assert.equal(exportBody.profile.id, a.profile.id);
  assert.ok(Array.isArray(exportBody.purchases));
  assert.ok(Array.isArray(exportBody.fairGames));

  // A wrong code fails, and replacing a code invalidates the old one.
  const wrong = await fetch(`${server.url}/api/account/recover`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'AAAA-BBBB-CCCC-DDDD' })
  });
  assert.equal(wrong.status, 404);
  const second = await fetch(`${server.url}/api/account/recovery`, {
    method: 'POST',
    headers: { 'x-session-token': moved.token }
  });
  assert.equal(second.status, 200);
  const secondCode = ((await second.json()) as { code: string }).code;
  const oldCode = await fetch(`${server.url}/api/account/recover`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: created.code })
  });
  assert.equal(oldCode.status, 404);
  const newCode = await fetch(`${server.url}/api/account/recover`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: secondCode })
  });
  assert.equal(newCode.status, 200);
  const finalToken = ((await newCode.json()) as { token: string }).token;

  // Admin routes need the admin token.
  assert.equal((await fetch(`${server.url}/api/admin/overview`)).status, 403);
  assert.equal(
    (await fetch(`${server.url}/api/admin/overview`, { headers: { 'x-admin-token': 'nope' } })).status,
    403
  );

  // A and B join a private game; B reports A.
  const sa = await connectSocket(server.url, finalToken);
  const b = await createSession(server.url);
  const sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });
  const room = await emitAck<Ack & { room?: RoomState }>(sa, 'room:create', { tierId: 'fremont' });
  assert.equal(room.ok, true, JSON.stringify(room));
  const joined = await emitAck<Ack & { room?: RoomState }>(sb, 'room:join', { code: room.room!.code });
  assert.equal(joined.ok, true, JSON.stringify(joined));
  const startA = waitForEvent<{ state: GameState }>(sa, 'game:start');
  const startB = waitForEvent<{ state: GameState }>(sb, 'game:start');
  const started = await emitAck(sa, 'room:start');
  assert.equal(started.ok, true, JSON.stringify(started));
  await Promise.all([startA, startB]);

  const report = await emitAck(sb, 'moderation:report', { playerId: a.profile.id, reason: 'rude chat' });
  assert.equal(report.ok, true, JSON.stringify(report));

  const adminHeaders = { 'x-admin-token': 'test-admin-token', 'Content-Type': 'application/json' };
  const overview = (await (
    await fetch(`${server.url}/api/admin/overview`, { headers: adminHeaders })
  ).json()) as {
    counts: { open: number };
    reports: { id: string; targetId: string; target: { id: string; name: string } | null }[];
  };
  assert.ok(overview.counts.open >= 1);
  const openReport = overview.reports.find((item) => item.targetId === a.profile.id);
  assert.ok(openReport, 'expected the open report');
  assert.equal(openReport!.target!.id, a.profile.id);

  // Suspend A: the seat goes to a bot, A is notified and cannot join tables.
  const beforeSuspend = await getProfile(server.url, finalToken);
  const suspendedEvent = waitForEvent<{ reason: string }>(sa, 'account:suspended');
  const suspend = await fetch(`${server.url}/api/admin/profiles/${a.profile.id}/suspend`, {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({ days: 2, reason: 'Abusive chat' })
  });
  assert.equal(suspend.status, 200);
  const suspendedPayload = await suspendedEvent;
  assert.match(suspendedPayload.reason, /Abusive chat/);
  const suspendedProfile = await getProfile(server.url, finalToken);
  assert.ok((suspendedProfile.body.profile.suspendedUntil ?? 0) > Date.now());
  assert.equal(suspendedProfile.body.profile.suspensionReason, 'Abusive chat');
  assert.equal(
    suspendedProfile.body.profile.stats.games,
    beforeSuspend.body.profile.stats.games,
    'private room seats do not change stats'
  );
  assert.equal(suspendedProfile.body.profile.chips, beforeSuspend.body.profile.chips);
  const blockedJoin = await emitAck(sa, 'queue:join', { tierId: 'fremont' });
  assert.equal(blockedJoin.ok, false);
  assert.match(blockedJoin.error ?? '', /suspended/i);

  // Resolve the report, then unsuspend and confirm A can queue again.
  const resolved = await fetch(`${server.url}/api/admin/reports/${openReport!.id}`, {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({ action: 'resolve' })
  });
  assert.equal(resolved.status, 200);
  const afterResolve = (await (
    await fetch(`${server.url}/api/admin/overview?status=resolved`, { headers: adminHeaders })
  ).json()) as { reports: { id: string; status: string }[]; counts: { open: number } };
  assert.equal(afterResolve.counts.open, 0);
  assert.ok(afterResolve.reports.some((item) => item.id === openReport!.id && item.status === 'resolved'));

  const unsuspend = await fetch(`${server.url}/api/admin/profiles/${a.profile.id}/unsuspend`, {
    method: 'POST',
    headers: adminHeaders,
    body: '{}'
  });
  assert.equal(unsuspend.status, 200);
  assert.equal((await getProfile(server.url, finalToken)).body.profile.suspendedUntil, null);
  const allowedJoin = await emitAck<Ack & { fillAt?: number }>(sa, 'queue:join', { tierId: 'fremont' });
  assert.equal(allowedJoin.ok, true, JSON.stringify(allowedJoin));
  await emitAck(sa, 'queue:leave');

  // Player search finds a profile by id.
  const search = (await (
    await fetch(`${server.url}/api/admin/profiles?q=${encodeURIComponent(a.profile.id)}`, {
      headers: adminHeaders
    })
  ).json()) as { profiles: { id: string }[] };
  assert.equal(search.profiles[0]?.id, a.profile.id);

  // Named moderator accounts: the admin token creates them, moderators sign in separately.
  const modJsonHeaders = { 'Content-Type': 'application/json' };
  const createMod = await fetch(`${server.url}/api/admin/moderators`, {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({ username: 'RitaMod', password: 'moderator-pass-1' })
  });
  assert.equal(createMod.status, 200);
  const createdMod = (await createMod.json()) as { moderator: { id: string; username: string } };
  assert.equal(createdMod.moderator.username, 'ritamod');
  const duplicateMod = await fetch(`${server.url}/api/admin/moderators`, {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({ username: 'ritamod', password: 'moderator-pass-1' })
  });
  assert.equal(duplicateMod.status, 409);
  const weakMod = await fetch(`${server.url}/api/admin/moderators`, {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({ username: 'shortpass', password: 'short' })
  });
  assert.equal(weakMod.status, 400);

  const wrongLogin = await fetch(`${server.url}/api/admin/login`, {
    method: 'POST',
    headers: modJsonHeaders,
    body: JSON.stringify({ username: 'ritamod', password: 'wrong-password' })
  });
  assert.equal(wrongLogin.status, 401);
  const modLogin = await fetch(`${server.url}/api/admin/login`, {
    method: 'POST',
    headers: modJsonHeaders,
    body: JSON.stringify({ username: 'RitaMod', password: 'moderator-pass-1' })
  });
  assert.equal(modLogin.status, 200);
  const modToken = ((await modLogin.json()) as { token: string }).token;
  const modAuth = { Authorization: `Bearer ${modToken}`, 'Content-Type': 'application/json' };

  const modOverview = (await (
    await fetch(`${server.url}/api/admin/overview`, { headers: { Authorization: `Bearer ${modToken}` } })
  ).json()) as { actor: { name: string; root: boolean } };
  assert.equal(modOverview.actor.name, '@ritamod');
  assert.equal(modOverview.actor.root, false);
  const modCreate = await fetch(`${server.url}/api/admin/moderators`, {
    method: 'POST',
    headers: modAuth,
    body: JSON.stringify({ username: 'helper', password: 'another-pass-1' })
  });
  assert.equal(modCreate.status, 403);

  // A moderator can dismiss a report, and the username is saved with it.
  const c = await createSession(server.url);
  const d = await createSession(server.url);
  const sc = await connectSocket(server.url, c.token);
  const sd = await connectSocket(server.url, d.token);
  t.after(() => {
    sc.disconnect();
    sd.disconnect();
  });
  const modRoom = await emitAck<Ack & { room?: RoomState }>(sc, 'room:create', { tierId: 'fremont' });
  assert.equal(modRoom.ok, true, JSON.stringify(modRoom));
  const modJoin = await emitAck(sd, 'room:join', { code: modRoom.room!.code });
  assert.equal(modJoin.ok, true, JSON.stringify(modJoin));
  const modStartC = waitForEvent(sc, 'game:start');
  const modStartD = waitForEvent(sd, 'game:start');
  const modStart = await emitAck(sc, 'room:start');
  assert.equal(modStart.ok, true, JSON.stringify(modStart));
  await Promise.all([modStartC, modStartD]);
  const secondReport = await emitAck(sd, 'moderation:report', {
    playerId: c.profile.id,
    reason: 'spam'
  });
  assert.equal(secondReport.ok, true, JSON.stringify(secondReport));
  const openSecond = (await (
    await fetch(`${server.url}/api/admin/overview?status=open`, { headers: adminHeaders })
  ).json()) as { reports: { id: string }[] };
  const secondReportId = openSecond.reports[0]?.id;
  assert.ok(secondReportId);
  const modResolve = await fetch(`${server.url}/api/admin/reports/${secondReportId}`, {
    method: 'POST',
    headers: modAuth,
    body: JSON.stringify({ action: 'dismiss' })
  });
  assert.equal(modResolve.status, 200);
  const dismissed = (await (
    await fetch(`${server.url}/api/admin/overview?status=dismissed`, {
      headers: { Authorization: `Bearer ${modToken}` }
    })
  ).json()) as { reports: { id: string; handledBy: string | null }[] };
  assert.equal(dismissed.reports.find((item) => item.id === secondReportId)?.handledBy, '@ritamod');

  // Signing out ends the moderator session.
  const modLogout = await fetch(`${server.url}/api/admin/logout`, {
    method: 'POST',
    headers: modAuth,
    body: '{}'
  });
  assert.equal(modLogout.status, 200);
  assert.equal(
    (await fetch(`${server.url}/api/admin/overview`, { headers: { Authorization: `Bearer ${modToken}` } })).status,
    403
  );

  // The admin token removes the moderator; the old password stops working.
  const removeMod = await fetch(`${server.url}/api/admin/moderators/${createdMod.moderator.id}`, {
    method: 'DELETE',
    headers: adminHeaders
  });
  assert.equal(removeMod.status, 200);
  const afterRemoveLogin = await fetch(`${server.url}/api/admin/login`, {
    method: 'POST',
    headers: modJsonHeaders,
    body: JSON.stringify({ username: 'ritamod', password: 'moderator-pass-1' })
  });
  assert.equal(afterRemoveLogin.status, 401);
});

test('a live game survives a graceful restart', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'ludo-restart-'));
  const port = await freePort();
  let server = await startServer({ DISCONNECT_GRACE_MS: '6000' }, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });

  const player = await createSession(server.url);
  const socket = await connectSocket(server.url, player.token);
  const startPromise = waitForEvent<{ state: GameState }>(socket, 'game:start');
  const started = await emitAck(socket, 'bots:start', { tierId: 'fremont' });
  assert.equal(started.ok, true, JSON.stringify(started));
  const { state } = await startPromise;
  socket.disconnect();

  // Graceful stop persists the live game snapshot and closes SQLite.
  await server.stop();

  // Restart on the same data directory. The session token and game are still valid.
  server = await startServer({ DISCONNECT_GRACE_MS: '6000' }, { dataDir, port });
  const socket2 = await connectSocket(server.url, player.token);
  t.after(() => socket2.disconnect());
  const resumed = await emitAck<Ack & { state?: GameState }>(socket2, 'game:resume');
  assert.equal(resumed.ok, true, server.logs());
  assert.ok(resumed.state, `expected the restored game state\n${server.logs()}`);
  assert.equal(resumed.state!.id, state.id);
  const me = resumed.state!.players.find((p) => p.id === player.profile.id);
  assert.equal(me!.isBot, false);
  assert.equal(me!.connected, true);
  const profile = await getProfile(server.url, player.token);
  assert.equal(profile.body.profile.chips, STARTING_CHIPS, 'solo games are free');
});

test('private rematch reopens a free room with the same table', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'ludo-rematch-'));
  const port = await freePort();
  let server = await startServer({ DISCONNECT_GRACE_MS: '20000', ADMIN_TOKEN: 'rematch-admin' }, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });

  const host = await createSession(server.url);
  let socket = await connectSocket(server.url, host.token);

  // Free private room with the host and one bot.
  const created = await emitAck<Ack & { room: RoomState }>(socket, 'room:create', { tierId: 'fremont' });
  assert.equal(created.ok, true, JSON.stringify(created));
  const bot = await emitAck(socket, 'room:addBot');
  assert.equal(bot.ok, true, JSON.stringify(bot));
  const startedPromise = waitForEvent<{ state: GameState }>(socket, 'game:start');
  const startAck = await emitAck(socket, 'room:start');
  assert.equal(startAck.ok, true, JSON.stringify(startAck));
  const { state } = await startedPromise;
  assert.equal(state.private, true);
  assert.equal(state.players.length, 2);
  socket.disconnect();

  await server.stop();

  // Put the host one step from home so a single move finishes the game.
  const db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const row = db.prepare('SELECT data FROM live_games WHERE id = ?').get(state.id) as
      | { data: string }
      | undefined;
    assert.ok(row, 'live game snapshot should exist');
    const snap = JSON.parse(row.data);
    const human = snap.state.players.find(
      (p: { id: string; isBot: boolean }) => p.id === host.profile.id && !p.isBot
    );
    assert.ok(human);
    human.tokens = [56, 56, 56, 55];
    snap.state.turnColor = human.color;
    snap.state.phase = 'move';
    snap.state.dice = 1;
    snap.state.legalMoves = [
      {
        tokenIndex: 3,
        from: 55,
        to: 56,
        captures: [],
        finishes: true,
        entersBoard: false,
        entersLane: false
      }
    ];
    snap.state.consecutiveSixes = 0;
    snap.state.message = null;
    snap.seedReady = true;
    snap.offlineSince = [];
    db.prepare('UPDATE live_games SET data = ?, updated_at = ? WHERE id = ?').run(
      JSON.stringify(snap),
      Date.now(),
      state.id
    );
  } finally {
    db.close();
  }

  // Restore, reconnect, and finish the private game with the last move.
  server = await startServer(
    { DISCONNECT_GRACE_MS: '20000', BOT_PACE: '1', ADMIN_TOKEN: 'rematch-admin' },
    { dataDir, port }
  );
  socket = await connectSocket(server.url, host.token);
  t.after(() => socket.disconnect());
  const resumed = await emitAck<Ack & { state?: GameState }>(socket, 'game:resume');
  assert.equal(resumed.ok, true, server.logs());
  assert.equal(resumed.state?.id, state.id);
  await sleep(60);

  const endPromise = waitForEvent<{
    state: GameState;
    rewards: Record<string, { chipsDelta: number }>;
  }>(socket, 'game:end', undefined, 3000);
  const moveAck = await emitAck(socket, 'game:move', { tokenIndex: 3 });
  assert.equal(moveAck.ok, true, JSON.stringify(moveAck));
  const ended = await endPromise;
  assert.equal(ended.state.phase, 'finished');
  assert.equal(ended.state.winnerId, host.profile.id);
  assert.equal(ended.rewards[host.profile.id]?.chipsDelta, 0);

  // Play again opens a fresh free room with the same human and the bot.
  const roomUpdatePromise = waitForEvent<RoomState>(socket, 'room:update', undefined, 2000);
  const rematch = await emitAck<Ack & { room?: RoomState }>(socket, 'game:rematch', { gameId: state.id });
  assert.equal(rematch.ok, true, JSON.stringify(rematch));
  assert.ok(rematch.room);
  assert.notEqual(rematch.room!.code, state.roomCode);
  assert.equal(rematch.room!.entry, 0);
  assert.equal(rematch.room!.hostId, host.profile.id);
  assert.equal(rematch.room!.tierId, 'fremont');
  assert.equal(rematch.room!.players.length, 2);
  assert.equal(rematch.room!.players.filter((p) => !p.isBot).length, 1);
  assert.equal(rematch.room!.players.filter((p) => p.isBot).length, 1);
  const update = await roomUpdatePromise;
  assert.equal(update.code, rematch.room!.code);

  // A double tap returns the same room instead of opening a second one.
  const again = await emitAck<Ack & { room?: RoomState }>(socket, 'game:rematch', { gameId: state.id });
  assert.equal(again.ok, true, JSON.stringify(again));
  assert.equal(again.room?.code, rematch.room!.code);

  const after = await getProfile(server.url, host.token);
  assert.equal(after.body.profile.chips, STARTING_CHIPS);

  // A suspended player cannot reopen the table.
  const suspend = await fetch(`${server.url}/api/admin/profiles/${host.profile.id}/suspend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-token': 'rematch-admin' },
    body: JSON.stringify({ days: 1, reason: 'Test suspension' })
  });
  assert.equal(suspend.status, 200);
  const denied = await emitAck<Ack>(socket, 'game:rematch', { gameId: state.id });
  assert.equal(denied.ok, false);
  assert.match(denied.error ?? '', /suspended/i);
});

test('play goes on for second place after the first finish, and second place gets the entry back', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'ludo-second-'));
  const port = await freePort();
  // A long turn clock keeps the restored snapshot stable while the two test
  // players reconnect; a short clock can time out under parallel test load.
  // C and D stay offline for the whole test, so their seats must stay human
  // long enough for the payout assertions even when CI is slow.
  const env = {
    DISCONNECT_GRACE_MS: '120000',
    TURN_WAIT_MS: '20000'
  };
  let server = await startServer(env, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });

  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const c = await createSession(server.url);
  const d = await createSession(server.url);
  let sa = await connectSocket(server.url, a.token);
  let sb = await connectSocket(server.url, b.token);
  let sc = await connectSocket(server.url, c.token);
  let sd = await connectSocket(server.url, d.token);

  // Four humans at one paid table: entry 100 each, pot 400.
  const starts = [sa, sb, sc, sd].map((socket) =>
    waitForEvent<{ state: GameState }>(socket, 'game:start', undefined, 5000)
  );
  for (const socket of [sa, sb, sc, sd]) {
    const joined = await emitAck<Ack & { players?: number }>(socket, 'queue:join', { tierId: 'fremont' });
    assert.equal(joined.ok, true, JSON.stringify(joined));
  }
  const [{ state: stateA }, { state: stateB }] = await Promise.all(starts);
  assert.equal(stateA.id, stateB.id);
  assert.equal(stateA.players.filter((p) => !p.isBot).length, 4);
  assert.equal(stateA.pot, 400);
  sa.disconnect();
  sb.disconnect();
  sc.disconnect();
  sd.disconnect();
  await server.stop();

  // Put A and B one step from home so the table reaches first and second place quickly.
  const db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const row = db.prepare('SELECT data FROM live_games WHERE id = ?').get(stateA.id) as
      | { data: string }
      | undefined;
    assert.ok(row, 'live game snapshot should exist');
    const snap = JSON.parse(row.data);
    const seatA = snap.state.players.find((p: { id: string }) => p.id === a.profile.id);
    const seatB = snap.state.players.find((p: { id: string }) => p.id === b.profile.id);
    assert.ok(seatA && seatB);
    for (const seat of snap.state.players) seat.tokens = [-1, -1, -1, -1];
    seatA.tokens = [56, 56, 56, 55];
    seatB.tokens = [56, 56, 55, 55];
    snap.state.turnColor = seatA.color;
    snap.state.phase = 'move';
    snap.state.dice = 1;
    snap.state.legalMoves = [
      { tokenIndex: 3, from: 55, to: 56, captures: [], finishes: true, entersBoard: false, entersLane: false }
    ];
    snap.state.consecutiveSixes = 0;
    snap.state.message = null;
    snap.state.winnerId = null;
    snap.seedReady = true;
    snap.offlineSince = [];
    db.prepare('UPDATE live_games SET data = ?, updated_at = ? WHERE id = ?').run(
      JSON.stringify(snap),
      Date.now(),
      stateA.id
    );
  } finally {
    db.close();
  }

  server = await startServer(env, { dataDir, port });
  sa = await connectSocket(server.url, a.token);
  sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });

  const box: { ended: GameEndPayload | null } = { ended: null };
  let latest: GameState | null = null;
  sb.on('game:state', (s: GameState) => {
    latest = s;
  });
  sb.on('game:end', (payload: GameEndPayload) => {
    box.ended = payload;
  });
  const resumeA = await emitAck<Ack & { state?: GameState }>(sa, 'game:resume');
  const resumeB = await emitAck<Ack & { state?: GameState }>(sb, 'game:resume');
  assert.equal(resumeA.ok, true, server.logs());
  assert.equal(resumeB.ok, true, server.logs());
  latest = resumeB.state ?? null;
  await sleep(40);
  const seatA = resumeA.state!.players.find((p) => p.id === a.profile.id)!;
  const seatB = resumeB.state!.players.find((p) => p.id === b.profile.id)!;

  // Drive A and B as their turns arrive. Under load the restored turn for A
  // can be auto-played before A reconnects, so the loop must not assume who
  // made A's last move. A finishes first; the game must not end until B takes
  // second place.
  let actedKey = '';
  let firstPlaceChecked = false;
  const started = Date.now();
  while (!box.ended && Date.now() - started < 45000) {
    const now = latest;
    if (now && now.winnerId === a.profile.id && !firstPlaceChecked) {
      firstPlaceChecked = true;
      await sleep(500);
      assert.equal(box.ended, null, 'the game must play on for second place');
      const afterFirst = latest as GameState | null;
      assert.ok(afterFirst, 'the table should send state after the first finish');
      assert.equal(afterFirst!.winnerId, a.profile.id);
      assert.notEqual(afterFirst!.phase, 'finished');
      continue;
    }
    if (now && now.phase !== 'finished') {
      const isA = now.winnerId !== a.profile.id && now.turnColor === seatA.color;
      const isB = now.turnColor === seatB.color;
      if (isA || isB) {
        const socket = isA ? sa : sb;
        if (now.phase === 'roll') {
          const key = `roll:${now.rollSeq}`;
          if (actedKey !== key) {
            actedKey = key;
            await emitAck(socket, 'game:roll').catch(() => undefined);
          }
        } else if (now.phase === 'move' && now.dice !== null) {
          const key = `move:${now.rollSeq}`;
          if (actedKey !== key) {
            actedKey = key;
            const pick = now.legalMoves.find((m) => m.finishes) ?? now.legalMoves[0];
            if (pick) await emitAck(socket, 'game:move', { tokenIndex: pick.tokenIndex }).catch(() => undefined);
          }
        }
      }
    }
    await sleep(25);
  }
  assert.equal(firstPlaceChecked, true, 'first place is decided before second place');
  assert.ok(box.ended, `the game should end when second place is decided\n${server.logs()}`);
  const payload = box.ended!;
  assert.equal(payload.state.phase, 'finished');
  assert.equal(payload.state.winnerId, a.profile.id);
  assert.equal(payload.standings[0].playerId, a.profile.id);
  assert.equal(payload.standings[0].placement, 1);
  assert.equal(payload.standings[1].playerId, b.profile.id);
  assert.equal(payload.standings[1].placement, 2);

  // Pot 400: second place gets the 100 entry back, the winner takes the other 300, third and fourth lose the entry.
  assert.equal(payload.rewards[a.profile.id].won, true);
  assert.equal(payload.rewards[a.profile.id].chipsDelta, 200);
  assert.equal(payload.rewards[a.profile.id].refund, 0);
  assert.equal(payload.rewards[b.profile.id].won, false);
  assert.equal(payload.rewards[b.profile.id].placement, 2);
  assert.equal(payload.rewards[b.profile.id].refund, 100);
  assert.equal(payload.rewards[b.profile.id].chipsDelta, 0);
  assert.equal(payload.rewards[c.profile.id].refund, 0);
  assert.equal(payload.rewards[c.profile.id].chipsDelta, -100);
  assert.ok(payload.rewards[c.profile.id].placement >= 3);
  assert.equal(payload.rewards[d.profile.id].refund, 0);
  assert.equal(payload.rewards[d.profile.id].chipsDelta, -100);
  assert.ok(payload.rewards[d.profile.id].placement >= 3);
  const [pa, pb, pc, pd] = await Promise.all([
    getProfile(server.url, a.token),
    getProfile(server.url, b.token),
    getProfile(server.url, c.token),
    getProfile(server.url, d.token)
  ]);
  assert.equal(pa.body.profile.chips, STARTING_CHIPS + payload.rewards[a.profile.id].chipsDelta + payload.rewards[a.profile.id].levelUpChips);
  assert.equal(pb.body.profile.chips, STARTING_CHIPS + payload.rewards[b.profile.id].chipsDelta + payload.rewards[b.profile.id].levelUpChips);
  assert.equal(pc.body.profile.chips, STARTING_CHIPS + payload.rewards[c.profile.id].chipsDelta + payload.rewards[c.profile.id].levelUpChips);
  assert.equal(pd.body.profile.chips, STARTING_CHIPS + payload.rewards[d.profile.id].chipsDelta + payload.rewards[d.profile.id].levelUpChips);
});

test('ALLOWED_ORIGINS permits a listed origin and still rejects others', async (t) => {
  const server = await startServer({ ALLOWED_ORIGINS: 'https://partner.example' });
  t.after(() => server.stop());

  const preflight = await fetch(`${server.url}/api/session`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://partner.example',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type,x-session-token',
      'Sec-Fetch-Site': 'cross-site'
    }
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), 'https://partner.example');
  assert.match(preflight.headers.get('access-control-allow-methods') ?? '', /PATCH/);

  const session = await fetch(`${server.url}/api/session`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://partner.example',
      'Sec-Fetch-Site': 'cross-site'
    },
    body: '{}'
  });
  assert.equal(session.status, 200);
  assert.equal(session.headers.get('access-control-allow-origin'), 'https://partner.example');

  const evil = await fetch(`${server.url}/api/session`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://partner.example.evil.test',
      'Sec-Fetch-Site': 'cross-site'
    },
    body: '{}'
  });
  assert.equal(evil.status, 403);
  assert.equal(evil.headers.get('access-control-allow-origin'), null);
});

test('bot takeover uses a fresh bot id and shows bot stats', async (t) => {
  const server = await startServer({
    DISCONNECT_GRACE_MS: '200',
    SEED_WAIT_MS: '20',
    TURN_WAIT_MS: '5000'
  });
  t.after(() => server.stop());
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const sa = await connectSocket(server.url, a.token);
  const sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });

  const created = await emitAck<Ack & { room: RoomState }>(sa, 'room:create', { tierId: 'fremont' });
  assert.equal(created.ok, true, JSON.stringify(created));
  const joined = await emitAck<Ack>(sb, 'room:join', { code: created.room.code });
  assert.equal(joined.ok, true, JSON.stringify(joined));

  const startPromise = waitForEvent<{ state: GameState }>(sa, 'game:start');
  const start = await emitAck(sa, 'room:start');
  assert.equal(start.ok, true, JSON.stringify(start));
  const { state } = await startPromise;
  const bSeat = state.players.find((p) => p.id === b.profile.id);
  assert.ok(bSeat);

  const takenOver = waitForEvent<GameState>(
    sa,
    'game:state',
    (next) => next.id === state.id && next.players.some((p) => p.color === bSeat!.color && p.isBot),
    4000
  );
  sb.disconnect();
  const next = await takenOver;
  const bot = next.players.find((p) => p.color === bSeat!.color)!;
  assert.equal(bot.isBot, true);
  assert.match(bot.id, /^bot_/);
  assert.notEqual(bot.id, b.profile.id);

  const stats = await emitAck<Ack & { stats?: { playerId: string; isBot: boolean } }>(sa, 'player:stats', {
    playerId: bot.id
  });
  assert.equal(stats.ok, true, JSON.stringify(stats));
  assert.equal(stats.stats?.isBot, true);
  assert.equal(stats.stats?.playerId, bot.id);
});

test('admin suspended list is not cut off at 50 profiles', async (t) => {
  const server = await startServer({ ADMIN_TOKEN: 'list-admin' });
  t.after(() => server.stop());

  let last = await createSession(server.url);
  for (let i = 0; i < 51; i += 1) last = await createSession(server.url);

  const suspend = await fetch(`${server.url}/api/admin/profiles/${last.profile.id}/suspend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-token': 'list-admin' },
    body: JSON.stringify({ days: 2, reason: 'Test suspension' })
  });
  assert.equal(suspend.status, 200);

  const overview = await fetch(`${server.url}/api/admin/overview`, {
    headers: { 'x-admin-token': 'list-admin' }
  });
  assert.equal(overview.status, 200);
  const body = (await overview.json()) as { suspended: { id: string }[] };
  assert.ok(body.suspended.some((profile) => profile.id === last.profile.id));
});
test('a private room can start with two people and bots filling the open seats', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const sa = await connectSocket(server.url, a.token);
  const sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });

  const created = await emitAck<Ack & { room?: RoomState }>(sa, 'room:create', { tierId: 'fremont' });
  assert.equal(created.ok, true);
  const code = created.room!.code;
  assert.equal(created.room!.fillBots, false);

  // One person alone cannot start, even with bot fill on.
  const fillOn = await emitAck<Ack & { room?: RoomState }>(sa, 'room:fillBots', { enabled: true });
  assert.equal(fillOn.ok, true, JSON.stringify(fillOn));
  assert.equal(fillOn.room!.fillBots, true);
  const alone = await emitAck(sa, 'room:start');
  assert.equal(alone.ok, false);

  // The second player sees the host's choice, but only the host can change it.
  const joined = await emitAck<Ack & { room?: RoomState }>(sb, 'room:join', { code });
  assert.equal(joined.ok, true);
  assert.equal(joined.room!.fillBots, true);
  const denied = await emitAck(sb, 'room:fillBots', { enabled: false });
  assert.equal(denied.ok, false);
  assert.match(denied.error ?? '', /host/i);

  // Two humans plus bot fill make a four-seat private game with two bots and no stakes.
  const startA = waitForEvent<{ state: GameState }>(sa, 'game:start', undefined, 4000);
  const startB = waitForEvent<{ state: GameState }>(sb, 'game:start', undefined, 4000);
  const started = await emitAck<Ack & { room?: RoomState }>(sa, 'room:start');
  assert.equal(started.ok, true, JSON.stringify(started));
  const [{ state }, second] = await Promise.all([startA, startB]);
  assert.equal(second.state.id, state.id);
  assert.equal(state.private, true);
  assert.equal(state.players.length, 4);
  assert.equal(state.players.filter((p) => !p.isBot).length, 2);
  assert.equal(state.players.filter((p) => p.isBot).length, 2);
  assert.equal(state.entry, 0);
  assert.equal(state.pot, 0);
  const profiles = await Promise.all([getProfile(server.url, a.token), getProfile(server.url, b.token)]);
  assert.equal(profiles[0].body.profile.chips, STARTING_CHIPS);
  assert.equal(profiles[1].body.profile.chips, STARTING_CHIPS);
});

test('a private room with bot fill off keeps open seats open and starts with three people', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const c = await createSession(server.url);
  const sa = await connectSocket(server.url, a.token);
  const sb = await connectSocket(server.url, b.token);
  const sc = await connectSocket(server.url, c.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
    sc.disconnect();
  });

  const created = await emitAck<Ack & { room?: RoomState }>(sa, 'room:create', { tierId: 'fremont' });
  assert.equal(created.ok, true);
  const code = created.room!.code;
  assert.equal((await emitAck(sb, 'room:join', { code })).ok, true);
  assert.equal((await emitAck(sc, 'room:join', { code })).ok, true);

  const startA = waitForEvent<{ state: GameState }>(sa, 'game:start', undefined, 4000);
  const startB = waitForEvent<{ state: GameState }>(sb, 'game:start', undefined, 4000);
  const startC = waitForEvent<{ state: GameState }>(sc, 'game:start', undefined, 4000);
  const started = await emitAck(sa, 'room:start');
  assert.equal(started.ok, true, JSON.stringify(started));
  const [{ state }] = await Promise.all([startA, startB, startC]);
  assert.equal(state.private, true);
  assert.equal(state.players.length, 3, 'with bot fill off the fourth seat stays open');
  assert.equal(state.players.filter((p) => !p.isBot).length, 3);
  assert.equal(state.players.filter((p) => p.isBot).length, 0);
});

test('pass and play runs local seats with bots, has no turn clock and pays no rewards', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());
  const player = await createSession(server.url);
  const socket = await connectSocket(server.url, player.token);
  t.after(() => socket.disconnect());

  const box: { state: GameState | null } = { state: null };
  socket.on('game:start', (payload: { state: GameState }) => {
    box.state = payload.state;
  });
  socket.on('game:state', (state: GameState) => {
    box.state = state;
  });

  // Two people on this phone plus two bots.
  const started = await emitAck(socket, 'local:start', { tierId: 'fremont', humans: 2, fillBots: true });
  assert.equal(started.ok, true, JSON.stringify(started));
  const startedAt = Date.now();
  while (!box.state && Date.now() - startedAt < 4000) await sleep(20);
  const state = box.state;
  assert.ok(state, 'local:start should send the game state');
  assert.equal(state!.local, true);
  assert.equal(state!.entry, 0);
  assert.equal(state!.pot, 0);
  assert.equal(state!.turnDeadline, 0, 'pass and play has no turn clock');
  assert.equal(state!.players.length, 4);
  const humans = state!.players.filter((p) => !p.isBot);
  assert.equal(humans.length, 2);
  assert.equal(humans[0].name, (await getProfile(server.url, player.token)).body.profile.name);
  assert.ok(humans[0].id.startsWith('local_'));
  assert.ok(humans[1].id.startsWith('local_'));
  assert.notEqual(humans[0].id, humans[1].id);
  assert.equal(state!.players.filter((p) => p.isBot).length, 2);

  // A second local game cannot start while this one is open.
  const busy = await emitAck(socket, 'local:start', { tierId: 'fremont', humans: 4, fillBots: false });
  assert.equal(busy.ok, false);

  // Seat 0 plays; once seat 1 is up, the same phone can roll for that person too.
  const acted = new Set<string>();
  let rolledForSeatOne = false;
  const deadline = Date.now() + 12000;
  while (!rolledForSeatOne && Date.now() < deadline) {
    const now = box.state;
    if (now && now.local && now.phase !== 'finished') {
      if (now.turnColor === humans[0].color && now.phase === 'roll') {
        const key = `roll:${now.rollSeq}`;
        if (!acted.has(key)) {
          acted.add(key);
          const ack = await emitAck(socket, 'game:roll');
          assert.equal(ack.ok, true, JSON.stringify(ack));
        }
      } else if (now.turnColor === humans[0].color && now.phase === 'move' && now.dice !== null) {
        const key = `move:${now.rollSeq}`;
        if (!acted.has(key)) {
          acted.add(key);
          const pick = now.legalMoves[0];
          if (pick) {
            const ack = await emitAck(socket, 'game:move', { tokenIndex: pick.tokenIndex });
            assert.equal(ack.ok, true, JSON.stringify(ack));
          }
        }
      } else if (now.turnColor === humans[1].color && now.phase === 'roll') {
        const ack = await emitAck(socket, 'game:roll');
        assert.equal(ack.ok, true, `the phone owner should roll for seat 1: ${JSON.stringify(ack)}`);
        rolledForSeatOne = true;
      }
    }
    await sleep(20);
  }
  assert.ok(rolledForSeatOne, 'seat 1 should get a turn that the phone owner can play');
  assert.equal(box.state!.turnDeadline, 0, 'the turn clock stays off for local seats');

  // Leaving closes the local game with no chips, XP or stats change.
  const forfeit = await emitAck(socket, 'game:forfeit');
  assert.equal(forfeit.ok, true, JSON.stringify(forfeit));
  await sleep(120);
  const profile = await getProfile(server.url, player.token);
  assert.equal(profile.body.profile.chips, STARTING_CHIPS);
  assert.equal(profile.body.profile.stats.games, 0);

  // Four people on one phone: no bots, seats named Player 2 to Player 4.
  const four = await emitAck(socket, 'local:start', { tierId: 'fremont', humans: 4, fillBots: true });
  assert.equal(four.ok, true, JSON.stringify(four));
  const fourAt = Date.now();
  while (
    (!box.state ||
      box.state.players.length !== 4 ||
      box.state.entry !== 0 ||
      box.state.players.some((p) => p.isBot)) &&
    Date.now() - fourAt < 4000
  ) {
    await sleep(20);
  }
  const fourState = box.state!;
  assert.equal(fourState.local, true);
  assert.equal(fourState.players.filter((p) => p.isBot).length, 0);
  // Seats keep the board colour order, so compare the three local names as a set.
  assert.deepEqual(
    fourState.players.map((p) => p.name).slice(1).sort(),
    ['Player 2', 'Player 3', 'Player 4']
  );
  await emitAck(socket, 'game:forfeit');
});

test('push notifications expose a VAPID key, store device subscriptions and validate them', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'ludo-push-'));
  const port = await freePort();
  let server = await startServer({}, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });

  const config = (await (await fetch(`${server.url}/api/config`)).json()) as {
    pushEnabled: boolean;
    vapidPublicKey: string;
  };
  assert.equal(config.pushEnabled, true);
  assert.ok(config.vapidPublicKey.length > 40, 'a VAPID public key is published');

  const player = await createSession(server.url);
  const headers = { 'Content-Type': 'application/json', 'x-session-token': player.token };
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.generateKeys();
  const validKeys = {
    p256dh: ecdh.getPublicKey().toString('base64url'),
    auth: crypto.randomBytes(16).toString('base64url')
  };
  const endpoint = 'https://fcm.googleapis.com/fcm/send/test-endpoint-1';
  const subscribe = (body: object, withAuth = true) =>
    fetch(`${server.url}/api/push/subscribe`, {
      method: 'POST',
      headers: withAuth ? headers : { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

  // A test notification needs a signed-in player with a subscribed device.
  const testPush = (token: string) =>
    fetch(`${server.url}/api/push/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-token': token },
      body: '{}'
    });
  assert.equal((await testPush('')).status, 401);
  const noDevice = await testPush(player.token);
  assert.equal(noDevice.status, 400);
  assert.deepEqual(await noDevice.json(), { error: 'Turn on notifications on this device first.' });

  // Bad subscriptions are refused; the endpoint must be https with real key sizes.
  assert.equal((await subscribe({ endpoint, keys: validKeys }, false)).status, 401);
  assert.equal((await subscribe({ endpoint: 'http://insecure.example/push', keys: validKeys })).status, 400);
  assert.equal((await subscribe({ endpoint, keys: { ...validKeys, auth: 'short' } })).status, 400);
  assert.equal((await subscribe({ endpoint })).status, 400);
  // The device sends its time zone and chosen language with the subscription.
  assert.equal(
    (await subscribe({ endpoint, keys: validKeys, timezone: 'Europe/London', language: 'fr' })).status,
    200
  );
  // Invalid values are ignored and leave the saved ones in place.
  assert.equal(
    (await subscribe({ endpoint, keys: validKeys, timezone: 'Mars/Olympus', language: 'xx' })).status,
    200
  );
  const own = (await (
    await fetch(`${server.url}/api/profile`, { headers: { 'x-session-token': player.token } })
  ).json()) as { profile: Record<string, unknown> };
  assert.equal('timeZone' in own.profile, false, 'the stored time zone stays private');
  assert.equal('language' in own.profile, false, 'the stored language stays private');

  // One row and the push settings are stored for this device.
  await server.stop();
  let db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const count = db
      .prepare('SELECT COUNT(*) AS n FROM push_subscriptions WHERE profile_id = ?')
      .get(player.profile.id) as { n: number };
    assert.equal(count.n, 1);
    const saved = JSON.parse(
      (db.prepare('SELECT data FROM profiles WHERE id = ?').get(player.profile.id) as { data: string }).data
    ) as { timeZone?: string; language?: string };
    assert.equal(saved.timeZone, 'Europe/London');
    assert.equal(saved.language, 'fr');
  } finally {
    db.close();
  }
  server = await startServer({}, { dataDir, port });

  // Unsubscribing removes the device.
  const removed = await fetch(`${server.url}/api/push/unsubscribe`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ endpoint })
  });
  assert.equal(removed.status, 200);
  await server.stop();
  db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const count = db
      .prepare('SELECT COUNT(*) AS n FROM push_subscriptions WHERE profile_id = ?')
      .get(player.profile.id) as { n: number };
    assert.equal(count.n, 0);
  } finally {
    db.close();
  }
  // A test notification goes to the subscribed device. The receiver is a local
  // HTTP server; the stored row skips the https check that subscribe applies.
  let receivedHeaders: http.IncomingHttpHeaders = {};
  let receivedBytes = 0;
  let receivedBody: Buffer = Buffer.alloc(0);
  const receiver = http.createServer((req, res) => {
    req.on('data', (chunk: Buffer) => {
      receivedBytes += chunk.length;
      receivedBody = Buffer.concat([receivedBody, chunk]);
    });
    req.on('end', () => {
      receivedHeaders = req.headers;
      res.writeHead(201, { 'Content-Type': 'text/plain' });
      res.end('ok');
    });
  });
  await new Promise<void>((resolve) => receiver.listen(0, '127.0.0.1', resolve));
  t.after(
    () =>
      new Promise<void>((resolve) => {
        receiver.closeAllConnections();
        receiver.close(() => resolve());
      })
  );
  const receiverPort = (receiver.address() as AddressInfo).port;
  const localEndpoint = `http://127.0.0.1:${receiverPort}/push/test-device`;
  db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    db.prepare(
      'INSERT OR REPLACE INTO push_subscriptions (endpoint, profile_id, p256dh, auth, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(localEndpoint, player.profile.id, validKeys.p256dh, validKeys.auth, Date.now(), Date.now());
  } finally {
    db.close();
  }
  server = await startServer({}, { dataDir, port });
  const tested = await testPush(player.token);
  assert.equal(tested.status, 200, server.logs());
  assert.deepEqual(await tested.json(), { ok: true, sent: 1 });
  assert.match(String(receivedHeaders.authorization), /^vapid t=[^,]+, k=/);
  assert.equal(receivedHeaders['content-encoding'], 'aes128gcm');
  assert.ok(receivedBytes > 20, 'the test notification has an encrypted body');
  // The test notification uses the language saved with the subscription.
  const testPayload = JSON.parse(decryptPushBody(receivedBody, validKeys, ecdh)) as {
    title: string;
    body: string;
    url: string;
    tag: string;
  };
  assert.equal(testPayload.title, 'Ludo Lotus');
  assert.equal(testPayload.body, pushMessage('fr', 'test'));
  assert.equal(testPayload.url, '/');
  assert.match(testPayload.tag, /^test-\d+$/);

  // PUSH_ENABLED=0 turns push off in the client config and refuses test sends.
  const offServer = await startServer({ PUSH_ENABLED: '0' });
  t.after(() => offServer.stop());
  const offConfig = (await (await fetch(`${offServer.url}/api/config`)).json()) as {
    pushEnabled: boolean;
    vapidPublicKey: string;
  };
  assert.equal(offConfig.pushEnabled, false);
  assert.equal(offConfig.vapidPublicKey, '');
  const offPlayer = await createSession(offServer.url);
  const offTest = await fetch(`${offServer.url}/api/push/test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-session-token': offPlayer.token },
    body: '{}'
  });
  assert.equal(offTest.status, 503);
  assert.deepEqual(await offTest.json(), { error: 'Notifications are not available right now.' });
  const offCron = await fetch(`${offServer.url}/api/cron/daily-reminder`, { method: 'POST' });
  assert.equal(offCron.status, 503);
});

test('daily bonus reminder cron: one local-evening push, only for an unclaimed bonus after an earlier claim', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'ludo-reminder-'));
  const port = await freePort();
  const secret = 'cron-test-secret';
  let server = await startServer({ CRON_SECRET: secret }, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });

  // Fixed-offset zones cover every hour of the day, so there is always an
  // evening zone (20:00–22:00) and a zone well before 20:00, whatever time the
  // test runs. The buffers keep the test away from hour and day boundaries.
  const now = Date.now();
  let eveningZone = '';
  let earlyZone = '';
  for (let offset = -12; offset <= 14; offset += 1) {
    const zone = offset === 0 ? 'UTC' : offset < 0 ? `Etc/GMT+${-offset}` : `Etc/GMT-${offset}`;
    const hour = localTimeParts(now, zone).hour;
    if (hour >= 20 && hour <= 22 && !eveningZone) eveningZone = zone;
    else if (hour <= 16 && !earlyZone) earlyZone = zone;
  }
  assert.ok(eveningZone && earlyZone, 'found an evening zone and an early zone');

  const received: { url: string; authorization: string; bytes: number; body: Buffer }[] = [];
  const receiver = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      const body = Buffer.concat(chunks);
      received.push({
        url: req.url ?? '',
        authorization: String(req.headers.authorization ?? ''),
        bytes: body.length,
        body
      });
      res.writeHead(201, { 'Content-Type': 'text/plain' });
      res.end('ok');
    });
  });
  await new Promise<void>((resolve) => receiver.listen(0, '127.0.0.1', resolve));
  t.after(
    () =>
      new Promise<void>((resolve) => {
        receiver.closeAllConnections();
        receiver.close(() => resolve());
      })
  );
  const receiverPort = (receiver.address() as AddressInfo).port;

  const ecdh = crypto.createECDH('prime256v1');
  ecdh.generateKeys();
  const keys = {
    p256dh: ecdh.getPublicKey().toString('base64url'),
    auth: crypto.randomBytes(16).toString('base64url')
  };
  const due = await createSession(server.url);
  const early = await createSession(server.url);
  const subscribe = (token: string, endpoint: string, timezone: string, language: string) =>
    fetch(`${server.url}/api/push/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-token': token },
      body: JSON.stringify({ endpoint, keys, timezone, language })
    });

  // The browser sends its time zone and chosen language with the subscription.
  assert.equal(
    (await subscribe(due.token, 'https://fcm.googleapis.com/fcm/send/reminder-due', eveningZone, 'fr')).status,
    200
  );
  assert.equal(
    (await subscribe(early.token, 'https://fcm.googleapis.com/fcm/send/reminder-early', earlyZone, 'es')).status,
    200
  );
  const own = (await (
    await fetch(`${server.url}/api/profile`, { headers: { 'x-session-token': due.token } })
  ).json()) as { profile: Record<string, unknown> };
  assert.equal('timeZone' in own.profile, false, 'the stored time zone stays private');
  assert.equal('language' in own.profile, false, 'the stored language stays private');

  // Put both players in yesterday's claim state and point their stored
  // subscriptions at the local receiver (stored rows skip the https check).
  await server.stop();
  const db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const yesterday = utcDayKey(Date.now() - 24 * 60 * 60 * 1000);
    for (const [player, endpoint] of [
      [due, 'due'],
      [early, 'early']
    ] as const) {
      const row = db.prepare('SELECT data FROM profiles WHERE id = ?').get(player.profile.id) as { data: string };
      const data = JSON.parse(row.data) as { daily: Record<string, unknown> };
      data.daily.lastClaimDate = yesterday;
      data.daily.reminderDay = null;
      db.prepare('UPDATE profiles SET data = ? WHERE id = ?').run(JSON.stringify(data), player.profile.id);
      db.prepare(
        'INSERT OR REPLACE INTO push_subscriptions (endpoint, profile_id, p256dh, auth, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(`http://127.0.0.1:${receiverPort}/push/${endpoint}`, player.profile.id, keys.p256dh, keys.auth, Date.now(), Date.now());
    }
  } finally {
    db.close();
  }
  server = await startServer({ CRON_SECRET: secret }, { dataDir, port });

  const cron = (headers: Record<string, string> = {}) =>
    fetch(`${server.url}/api/cron/daily-reminder`, { method: 'POST', headers });

  // Without the shared secret, the endpoint refuses to run.
  assert.equal((await cron()).status, 401);
  assert.equal((await cron({ 'x-cron-secret': 'wrong-secret' })).status, 401);

  const first = await cron({ authorization: `Bearer ${secret}` });
  assert.equal(first.status, 200, server.logs());
  assert.deepEqual(await first.json(), { ok: true, checked: 2, reminded: 1, sent: 1 });
  assert.equal(received.length, 1, 'only the evening player gets a reminder');
  assert.equal(received[0].url, '/push/due');
  assert.match(received[0].authorization, /^vapid t=[^,]+, k=/);
  assert.ok(received[0].bytes > 20, 'the reminder has an encrypted body');
  const reminderPayload = JSON.parse(decryptPushBody(received[0].body, keys, ecdh)) as {
    body: string;
    tag: string;
    url: string;
  };
  assert.equal(reminderPayload.body, pushMessage('fr', 'daily-bonus'));
  assert.equal(reminderPayload.tag, 'daily-bonus');
  assert.equal(reminderPayload.url, '/');

  // A second sweep the same local evening sends nothing.
  const second = await cron({ 'x-cron-secret': secret });
  assert.equal(second.status, 200);
  assert.deepEqual(await second.json(), { ok: true, checked: 2, reminded: 0, sent: 0 });
  assert.equal(received.length, 1);

  // The sweep is logged with its counts.
  assert.match(server.logs(), /"event":"push\.daily-reminder","checked":2,"reminded":1,"sent":1/);
});

test('turn reminders use the language saved with the device subscription', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'ludo-turn-push-'));
  const port = await freePort();
  const env = {
    BOT_PACE: '1',
    DISCONNECT_GRACE_MS: '30000',
    TURN_WAIT_MS: '30000',
    TURN_PUSH_DELAY_MS: '100'
  };
  let server = await startServer(env, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });

  const player = await createSession(server.url);
  let socket = await connectSocket(server.url, player.token);
  const startPromise = waitForEvent<{ state: GameState }>(socket, 'game:start');
  assert.equal((await emitAck(socket, 'bots:start', { tierId: 'fremont' })).ok, true);
  const { state } = await startPromise;

  // This device wants notifications in Hindi.
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.generateKeys();
  const keys = { p256dh: ecdh.getPublicKey().toString('base64url'), auth: crypto.randomBytes(16).toString('base64url') };
  const subscribed = await fetch(`${server.url}/api/push/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-session-token': player.token },
    body: JSON.stringify({
      endpoint: 'https://fcm.googleapis.com/fcm/send/turn-hi',
      keys,
      timezone: 'Asia/Kolkata',
      language: 'hi'
    })
  });
  assert.equal(subscribed.status, 200);
  socket.disconnect();
  await server.stop();

  // Point the device at the local receiver and make it the human player's turn to roll.
  const received: { url: string; body: Buffer }[] = [];
  const receiver = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      received.push({ url: req.url ?? '', body: Buffer.concat(chunks) });
      res.writeHead(201, { 'Content-Type': 'text/plain' });
      res.end('ok');
    });
  });
  await new Promise<void>((resolve) => receiver.listen(0, '127.0.0.1', resolve));
  t.after(
    () =>
      new Promise<void>((resolve) => {
        receiver.closeAllConnections();
        receiver.close(() => resolve());
      })
  );
  const receiverPort = (receiver.address() as AddressInfo).port;
  const db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    db.prepare('UPDATE push_subscriptions SET endpoint = ? WHERE profile_id = ?').run(
      `http://127.0.0.1:${receiverPort}/push/turn`,
      player.profile.id
    );
    const row = db.prepare('SELECT data FROM live_games WHERE id = ?').get(state.id) as { data: string };
    const snap = JSON.parse(row.data);
    const human = snap.state.players.find((p: { id: string }) => p.id === player.profile.id);
    assert.ok(human, 'the human seat is in the restored game');
    for (const seat of snap.state.players) seat.tokens = [-1, -1, -1, -1];
    snap.state.turnColor = human.color;
    snap.state.phase = 'roll';
    snap.state.dice = null;
    snap.state.legalMoves = [];
    snap.state.consecutiveSixes = 0;
    snap.state.message = null;
    snap.state.winnerId = null;
    snap.seedReady = true;
    snap.offlineSince = [];
    db.prepare('UPDATE live_games SET data = ?, updated_at = ? WHERE id = ?').run(
      JSON.stringify(snap),
      Date.now(),
      state.id
    );
  } finally {
    db.close();
  }
  server = await startServer(env, { dataDir, port });

  await waitUntil(() => received.length >= 1, 6000);
  assert.equal(received.length, 1, 'one turn reminder');
  assert.equal(received[0].url, '/push/turn');
  const payload = JSON.parse(decryptPushBody(received[0].body, keys, ecdh)) as {
    title: string;
    body: string;
    tag: string;
  };
  assert.equal(payload.title, 'Ludo Lotus');
  assert.equal(payload.body, pushMessage('hi', 'turn'));
  assert.equal(payload.tag, `turn-${state.id}`);
});

test('friend request, accepted and online pushes use the language of the recipient', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'ludo-friend-push-'));
  const port = await freePort();
  const env = {
    BOT_PACE: '1',
    DISCONNECT_GRACE_MS: '30000',
    TURN_WAIT_MS: '30000'
  };
  let server = await startServer(env, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });

  // Four players share one paid table, as friends can only be added from a table.
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const c = await createSession(server.url);
  const d = await createSession(server.url);
  const sockets = [
    await connectSocket(server.url, a.token),
    await connectSocket(server.url, b.token),
    await connectSocket(server.url, c.token),
    await connectSocket(server.url, d.token)
  ];
  const starts = sockets.map((socket) =>
    waitForEvent<{ state: GameState }>(socket, 'game:start', undefined, 5000)
  );
  for (const socket of sockets) {
    const joined = await emitAck(socket, 'queue:join', { tierId: 'fremont' });
    assert.equal(joined.ok, true, JSON.stringify(joined));
  }
  const [{ state }] = await Promise.all(starts);

  // A wants Spanish pushes; B wants French pushes.
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.generateKeys();
  const keys = { p256dh: ecdh.getPublicKey().toString('base64url'), auth: crypto.randomBytes(16).toString('base64url') };
  const subscribe = (token: string, endpoint: string, language: string, timezone: string) =>
    fetch(`${server.url}/api/push/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-token': token },
      body: JSON.stringify({ endpoint, keys, language, timezone })
    });
  assert.equal(
    (await subscribe(a.token, 'https://fcm.googleapis.com/fcm/send/friend-a', 'es', 'Europe/Madrid')).status,
    200
  );
  assert.equal(
    (await subscribe(b.token, 'https://fcm.googleapis.com/fcm/send/friend-b', 'fr', 'Europe/Paris')).status,
    200
  );
  const profiles = await Promise.all([getProfile(server.url, a.token), getProfile(server.url, b.token)]);
  const nameA = profiles[0].body.profile.name;
  const nameB = profiles[1].body.profile.name;

  for (const socket of sockets) socket.disconnect();
  await server.stop();

  // Point both devices at the local receiver. The restored table is private so
  // turn reminders stay out of this test while players go on and offline.
  const received: { url: string; body: Buffer }[] = [];
  const receiver = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      received.push({ url: req.url ?? '', body: Buffer.concat(chunks) });
      res.writeHead(201, { 'Content-Type': 'text/plain' });
      res.end('ok');
    });
  });
  await new Promise<void>((resolve) => receiver.listen(0, '127.0.0.1', resolve));
  t.after(
    () =>
      new Promise<void>((resolve) => {
        receiver.closeAllConnections();
        receiver.close(() => resolve());
      })
  );
  const receiverPort = (receiver.address() as AddressInfo).port;
  const db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    db.prepare('UPDATE push_subscriptions SET endpoint = ? WHERE profile_id = ?').run(
      `http://127.0.0.1:${receiverPort}/push/a`,
      a.profile.id
    );
    db.prepare('UPDATE push_subscriptions SET endpoint = ? WHERE profile_id = ?').run(
      `http://127.0.0.1:${receiverPort}/push/b`,
      b.profile.id
    );
    const row = db.prepare('SELECT data FROM live_games WHERE id = ?').get(state.id) as { data: string };
    const snap = JSON.parse(row.data);
    for (const seat of snap.state.players) seat.tokens = [-1, -1, -1, -1];
    snap.state.private = true;
    snap.state.local = false;
    snap.state.phase = 'roll';
    snap.state.dice = null;
    snap.state.legalMoves = [];
    snap.state.consecutiveSixes = 0;
    snap.state.message = null;
    snap.state.winnerId = null;
    snap.seedReady = true;
    snap.offlineSince = [];
    db.prepare('UPDATE live_games SET data = ?, updated_at = ? WHERE id = ?').run(
      JSON.stringify(snap),
      Date.now(),
      state.id
    );
  } finally {
    db.close();
  }
  server = await startServer(env, { dataDir, port });

  const waitForPush = async (count: number) => {
    await waitUntil(() => received.length >= count, 6000);
    const item = received[count - 1];
    return {
      url: item.url,
      payload: JSON.parse(decryptPushBody(item.body, keys, ecdh)) as { title: string; body: string; tag: string }
    };
  };

  // A comes back and asks B, who is offline, to be friends: French request to B.
  const sa = await connectSocket(server.url, a.token);
  t.after(() => sa.disconnect());
  assert.equal((await emitAck(sa, 'game:resume')).ok, true, server.logs());
  const added = await emitAck<Ack & { status?: string }>(sa, 'friend:add', { playerId: b.profile.id });
  assert.equal(added.ok, true, JSON.stringify(added));
  const request = await waitForPush(1);
  assert.equal(request.url, '/push/b');
  assert.equal(request.payload.title, 'Ludo Lotus');
  assert.equal(request.payload.body, pushMessage('fr', 'friend-request', { name: nameA }));
  assert.equal(request.payload.tag, 'friend-request');

  // A goes offline again. B accepts: the accepted notice arrives in Spanish.
  sa.disconnect();
  await sleep(60);
  const sb = await connectSocket(server.url, b.token);
  t.after(() => sb.disconnect());
  const accepted = await emitAck<Ack & { friends?: { playerId: string }[] }>(sb, 'friend:respond', {
    playerId: a.profile.id,
    action: 'accept'
  });
  assert.equal(accepted.ok, true, JSON.stringify(accepted));
  const acceptedPush = await waitForPush(2);
  assert.equal(acceptedPush.url, '/push/a');
  assert.equal(acceptedPush.payload.body, pushMessage('es', 'friend-accepted', { name: nameB }));
  assert.equal(acceptedPush.payload.tag, 'friend-accepted');

  // B comes online while A is offline: A gets the friend-online notice in Spanish.
  sb.disconnect();
  await sleep(60);
  const sbAgain = await connectSocket(server.url, b.token);
  t.after(() => sbAgain.disconnect());
  const onlinePush = await waitForPush(3);
  assert.equal(onlinePush.url, '/push/a');
  assert.equal(onlinePush.payload.body, pushMessage('es', 'friend-online', { name: nameB }));
  assert.equal(onlinePush.payload.tag, `friend-${b.profile.id}`);
});

test('Quick Match keeps Killer and Classic queues apart', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const sa = await connectSocket(server.url, a.token);
  const sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });

  const killerQueue = await emitAck<Ack & { players?: number; mode?: string }>(sa, 'queue:join', {
    tierId: 'fremont',
    mode: 'killer'
  });
  assert.equal(killerQueue.ok, true, JSON.stringify(killerQueue));
  assert.equal(killerQueue.mode, 'killer');
  assert.equal(killerQueue.players, 1);

  const classicQueue = await emitAck<Ack & { players?: number; mode?: string }>(sb, 'queue:join', {
    tierId: 'fremont',
    mode: 'classic'
  });
  assert.equal(classicQueue.ok, true, JSON.stringify(classicQueue));
  assert.equal(classicQueue.mode, 'classic');
  assert.equal(classicQueue.players, 1, 'a Killer search must not fill a Classic seat');
});

test('Killer lets bots fill seats in private rooms and pass-and-play and starts solo bot games', async (t) => {
  const server = await startServer();
  t.after(() => server.stop());
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const c = await createSession(server.url);
  const sa = await connectSocket(server.url, a.token);
  const sb = await connectSocket(server.url, b.token);
  const sc = await connectSocket(server.url, c.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
    sc.disconnect();
  });

  const created = await emitAck<Ack & { room?: RoomState }>(sa, 'room:create', {
    tierId: 'fremont',
    mode: 'killer'
  });
  assert.equal(created.ok, true, JSON.stringify(created));
  assert.equal(created.room!.mode, 'killer');
  const code = created.room!.code;

  // Killer tables accept bots and bot fill like Classic tables.
  const addBot = await emitAck<Ack & { room?: RoomState }>(sa, 'room:addBot');
  assert.equal(addBot.ok, true, JSON.stringify(addBot));
  assert.equal(addBot.room!.players.filter((player) => player.isBot).length, 1);
  const fillBots = await emitAck<Ack & { room?: RoomState }>(sa, 'room:fillBots', { enabled: true });
  assert.equal(fillBots.ok, true, JSON.stringify(fillBots));
  assert.equal(fillBots.room!.fillBots, true);

  const joined = await emitAck<Ack & { room?: RoomState }>(sb, 'room:join', { code });
  assert.equal(joined.ok, true, JSON.stringify(joined));
  assert.equal(joined.room!.mode, 'killer');
  assert.equal(joined.room!.players.length, 3);

  const startA = waitForEvent<{ state: GameState }>(sa, 'game:start', undefined, 4000);
  const startB = waitForEvent<{ state: GameState }>(sb, 'game:start', undefined, 4000);
  const started = await emitAck(sa, 'room:start');
  assert.equal(started.ok, true, JSON.stringify(started));
  const [{ state: killerRoomState }] = await Promise.all([startA, startB]);
  assert.equal(killerRoomState.mode, 'killer');
  assert.equal(killerRoomState.private, true);
  assert.equal(killerRoomState.players.length, 4);
  assert.equal(killerRoomState.players.filter((player) => !player.isBot).length, 2);
  assert.equal(killerRoomState.players.filter((player) => player.isBot).length, 2);

  // Pass and play: Killer fills empty seats with bots like Classic.
  const localStart = waitForEvent<{ state: GameState }>(sc, 'game:start', undefined, 4000);
  const localAck = await emitAck(sc, 'local:start', {
    tierId: 'fremont',
    humans: 2,
    fillBots: true,
    mode: 'killer'
  });
  assert.equal(localAck.ok, true, JSON.stringify(localAck));
  const { state: localState } = await localStart;
  assert.equal(localState.mode, 'killer');
  assert.equal(localState.local, true);
  assert.equal(localState.players.length, 4);
  assert.equal(localState.players.filter((player) => !player.isBot).length, 2);
  assert.equal(localState.players.filter((player) => player.isBot).length, 2);
  assert.equal((await emitAck(sc, 'game:forfeit')).ok, true);
});

test('Killer solo bot games use the same daily 100-chip prize as Classic solo bot games', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'ludo-solo-killer-'));
  const port = await freePort();
  const env = { DISCONNECT_GRACE_MS: '20000' };
  let server = await startServer(env, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });

  const player = await createSession(server.url);
  let socket = await connectSocket(server.url, player.token);
  const startPromise = waitForEvent<{ state: GameState }>(socket, 'game:start');
  const started = await emitAck(socket, 'bots:start', { tierId: 'fremont', mode: 'killer' });
  assert.equal(started.ok, true, JSON.stringify(started));
  const { state } = await startPromise;
  assert.equal(state.mode, 'killer');
  assert.equal(state.solo, true);
  assert.equal(state.players.length, 4);
  assert.equal(state.players.filter((p) => !p.isBot).length, 1);
  assert.equal(state.players.filter((p) => p.isBot).length, 3);
  assert.equal(state.entry, 0);
  assert.equal(state.pot, 0);
  assert.equal(state.soloPrize, 100);
  socket.disconnect();
  await server.stop();

  // Put the human one step from home and mark every bot counter as removed, so
  // the next move resolves every seat and ends the Killer game.
  const db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const row = db.prepare('SELECT data FROM live_games WHERE id = ?').get(state.id) as
      | { data: string }
      | undefined;
    assert.ok(row, 'live game snapshot should exist');
    const snap = JSON.parse(row.data);
    for (const entry of snap.state.players) {
      if (entry.isBot) entry.tokens = [-2, -2, -2, -2];
    }
    const human = snap.state.players.find((entry: { id: string }) => entry.id === player.profile.id);
    assert.ok(human);
    human.tokens = [56, 56, 56, 55];
    snap.state.turnColor = human.color;
    snap.state.phase = 'move';
    snap.state.dice = 1;
    snap.state.legalMoves = [
      { tokenIndex: 3, from: 55, to: 56, captures: [], finishes: true, entersBoard: false, entersLane: false }
    ];
    snap.state.consecutiveSixes = 0;
    snap.state.message = null;
    snap.seedReady = true;
    snap.offlineSince = [];
    db.prepare('UPDATE live_games SET data = ?, updated_at = ? WHERE id = ?').run(
      JSON.stringify(snap),
      Date.now(),
      state.id
    );
  } finally {
    db.close();
  }

  server = await startServer({ ...env, BOT_PACE: '1' }, { dataDir, port });
  socket = await connectSocket(server.url, player.token);
  t.after(() => socket.disconnect());
  const resumed = await emitAck<Ack & { state?: GameState }>(socket, 'game:resume');
  assert.equal(resumed.ok, true, server.logs());
  assert.equal(resumed.state?.mode, 'killer');
  await sleep(60);
  const endPromise = waitForEvent<GameEndPayload>(socket, 'game:end', undefined, 4000);
  const moveAck = await emitAck(socket, 'game:move', { tokenIndex: 3 });
  assert.equal(moveAck.ok, true, JSON.stringify(moveAck));
  const ended = await endPromise;
  assert.equal(ended.state.phase, 'finished');
  assert.equal(ended.state.mode, 'killer');
  assert.equal(ended.state.winnerId, player.profile.id);

  // The Killer win pays today's 100-chip solo prize, same as a Classic solo win.
  const reward = ended.rewards[player.profile.id];
  assert.equal(reward.won, true);
  assert.equal(reward.chipsDelta, 100);
  assert.equal(reward.refund, 0);
  const profile = await getProfile(server.url, player.token);
  assert.equal(profile.body.profile.chips, STARTING_CHIPS + 100 + reward.levelUpChips);
  assert.equal(profile.body.profile.daily.botPrizeAvailable, false, 'the Killer win took today’s prize');

  // The daily prize is shared: a Classic solo game later the same day pays nothing.
  const classicStart = waitForEvent<{ state: GameState }>(socket, 'game:start');
  const classic = await emitAck(socket, 'bots:start', { tierId: 'fremont', mode: 'classic' });
  assert.equal(classic.ok, true, JSON.stringify(classic));
  const classicState = (await classicStart).state;
  assert.equal(classicState.mode, 'classic');
  assert.equal(classicState.solo, true);
  assert.equal(classicState.soloPrize, 0);
  assert.equal((await emitAck(socket, 'game:forfeit')).ok, true);
});

test('a Killer game ends when every counter is home or removed and ranks by jumps after home counters', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'ludo-killer-end-'));
  const port = await freePort();
  // Slow auto-play so the two players can reconnect before the offline seat moves.
  const env = { DISCONNECT_GRACE_MS: '20000', BOT_PACE: '10' };
  let server = await startServer(env, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });

  const a = await createSession(server.url);
  const b = await createSession(server.url);
  let sa = await connectSocket(server.url, a.token);
  let sb = await connectSocket(server.url, b.token);
  const created = await emitAck<Ack & { room?: RoomState }>(sa, 'room:create', {
    tierId: 'fremont',
    mode: 'killer'
  });
  assert.equal(created.ok, true, JSON.stringify(created));
  const code = created.room!.code;
  assert.equal((await emitAck(sb, 'room:join', { code })).ok, true);
  const startA = waitForEvent<{ state: GameState }>(sa, 'game:start', undefined, 4000);
  const startB = waitForEvent<{ state: GameState }>(sb, 'game:start', undefined, 4000);
  const started = await emitAck(sa, 'room:start');
  assert.equal(started.ok, true, JSON.stringify(started));
  const [{ state }] = await Promise.all([startA, startB]);
  assert.equal(state.mode, 'killer');
  sa.disconnect();
  sb.disconnect();
  await server.stop();

  const db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const row = db.prepare('SELECT data FROM live_games WHERE id = ?').get(state.id) as
      | { data: string }
      | undefined;
    assert.ok(row, 'live Killer game snapshot should exist');
    const snap = JSON.parse(row.data);
    snap.humanIds = [a.profile.id, b.profile.id];
    const winner = snap.state.players.find(
      (entry: { id: string; isBot: boolean }) => entry.id === a.profile.id && !entry.isBot
    );
    const rival = snap.state.players.find(
      (entry: { id: string; isBot: boolean }) => entry.id === b.profile.id && !entry.isBot
    );
    assert.ok(winner && rival);
    winner.tokens = [56, 55, -2, -2];
    winner.captured = 1;
    rival.tokens = [56, 56, -2, -2];
    rival.captured = 0;
    snap.state.turnColor = winner.color;
    snap.state.phase = 'move';
    snap.state.dice = 1;
    snap.state.legalMoves = [
      {
        tokenIndex: 1,
        from: 55,
        to: 56,
        captures: [],
        finishes: true,
        entersBoard: false,
        entersLane: false
      }
    ];
    snap.state.consecutiveSixes = 0;
    snap.state.message = null;
    snap.state.winnerId = null;
    snap.seedReady = true;
    snap.offlineSince = [];
    db.prepare('UPDATE live_games SET data = ?, updated_at = ? WHERE id = ?').run(
      JSON.stringify(snap),
      Date.now(),
      state.id
    );
  } finally {
    db.close();
  }

  server = await startServer(env, { dataDir, port });
  sa = await connectSocket(server.url, a.token);
  sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });
  const resumedA = await emitAck<Ack & { state?: GameState }>(sa, 'game:resume');
  const resumedB = await emitAck<Ack & { state?: GameState }>(sb, 'game:resume');
  assert.equal(resumedA.ok, true, server.logs());
  assert.equal(resumedB.ok, true, server.logs());
  assert.equal(resumedA.state?.id, state.id, `${JSON.stringify({ resumedA, resumedB })}\n${server.logs()}`);
  await sleep(60);

  const endA = waitForEvent<GameEndPayload>(sa, 'game:end', undefined, 4000);
  const endB = waitForEvent<GameEndPayload>(sb, 'game:end', undefined, 4000);
  const moveAck = await emitAck(sa, 'game:move', { tokenIndex: 1 });
  assert.equal(moveAck.ok, true, JSON.stringify(moveAck));
  const [ended] = await Promise.all([endA, endB]);

  assert.equal(ended.state.phase, 'finished');
  assert.equal(ended.state.mode, 'killer');
  assert.equal(ended.state.winnerId, a.profile.id, 'the jump tie-break decides a home-count tie');
  assert.deepEqual(
    ended.standings.map((standing) => ({
      playerId: standing.playerId,
      placement: standing.placement,
      finished: standing.finished,
      jumps: standing.jumps,
      removed: standing.removed,
      won: standing.won
    })),
    [
      { playerId: a.profile.id, placement: 1, finished: 2, jumps: 1, removed: 2, won: true },
      { playerId: b.profile.id, placement: 2, finished: 2, jumps: 0, removed: 2, won: false }
    ]
  );
});
