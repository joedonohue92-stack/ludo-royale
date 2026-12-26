import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  AD_COUNT,
  AD_DAILY_LIMIT,
  AD_MAX_SECONDS,
  AD_MIN_SECONDS,
  AD_REWARD_CHIPS,
  BOT_DAILY_GAMES,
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
  botGamesToday,
  computeDailyStatus,
  consumeAdCredit,
  consumeBotGame,
  freshDailyRecord,
  grantAdCredit,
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

test('ad credits: one per finished paid game, three claims a day, no carry-over', () => {
  const day = Date.UTC(2026, 11, 26, 12, 0, 0);
  const record = freshDailyRecord();
  assert.equal(grantAdCredit(record, day), 1);
  assert.equal(grantAdCredit(record, day), 2);
  assert.equal(grantAdCredit(record, day), 3);
  assert.equal(grantAdCredit(record, day), 3, 'the day stops at three credits');
  let status = computeDailyStatus(record, day);
  assert.equal(status.adCredits, 3);
  assert.equal(status.adClaimsToday, 0);
  assert.equal(status.adChipAvailable, true);

  // Three claims use up the daily limit, even with a credit still ready.
  record.adCreditDay = utcDayKey(day);
  record.adCredits = 1;
  record.adDay = utcDayKey(day);
  record.adCount = 3;
  status = computeDailyStatus(record, day);
  assert.equal(status.adClaimsToday, 3);
  assert.equal(status.adCredits, 1);
  assert.equal(status.adChipAvailable, false, 'no fourth claim in a day');

  // Next day: old credits and claims do not carry over.
  const nextDay = day + 24 * 60 * 60 * 1000;
  status = computeDailyStatus(record, nextDay);
  assert.equal(status.adCredits, 0);
  assert.equal(status.adClaimsToday, 0);
  assert.equal(status.adChipAvailable, false);

  assert.equal(consumeAdCredit(record, nextDay), false);
  grantAdCredit(record, nextDay);
  assert.equal(consumeAdCredit(record, nextDay), true);
  status = computeDailyStatus(record, nextDay);
  assert.equal(status.adCredits, 0);
  assert.equal(status.adChipAvailable, false);
  assert.equal(consumeAdCredit(record, nextDay), false);
});

test('solo bot prize: the first three games a day carry the 100-chip prize, then free play, reset next UTC day', () => {
  assert.equal(BOT_DAILY_GAMES, 3);
  assert.equal(BOT_WIN_REWARD, 100);
  const day = Date.UTC(2026, 11, 26, 12, 0, 0);
  const record = freshDailyRecord();
  assert.equal(botGamesToday(record, day), 0);
  let status = computeDailyStatus(record, day);
  assert.equal(status.botGamesToday, 0);
  assert.equal(status.botGamesLeft, 3);

  for (let i = 1; i <= 3; i += 1) {
    const result = consumeBotGame(record, day);
    assert.equal(result.prizeEligible, true);
    assert.equal(result.gamesUsed, i);
    assert.equal(result.limit, 3);
  }

  // The fourth game of the day is free play with no prize.
  const fourth = consumeBotGame(record, day);
  assert.equal(fourth.prizeEligible, false);
  assert.equal(fourth.gamesUsed, 4);
  status = computeDailyStatus(record, day);
  assert.equal(status.botGamesToday, 4);
  assert.equal(status.botGamesLeft, 0);

  // A new UTC day brings three fresh prize games and keeps no leftovers.
  const nextDay = day + 24 * 60 * 60 * 1000;
  assert.equal(botGamesToday(record, nextDay), 0);
  status = computeDailyStatus(record, nextDay);
  assert.equal(status.botGamesToday, 0);
  assert.equal(status.botGamesLeft, 3);
  assert.equal(consumeBotGame(record, nextDay).prizeEligible, true);
});
