import type { FairGameRecord } from './types';

/**
 * Provably fair dice, version 1.
 *
 * For roll N of a game:
 *   message = `${gameId}:${N}:${clientSeed}:${attempt}` (attempt starts at 0)
 *   digest  = HMAC-SHA256(key = bytes(serverSeed), message)
 *   number  = first 4 bytes of digest as a big-endian unsigned integer
 *   If number < 4,294,967,292, the die is (number mod 6) + 1.
 *   Otherwise increment attempt and try again, so every face is equally likely.
 *
 * The server publishes SHA-256(serverSeed) before roll 1, then reveals the
 * serverSeed when the game ends. No board state, player, turn or chip amount
 * is part of the calculation.
 */
export const FAIR_ALGORITHM = 'hmac-sha256-v1';
export const FAIR_REJECTION_LIMIT = 4294967292; // 6 * floor(2^32 / 6)

export interface FairVerifyResult {
  hashOk: boolean;
  ok: boolean;
  checked: number;
  mismatches: number[];
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function hexToBytes(hex: string): Uint8Array {
  if (!/^[0-9a-fA-F]+$/.test(hex) || hex.length % 2 !== 0) {
    throw new Error('Seed must be valid hexadecimal.');
  }
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

/** A fresh random client seed from the player's device. */
export function generateClientSeed(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

async function importServerKey(serverSeed: string): Promise<CryptoKey> {
  const parsed = hexToBytes(serverSeed);
  const keyBytes = new Uint8Array(parsed.length);
  keyBytes.set(parsed);
  return crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
}

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return bytesToHex(new Uint8Array(digest));
}

export async function fairDie(
  serverSeed: string,
  gameId: string,
  rollSeq: number,
  clientSeed: string
): Promise<number> {
  if (!gameId || !clientSeed) throw new Error('Game ID and client seed are required.');
  if (!Number.isInteger(rollSeq) || rollSeq < 1) throw new Error('Roll number must be 1 or higher.');
  const key = await importServerKey(serverSeed);
  const encoder = new TextEncoder();
  for (let attempt = 0; attempt < 128; attempt += 1) {
    const message = encoder.encode(`${gameId}:${rollSeq}:${clientSeed}:${attempt}`);
    const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, message));
    const value =
      ((signature[0] << 24) | (signature[1] << 16) | (signature[2] << 8) | signature[3]) >>> 0;
    if (value < FAIR_REJECTION_LIMIT) return (value % 6) + 1;
  }
  throw new Error('Could not derive a die from these seeds.');
}

/** Rebuilds every roll of a finished game and compares it with the record. */
export async function verifyFairGame(record: FairGameRecord): Promise<FairVerifyResult> {
  const hashOk = (await sha256Hex(record.serverSeed)) === record.serverSeedHash;
  const mismatches: number[] = [];
  for (let index = 0; index < record.rolls.length; index += 1) {
    const rolled = await fairDie(record.serverSeed, record.id, index + 1, record.clientSeed);
    if (rolled !== record.rolls[index]) mismatches.push(index + 1);
  }
  return {
    hashOk,
    ok: hashOk && mismatches.length === 0 && record.rolls.length > 0,
    checked: record.rolls.length,
    mismatches
  };
}
