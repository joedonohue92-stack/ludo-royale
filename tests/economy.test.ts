import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  AD_COUNT,
  AD_DAILY_LIMIT,
  AD_MAX_SECONDS,
  AD_MIN_SECONDS,
  AD_REWARD_CHIPS,
  BOT_WIN_REWARD,
  DAILY_LOGIN_REWARDS,
  DAILY_WHEEL_SEGMENTS,
  DAILY_WHEEL_TOTAL_WEIGHT,
  SPIN_AD_COUNT,
  STARTING_CHIPS,
  levelUpChips,
  levelUpChipsBetween,
  megaSpinPrize
} from '../shared/catalog';
import {
  DAILY_REMINDER_HOUR,
  botPrizeAvailable,
  computeDailyStatus,
  consumeAdCredit,
  dailyBonusReminderDue,
  freshDailyRecord,
  grantAdCredit,
  grantBotPrize,
  isValidTimeZone,
  localTimeParts,
  markDailyReminderSent,
  utcDayKey
} from '../shared/daily';

test('settled economy: starting chips, login calendar, wheel average, adverts and level-up chips', () => {
  assert.equal(STARTING_CHIPS, 500);

  assert.equal(DAILY_LOGIN_REWARDS.length, 14);
  const loginTotal = DAILY_LOGIN_REWARDS.reduce((sum, day) => sum + day.chips, 0);
  assert.equal(loginTotal, 3050);
  assert.equal(DAILY_LOGIN_REWARDS[0].chips, 100);
  assert.equal(DAILY_LOGIN_REWARDS[13].chips, 600);

  assert.equal(DAILY_WHEEL_SEGMENTS.length, 16);
  assert.equal(DAILY_WHEEL_TOTAL_WEIGHT, 100);
  const wheelAverage =
    DAILY_WHEEL_SEGMENTS.reduce((sum, segment) => sum + segment.chips * segment.weight, 0) /
    DAILY_WHEEL_TOTAL_WEIGHT;
  assert.equal(wheelAverage, 211.5);
  const prizes = [...new Set(DAILY_WHEEL_SEGMENTS.map((segment) => segment.chips))].sort(
    (a, b) => a - b
  );
  assert.deepEqual(prizes, [100, 125, 175, 200, 250, 350, 500, 1000]);
  const highWeight = DAILY_WHEEL_SEGMENTS.filter((segment) => segment.chips >= 500).reduce(
    (sum, segment) => sum + segment.weight,
    0
  );
  assert.equal(highWeight, 8);
  assert.equal(megaSpinPrize(100), 500);

  assert.equal(AD_COUNT, 2);
  assert.equal(AD_MIN_SECONDS, 20);
  assert.equal(AD_MAX_SECONDS, 30);
  assert.equal(AD_DAILY_LIMIT, 3);
  assert.equal(AD_REWARD_CHIPS, 100);
  assert.equal(SPIN_AD_COUNT, 2);

  assert.equal(levelUpChips(1), 0);
  assert.equal(levelUpChips(2), 50);
  assert.equal(levelUpChips(10), 250);
  assert.equal(levelUpChips(99), 2475);
  assert.equal(levelUpChipsBetween(1, 3), 50 + 75);
});

test('ad credits: the first claim each day is free, later claims use one credit each, cap two credits a day, no carry-over', () => {
  const day = Date.UTC(2026, 11, 26, 12, 0, 0);
  const record = freshDailyRecord();
  let status = computeDailyStatus(record, day);
  assert.equal(status.adCredits, 0);
  assert.equal(status.adClaimsToday, 0);
  assert.equal(status.adChipAvailable, true, 'the first claim is free without a credit');

  // Credits earned in a day stop at two: one for the second claim and one for the third.
  assert.equal(grantAdCredit(record, day), 1);
  assert.equal(grantAdCredit(record, day), 2);
  assert.equal(grantAdCredit(record, day), 2, 'the day stops at two credits');
  status = computeDailyStatus(record, day);
  assert.equal(status.adCredits, 2);
  assert.equal(status.adChipAvailable, true);

  // After the free first claim, a credit is needed for the second claim.
  record.adDay = utcDayKey(day);
  record.adCount = 1;
  record.adCredits = 0;
  status = computeDailyStatus(record, day);
  assert.equal(status.adClaimsToday, 1);
  assert.equal(status.adChipAvailable, false, 'the second claim needs a credit');

  // A credit opens the second claim; using it closes the offer until another game.
  grantAdCredit(record, day);
  status = computeDailyStatus(record, day);
  assert.equal(status.adChipAvailable, true);
  assert.equal(consumeAdCredit(record, day), true);
  record.adCount = 2;
  status = computeDailyStatus(record, day);
  assert.equal(status.adChipAvailable, false, 'the third claim needs a credit');

  // Three claims use up the daily limit, even with a credit still ready.
  record.adCreditDay = utcDayKey(day);
  record.adCredits = 1;
  record.adCount = 3;
  status = computeDailyStatus(record, day);
  assert.equal(status.adClaimsToday, 3);
  assert.equal(status.adCredits, 1);
  assert.equal(status.adChipAvailable, false, 'no fourth claim in a day');

  // Next day: old credits and claims do not carry over, and the first claim is free again.
  const nextDay = day + 24 * 60 * 60 * 1000;
  status = computeDailyStatus(record, nextDay);
  assert.equal(status.adCredits, 0);
  assert.equal(status.adClaimsToday, 0);
  assert.equal(status.adChipAvailable, true, 'the first claim of the new day is free');

  assert.equal(consumeAdCredit(record, nextDay), false);
  grantAdCredit(record, nextDay);
  assert.equal(consumeAdCredit(record, nextDay), true);
  status = computeDailyStatus(record, nextDay);
  assert.equal(status.adCredits, 0);
  assert.equal(status.adChipAvailable, true, 'the first claim stays free with no credit');
  assert.equal(consumeAdCredit(record, nextDay), false);
});

test('solo bot prize: the first win each UTC day pays 100 chips, later wins are free play, reset next UTC day', () => {
  assert.equal(BOT_WIN_REWARD, 100);
  const day = Date.UTC(2026, 11, 26, 12, 0, 0);
  const record = freshDailyRecord();
  assert.equal(botPrizeAvailable(record, day), true);
  assert.equal(computeDailyStatus(record, day).botPrizeAvailable, true);

  // The first win pays, and the prize closes for the rest of the day.
  assert.equal(grantBotPrize(record, day), true);
  assert.equal(botPrizeAvailable(record, day), false);
  assert.equal(computeDailyStatus(record, day).botPrizeAvailable, false);

  // A second win the same day is free play; a loss never calls grantBotPrize.
  assert.equal(grantBotPrize(record, day), false);

  // A new UTC day opens one fresh prize and keeps no leftovers.
  const nextDay = day + 24 * 60 * 60 * 1000;
  assert.equal(botPrizeAvailable(record, nextDay), true);
  assert.equal(computeDailyStatus(record, nextDay).botPrizeAvailable, true);
  assert.equal(grantBotPrize(record, nextDay), true);
});

test('daily bonus reminder: only at 20:00 or later local time, unclaimed, claimed on an earlier day, once per local day', () => {
  assert.equal(DAILY_REMINDER_HOUR, 20);
  const record = freshDailyRecord();
  const eveningUtc = Date.UTC(2026, 11, 27, 20, 0, 0);

  // Never claimed: no reminder, even in the evening.
  assert.equal(dailyBonusReminderDue(record, 'UTC', eveningUtc), false);

  // Claimed on an earlier UTC day and still unclaimed today: due from 20:00 local.
  record.lastClaimDate = '2026-12-26';
  assert.equal(dailyBonusReminderDue(record, 'UTC', Date.UTC(2026, 11, 27, 19, 59, 0)), false);
  assert.equal(dailyBonusReminderDue(record, 'UTC', eveningUtc), true);
  assert.equal(dailyBonusReminderDue(record, 'UTC', Date.UTC(2026, 11, 27, 23, 59, 0)), true);

  // The zone decides the hour: 20:00 in India (UTC+5:30) is 14:30 UTC.
  assert.equal(dailyBonusReminderDue(record, 'Asia/Kolkata', Date.UTC(2026, 11, 27, 14, 29, 0)), false);
  assert.equal(dailyBonusReminderDue(record, 'Asia/Kolkata', Date.UTC(2026, 11, 27, 14, 30, 0)), true);

  // Missing or unknown zones fall back to UTC.
  assert.equal(isValidTimeZone('Asia/Kolkata'), true);
  assert.equal(isValidTimeZone('Europe/London'), true);
  assert.equal(isValidTimeZone('Mars/Olympus'), false);
  assert.equal(isValidTimeZone(''), false);
  assert.equal(isValidTimeZone(null), false);
  assert.equal(dailyBonusReminderDue(record, 'Mars/Olympus', eveningUtc), true);
  assert.equal(dailyBonusReminderDue(record, null, eveningUtc), true);
  assert.equal(dailyBonusReminderDue(record, undefined, eveningUtc), true);

  // One reminder per local day.
  markDailyReminderSent(record, 'UTC', eveningUtc);
  assert.equal(record.reminderDay, '2026-12-27');
  assert.equal(dailyBonusReminderDue(record, 'UTC', Date.UTC(2026, 11, 27, 22, 0, 0)), false);
  assert.equal(dailyBonusReminderDue(record, 'UTC', Date.UTC(2026, 11, 28, 20, 0, 0)), true);

  // A bonus already claimed today never gets a reminder.
  record.lastClaimDate = '2026-12-27';
  record.reminderDay = null;
  assert.equal(dailyBonusReminderDue(record, 'UTC', Date.UTC(2026, 11, 27, 21, 0, 0)), false);

  // Local day and hour in another zone.
  assert.deepEqual(localTimeParts(eveningUtc, 'Asia/Kolkata'), { dayKey: '2026-12-28', hour: 1 });
  assert.deepEqual(localTimeParts(eveningUtc, 'UTC'), { dayKey: '2026-12-27', hour: 20 });
  assert.deepEqual(localTimeParts(eveningUtc, 'Bad/Zone'), { dayKey: '2026-12-27', hour: 20 });
});
