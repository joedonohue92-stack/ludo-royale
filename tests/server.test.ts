import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { io, type Socket } from 'socket.io-client';
import type { Ack, GameEndPayload, GameState, RoomState } from '../shared/types';
import { CURRENCIES, PACK_PRICE_TIERS_USD, formatLocalPrice, localPrice } from '../shared/currency';
import { DAILY_WHEEL_SEGMENTS, STARTING_CHIPS } from '../shared/catalog';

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
        stats: { games: number };
        friends: { playerId: string; name: string }[];
        friendRequests: { playerId: string; name: string }[];
        sentFriendRequests: { playerId: string; name: string }[];
        blocked: unknown[];
        suspendedUntil: number | null;
        suspensionReason: string | null;
        hasRecoveryCode: boolean;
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

  // Three spins cost $1.99, add no chips and do not open the Vault.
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

  // The chip advert space is separate: 100 chips a claim, three claims a day, and an ad credit is needed.
  const statusRes = await fetch(`${server.url}/api/ads/status`, { headers: { 'x-session-token': player.token } });
  const status = (await statusRes.json()) as {
    reward: number;
    remainingToday: number;
    limit: number;
    claimedToday: number;
    credits: number;
  };
  assert.equal(status.reward, 100);
  assert.equal(status.remainingToday, 0);
  assert.equal(status.limit, 3);
  assert.equal(status.claimedToday, 0);
  assert.equal(status.credits, 0);
  const chipStart = await post('/api/ads/start', { purpose: 'chips' });
  assert.equal(chipStart.status, 429);
  assert.equal(((await chipStart.json()) as { code: string }).code, 'ad_credit_required');
});

test('chip adverts need an ad credit from a finished paid game and stop at three claims a day', async (t) => {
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

  // A fresh profile has no ad credit and cannot start chip adverts.
  let p = await fetchProfile();
  assert.equal(p.daily.adCredits, 0);
  assert.equal(p.daily.adChipAvailable, false);
  const refused = await post('/api/ads/start', { purpose: 'chips' });
  assert.equal(refused.status, 429);
  assert.equal(((await refused.json()) as { code: string }).code, 'ad_credit_required');

  // Start a paid Flamingo game against bots, then put the player one step from home.
  let socket = await connectSocket(server.url, player.token);
  const startPromise = waitForEvent<{ state: GameState }>(socket, 'game:start');
  const started = await emitAck(socket, 'bots:start', { tierId: 'fremont' });
  assert.equal(started.ok, true, JSON.stringify(started));
  const { state } = await startPromise;
  assert.equal(state.private, false);
  socket.disconnect();
  await server.stop();

  const db = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const row = db.prepare('SELECT data FROM live_games WHERE id = ?').get(state.id) as
      | { data: string }
      | undefined;
    assert.ok(row, 'live game snapshot should exist');
    const snap = JSON.parse(row.data);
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

  // The finished paid game pays one ad credit. The first win reaches level 2 (+50 chips).
  assert.equal(ended.rewards[player.profile.id].levelUpChips, 50);
  p = await fetchProfile();
  assert.equal(p.chips, STARTING_CHIPS - 100 + 100 + 50);
  assert.equal(p.daily.adCredits, 1);
  assert.equal(p.daily.adClaimsToday, 0);
  assert.equal(p.daily.adChipAvailable, true);

  // One claim uses the credit and pays 100 chips: two ads, 20 ms each in this test.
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
  assert.equal(session.claimedToday, 0);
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
  assert.equal(doneBody.claimedToday, 1);
  assert.equal(doneBody.credits, 0);
  assert.equal(doneBody.profile.chips, STARTING_CHIPS + 50 + 100);
  assert.equal(doneBody.profile.daily.adCredits, 0);
  assert.equal(doneBody.profile.daily.adClaimsToday, 1);
  assert.equal(doneBody.profile.daily.adChipAvailable, false);

  // No credit is left, so the next claim waits for another finished paid game.
  const noCredit = await post('/api/ads/start', { purpose: 'chips' });
  assert.equal(noCredit.status, 429);
  assert.equal(((await noCredit.json()) as { code: string }).code, 'ad_credit_required');

  // Set three credits directly to test the daily claim limit without three more games.
  await server.stop();
  const db2 = new DatabaseSync(path.join(dataDir, 'ludo.sqlite'));
  try {
    const row = db2.prepare('SELECT data FROM profiles WHERE id = ?').get(player.profile.id) as { data: string };
    const data = JSON.parse(row.data);
    data.daily.adCreditDay = new Date().toISOString().slice(0, 10);
    data.daily.adCredits = 3;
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
  let expectedChips = STARTING_CHIPS + 50 + 100;
  const second = await claimChipAd();
  expectedChips += 100;
  assert.equal(second.claimedToday, 2);
  assert.equal(second.credits, 2);
  assert.equal(second.remainingToday, 1);
  assert.equal(second.profile.chips, expectedChips);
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

test('quick match waits for a second real player before a 20 to 30 second bot-fill window', async (t) => {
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

  // One player waits with no clock and no bots.
  const first = await emitAck<Ack & { players?: number; fillAt?: number | null; fillMs?: number }>(
    sa,
    'queue:join',
    { tierId: 'fremont' }
  );
  assert.equal(first.ok, true, JSON.stringify(first));
  assert.equal(first.players, 1);
  assert.equal(first.fillAt, null);
  assert.equal(first.fillMs, 0);

  // A second real player starts the 20 to 30 second window for everyone.
  const firstUpdatePromise = waitForEvent<{ tierId: string; players: number; fillAt: number | null }>(
    sa,
    'queue:update',
    (payload) => payload.players === 2 && typeof payload.fillAt === 'number'
  );
  const beforeB = Date.now();
  const second = await emitAck<Ack & { players?: number; fillAt?: number | null; fillMs?: number }>(
    sb,
    'queue:join',
    { tierId: 'fremont' }
  );
  const afterB = Date.now();
  assert.equal(second.ok, true, JSON.stringify(second));
  assert.equal(second.players, 2);
  assert.ok(second.fillAt! >= beforeB + 20000, 'second join starts a wait of at least 20 seconds');
  assert.ok(second.fillAt! <= afterB + 30000, 'second join starts a wait of at most 30 seconds');
  const firstUpdate = await firstUpdatePromise;
  assert.equal(firstUpdate.fillAt, second.fillAt);

  // If the other player backs out, the last player waits with no clock again.
  const alonePromise = waitForEvent<{ players: number; fillAt: number | null }>(
    sa,
    'queue:update',
    (payload) => payload.players === 1 && payload.fillAt === null
  );
  await emitAck(sb, 'queue:leave');
  await alonePromise;
  await emitAck(sa, 'queue:leave');
});

test('quick match never starts with one human, and fills bots only with two humans', async (t) => {
  const server = await startServer({ QUICK_FILL_MIN_MS: '200', QUICK_FILL_MAX_MS: '200' });
  t.after(() => server.stop());
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const sa = await connectSocket(server.url, a.token);
  const sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });

  // One player in Quick Match is never matched with bots.
  let soloStarts = 0;
  const onSoloStart = () => {
    soloStarts += 1;
  };
  sa.on('game:start', onSoloStart);
  const solo = await emitAck<Ack & { players?: number; fillAt?: number | null }>(sa, 'queue:join', {
    tierId: 'fremont'
  });
  assert.equal(solo.ok, true, JSON.stringify(solo));
  assert.equal(solo.players, 1);
  assert.equal(solo.fillAt, null);
  await sleep(600);
  assert.equal(soloStarts, 0, 'a solo searcher must not get a bot game');
  assert.equal((await getProfile(server.url, a.token)).body.profile.chips, STARTING_CHIPS);
  sa.off('game:start', onSoloStart);

  // When a second human joins, bots fill the spare seats after the window.
  const startA = waitForEvent<{ state: GameState }>(sa, 'game:start', undefined, 4000);
  const startB = waitForEvent<{ state: GameState }>(sb, 'game:start', undefined, 4000);
  const second = await emitAck<Ack & { players?: number; fillAt?: number | null }>(sb, 'queue:join', {
    tierId: 'fremont'
  });
  assert.equal(second.ok, true, JSON.stringify(second));
  assert.equal(second.players, 2);
  const [{ state: stateA }, { state: stateB }] = await Promise.all([startA, startB]);
  assert.equal(stateA.id, stateB.id);
  assert.equal(stateA.quick, true);
  assert.equal(stateA.players.filter((p) => !p.isBot).length, 2);
  assert.equal(stateA.players.length, 4);
  assert.equal(stateA.entry, 100);
  assert.equal(stateA.pot, 200); // Human entries only; bots never add chips.
  const [profileA, profileB] = await Promise.all([
    getProfile(server.url, a.token),
    getProfile(server.url, b.token)
  ]);
  assert.equal(profileA.body.profile.chips, STARTING_CHIPS - 100);
  assert.equal(profileB.body.profile.chips, STARTING_CHIPS - 100);
});

test('friend requests wait for an answer and only an accept links both players', async (t) => {
  const server = await startServer({ QUICK_FILL_MIN_MS: '200', QUICK_FILL_MAX_MS: '200' });
  t.after(() => server.stop());
  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const sa = await connectSocket(server.url, a.token);
  const sb = await connectSocket(server.url, b.token);
  t.after(() => {
    sa.disconnect();
    sb.disconnect();
  });

  const startA = waitForEvent<{ state: GameState }>(sa, 'game:start', undefined, 4000);
  const startB = waitForEvent<{ state: GameState }>(sb, 'game:start', undefined, 4000);
  await emitAck(sa, 'queue:join', { tierId: 'fremont' });
  await emitAck(sb, 'queue:join', { tierId: 'fremont' });
  await Promise.all([startA, startB]);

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

test('timeouts remove the player, settle one loss, keep the entry and send a notice', async (t) => {
  const server = await startServer({ TURN_WAIT_MS: '260', NO_MOVES_WAIT_MS: '20', SEED_WAIT_MS: '20' });
  t.after(() => server.stop());
  const player = await createSession(server.url);
  const socket = await connectSocket(server.url, player.token);
  t.after(() => socket.disconnect());

  const startPromise = waitForEvent<{ state: GameState }>(socket, 'game:start');
  const removedPromise = waitForEvent<{ reason: string; message: string }>(socket, 'game:removed', undefined, 12_000);
  const started = await emitAck(socket, 'bots:start', { tierId: 'fremont' });
  assert.equal(started.ok, true, JSON.stringify(started));
  const { state } = await startPromise;

  // A move is rejected while the dice have not been rolled.
  const badMove = await emitAck(socket, 'game:move', { tokenIndex: 0 });
  assert.equal(badMove.ok, false);
  assert.match(badMove.error ?? '', /No move is open/i);

  const removed = await removedPromise;
  assert.equal(removed.reason, 'timeouts');
  assert.match(removed.message, /timed out/i);

  const profile = await getProfile(server.url, player.token);
  assert.equal(profile.body.profile.chips, STARTING_CHIPS - 100);
  assert.ok(profile.body.profile.stats.games >= 1);
  const fairness = (await (
    await fetch(`${server.url}/api/fairness`, { headers: { 'x-session-token': player.token } })
  ).json()) as { games: { id: string; won: boolean }[] };
  assert.ok(fairness.games.some((game) => game.id === state.id && game.won === false));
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

  // Entry was taken.
  const before = await getProfile(server.url, player.token);
  assert.equal(before.body.profile.chips, STARTING_CHIPS - 100);

  const bad = await emitAck(socket, 'game:emoji', { emojiId: 'not-an-emoji' });
  assert.equal(bad.ok, false);
  assert.match(bad.error ?? '', /not available/i);
  assert.equal((await getProfile(server.url, player.token)).body.profile.chips, STARTING_CHIPS - 100);

  const noTarget = await emitAck(socket, 'game:emoji', { emojiId: 'laugh' });
  assert.equal(noTarget.ok, false);
  assert.match(noTarget.error ?? '', /pick another player/i);
  assert.equal((await getProfile(server.url, player.token)).body.profile.chips, STARTING_CHIPS - 100);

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
  assert.equal((await getProfile(server.url, player.token)).body.profile.chips, STARTING_CHIPS - 105);

  // The shared chat rate limit also covers emojis.
  const tooFast = await emitAck(socket, 'game:emoji', { emojiId: 'jackpot', targetId: opponent.id });
  assert.equal(tooFast.ok, false);
  assert.match(tooFast.error ?? '', /one message at a time/i);

  await sleep(700);
  const costly = await emitAck(socket, 'game:emoji', { emojiId: 'jackpot', targetId: opponent.id });
  assert.equal(costly.ok, true, JSON.stringify(costly));
  assert.equal((await getProfile(server.url, player.token)).body.profile.chips, STARTING_CHIPS - 115);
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

  // Google sign-in is off without keys.
  const config = (await (await fetch(`${server.url}/api/config`)).json()) as { googleAuth: boolean };
  assert.equal(config.googleAuth, false);
  const googleStart = await fetch(`${server.url}/api/auth/google/start`, {
    method: 'POST',
    headers: { 'x-session-token': guest.token }
  });
  assert.equal(googleStart.status, 503);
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
  assert.equal(profile.body.profile.chips, STARTING_CHIPS - 100);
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
  const env = {
    QUICK_FILL_MIN_MS: '200',
    QUICK_FILL_MAX_MS: '200',
    DISCONNECT_GRACE_MS: '20000',
    TURN_WAIT_MS: '500'
  };
  let server = await startServer(env, { dataDir, port });
  t.after(async () => {
    await server.stop();
    await rm(dataDir, { recursive: true, force: true }).catch(() => undefined);
  });

  const a = await createSession(server.url);
  const b = await createSession(server.url);
  const c = await createSession(server.url);
  let sa = await connectSocket(server.url, a.token);
  let sb = await connectSocket(server.url, b.token);
  let sc = await connectSocket(server.url, c.token);

  // Three humans at one paid table: entry 100 each, pot 300.
  const starts = [sa, sb, sc].map((socket) => waitForEvent<{ state: GameState }>(socket, 'game:start', undefined, 5000));
  for (const socket of [sa, sb, sc]) {
    const joined = await emitAck<Ack & { players?: number }>(socket, 'queue:join', { tierId: 'fremont' });
    assert.equal(joined.ok, true, JSON.stringify(joined));
  }
  const [{ state: stateA }, { state: stateB }] = await Promise.all(starts);
  assert.equal(stateA.id, stateB.id);
  assert.equal(stateA.players.filter((p) => !p.isBot).length, 3);
  assert.equal(stateA.pot, 300);
  sa.disconnect();
  sb.disconnect();
  sc.disconnect();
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

  // A finishes: first place is set, but the game must not end while B can still take second place.
  const moveA = await emitAck(sa, 'game:move', { tokenIndex: 3 });
  assert.equal(moveA.ok, true, JSON.stringify(moveA));
  await sleep(500);
  assert.equal(box.ended, null, 'the game must play on for second place');
  const afterFirst = latest as GameState | null;
  assert.ok(afterFirst, 'the table should send state after the first finish');
  assert.equal(afterFirst!.winnerId, a.profile.id);
  assert.notEqual(afterFirst!.phase, 'finished');

  // B rolls and moves until the last tokens are home (second place).
  const seatB = resumeB.state!.players.find((p) => p.id === b.profile.id)!;
  let actedKey = '';
  const started = Date.now();
  while (!box.ended && Date.now() - started < 20000) {
    const now = latest;
    if (now && now.turnColor === seatB.color && now.phase !== 'finished') {
      if (now.phase === 'roll') {
        const key = `roll:${now.rollSeq}`;
        if (actedKey !== key) {
          actedKey = key;
          await emitAck(sb, 'game:roll').catch(() => undefined);
        }
      } else if (now.phase === 'move' && now.dice !== null) {
        const key = `move:${now.rollSeq}`;
        if (actedKey !== key) {
          actedKey = key;
          const pick = now.legalMoves.find((m) => m.finishes) ?? now.legalMoves[0];
          if (pick) await emitAck(sb, 'game:move', { tokenIndex: pick.tokenIndex }).catch(() => undefined);
        }
      }
    }
    await sleep(25);
  }
  assert.ok(box.ended, `the game should end when second place is decided\n${server.logs()}`);
  const payload = box.ended!;
  assert.equal(payload.state.phase, 'finished');
  assert.equal(payload.state.winnerId, a.profile.id);
  assert.equal(payload.standings[0].playerId, a.profile.id);
  assert.equal(payload.standings[0].placement, 1);
  assert.equal(payload.standings[1].playerId, b.profile.id);
  assert.equal(payload.standings[1].placement, 2);

  // Pot 300: second place gets the 100 entry back, the winner takes the other 200, third loses the entry.
  assert.equal(payload.rewards[a.profile.id].won, true);
  assert.equal(payload.rewards[a.profile.id].chipsDelta, 100);
  assert.equal(payload.rewards[a.profile.id].refund, 0);
  assert.equal(payload.rewards[b.profile.id].won, false);
  assert.equal(payload.rewards[b.profile.id].placement, 2);
  assert.equal(payload.rewards[b.profile.id].refund, 100);
  assert.equal(payload.rewards[b.profile.id].chipsDelta, 0);
  assert.equal(payload.rewards[c.profile.id].refund, 0);
  assert.equal(payload.rewards[c.profile.id].chipsDelta, -100);
  assert.ok(payload.rewards[c.profile.id].placement >= 3);
  const [pa, pb, pc] = await Promise.all([
    getProfile(server.url, a.token),
    getProfile(server.url, b.token),
    getProfile(server.url, c.token)
  ]);
  assert.equal(pa.body.profile.chips, STARTING_CHIPS + payload.rewards[a.profile.id].chipsDelta + payload.rewards[a.profile.id].levelUpChips);
  assert.equal(pb.body.profile.chips, STARTING_CHIPS + payload.rewards[b.profile.id].chipsDelta + payload.rewards[b.profile.id].levelUpChips);
  assert.equal(pc.body.profile.chips, STARTING_CHIPS + payload.rewards[c.profile.id].chipsDelta + payload.rewards[c.profile.id].levelUpChips);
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
