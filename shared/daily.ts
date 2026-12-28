import { AD_DAILY_LIMIT, DAILY_LOGIN_REWARDS, DAILY_WHEEL_SEGMENTS } from './catalog';
import type { DailyReward, DailyStatus } from './types';

export const DAILY_CYCLE_DAYS = 14;
export const DAY_MS = 24 * 60 * 60 * 1000;
/** Local hour (0–23) from which the daily bonus reminder may go out. */
export const DAILY_REMINDER_HOUR = 20;

/** Internal saved progress for the daily wheel and login streak. */
export interface DailyRecord {
  streak: number;
  lastClaimDate: string | null;
  lastWheelDate: string | null;
  spins: number;
  lastWheelPrize: number | null;
  /** Paid Mega Wheel spins still to use. */
  megaSpins?: number;
  /** Chips won on the most recent Mega Wheel spin. */
  lastMegaWheelPrize?: number | null;
  /** Account-only switch, set by hand: daily and Mega spins never run out. */
  unlimitedSpins?: boolean;
  /** Extra daily spins earned from adverts that are still to use today. */
  bonusSpins?: number;
  /** UTC day key when bonusSpins were earned. Older bonus spins do not carry over. */
  bonusSpinDay?: string | null;
  /** UTC day key when the player last earned an extra daily spin from adverts. */
  adSpinDay?: string | null;
  /** UTC day key of chip-ad claims. */
  adDay?: string | null;
  /** Chip-ad claims used on adDay. */
  adCount?: number;
  /** UTC day key when ad credits were earned. */
  adCreditDay?: string | null;
  /** Ad credits ready: one per finished paid game, up to two a day (for the second and third claims). */
  adCredits?: number;
  /** UTC day key of the last solo bot prize win. The first win of each day pays chips. */
  botWinDay?: string | null;
  /** Local day key (player's time zone) when the daily bonus reminder was sent. */
  reminderDay?: string | null;
}

export function freshDailyRecord(): DailyRecord {
  return {
    streak: 0,
    lastClaimDate: null,
    lastWheelDate: null,
    spins: 0,
    lastWheelPrize: null,
    megaSpins: 0,
    lastMegaWheelPrize: null,
    bonusSpins: 0,
    bonusSpinDay: null,
    adSpinDay: null,
    adDay: null,
    adCount: 0,
    adCreditDay: null,
    adCredits: 0,
    botWinDay: null,
    reminderDay: null
  };
}

/** True while today's solo bot prize is open. The first win of the day pays it. */
export function botPrizeAvailable(record: DailyRecord, now: number = Date.now()): boolean {
  return record.botWinDay !== utcDayKey(now);
}

/**
 * Saves today's solo bot prize win. Returns false when today's prize was
 * already paid, so solo wins pay once per UTC day.
 */
export function grantBotPrize(record: DailyRecord, now: number = Date.now()): boolean {
  if (!botPrizeAvailable(record, now)) return false;
  record.botWinDay = utcDayKey(now);
  return true;
}

/** Chip-ad claims used today. */
export function adClaimsToday(record: DailyRecord, now: number = Date.now()): number {
  return record.adDay === utcDayKey(now) ? Math.max(0, record.adCount || 0) : 0;
}

/** Ad credits ready today. Credits do not carry over to the next day. */
export function adCreditsToday(record: DailyRecord, now: number = Date.now()): number {
  return record.adCreditDay === utcDayKey(now) ? Math.max(0, record.adCredits || 0) : 0;
}

/** Adds one ad credit for a finished paid game. The day total stops at two (claims two and three). */
export function grantAdCredit(record: DailyRecord, now: number = Date.now()): number {
  const today = utcDayKey(now);
  const held = adCreditsToday(record, now);
  record.adCreditDay = today;
  record.adCredits = Math.min(AD_DAILY_LIMIT - 1, held + 1);
  return record.adCredits;
}

/** Uses one ad credit for a finished chip-ad break. Returns false when no credit is ready. */
export function consumeAdCredit(record: DailyRecord, now: number = Date.now()): boolean {
  const held = adCreditsToday(record, now);
  if (held <= 0) return false;
  record.adCreditDay = utcDayKey(now);
  record.adCredits = held - 1;
  return true;
}

/** Calendar day key in UTC, e.g. "2026-12-24". Daily resets use UTC midnight. */
export function utcDayKey(ts: number = Date.now()): string {
  return new Date(ts).toISOString().slice(0, 10);
}

export function shiftDayKey(dayKey: string, deltaDays: number): string {
  const [year, month, day] = dayKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + deltaDays)).toISOString().slice(0, 10);
}

export function nextUtcResetAt(now: number = Date.now()): number {
  const date = new Date(now);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1, 0, 0, 0, 0);
}

const timeFormatters = new Map<string, Intl.DateTimeFormat>();

function timeFormatter(timeZone: string): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23'
  });
}

/** True when value is a time zone name this runtime knows (for example "Europe/London"). */
export function isValidTimeZone(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0 || value.length > 64) return false;
  try {
    timeFormatter(value);
    return true;
  } catch {
    return false;
  }
}

/** Calendar day key and hour (0–23) at ts in a time zone. Missing or unknown zones use UTC. */
export function localTimeParts(
  ts: number,
  timeZone?: string | null
): { dayKey: string; hour: number } {
  const zone = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  let formatter = timeFormatters.get(zone);
  if (!formatter) {
    formatter = timeFormatter(zone);
    timeFormatters.set(zone, formatter);
  }
  let year = 0;
  let month = 0;
  let day = 0;
  let hour = 0;
  for (const part of formatter.formatToParts(new Date(ts))) {
    if (part.type === 'year') year = Number(part.value);
    else if (part.type === 'month') month = Number(part.value);
    else if (part.type === 'day') day = Number(part.value);
    else if (part.type === 'hour') hour = Number(part.value) % 24;
  }
  return {
    dayKey: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    hour
  };
}

/**
 * True when the daily bonus reminder should go out now: the player claimed on
 * an earlier UTC day, today's bonus is still unclaimed, it is 20:00 or later
 * in the player's time zone, and this local day has no reminder yet.
 */
export function dailyBonusReminderDue(
  record: DailyRecord,
  timeZone?: string | null,
  now: number = Date.now()
): boolean {
  if (!record.lastClaimDate || record.lastClaimDate >= utcDayKey(now)) return false;
  const local = localTimeParts(now, timeZone);
  if (local.hour < DAILY_REMINDER_HOUR) return false;
  return record.reminderDay !== local.dayKey;
}

/** Saves that this local day's reminder is done, so it is not sent again. */
export function markDailyReminderSent(
  record: DailyRecord,
  timeZone?: string | null,
  now: number = Date.now()
): void {
  record.reminderDay = localTimeParts(now, timeZone).dayKey;
}

export function computeDailyStatus(record: DailyRecord, now: number = Date.now()): DailyStatus {
  const today = utcDayKey(now);
  const yesterday = shiftDayKey(today, -1);
  const claimedToday = record.lastClaimDate === today;
  const claimedYesterday = record.lastClaimDate === yesterday;
  const unlimitedSpins = record.unlimitedSpins === true;
  const wheelClaimedToday = !unlimitedSpins && record.lastWheelDate === today;
  const bonusSpins = record.bonusSpinDay === today ? Math.max(0, record.bonusSpins || 0) : 0;
  const adSpinAvailable = !unlimitedSpins && record.adSpinDay !== today;
  const adClaims = adClaimsToday(record, now);
  const adCredits = adCreditsToday(record, now);
  // The first claim each UTC day is free. Later claims need an earned credit.
  const adChipAvailable = adClaims < AD_DAILY_LIMIT && (adClaims === 0 || adCredits > 0);
  const prizeAvailable = botPrizeAvailable(record, now);

  let streak = 0;
  let loginDay = 1;
  if (claimedToday) {
    streak = Math.min(DAILY_CYCLE_DAYS, Math.max(1, record.streak || 1));
    loginDay = streak;
  } else if (claimedYesterday) {
    streak = Math.min(DAILY_CYCLE_DAYS, Math.max(1, record.streak || 1));
    loginDay = streak >= DAILY_CYCLE_DAYS ? 1 : streak + 1;
  }

  return {
    today,
    nextResetAt: nextUtcResetAt(now),
    streak,
    loginDay,
    claimedToday,
    claimAvailable: !claimedToday,
    wheelClaimedToday,
    wheelAvailable: unlimitedSpins || !wheelClaimedToday || bonusSpins > 0,
    totalSpins: Math.max(0, record.spins || 0),
    lastWheelPrize: wheelClaimedToday ? record.lastWheelPrize ?? null : null,
    megaSpins: Math.max(0, record.megaSpins || 0),
    unlimitedSpins,
    bonusSpins,
    adSpinAvailable,
    adClaimsToday: adClaims,
    adCredits,
    adChipAvailable,
    botPrizeAvailable: prizeAvailable
  };
}

export function claimableLoginReward(
  record: DailyRecord,
  now: number = Date.now()
): { day: number; reward: DailyReward } | null {
  const status = computeDailyStatus(record, now);
  if (!status.claimAvailable) return null;
  const reward = DAILY_LOGIN_REWARDS[status.loginDay - 1];
  if (!reward) return null;
  return { day: status.loginDay, reward };
}

/** Maps a random ticket in [0, total weight) to a wheel segment. */
export function pickWheelSegment(ticket: number): number {
  let cursor = 0;
  for (let index = 0; index < DAILY_WHEEL_SEGMENTS.length; index += 1) {
    cursor += DAILY_WHEEL_SEGMENTS[index].weight;
    if (ticket < cursor) return index;
  }
  return DAILY_WHEEL_SEGMENTS.length - 1;
}
