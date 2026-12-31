import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import {
  fromBase64Url,
  generateVapidKeys,
  isValidVapidPair,
  parsePushSubscription,
  sendWebPush,
  toBase64Url,
  vapidAuthorizationHeader,
  type VapidConfig
} from '../server/push';
import { PUSH_LANGUAGES, isPushLanguage, pushLanguage, pushMessage } from '../shared/pushText';

/** A fake browser subscription: the browser keeps the private key and auth secret. */
function fakeBrowser(endpoint: string) {
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.generateKeys();
  const auth = crypto.randomBytes(16);
  return {
    target: {
      endpoint,
      p256dh: toBase64Url(ecdh.getPublicKey()),
      auth: toBase64Url(auth)
    },
    ecdh,
    auth
  };
}

/** Decrypts an aes128gcm request body as a browser would (RFC 8291 + RFC 8188). */
function decryptBody(body: Buffer, browser: ReturnType<typeof fakeBrowser>): string {
  const salt = body.subarray(0, 16);
  assert.equal(body.readUInt32BE(16), 4096, 'record size');
  const keyIdLength = body.readUInt8(20);
  assert.equal(keyIdLength, 65, 'server ephemeral public key');
  const asPublic = body.subarray(21, 21 + keyIdLength);
  const ciphertext = body.subarray(21 + keyIdLength);
  const uaPublic = fromBase64Url(browser.target.p256dh);
  const sharedSecret = browser.ecdh.computeSecret(asPublic);
  const keyInfo = Buffer.concat([Buffer.from('WebPush: info\u0000', 'ascii'), uaPublic, asPublic]);
  const ikm = Buffer.from(crypto.hkdfSync('sha256', sharedSecret, browser.auth, keyInfo, 32));
  const cek = Buffer.from(
    crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\u0000', 'ascii'), 16)
  );
  const nonce = Buffer.from(
    crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\u0000', 'ascii'), 12)
  );
  const tag = ciphertext.subarray(ciphertext.length - 16);
  const data = ciphertext.subarray(0, ciphertext.length - 16);
  const decipher = crypto.createDecipheriv('aes-128-gcm', cek, nonce);
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([decipher.update(data), decipher.final()]);
  assert.equal(plaintext[plaintext.length - 1], 0x02, 'last-record delimiter');
  return plaintext.subarray(0, plaintext.length - 1).toString('utf8');
}

test('push subscriptions are validated strictly', () => {
  const browser = fakeBrowser('https://push.example/send/abc123');
  const good = parsePushSubscription({ endpoint: browser.target.endpoint, keys: browser.target });
  assert.deepEqual(good, browser.target);
  assert.equal(parsePushSubscription(null), null);
  assert.equal(parsePushSubscription({ endpoint: 'http://push.example/send/abc', keys: browser.target }), null);
  assert.equal(parsePushSubscription({ endpoint: 'not a url', keys: browser.target }), null);
  assert.equal(parsePushSubscription({ endpoint: 'https://push.example/x', keys: { ...browser.target, p256dh: 'abc' } }), null);
  assert.equal(parsePushSubscription({ endpoint: 'https://push.example/x', keys: { ...browser.target, auth: 'not+base64url!' } }), null);
  assert.equal(parsePushSubscription({ endpoint: 'https://push.example/x' }), null);
  // A 65-byte key that does not start with 0x04 is not an uncompressed P-256 point.
  const badPoint = Buffer.concat([Buffer.from([0x05]), crypto.randomBytes(64)]).toString('base64url');
  assert.equal(parsePushSubscription({ endpoint: 'https://push.example/x', keys: { ...browser.target, p256dh: badPoint } }), null);

  // Raw IP addresses and local or private names are refused, so a saved subscription
  // cannot aim the server's push sender at its own network.
  for (const blocked of [
    'https://127.0.0.1/send/abc',
    'https://[::1]/send/abc',
    'https://10.0.0.8/send/abc',
    'https://192.168.1.5/send/abc',
    'https://169.254.169.254/latest/meta-data',
    'https://localhost/send/abc',
    'https://push.local/send/abc',
    'https://service.internal/send/abc',
    'https://intranet/send/abc'
  ]) {
    assert.equal(
      parsePushSubscription({ endpoint: blocked, keys: browser.target }),
      null,
      `${blocked} must be refused`
    );
  }
});

test('VAPID keys sign an ES256 token that verifies with the public key', () => {
  const keys = generateVapidKeys();
  assert.equal(isValidVapidPair(keys.publicKey, keys.privateKey), true);
  const other = generateVapidKeys();
  assert.equal(isValidVapidPair(keys.publicKey, other.privateKey), false);
  assert.equal(isValidVapidPair('nope', 'nope'), false);

  const vapid: VapidConfig = { ...keys, subject: 'mailto:hello@ludo.example' };
  const now = Date.UTC(2026, 11, 26, 12, 0, 0);
  const header = vapidAuthorizationHeader('https://fcm.googleapis.com/fcm/send/abc', vapid, now);
  const match = /^vapid t=([^,]+), k=(.+)$/.exec(header);
  assert.ok(match, header);
  assert.equal(match![2], keys.publicKey);
  const [jwtHeader, claims, signature] = match![1].split('.');
  assert.deepEqual(JSON.parse(fromBase64Url(jwtHeader).toString('utf8')), { typ: 'JWT', alg: 'ES256' });
  const body = JSON.parse(fromBase64Url(claims).toString('utf8'));
  assert.equal(body.aud, 'https://fcm.googleapis.com');
  assert.equal(body.sub, 'mailto:hello@ludo.example');
  assert.equal(body.exp, Math.floor(now / 1000) + 12 * 60 * 60);

  const publicKey = fromBase64Url(keys.publicKey);
  const keyObject = crypto.createPublicKey({
    key: {
      kty: 'EC',
      crv: 'P-256',
      x: toBase64Url(publicKey.subarray(1, 33)),
      y: toBase64Url(publicKey.subarray(33, 65))
    },
    format: 'jwk'
  });
  const ok = crypto.verify(
    'sha256',
    Buffer.from(`${jwtHeader}.${claims}`),
    { key: keyObject, dsaEncoding: 'ieee-p1363' },
    fromBase64Url(signature)
  );
  assert.equal(ok, true, 'the JWT signature must verify with the VAPID public key');
});

test('sendWebPush encrypts the payload (RFC 8291) and posts it to the push endpoint', async (t) => {
  let receivedHeaders: http.IncomingHttpHeaders = {};
  let receivedBody: Buffer = Buffer.alloc(0);
  const listener = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      receivedHeaders = req.headers;
      receivedBody = Buffer.concat(chunks);
      res.writeHead(201, { 'Content-Type': 'text/plain' });
      res.end('ok');
    });
  });
  await new Promise<void>((resolve) => listener.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise<void>((resolve) => listener.close(() => resolve())));
  const port = (listener.address() as AddressInfo).port;

  const browser = fakeBrowser(`http://127.0.0.1:${port}/push/abc`);
  const vapid: VapidConfig = { ...generateVapidKeys(), subject: 'mailto:hello@ludo.example' };
  const payload = { title: 'Your turn', body: 'Your table is waiting.', url: '/', tag: 'turn:abc' };

  const result = await sendWebPush(browser.target, payload, vapid);
  assert.deepEqual(result, { ok: true, status: 201, expired: false });
  assert.match(String(receivedHeaders.authorization), /^vapid t=[^,]+, k=/);
  assert.equal(receivedHeaders['content-encoding'], 'aes128gcm');
  assert.equal(receivedHeaders['content-type'], 'application/octet-stream');
  assert.equal(receivedHeaders.ttl, String(12 * 60 * 60));
  assert.equal(receivedHeaders.urgency, 'normal');

  const plaintext = decryptBody(receivedBody, browser);
  assert.deepEqual(JSON.parse(plaintext), payload);

  // An expired subscription is reported so the server can delete it.
  const expired = await sendWebPush(browser.target, payload, vapid, {
    fetchImpl: async () => new Response(null, { status: 410 })
  });
  assert.deepEqual(expired, { ok: false, status: 410, expired: true });
  const missing = await sendWebPush(browser.target, payload, vapid, {
    fetchImpl: async () => new Response(null, { status: 404 })
  });
  assert.equal(missing.expired, true);

  // A broken subscription or network error never throws.
  const badKeys = await sendWebPush(
    { endpoint: browser.target.endpoint, p256dh: 'bad', auth: browser.target.auth },
    payload,
    vapid
  );
  assert.deepEqual(badKeys, { ok: false, status: 0, expired: false });
  const failed = await sendWebPush(browser.target, payload, vapid, {
    fetchImpl: async () => {
      throw new Error('network down');
    }
  });
  assert.deepEqual(failed, { ok: false, status: 0, expired: false });

  // A saved HTTPS endpoint that resolves to a local address is never contacted.
  const privateHost = fakeBrowser('https://localhost/push/abc');
  const blocked = await sendWebPush(privateHost.target, payload, vapid);
  assert.deepEqual(blocked, { ok: false, status: 0, expired: false });
});

test('push text is translated into every app language and keeps the player name', () => {
  const kinds = ['turn', 'friend-online', 'friend-request', 'friend-accepted', 'test', 'daily-bonus'] as const;
  const named = new Set(['friend-online', 'friend-request', 'friend-accepted']);
  assert.deepEqual(
    [...PUSH_LANGUAGES],
    ['en', 'es', 'fr', 'pt', 'hi', 'bn', 'mr', 'te', 'ta', 'gu', 'kn', 'ml', 'pa']
  );
  for (const kind of kinds) {
    const english = pushMessage('en', kind, { name: 'Maya' });
    assert.ok(english.length > 0);
    for (const lang of PUSH_LANGUAGES) {
      const text = pushMessage(lang, kind, { name: 'Maya' });
      assert.ok(text.length > 0, `${lang} ${kind} is set`);
      if (named.has(kind)) {
        assert.ok(text.includes('Maya'), `${lang} ${kind} keeps the player name`);
        assert.equal(text.includes('{name}'), false, `${lang} ${kind} fills the name`);
      }
      if (lang !== 'en') assert.notEqual(text, english, `${lang} ${kind} is translated`);
    }
  }
  assert.equal(
    pushMessage('fr', 'daily-bonus'),
    'Votre bonus quotidien vous attend encore. Récupérez-le avant la remise à zéro du jour.'
  );
  assert.equal(pushMessage('en', 'friend-online', { name: 'Maya' }), 'Maya is online. Tap to play a game.');
  // A missing or unknown language uses English.
  assert.equal(pushLanguage(null), 'en');
  assert.equal(pushLanguage('de'), 'en');
  assert.equal(pushLanguage('pa'), 'pa');
  assert.equal(isPushLanguage('ml'), true);
  assert.equal(isPushLanguage(42), false);
});
