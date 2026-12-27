import type { GameMode, GamePlayer, GameState, LegalMove, PlayerColor } from './types';

export interface Cell {
  x: number;
  y: number;
}

/** 52 shared track squares, clockwise. x = column, y = row (0-based). */
export const TRACK: Cell[] = [
  { x: 1, y: 6 }, { x: 2, y: 6 }, { x: 3, y: 6 }, { x: 4, y: 6 }, { x: 5, y: 6 },
  { x: 6, y: 5 }, { x: 6, y: 4 }, { x: 6, y: 3 }, { x: 6, y: 2 }, { x: 6, y: 1 }, { x: 6, y: 0 },
  { x: 7, y: 0 }, { x: 8, y: 0 },
  { x: 8, y: 1 }, { x: 8, y: 2 }, { x: 8, y: 3 }, { x: 8, y: 4 }, { x: 8, y: 5 },
  { x: 9, y: 6 }, { x: 10, y: 6 }, { x: 11, y: 6 }, { x: 12, y: 6 }, { x: 13, y: 6 }, { x: 14, y: 6 },
  { x: 14, y: 7 }, { x: 14, y: 8 },
  { x: 13, y: 8 }, { x: 12, y: 8 }, { x: 11, y: 8 }, { x: 10, y: 8 }, { x: 9, y: 8 },
  { x: 8, y: 9 }, { x: 8, y: 10 }, { x: 8, y: 11 }, { x: 8, y: 12 }, { x: 8, y: 13 }, { x: 8, y: 14 },
  { x: 7, y: 14 }, { x: 6, y: 14 },
  { x: 6, y: 13 }, { x: 6, y: 12 }, { x: 6, y: 11 }, { x: 6, y: 10 }, { x: 6, y: 9 },
  { x: 5, y: 8 }, { x: 4, y: 8 }, { x: 3, y: 8 }, { x: 2, y: 8 }, { x: 1, y: 8 }, { x: 0, y: 8 },
  { x: 0, y: 7 }, { x: 0, y: 6 }
];

export const CLOCKWISE: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];
export const ALL_COLORS: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

/** Room seats: red and yellow sit opposite each other, so 2-player rooms feel right. */
export const ROOM_SEAT_COLORS: PlayerColor[] = ['red', 'yellow', 'green', 'blue'];

export const START_INDEX: Record<PlayerColor, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39
};

/** Main-track squares where a token cannot be captured. */
export const SAFE_INDICES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

export const START_COLORS: Record<number, PlayerColor> = {
  0: 'red',
  13: 'green',
  26: 'yellow',
  39: 'blue'
};

/** A token's step count: -2 = removed (Killer), -1 = yard, 0..50 = shared track, 51..55 = home lane, 56 = home. */
export const REMOVED = -2;
export const FINISH = 56;
export const LAST_TRACK_STEP = 50;

export const HOME_LANES: Record<PlayerColor, Cell[]> = {
  red: [{ x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 }, { x: 4, y: 7 }, { x: 5, y: 7 }],
  green: [{ x: 7, y: 1 }, { x: 7, y: 2 }, { x: 7, y: 3 }, { x: 7, y: 4 }, { x: 7, y: 5 }],
  yellow: [{ x: 13, y: 7 }, { x: 12, y: 7 }, { x: 11, y: 7 }, { x: 10, y: 7 }, { x: 9, y: 7 }],
  blue: [{ x: 7, y: 13 }, { x: 7, y: 12 }, { x: 7, y: 11 }, { x: 7, y: 10 }, { x: 7, y: 9 }]
};

/** Four resting spots in each yard, in continuous cell units. They sit slightly
 *  toward the yard's inner half so the player badge in the outer corner has room. */
export const YARD_SPOTS: Record<PlayerColor, Cell[]> = {
  red: [{ x: 2.6, y: 2.6 }, { x: 3.9, y: 2.6 }, { x: 2.6, y: 3.9 }, { x: 3.9, y: 3.9 }],
  green: [{ x: 11.1, y: 2.6 }, { x: 12.4, y: 2.6 }, { x: 11.1, y: 3.9 }, { x: 12.4, y: 3.9 }],
  yellow: [{ x: 11.1, y: 11.1 }, { x: 12.4, y: 11.1 }, { x: 11.1, y: 12.4 }, { x: 12.4, y: 12.4 }],
  blue: [{ x: 2.6, y: 11.1 }, { x: 3.9, y: 11.1 }, { x: 2.6, y: 12.4 }, { x: 3.9, y: 12.4 }]
};

/** Centres of the four triangles in the middle of the board, in continuous cell units. */
export const FINISH_SPOTS: Record<PlayerColor, Cell> = {
  green: { x: 7.5, y: 6.95 },
  yellow: { x: 8.05, y: 7.5 },
  blue: { x: 7.5, y: 8.05 },
  red: { x: 6.95, y: 7.5 }
};

export function trackIndex(color: PlayerColor, steps: number): number {
  return (START_INDEX[color] + steps) % 52;
}

export function legalMovesFor(
  player: GamePlayer,
  allPlayers: GamePlayer[],
  die: number
): LegalMove[] {
  if (die < 1 || die > 6) return [];
  const moves: LegalMove[] = [];

  player.tokens.forEach((steps, tokenIndex) => {
    if (steps === FINISH || steps === REMOVED) return;

    let to: number;
    if (steps === -1) {
      if (die !== 6) return;
      to = 0;
    } else {
      to = steps + die;
      if (to > FINISH) return;
    }

    const captures: LegalMove['captures'] = [];
    if (to <= LAST_TRACK_STEP) {
      const landing = trackIndex(player.color, to);
      if (!SAFE_INDICES.has(landing)) {
        for (const other of allPlayers) {
          if (other.color === player.color) continue;
          other.tokens.forEach((otherSteps, otherIndex) => {
            if (otherSteps >= 0 && otherSteps <= LAST_TRACK_STEP) {
              if (trackIndex(other.color, otherSteps) === landing) {
                captures.push({ color: other.color, tokenIndex: otherIndex });
              }
            }
          });
        }
      }
    }

    moves.push({
      tokenIndex,
      from: steps,
      to,
      captures,
      finishes: to === FINISH,
      entersBoard: steps === -1,
      entersLane: steps <= LAST_TRACK_STEP && to >= FINISH - 5
    });
  });

  return moves;
}

/** Applies a legal move to the player array in place. */
export function applyMove(
  players: GamePlayer[],
  color: PlayerColor,
  move: LegalMove,
  mode: GameMode = 'classic'
): void {
  const actor = players.find((p) => p.color === color);
  if (!actor) return;
  actor.tokens[move.tokenIndex] = move.to;

  for (const capture of move.captures) {
    const victim = players.find((p) => p.color === capture.color);
    if (victim) victim.tokens[capture.tokenIndex] = mode === 'killer' ? REMOVED : -1;
  }
  actor.captured += move.captures.length;
}

export function allFinished(player: GamePlayer): boolean {
  return player.tokens.every((t) => t === FINISH);
}

/** Killer: a player is done when every counter is home or removed. */
export function allResolved(player: GamePlayer): boolean {
  return player.tokens.every((t) => t === FINISH || t === REMOVED);
}

export function finishedCount(player: GamePlayer): number {
  return player.tokens.filter((t) => t === FINISH).length;
}

export function removedCount(player: GamePlayer): number {
  return player.tokens.filter((t) => t === REMOVED).length;
}

/** Pass and play and a lone human seated only with bots have no turn clock. */
export function noTurnClock(state: Pick<GameState, 'local' | 'players'>): boolean {
  return Boolean(state.local) || state.players.filter((player) => !player.isBot).length <= 1;
}

/** Killer badge state: OUT when at least one counter was removed, done when all four are home. */
export function killerSeatMark(player: GamePlayer): 'out' | 'done' | null {
  if (!allResolved(player)) return null;
  return removedCount(player) > 0 ? 'out' : 'done';
}

/** Killer standings: most home, then most jumps, fewest lost, furthest remaining, seat order. */
export function killerRanking(players: GamePlayer[]): GamePlayer[] {
  return players
    .map((player, index) => ({ player, index }))
    .sort((a, b) => {
      const homeDiff = finishedCount(b.player) - finishedCount(a.player);
      if (homeDiff !== 0) return homeDiff;
      const jumpDiff = b.player.captured - a.player.captured;
      if (jumpDiff !== 0) return jumpDiff;
      const lostDiff = removedCount(a.player) - removedCount(b.player);
      if (lostDiff !== 0) return lostDiff;
      const progressDiff = progressScore(b.player) - progressScore(a.player);
      if (progressDiff !== 0) return progressDiff;
      return a.index - b.index;
    })
    .map((entry) => entry.player);
}

export function progressScore(player: GamePlayer): number {
  return player.tokens.reduce((sum, t) => sum + (t === FINISH ? FINISH : Math.max(0, t)), 0);
}

export function nextColor(
  players: GamePlayer[],
  current: PlayerColor,
  mode: GameMode = 'classic'
): PlayerColor {
  const start = CLOCKWISE.indexOf(current);
  for (let i = 1; i <= CLOCKWISE.length; i += 1) {
    const candidate = CLOCKWISE[(start + i) % CLOCKWISE.length];
    // A finished player is out of the turn order. In Killer that includes a player
    // with no counters left on the board, even if some counters are not home.
    if (
      players.some((p) =>
        p.color === candidate && !(mode === 'killer' ? allResolved(p) : allFinished(p))
      )
    ) {
      return candidate;
    }
  }
  return current;
}

/** Picks the strongest available move. Used for bots and for 10-second auto-moves. */
export function pickBestMove(moves: LegalMove[]): LegalMove | null {
  if (!moves.length) return null;
  const score = (m: LegalMove) => {
    let value = m.to;
    if (m.finishes) value += 1000;
    value += m.captures.length * 240;
    if (m.entersBoard) value += 90;
    if (m.entersLane) value += 55;
    if (!m.entersBoard && m.from >= 0) value += 20;
    return value;
  };
  return [...moves].sort((a, b) => score(b) - score(a))[0];
}

