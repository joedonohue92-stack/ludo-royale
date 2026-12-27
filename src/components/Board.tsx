import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode
} from 'react';
import { Clock, Crown, Star, X } from 'lucide-react';
import { MAX_TIMEOUTS } from '../../shared/catalog';
import {
  ALL_COLORS,
  FINISH,
  FINISH_SPOTS,
  HOME_LANES,
  REMOVED,
  SAFE_INDICES,
  START_COLORS,
  TRACK,
  YARD_SPOTS,
  killerSeatMark,
  trackIndex,
  type Cell
} from '../../shared/ludo';
import type { GamePlayer, GameState, PlayerColor } from '../../shared/types';
import { Avatar } from './ui';
import { useI18n } from '../i18n';

interface BoardCell {
  x: number;
  y: number;
  kind: 'track' | 'home';
  laneColor?: PlayerColor;
  startColor?: PlayerColor;
  safe: boolean;
}

const TRACK_BY_KEY = new Map(TRACK.map((cell, index) => [`${cell.x},${cell.y}`, index]));
const LANE_BY_KEY = new Map<string, PlayerColor>();
for (const color of ALL_COLORS) {
  for (const cell of HOME_LANES[color]) LANE_BY_KEY.set(`${cell.x},${cell.y}`, color);
}

function buildCells(): BoardCell[] {
  const cells: BoardCell[] = [];
  for (let y = 0; y < 15; y += 1) {
    for (let x = 0; x < 15; x += 1) {
      const inCenter = x >= 6 && x <= 8 && y >= 6 && y <= 8;
      const inYard = (x < 6 && y < 6) || (x > 8 && y < 6) || (x < 6 && y > 8) || (x > 8 && y > 8);
      if (inCenter || inYard) continue;

      const laneColor = LANE_BY_KEY.get(`${x},${y}`);
      if (laneColor) {
        cells.push({ x, y, kind: 'home', laneColor, safe: false });
        continue;
      }
      const index = TRACK_BY_KEY.get(`${x},${y}`);
      if (index !== undefined) {
        cells.push({
          x,
          y,
          kind: 'track',
          startColor: START_COLORS[index],
          safe: SAFE_INDICES.has(index)
        });
      }
    }
  }
  return cells;
}

const BOARD_CELLS = buildCells();

/** Rotate the whole board so the local player's yard sits in the bottom-left corner. */
const PERSPECTIVE_ROTATION: Record<PlayerColor, number> = {
  red: 3,
  green: 2,
  yellow: 1,
  blue: 0
};

interface YardLayout {
  left: string;
  top: string;
  sideX: 'left' | 'right';
  sideY: 'top' | 'bottom';
}

/** Rotates a point in continuous board units (0..15) clockwise in 90 degree steps. */
function rotateGridPoint(point: Cell, rotation: number): Cell {
  let { x, y } = point;
  for (let i = 0; i < rotation; i += 1) {
    const nextX = 15 - y;
    y = x;
    x = nextX;
  }
  return { x, y };
}

/** Rotates a grid cell (0..14) clockwise in 90 degree steps. */
function rotateCell(cell: Cell, rotation: number): Cell {
  let { x, y } = cell;
  for (let i = 0; i < rotation; i += 1) {
    const nextX = 14 - y;
    y = x;
    x = nextX;
  }
  return { x, y };
}

/** Rotates a stacking offset so tokens keep their layout after the board turns. */
function rotateOffset([dx, dy]: Offset, rotation: number): Offset {
  let x = dx;
  let y = dy;
  for (let i = 0; i < rotation; i += 1) {
    const nextX = -y;
    y = x;
    x = nextX;
  }
  return [x, y];
}

function rotateYardLayout(color: PlayerColor, rotation: number): YardLayout {
  let left = color === 'red' || color === 'blue' ? 0 : 60;
  let top = color === 'red' || color === 'green' ? 0 : 60;
  for (let i = 0; i < rotation; i += 1) {
    const nextLeft = 60 - top;
    top = left;
    left = nextLeft;
  }
  return {
    left: `${left}%`,
    top: `${top}%`,
    sideX: left === 0 ? 'left' : 'right',
    sideY: top === 0 ? 'top' : 'bottom'
  };
}

function shortName(name: string): string {
  const clean = name.replace(' (bot)', '');
  const guest = /^Player (\d{4})$/.exec(clean);
  if (guest) return `#${guest[1]}`;
  return clean.split(' ')[0] || clean;
}

/** Classic piece colours. Each board theme overrides them in CSS with --pawn-* vars. */
const PIECE_FALLBACK: Record<PlayerColor, { light: string; main: string; dark: string }> = {
  red: { light: '#ff9a90', main: '#e8474f', dark: '#98202c' },
  green: { light: '#8ce9b1', main: '#2fae70', dark: '#126842' },
  yellow: { light: '#ffe99c', main: '#f2b93a', dark: '#9a660f' },
  blue: { light: '#a7caff', main: '#4585ea', dark: '#1c4796' }
};

interface TokenView {
  player: GamePlayer;
  tokenIndex: number;
  x: number;
  y: number;
  scale: number;
  z: number;
  movable: boolean;
  isFinished: boolean;
}

type Offset = [number, number];

const STACK_OFFSETS: Record<number, Offset[]> = {
  1: [[0, 0]],
  2: [[-0.17, 0], [0.17, 0]],
  3: [[0, -0.16], [-0.18, 0.14], [0.18, 0.14]],
  4: [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]
};

const FINISH_OFFSETS: Record<number, Offset[]> = {
  1: [[0, 0]],
  2: [[-0.17, 0], [0.17, 0]],
  3: [[-0.17, -0.14], [0.17, -0.14], [0, 0.16]],
  4: [[-0.17, -0.15], [0.17, -0.15], [-0.17, 0.15], [0.17, 0.15]]
};

const STACK_SCALE: Record<number, number> = { 1: 1, 2: 0.78, 3: 0.72, 4: 0.67 };
const FINISH_SCALE: Record<number, number> = { 1: 0.62, 2: 0.52, 3: 0.5, 4: 0.48 };

function computeTokenViews(
  game: GameState,
  movableSet: Set<number>,
  rotation: number
): TokenView[] {
  interface RawToken {
    player: GamePlayer;
    tokenIndex: number;
    x: number;
    y: number;
    groupKey: string;
    kind: 'yard' | 'cell' | 'finish';
    isFinished: boolean;
  }

  const raw: RawToken[] = [];
  for (const player of game.players) {
    player.tokens.forEach((steps, tokenIndex) => {
      // Killer: a removed counter leaves the board for good.
      if (steps === REMOVED) return;
      if (steps === -1) {
        const spot = rotateGridPoint(YARD_SPOTS[player.color][tokenIndex], rotation);
        raw.push({
          player,
          tokenIndex,
          x: spot.x,
          y: spot.y,
          groupKey: `yard-${player.color}-${tokenIndex}`,
          kind: 'yard',
          isFinished: false
        });
      } else if (steps <= 50) {
        const cell = TRACK[trackIndex(player.color, steps)];
        const point = rotateGridPoint({ x: cell.x + 0.5, y: cell.y + 0.5 }, rotation);
        raw.push({
          player,
          tokenIndex,
          x: point.x,
          y: point.y,
          groupKey: `cell-${cell.x}-${cell.y}`,
          kind: 'cell',
          isFinished: false
        });
      } else if (steps < FINISH) {
        const cell = HOME_LANES[player.color][steps - 51];
        const point = rotateGridPoint({ x: cell.x + 0.5, y: cell.y + 0.5 }, rotation);
        raw.push({
          player,
          tokenIndex,
          x: point.x,
          y: point.y,
          groupKey: `lane-${player.color}-${steps - 51}`,
          kind: 'cell',
          isFinished: false
        });
      } else {
        const spot = rotateGridPoint(FINISH_SPOTS[player.color], rotation);
        raw.push({
          player,
          tokenIndex,
          x: spot.x,
          y: spot.y,
          groupKey: `finish-${player.color}`,
          kind: 'finish',
          isFinished: true
        });
      }
    });
  }

  const groups = new Map<string, RawToken[]>();
  for (const token of raw) {
    const list = groups.get(token.groupKey);
    if (list) list.push(token);
    else groups.set(token.groupKey, [token]);
  }

  const views: TokenView[] = [];
  for (const list of groups.values()) {
    const count = list.length;
    list.forEach((token, index) => {
      let dx = 0;
      let dy = 0;
      let scale = 1;
      if (token.kind === 'finish') {
        const offsets = FINISH_OFFSETS[count] ?? FINISH_OFFSETS[4];
        [dx, dy] = rotateOffset(offsets[index] ?? [0, 0], rotation);
        scale = FINISH_SCALE[count] ?? 0.5;
      } else if (token.kind === 'cell' && count > 1) {
        const offsets = STACK_OFFSETS[count] ?? STACK_OFFSETS[4];
        [dx, dy] = rotateOffset(offsets[index] ?? [0, 0], rotation);
        scale = STACK_SCALE[count] ?? 0.68;
      }
      const movable =
        !token.isFinished &&
        token.player.color === game.turnColor &&
        movableSet.has(token.tokenIndex);
      views.push({
        player: token.player,
        tokenIndex: token.tokenIndex,
        x: token.x + dx,
        y: token.y + dy,
        scale,
        z: movable ? 40 : 10 + index,
        movable,
        isFinished: token.isFinished
      });
    });
  }
  return views;
}

const MOVE_STEP_MS = 170;

interface CapturedToken {
  key: string;
  color: PlayerColor;
  x: number;
  y: number;
  scale: number;
  z: number;
}

interface MovePlan {
  actorKey: string;
  steps: { x: number; y: number }[];
  finalPos: { x: number; y: number };
  finalScale: number;
  /** Tokens this move sends back to base. They stay on their square until the mover lands. */
  captured: CapturedToken[];
}

interface MoveAnimation extends MovePlan {
  index: number;
}

const tokenKey = (playerId: string, tokenIndex: number) => `${playerId}:${tokenIndex}`;

/** Base centre of a token after `steps` moves, without stacking offsets. */
function stepPoint(color: PlayerColor, steps: number, rotation: number): { x: number; y: number } {
  if (steps <= 50) {
    const cell = TRACK[trackIndex(color, steps)];
    return rotateGridPoint({ x: cell.x + 0.5, y: cell.y + 0.5 }, rotation);
  }
  if (steps < FINISH) {
    const cell = HOME_LANES[color][steps - 51];
    return rotateGridPoint({ x: cell.x + 0.5, y: cell.y + 0.5 }, rotation);
  }
  return rotateGridPoint(FINISH_SPOTS[color], rotation);
}

/** Finds the one token that moved forward, and any tokens it captures. */
function buildMovePlan(
  previous: GameState,
  next: GameState,
  nextViews: TokenView[],
  rotation: number
): MovePlan | null {
  if (previous.id !== next.id) return null;
  const forward: { player: GamePlayer; tokenIndex: number; from: number; to: number }[] = [];
  const captured: CapturedToken[] = [];
  /* Captured tokens keep the square they stood on before the move. */
  let previousViews: TokenView[] | null = null;
  let unexpected = false;

  for (const player of next.players) {
    const prevPlayer = previous.players.find((p) => p.id === player.id);
    if (!prevPlayer) {
      unexpected = true;
      continue;
    }
    for (let tokenIndex = 0; tokenIndex < player.tokens.length; tokenIndex += 1) {
      const from = prevPlayer.tokens[tokenIndex];
      const to = player.tokens[tokenIndex];
      if (from === to) continue;
      if (to > from) {
        forward.push({ player, tokenIndex, from, to });
      } else if ((to === -1 || to === REMOVED) && from >= 0) {
        const key = tokenKey(player.id, tokenIndex);
        if (!previousViews) previousViews = computeTokenViews(previous, new Set<number>(), rotation);
        const view = previousViews.find(
          (candidate) => tokenKey(candidate.player.id, candidate.tokenIndex) === key
        );
        if (view) {
          captured.push({
            key,
            color: view.player.color,
            x: view.x,
            y: view.y,
            scale: view.scale,
            z: view.z
          });
        }
      } else {
        unexpected = true;
      }
    }
  }

  if (unexpected || forward.length !== 1) return null;
  const actor = forward[0];
  if (actor.from === -1 && actor.to !== 0) return null;
  if (actor.from >= 0 && actor.to <= actor.from) return null;

  const steps: { x: number; y: number }[] = [];
  if (actor.from === -1) {
    steps.push(stepPoint(actor.player.color, 0, rotation));
  } else {
    for (let step = actor.from + 1; step <= actor.to; step += 1) {
      steps.push(stepPoint(actor.player.color, step, rotation));
    }
  }

  const actorKey = tokenKey(actor.player.id, actor.tokenIndex);
  const finalView = nextViews.find((view) => tokenKey(view.player.id, view.tokenIndex) === actorKey);
  if (!finalView || steps.length === 0) return null;

  return {
    actorKey,
    steps,
    finalPos: { x: finalView.x, y: finalView.y },
    finalScale: finalView.scale,
    captured
  };
}

/** Each board theme gives the pieces their own shape and finish. */
function Piece({ color, theme }: { color: PlayerColor; theme: string }) {
  const palette = PIECE_FALLBACK[color];
  const gid = `piece-${theme}-${color}`;
  const fill = `url(#${gid})`;
  const trim = `var(--pawn-trim, #ffe8b0)`;
  const gold = `var(--pawn-gold, #ffe08f)`;
  const shadow = <ellipse cx="22" cy="46.5" rx="15" ry="4" fill="rgba(0,0,0,.34)" />;

  let art: ReactNode;
  if (theme === 'royal') {
    // A court piece: crown, round head, collar and a flared robe.
    art = (
      <>
        <path
          d="M9 45 C9 36 14 31 17 26 L27 26 C30 31 35 36 35 45 Z"
          fill={fill}
          stroke={trim}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M12 26 Q22 22 32 26 L30 30 Q22 27 14 30 Z"
          fill={fill}
          stroke={trim}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="14" r="8.5" fill={fill} stroke={trim} strokeWidth="1.7" />
        <path
          d="M13.5 9 L15 2.5 L18.5 6.5 L22 1 L25.5 6.5 L29 2.5 L30.5 9 Q22 6 13.5 9 Z"
          fill={gold}
          stroke={trim}
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="2.6" r="1.9" fill={gold} />
        <path d="M11 42 H33" stroke={trim} strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
        <ellipse
          cx="18.5"
          cy="11"
          rx="2.6"
          ry="1.8"
          fill="rgba(255,255,255,.55)"
          transform="rotate(-28 18.5 11)"
        />
      </>
    );
  } else if (theme === 'gilded') {
    // An art-deco cut gem on a stepped gold base.
    art = (
      <>
        <path
          d="M10 45 L14 38 H30 L34 45 Z"
          fill={fill}
          stroke={trim}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M22 4 L34 20 L22 39 L10 20 Z"
          fill={fill}
          stroke={trim}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M22 4 V39 M10 20 H34 M22 4 L15.5 20 L22 39 M22 4 L28.5 20 L22 39"
          fill="none"
          stroke={trim}
          strokeWidth="1"
          opacity="0.62"
        />
        <path d="M18 13 L22 8 L26 13" fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="1.2" />
        <circle cx="22" cy="3.2" r="1.8" fill={gold} />
      </>
    );
  } else if (theme === 'midnight') {
    // A glowing neon orb with an orbit ring.
    art = (
      <>
        <path
          d="M11 45 Q22 39 33 45 L30 38 H14 Z"
          fill={fill}
          stroke={trim}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="21" r="13" fill={fill} stroke={trim} strokeWidth="1.8" />
        <ellipse
          cx="22"
          cy="21"
          rx="18"
          ry="6.5"
          fill="none"
          stroke={gold}
          strokeWidth="2"
          transform="rotate(-18 22 21)"
          opacity="0.92"
        />
        <ellipse
          cx="17.5"
          cy="15.5"
          rx="3.6"
          ry="2.4"
          fill="rgba(255,255,255,.6)"
          transform="rotate(-28 17.5 15.5)"
        />
        <circle cx="27" cy="26.5" r="2" fill="rgba(255,255,255,.35)" />
      </>
    );
  } else if (theme === 'empire') {
    // A tall crystal shard on a pearl base.
    art = (
      <>
        <path
          d="M11 45 L15 38 H29 L33 45 Z"
          fill={fill}
          stroke={trim}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M22 2 L32 13 L28 38 H16 L12 13 Z"
          fill={fill}
          stroke={trim}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M22 2 V38 M12 13 H32 M22 2 L16 13 V38 M22 2 L28 13 V38"
          fill="none"
          stroke={trim}
          strokeWidth="1"
          opacity="0.66"
        />
        <path d="M19 12 L22 5 L25 12" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="1.2" />
        <circle cx="22" cy="1.6" r="1.8" fill={gold} />
      </>
    );
  } else {
    // Emerald Classic: the classic round-headed pawn.
    art = (
      <>
        <path
          d="M8 44 C8.5 36 14 31 17.5 27 L26.5 27 C30 31 35.5 36 36 44 Z"
          fill={fill}
          stroke={trim}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="15" r="10.5" fill={fill} stroke={trim} strokeWidth="1.8" />
        <ellipse
          cx="18.5"
          cy="11.2"
          rx="3.1"
          ry="2.1"
          fill="rgba(255,255,255,.55)"
          transform="rotate(-28 18.5 11.2)"
        />
        <circle cx="22" cy="15" r="3.1" fill="rgba(0,0,0,.14)" />
        <path d="M13 41.5 H31" stroke="rgba(255,255,255,.35)" strokeWidth="1.4" strokeLinecap="round" />
      </>
    );
  }

  return (
    <svg className="pawn" viewBox="0 0 44 52" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={gid} cx="35%" cy="22%" r="85%">
          <stop offset="0%" stopColor={`var(--pawn-light, ${palette.light})`} />
          <stop offset="52%" stopColor={`var(--pawn-main, ${palette.main})`} />
          <stop offset="100%" stopColor={`var(--pawn-dark, ${palette.dark})`} />
        </radialGradient>
      </defs>
      {shadow}
      {art}
    </svg>
  );
}

export function Board({
  game,
  boardId,
  localPlayerId,
  perspectiveColor,
  interactive,
  onMove,
  onMovingChange,
  onCapture,
  onPlayerClick,
  preview = false
}: {
  game: GameState;
  boardId: string;
  localPlayerId: string;
  perspectiveColor: PlayerColor;
  interactive: boolean;
  onMove: (tokenIndex: number) => void;
  onMovingChange?: (moving: boolean) => void;
  /** Called when a mover lands on a captured token and it goes back to base. */
  onCapture?: () => void;
  onPlayerClick?: (player: GamePlayer) => void;
  /** Show only the board, yards and pieces (used in the store preview). */
  preview?: boolean;
}) {
  const { t } = useI18n();
  const theme = boardId.replace(/^board_/, '');
  const rotation = PERSPECTIVE_ROTATION[perspectiveColor] ?? 0;
  const movableSet = useMemo(
    () => new Set(interactive ? game.legalMoves.map((m) => m.tokenIndex) : []),
    [interactive, game.legalMoves]
  );
  const views = useMemo(
    () => computeTokenViews(game, movableSet, rotation),
    [game, movableSet, rotation]
  );
  const activeColor = game.phase === 'finished' ? null : game.turnColor;
  const cells = useMemo(
    () =>
      BOARD_CELLS.map((cell) => {
        const point = rotateCell(cell, rotation);
        return { ...cell, x: point.x, y: point.y };
      }),
    [rotation]
  );
  const yardLayouts = useMemo(() => {
    const layouts = {} as Record<PlayerColor, YardLayout>;
    for (const color of ALL_COLORS) layouts[color] = rotateYardLayout(color, rotation);
    return layouts;
  }, [rotation]);

  const [animation, setAnimation] = useState<MoveAnimation | null>(null);
  const [returnedKeys, setReturnedKeys] = useState<Set<string>>(() => new Set());
  // Killer counters leave the board for good. They stay on their square as a
  // ghost until the mover lands, then pop and vanish like a Classic counter
  // sent back to its yard.
  const [vanishing, setVanishing] = useState<CapturedToken[]>([]);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const previousGameRef = useRef(game);
  const stepTimerRef = useRef<number | null>(null);
  const returnTimerRef = useRef<number | null>(null);
  const animIdRef = useRef(0);
  const onMovingChangeRef = useRef(onMovingChange);
  onMovingChangeRef.current = onMovingChange;
  const onCaptureRef = useRef(onCapture);
  onCaptureRef.current = onCapture;

  /* When a token moves, walk it one square at a time. A captured token stays on its
     square until the mover lands; then it is sent back to base. */
  useLayoutEffect(() => {
    const previous = previousGameRef.current;
    previousGameRef.current = game;

    const clearStepTimer = () => {
      if (stepTimerRef.current) {
        window.clearTimeout(stepTimerRef.current);
        stepTimerRef.current = null;
      }
      animIdRef.current += 1;
    };

    if (previous.id !== game.id) {
      clearStepTimer();
      setAnimation(null);
      setReturnedKeys(new Set());
      setVanishing([]);
      onMovingChangeRef.current?.(false);
      return;
    }

    const nextViews = computeTokenViews(game, new Set<number>(), rotation);
    const plan = buildMovePlan(previous, game, nextViews, rotation);
    if (!plan) return;

    clearStepTimer();
    if (returnTimerRef.current) {
      window.clearTimeout(returnTimerRef.current);
      returnTimerRef.current = null;
    }
    setReturnedKeys(new Set());
    setVanishing([]);

    const id = animIdRef.current;
    const total = plan.steps.length;
    const showStep = (index: number) => {
      if (animIdRef.current !== id) return;
      if (index < total) {
        setAnimation({ ...plan, index });
        stepTimerRef.current = window.setTimeout(() => showStep(index + 1), MOVE_STEP_MS);
        return;
      }
      stepTimerRef.current = null;
      setAnimation(null);
      onMovingChangeRef.current?.(false);
      if (plan.captured.length) {
        onCaptureRef.current?.();
        setReturnedKeys(new Set(plan.captured.map((token) => token.key)));
        setVanishing(plan.captured);
        returnTimerRef.current = window.setTimeout(() => {
          returnTimerRef.current = null;
          setReturnedKeys(new Set());
          setVanishing([]);
        }, 450);
      }
    };

    onMovingChangeRef.current?.(true);
    setAnimation({ ...plan, index: 0 });
    stepTimerRef.current = window.setTimeout(() => showStep(1), MOVE_STEP_MS);
  }, [game, rotation]);

  useEffect(() => {
    return () => {
      if (stepTimerRef.current) window.clearTimeout(stepTimerRef.current);
      if (returnTimerRef.current) window.clearTimeout(returnTimerRef.current);
      animIdRef.current += 1;
    };
  }, []);

  /* Pick the closest movable token to a tap point, even in a stack. */
  const pickMovableToken = (clientX: number, clientY: number): number | null => {
    const boardEl = boardRef.current;
    if (!boardEl) return null;
    const grid = boardEl.querySelector('.board-grid');
    const cellSize = (grid ? grid.clientWidth : boardEl.clientWidth) / 15;
    const maxDistance = Math.min(28, Math.max(22, cellSize * 1.15));
    let best: HTMLButtonElement | null = null;
    let bestDistance = Infinity;
    for (const candidate of boardEl.querySelectorAll<HTMLButtonElement>('.token-movable')) {
      const rect = candidate.getBoundingClientRect();
      const distance = Math.hypot(
        clientX - (rect.left + rect.width / 2),
        clientY - (rect.top + rect.height / 2)
      );
      if (distance <= maxDistance && distance < bestDistance) {
        bestDistance = distance;
        best = candidate;
      }
    }
    if (!best) return null;
    const tokenIndex = Number(best.dataset.tokenIndex);
    return Number.isInteger(tokenIndex) ? tokenIndex : null;
  };

  /* The token button handles its own click once, for mouse, touch and keyboard. */
  const chooseToken = (clientX: number, clientY: number, fallbackIndex: number) => {
    if (!interactive) return;
    onMove(pickMovableToken(clientX, clientY) ?? fallbackIndex);
  };

  const handleBoardClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('.token-movable') || target.closest('.yard-badge-btn')) return;
    const tokenIndex = pickMovableToken(event.clientX, event.clientY);
    if (tokenIndex !== null) onMove(tokenIndex);
  };

  /* Killer: removed counters are missing from the next state, so the views have
     no piece to hold on the captured square. Show a ghost there while the mover
     walks, then pop it away when the mover lands. */
  const viewKeys = new Set(views.map((view) => tokenKey(view.player.id, view.tokenIndex)));
  const ghostCaptures = (animation ? animation.captured : vanishing).filter(
    (token) => !viewKeys.has(token.key)
  );

  return (
    <div ref={boardRef} className={`board theme-${theme}`} onClick={handleBoardClick}>
      <div className="board-grid">
        {cells.map((cell) => {
          let className = 'cell';
          if (cell.kind === 'home') {
            className += ` cell-home home-${cell.laneColor}`;
          } else {
            if (cell.startColor) className += ` cell-start start-${cell.startColor}`;
            if (cell.safe) className += ' cell-safe';
          }
          return (
            <div
              key={`${cell.x}-${cell.y}`}
              className={className}
              style={{ gridColumn: cell.x + 1, gridRow: cell.y + 1 }}
            >
              {cell.kind === 'track' && cell.safe ? (
                <Star className="cell-star" fill="currentColor" strokeWidth={1} aria-hidden="true" />
              ) : null}
            </div>
          );
        })}

        {ALL_COLORS.map((color) => (
          <div
            key={color}
            className={`yard yard-${color} ${activeColor === color ? 'yard-active' : ''}`}
            style={{ left: yardLayouts[color].left, top: yardLayouts[color].top }}
            aria-hidden="true"
          >
            <span className="yard-glow" />
          </div>
        ))}

        <div
          className="center-finish"
          style={{
            background: `conic-gradient(from ${45 + rotation * 90}deg, var(--p-yellow) 0 25%, var(--p-blue) 0 50%, var(--p-red) 0 75%, var(--p-green) 0 100%)`
          }}
          aria-hidden="true"
        >
          <Crown className="center-crown" strokeWidth={1.6} />
        </div>

        {!preview && game.players.map((player) => {
          const layout = yardLayouts[player.color];
          const active = activeColor === player.color;
          const isLocal = player.id === localPlayerId;
          const home = player.tokens.filter((t) => t === FINISH).length;
          const timeoutsUsed = Math.min(MAX_TIMEOUTS, Math.max(0, player.timeouts ?? 0));
          // The first player home keeps a 1ST flag while the table plays on for second place.
          const firstPlace = Boolean(game.winnerId && game.winnerId === player.id);
          // Killer: no counters left on the board means no more turns. A player with
          // removed counters is OUT; a player with all four home is done.
          const killerMark =
            game.mode === 'killer' && game.phase !== 'finished' ? killerSeatMark(player) : null;
          const out = killerMark === 'out';
          const allHomeDone = killerMark === 'done';
          return (
            <div
              key={`badge-${player.id}`}
              data-player-id={player.id}
              className={`yard-badge side-x-${layout.sideX} side-y-${layout.sideY} ${
                active ? 'yard-badge-active' : ''
              } ${isLocal ? 'yard-badge-local' : ''} ${
                !player.isBot && !player.connected ? 'yard-badge-offline' : ''
              }`}
              style={{ left: layout.left, top: layout.top }}
            >
              <button
                type="button"
                className="yard-badge-btn"
                onClick={(event) => {
                  // A tap that lands on a movable token near the badge moves the
                  // token; the badge only opens the profile everywhere else.
                  const tokenIndex = pickMovableToken(event.clientX, event.clientY);
                  if (tokenIndex !== null) onMove(tokenIndex);
                  else onPlayerClick?.(player);
                }}
                aria-label={
                  isLocal
                    ? player.isBot
                      ? t('View your stats')
                      : t('View your stats. Timeouts used {used} of {max}', {
                          used: timeoutsUsed,
                          max: MAX_TIMEOUTS
                        })
                    : player.isBot
                      ? t('View {name} stats', { name: shortName(player.name) })
                      : t('View {name} stats. Timeouts used {used} of {max}', {
                          name: shortName(player.name),
                          used: timeoutsUsed,
                          max: MAX_TIMEOUTS
                        })
                }
                title={t('{name} · tap for stats', { name: player.name })}
              >
                <span className="yard-avatar">
                  <Avatar avatarId={player.avatarId} size={46} ring={player.color} />
                  {!player.isBot ? (
                    <span
                      className={`yard-timeout ${
                        timeoutsUsed >= MAX_TIMEOUTS
                          ? 'yard-timeout-danger'
                          : timeoutsUsed > 0
                            ? 'yard-timeout-warn'
                            : ''
                      }`}
                      aria-hidden="true"
                    >
                      <Clock size={8} strokeWidth={2.8} />
                      {timeoutsUsed}/{MAX_TIMEOUTS}
                    </span>
                  ) : null}
                </span>
                {active ? (
                  <span className="yard-turn-flag">{t('TURN')}</span>
                ) : firstPlace && game.phase !== 'finished' ? (
                  <span className="yard-turn-flag yard-first-flag">{t('1ST')}</span>
                ) : allHomeDone ? (
                  <span className="yard-turn-flag yard-done-flag">{t('Done')}</span>
                ) : out ? (
                  <span className="yard-turn-flag yard-out-flag">{t('OUT')}</span>
                ) : null}
                <span className="yard-badge-pill">
                  <strong>{isLocal ? t('You') : shortName(player.name)}</strong>
                  <small>
                    {firstPlace && game.phase !== 'finished'
                      ? t('1st place')
                      : out
                        ? `${t('OUT')} · ${t('{home}/4 home', { home })}`
                        : player.isBot
                        ? t('Bot · {home}/4', { home })
                        : !player.connected
                          ? t('Reconnecting…')
                          : t('{home}/4 home', { home })}
                  </small>
                </span>
              </button>
            </div>
          );
        })}

        {!preview && game.mode === 'killer'
          ? game.players.flatMap((player) =>
              player.tokens.map((steps, tokenIndex) => {
                const key = tokenKey(player.id, tokenIndex);
                // Wait for the mover to land before the X marks the empty home spot.
                if (steps !== REMOVED || animation?.captured.some((token) => token.key === key)) {
                  return null;
                }
                const spot = rotateGridPoint(YARD_SPOTS[player.color][tokenIndex], rotation);
                return (
                  <span
                    key={`out-${player.id}-${tokenIndex}`}
                    className="token-out"
                    style={{
                      left: `${(spot.x / 15) * 100}%`,
                      top: `${(spot.y / 15) * 100}%`
                    }}
                    aria-hidden="true"
                  >
                    <X strokeWidth={3.4} />
                  </span>
                );
              })
            )
          : null}

        {views.map((view) => {
          const key = `${view.player.id}-${view.tokenIndex}`;
          const pieceKey = tokenKey(view.player.id, view.tokenIndex);
          let x = view.x;
          let y = view.y;
          let scale = view.scale;
          let layer = view.z;
          let moving = false;
          let stepPhase: 'a' | 'b' = 'a';

          if (animation) {
            if (pieceKey === animation.actorKey) {
              const onFinalStep = animation.index >= animation.steps.length - 1;
              const point = onFinalStep ? animation.finalPos : animation.steps[animation.index];
              x = point.x;
              y = point.y;
              scale = onFinalStep ? animation.finalScale : 1;
              layer = 55;
              moving = true;
              stepPhase = animation.index % 2 === 0 ? 'a' : 'b';
            } else {
              /* A captured token stays on its square until the mover lands, then goes back to base. */
              const caught = animation.captured.find((token) => token.key === pieceKey);
              if (caught) {
                x = caught.x;
                y = caught.y;
                scale = caught.scale;
                layer = caught.z;
              }
            }
          }

          const movable = view.movable && !moving;
          const style = {
            left: `${(x / 15) * 100}%`,
            top: `${(y / 15) * 100}%`,
            zIndex: layer,
            '--token-scale': scale
          } as CSSProperties;
          const label = `${t("{name}'s token {number}", {
            name: view.player.name,
            number: view.tokenIndex + 1
          })}${movable ? t(', tap to move') : ''}`;
          const returned = returnedKeys.has(pieceKey);
          return (
            <button
              key={key}
              type="button"
              className={`token token-${view.player.color} ${movable ? 'token-movable' : ''} ${
                view.isFinished ? 'token-home' : ''
              } ${moving ? `token-moving token-step-${stepPhase}` : ''} ${
                returned ? 'token-returned' : ''
              }`}
              style={style}
              data-token-index={view.tokenIndex}
              onClick={(event) => {
                if (movable) chooseToken(event.clientX, event.clientY, view.tokenIndex);
              }}
              disabled={!movable}
              aria-label={label}
              title={movable ? t('Tap to move this token') : undefined}
            >
              <Piece color={view.player.color} theme={theme} />
            </button>
          );
        })}

        {ghostCaptures.map((token) => (
          <span
            key={`ghost-${token.key}`}
            className={`token token-${token.color} token-ghost ${
              animation ? '' : 'token-ghost-out'
            }`}
            style={
              {
                left: `${(token.x / 15) * 100}%`,
                top: `${(token.y / 15) * 100}%`,
                zIndex: 54,
                '--token-scale': token.scale
              } as CSSProperties
            }
            aria-hidden="true"
          >
            <Piece color={token.color} theme={theme} />
          </span>
        ))}
      </div>
    </div>
  );
}
