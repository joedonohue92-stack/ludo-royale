import crypto from 'node:crypto';
import { lookup as lookupDns } from 'node:dns/promises';
import net from 'node:net';

/**
 * Small Web Push sender (RFC 8030 / RFC 8188 / RFC 8291 / RFC 8292) built on
 * Node's own crypto and fetch. No third-party push service account is needed:
 * each browser gives us its own push endpoint when the player turns
 * notifications on, and we post an encrypted payload straight to that endpoint.
 */

export interface PushSubscriptionKeys {
  p256dh: string;
  auth: string;
}

export interface PushTarget {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface VapidConfig {
  publicKey: string;
  privateKey: string;
  subject: string;
}

export interface WebPushPayload {
  title: string;
  body: string;
  /** Path opened when the notification is tapped. */
  url?: string;
  /** Notifications with the same tag replace each other on the device. */
  tag?: string;
}

export interface SendResult {
  ok: boolean;
  status: number;
  /** True when the push service says this subscription is gone and should be deleted. */
  expired: boolean;
}

const B64URL = /^[A-Za-z0-9_-]+$/;
const RECORD_SIZE = 4096;

/** Address ranges that a production push endpoint must never resolve to. */
const privateAddresses = new net.BlockList();
for (const [network, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4]
] as const) {
  privateAddresses.addSubnet(network, prefix, 'ipv4');
}
for (const [network, prefix] of [
  ['::', 128],
  ['::1', 128],
  ['fc00::', 7],
  ['fe80::', 10],
  ['ff00::', 8],
  ['2001:db8::', 32]
] as const) {
  privateAddresses.addSubnet(network, prefix, 'ipv6');
}

function isPublicAddress(address: string): boolean {
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(address);
  if (mapped) return !privateAddresses.check(mapped[1]!, 'ipv4');
  const family = net.isIP(address);
  if (family === 4) return !privateAddresses.check(address, 'ipv4');
  if (family === 6) return !privateAddresses.check(address, 'ipv6');
  return false;
}

/** A saved HTTPS push endpoint must resolve only to public addresses before we POST to it. */
async function resolvesToPublicPushHost(endpoint: string): Promise<boolean> {
  let parsed: URL;
  try {
    parsed = new URL(endpoint);
  } catch {
    return false;
  }
  // parsePushSubscription already requires HTTPS for saved endpoints. Plain HTTP
  // is used only by local tests that post to a loopback capture server.
  if (parsed.protocol !== 'https:') return true;
  const host = parsed.hostname.replace(/^\[|\]$/g, '').replace(/\.+$/, '');
  try {
    const rows = await lookupDns(host, { all: true, verbatim: true });
    return rows.length > 0 && rows.every((row) => isPublicAddress(row.address));
  } catch {
    return false;
  }
}

export function toBase64Url(value: Buffer): string {
  return value.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(value: string): Buffer {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (value.length % 4)) % 4);
  return Buffer.from(padded, 'base64');
}

function decodeKey(value: unknown, bytes: number): Buffer | null {
  if (typeof value !== 'string' || value.length > 512 || !B64URL.test(value)) return null;
  try {
    const buffer = fromBase64Url(value);
    return buffer.length === bytes ? buffer : null;
  } catch {
    return null;
  }
}

/** True when an endpoint host is local, private or otherwise not a public push service. */
function isPrivatePushHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '');
  if (!host) return true;
  // Any IP literal: browser push services use public DNS names, not raw addresses.
  if (net.isIP(host)) return true;
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal') || host.endsWith('.home.arpa')) {
    return true;
  }
  return !host.includes('.');
}

/** Checks the shape of a browser PushSubscription before it is saved. */
export function parsePushSubscription(
  input: unknown
): { endpoint: string; p256dh: string; auth: string } | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
  if (typeof raw.endpoint !== 'string' || raw.endpoint.length < 12 || raw.endpoint.length > 1024) return null;
  let parsed: URL;
  try {
    parsed = new URL(raw.endpoint);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' || !parsed.hostname) return null;
  if (parsed.username || parsed.password || isPrivatePushHost(parsed.hostname)) return null;
  const p256dh = decodeKey(raw.keys?.p256dh, 65);
  const auth = decodeKey(raw.keys?.auth, 16);
  if (!p256dh || p256dh[0] !== 0x04 || !auth) return null;
  return { endpoint: raw.endpoint, p256dh: raw.keys!.p256dh as string, auth: raw.keys!.auth as string };
}

/** Creates a fresh P-256 VAPID key pair as base64url strings. */
export function generateVapidKeys(): { publicKey: string; privateKey: string } {
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.generateKeys();
  return {
    publicKey: toBase64Url(ecdh.getPublicKey()),
    privateKey: toBase64Url(ecdh.getPrivateKey())
  };
}

/** True when a public/private VAPID pair is usable (public key is a 65-byte P-256 point). */
export function isValidVapidPair(publicKey: string, privateKey: string): boolean {
  const pub = decodeKey(publicKey, 65);
  const priv = decodeKey(privateKey, 32);
  if (!pub || pub[0] !== 0x04 || !priv) return false;
  try {
    vapidKeyObject(publicKey, privateKey);
    return true;
  } catch {
    return false;
  }
}

function vapidKeyObject(publicKey: string, privateKey: string): crypto.KeyObject {
  const pub = fromBase64Url(publicKey);
  if (pub.length !== 65 || pub[0] !== 0x04) throw new Error('Bad VAPID public key.');
  return crypto.createPrivateKey({
    key: {
      kty: 'EC',
      crv: 'P-256',
      x: toBase64Url(pub.subarray(1, 33)),
      y: toBase64Url(pub.subarray(33, 65)),
      d: privateKey
    },
    format: 'jwk'
  });
}

/** Builds the signed VAPID authorization header for one push endpoint. */
export function vapidAuthorizationHeader(
  endpoint: string,
  vapid: VapidConfig,
  now: number = Date.now()
): string {
  const audience = new URL(endpoint).origin;
  const header = toBase64Url(Buffer.from(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = toBase64Url(
    Buffer.from(
      JSON.stringify({
        aud: audience,
        exp: Math.floor(now / 1000) + 12 * 60 * 60,
        sub: vapid.subject
      })
    )
  );
  const signingInput = `${header}.${claims}`;
  const signature = crypto.sign('sha256', Buffer.from(signingInput), {
    key: vapidKeyObject(vapid.publicKey, vapid.privateKey),
    dsaEncoding: 'ieee-p1363'
  });
  return `vapid t=${signingInput}.${toBase64Url(signature)}, k=${vapid.publicKey}`;
}

/**
 * Encrypts one payload for a browser subscription using the aes128gcm content
 * encoding (RFC 8291). Returns the full request body for the push endpoint.
 */
export function encryptWebPushPayload(
  payload: Buffer | string,
  p256dh: string,
  auth: string
): Buffer {
  const uaPublic = fromBase64Url(p256dh);
  const authSecret = fromBase64Url(auth);
  if (uaPublic.length !== 65 || uaPublic[0] !== 0x04) throw new Error('Bad push public key.');
  if (authSecret.length !== 16) throw new Error('Bad push auth secret.');

  const ephemeral = crypto.createECDH('prime256v1');
  ephemeral.generateKeys();
  const asPublic = ephemeral.getPublicKey();
  const sharedSecret = ephemeral.computeSecret(uaPublic);

  // RFC 8291 section 3.3: key derivation for the content encryption key.
  const keyInfo = Buffer.concat([
    Buffer.from('WebPush: info\u0000', 'ascii'),
    uaPublic,
    asPublic
  ]);
  const ikm = Buffer.from(crypto.hkdfSync('sha256', sharedSecret, authSecret, keyInfo, 32));
  const salt = crypto.randomBytes(16);
  const cek = Buffer.from(
    crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\u0000', 'ascii'), 16)
  );
  const nonce = Buffer.from(
    crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\u0000', 'ascii'), 12)
  );

  // One final record: the payload followed by the 0x02 last-record delimiter.
  const plaintext = Buffer.concat([Buffer.isBuffer(payload) ? payload : Buffer.from(payload, 'utf8'), Buffer.from([0x02])]);
  const cipher = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();

  const header = Buffer.alloc(16 + 4 + 1 + asPublic.length);
  salt.copy(header, 0);
  header.writeUInt32BE(RECORD_SIZE, 16);
  header.writeUInt8(asPublic.length, 20);
  asPublic.copy(header, 21);

  return Buffer.concat([header, encrypted, tag]);
}

/** Sends one encrypted notification to one browser push endpoint. */
export async function sendWebPush(
  target: PushTarget,
  payload: WebPushPayload,
  vapid: VapidConfig,
  options: { ttlSeconds?: number; urgency?: 'very-low' | 'low' | 'normal' | 'high'; fetchImpl?: typeof fetch } = {}
): Promise<SendResult> {
  let body: Buffer;
  let authorization: string;
  try {
    body = encryptWebPushPayload(JSON.stringify(payload), target.p256dh, target.auth);
    authorization = vapidAuthorizationHeader(target.endpoint, vapid);
  } catch (error) {
    console.error('Could not build a push message.', error);
    return { ok: false, status: 0, expired: false };
  }
  if (!options.fetchImpl && !(await resolvesToPublicPushHost(target.endpoint))) {
    console.error('Push endpoint host is not public.');
    return { ok: false, status: 0, expired: false };
  }
  const doFetch = options.fetchImpl ?? fetch;
  try {
    const response = await doFetch(target.endpoint, {
      method: 'POST',
      headers: {
        Authorization: authorization,
        'Content-Encoding': 'aes128gcm',
        'Content-Type': 'application/octet-stream',
        TTL: String(options.ttlSeconds ?? 12 * 60 * 60),
        Urgency: options.urgency ?? 'normal'
      },
      body: new Uint8Array(body),
      // Push services answer directly; a redirect must not send the POST to another host.
      redirect: 'error',
      signal: AbortSignal.timeout(10_000)
    });
    const expired = response.status === 404 || response.status === 410;
    return { ok: response.status >= 200 && response.status < 300, status: response.status, expired };
  } catch (error) {
    console.error('Push send failed.', error instanceof Error ? error.message : error);
    return { ok: false, status: 0, expired: false };
  }
}
