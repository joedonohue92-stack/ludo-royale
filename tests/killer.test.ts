import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  FINISH,
  REMOVED,
  allResolved,
  applyMove,
  killerRanking,
  killerSeatMark,
  legalMovesFor,
  nextColor,
  removedCount
} from '../shared/ludo';
import type { GamePlayer, LegalMove, PlayerColor } from '../shared/types';

function seat(color: PlayerColor, tokens: number[], captured = 0, name = color): GamePlayer {
  return {
    id: `p_${color}`,
    name,
    avatarId: 'avatar_starter',
    level: 1,
    color,
    isBot: false,
    tokens,
    captured,
    connected: true,
    timeouts: 0
  };
}

test('Killer jumps remove the counter; Classic returns it to the yard', () => {
  const move = {
    tokenIndex: 0,
    from: 5,
    to: 8,
    captures: [{ color: 'green' as PlayerColor, tokenIndex: 0 }],
    finishes: false,
    entersBoard: false,
    entersLane: false
  } satisfies LegalMove;

  const killerPlayers = [seat('red', [5, -1, -1, -1]), seat('green', [2, FINISH, REMOVED, -1])];
  applyMove(killerPlayers, 'red', move, 'killer');
  assert.equal(killerPlayers[1].tokens[0], REMOVED);
  assert.equal(removedCount(killerPlayers[1]), 2, 'the earlier removed counter stays counted');
  assert.equal(killerPlayers[0].captured, 1);

  const classicPlayers = [seat('red', [5, -1, -1, -1]), seat('green', [2, FINISH, REMOVED, -1])];
  applyMove(classicPlayers, 'red', move);
  assert.equal(classicPlayers[1].tokens[0], -1);
  assert.equal(classicPlayers[0].captured, 1);
});

test('removed counters cannot move and a mixed home or removed set is resolved', () => {
  const player = seat('red', [REMOVED, FINISH, 5, -1]);
  const moves = legalMovesFor(player, [player], 1);
  assert.deepEqual(
    moves.map((move) => move.tokenIndex),
    [2],
    'only the live counter on the track can move'
  );

  assert.equal(allResolved(seat('red', [FINISH, FINISH, REMOVED, REMOVED])), true);
  assert.equal(allResolved(seat('red', [FINISH, FINISH, REMOVED, -1])), false);
  assert.equal(allResolved(seat('red', [FINISH, FINISH, FINISH, 55])), false);
});

test('Killer seat marks show OUT only when counters were removed; four home is done', () => {
  assert.equal(killerSeatMark(seat('red', [FINISH, FINISH, FINISH, FINISH])), 'done');
  assert.equal(killerSeatMark(seat('red', [FINISH, FINISH, REMOVED, REMOVED])), 'out');
  assert.equal(killerSeatMark(seat('red', [REMOVED, REMOVED, REMOVED, REMOVED])), 'out');
  assert.equal(killerSeatMark(seat('red', [FINISH, FINISH, REMOVED, 5])), null);
});

test('Killer turn order skips a player with no counters on the board', () => {
  const players = [
    seat('red', [FINISH, FINISH, REMOVED, REMOVED]),
    seat('green', [FINISH, -1, -1, -1]),
    seat('yellow', [FINISH, FINISH, FINISH, FINISH]),
    seat('blue', [FINISH, FINISH, FINISH, FINISH])
  ];
  assert.equal(nextColor(players, 'red', 'killer'), 'green');
  assert.equal(nextColor(players, 'green', 'killer'), 'green', 'the last live player keeps the turn');
  assert.equal(
    nextColor(players, 'green', 'classic'),
    'red',
    'Classic skips only all-home seats, so a seat with removed counters still gets a turn'
  );
});

test('Killer ranking uses home counters, jumps, fewest lost, progress, then seat order', () => {
  const red = seat('red', [FINISH, FINISH, REMOVED, 10], 2);
  const green = seat('green', [FINISH, FINISH, REMOVED, 10], 2);
  const yellow = seat('yellow', [FINISH, FINISH, REMOVED, REMOVED], 3);
  const blue = seat('blue', [FINISH, FINISH, FINISH, REMOVED], 0);

  assert.deepEqual(
    killerRanking([red, green, yellow, blue]).map((player) => player.color),
    ['blue', 'yellow', 'red', 'green']
  );

  // More home counters beats any number of jumps.
  const threeHome = seat('red', [FINISH, FINISH, FINISH, 4], 0);
  const fourJumps = seat('green', [FINISH, FINISH, REMOVED, REMOVED], 4);
  assert.deepEqual(
    killerRanking([fourJumps, threeHome]).map((player) => player.color),
    ['red', 'green']
  );

  // With home and jumps tied, fewer counters lost wins, then progress.
  const moreLost = seat('red', [FINISH, FINISH, REMOVED, REMOVED], 2);
  const fewerLost = seat('green', [FINISH, FINISH, REMOVED, 5], 2);
  const further = seat('yellow', [FINISH, FINISH, REMOVED, 20], 2);
  assert.deepEqual(
    killerRanking([moreLost, fewerLost, further]).map((player) => player.color),
    ['yellow', 'green', 'red']
  );
});
