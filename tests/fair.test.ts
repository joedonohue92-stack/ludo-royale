import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAIR_ALGORITHM, fairDie, sha256Hex, verifyFairGame } from '../shared/fair';
import type { FairGameRecord } from '../shared/types';

test('a fair game record verifies and a tampered roll fails', async () => {
  const serverSeed = 'ab'.repeat(32);
  const clientSeed = 'cd'.repeat(16);
  const gameId = 'g_fair_test';
  const rolls: number[] = [];
  for (let index = 1; index <= 12; index += 1) {
    rolls.push(await fairDie(serverSeed, gameId, index, clientSeed));
  }
  const record: FairGameRecord = {
    id: gameId,
    tierId: 'fremont',
    finishedAt: Date.now(),
    playerCount: 4,
    won: false,
    algorithm: FAIR_ALGORITHM,
    serverSeed,
    serverSeedHash: await sha256Hex(serverSeed),
    clientSeed,
    playerSeeds: 2,
    rolls
  };

  const good = await verifyFairGame(record);
  assert.equal(good.hashOk, true);
  assert.equal(good.ok, true);
  assert.equal(good.checked, 12);
  assert.deepEqual(good.mismatches, []);

  const last = rolls[rolls.length - 1];
  const tampered: FairGameRecord = {
    ...record,
    rolls: [...rolls.slice(0, -1), (last % 6) + 1]
  };
  const bad = await verifyFairGame(tampered);
  assert.equal(bad.ok, false);
  assert.deepEqual(bad.mismatches, [12]);
});
