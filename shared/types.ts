export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';
/** Classic returns jumped counters to the yard. Killer removes them from the game. */
export type GameMode = 'classic' | 'killer';
export type StoreItemType = 'board' | 'dice' | 'avatar';
export type Rarity = 'Starter' | 'Classic' | 'Rare' | 'Epic' | 'Vault';

/** One direct-sold banner for the lobby and the game table. The image is served from this site. */
export interface LobbyAdConfig {
  /** Path under /ads/ (for example /ads/lobby.jpg), at a 6.4:1 ratio. */
  image: string;
  /** https landing page opened when the banner is tapped. */
  url: string;
  /** Alt text for the advert image. */
  alt: string;
}

/** Public advert switches from GET /api/config. Empty IDs and false mean no real adverts. */
export interface AdsConfig {
  /** Google AdSense client ID (ca-pub- followed by 16 digits), or empty. */
  adsenseClientId: string;
  /** Numeric AdSense display ad unit slot for the 320×50 banners, or empty. */
  bannerSlotId: string;
  /** True when real Google H5 Games rewarded adverts run for chips and extra spins. */
  rewardedEnabled: boolean;
  /** Adds Google's adBreak test mode (never on in production). */
  testMode: boolean;
}

/** Real rewarded adverts or the house bonus-break cards. */
export type AdMode = 'ads' | 'bonus';

export interface TableTier {
  id: string;
  name: string;
  entry: number;
  minLevel: number;
  tagline: string;
  color: string;
  glow: string;
  xpBonus: number;
}

export interface ChipPack {
  id: string;
  name: string;
  chips: number;
  priceUsd: number;
  tagline: string;
  badge?: string;
  accent: string;
}

export interface StoreItem {
  id: string;
  type: StoreItemType;
  name: string;
  description: string;
  rarity: Rarity;
  priceChips: number;
  unlockLevel?: number;
  vaultOnly?: boolean;
  default?: boolean;
  swatch: string[];
}

export interface EquippedItems {
  board: string;
  dice: string;
  avatar: string;
}

export interface ProfileStats {
  games: number;
  wins: number;
  chipsWon: number;
  bestStreak: number;
  streak: number;
  captured: number;
}

/** A player saved to the friends list. */
export interface FriendSummary {
  playerId: string;
  name: string;
  avatarId: string;
  level: number;
}

/** Public stats shown when another player's picture is tapped at the table. */
export interface PlayerStatsView {
  playerId: string;
  name: string;
  avatarId: string;
  color: PlayerColor;
  isBot: boolean;
  level: number;
  games: number;
  wins: number;
  losses: number;
  winRate: number;
  kills: number;
  bestStreak: number;
}

export interface DailyReward {
  day: number;
  chips: number;
  label?: string;
}

export interface DailyStatus {
  today: string;
  nextResetAt: number;
  streak: number;
  /** Day 1–14 that is today's reward or the next reward to claim. */
  loginDay: number;
  claimedToday: boolean;
  claimAvailable: boolean;
  wheelClaimedToday: boolean;
  wheelAvailable: boolean;
  totalSpins: number;
  lastWheelPrize: number | null;
  /** Paid Mega Wheel spins still to use. */
  megaSpins: number;
  /** Account-only switch: daily and Mega spins never run out. */
  unlimitedSpins: boolean;
  /** Extra daily spins earned from adverts and still ready today. */
  bonusSpins: number;
  /** True when today's advert for an extra daily spin is still available. */
  adSpinAvailable: boolean;
  /** Chip-ad claims used today. */
  adClaimsToday: number;
  /** Ad credits ready today: one per finished paid game, up to two a day (for the second and third claims). */
  adCredits: number;
  /** True when the player can claim chip adverts now: the first daily claim is free, later claims need a credit, and daily claims are left. */
  adChipAvailable: boolean;
  /** True while today's solo bot prize is open: the first win of the day pays it. */
  botPrizeAvailable: boolean;
}

export interface FairState {
  algorithm: string;
  serverSeedHash: string;
  clientSeed: string | null;
  playerSeeds: number;
  rollCount: number;
}

export interface FairGameRecord {
  id: string;
  tierId: string;
  finishedAt: number;
  playerCount: number;
  won: boolean;
  algorithm: string;
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string;
  playerSeeds: number;
  rolls: number[];
}

export interface Profile {
  id: string;
  name: string;
  level: number;
  xp: number;
  chips: number;
  owned: string[];
  equipped: EquippedItems;
  vaultUnlocked: boolean;
  stats: ProfileStats;
  friends: FriendSummary[];
  /** Players who asked to be your friend and wait for your answer. */
  friendRequests: FriendSummary[];
  /** Players you asked to be friends; they have not answered yet. */
  sentFriendRequests: FriendSummary[];
  blocked: FriendSummary[];
  /** Email linked to this account, or null for a guest device profile. */
  email: string | null;
  /** True when email + password sign-in is set for this account. */
  hasPassword: boolean;
  /** True when a Google account is linked for sign-in. */
  hasGoogle: boolean;
  /** True when a Microsoft account is linked for sign-in. */
  hasMicrosoft: boolean;
  /** True when the email address is confirmed, or came from Google or Microsoft sign-in. */
  emailVerified: boolean;
  daily: DailyStatus;
  /** True when a one-time recovery code has been created for this profile. */
  hasRecoveryCode: boolean;
  /** Set while the account cannot join tables or use chat. */
  suspendedUntil: number | null;
  suspensionReason: string | null;
  createdAt: number;
}

export interface CaptureRef {
  color: PlayerColor;
  tokenIndex: number;
}

export interface LegalMove {
  tokenIndex: number;
  from: number;
  to: number;
  captures: CaptureRef[];
  finishes: boolean;
  entersBoard: boolean;
  entersLane: boolean;
}

export interface GamePlayer {
  id: string;
  name: string;
  avatarId: string;
  level: number;
  color: PlayerColor;
  isBot: boolean;
  tokens: number[];
  captured: number;
  connected: boolean;
  /** Turn clocks this player has let expire. The next one after MAX_TIMEOUTS removes them. */
  timeouts: number;
}

export type GamePhase = 'roll' | 'move' | 'no-moves' | 'finished';

export interface GameState {
  id: string;
  roomCode: string;
  tierId: string;
  entry: number;
  pot: number;
  players: GamePlayer[];
  turnColor: PlayerColor;
  phase: GamePhase;
  dice: number | null;
  rollSeq: number;
  legalMoves: LegalMove[];
  turnDeadline: number;
  consecutiveSixes: number;
  message: string | null;
  winnerId: string | null;
  quick: boolean;
  /** True for private-room games: no entry fee, no XP and no chip rewards. */
  private: boolean;
  /** True for a solo game against bots: no entry fee, and first place can win a chip prize. */
  solo?: boolean;
  /** Chips paid to first place in this solo game (0 when today's prize is already won). */
  soloPrize?: number;
  /** True for pass-and-play on one phone: every human seat is played from the owner's screen. */
  local?: boolean;
  /** Rules set for this game. Older saved games without a mode are Classic. */
  mode?: GameMode;
  fair: FairState;
  createdAt: number;
  /** Server clock at the moment this state was sent, for countdowns. */
  serverNow?: number;
}

export interface GameEmoji {
  id: string;
  emoji: string;
  label: string;
  /** Cost in chips to send this emoji to the table. */
  cost: number;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  name: string;
  color: PlayerColor;
  avatarId: string;
  text: string;
  kind: 'text' | 'phrase' | 'emoji' | 'system';
  /** Set when kind is 'emoji'. */
  emojiId?: string;
  /** Set when kind is 'emoji': the opponent the emoji is sent to. */
  targetId?: string;
  targetName?: string;
  ts: number;
}

export interface Standing {
  playerId: string;
  name: string;
  color: PlayerColor;
  avatarId: string;
  isBot: boolean;
  finished: number;
  progress: number;
  /** Opponent counters jumped by this player. */
  jumps?: number;
  /** This player's counters removed from a Killer game. */
  removed?: number;
  placement: number;
  won: boolean;
}

export interface EndReward {
  playerId: string;
  won: boolean;
  placement: number;
  chipsDelta: number;
  xpGained: number;
  levelBefore: number;
  levelAfter: number;
  /** Extra chips paid for every level gained at the end of this game. */
  levelUpChips: number;
  /** Entry fee paid back to second place (0 when nothing is paid back). */
  refund: number;
}

export interface AdSlotInfo {
  index: number;
  seconds: number;
}

/** Chips for watching the standard adverts, or an extra daily spin for the short advert break. */
export type AdPurpose = 'chips' | 'spin';

export interface AdStartResponse {
  sessionId: string;
  purpose: AdPurpose;
  /** 'ads' uses a real rewarded advert; 'bonus' shows the timed house cards. */
  mode: AdMode;
  /** Timed house cards in 'bonus' mode. Empty in 'ads' mode. */
  ads: AdSlotInfo[];
  /** Chips paid for a 'chips' session. A 'spin' session pays 0 chips. */
  reward: number;
  /** Chip claims still possible today: the free first claim plus one per ad credit ready. */
  remainingToday: number;
  limit: number;
  /** Chip claims already used today. */
  claimedToday: number;
  /** Ad credits ready to use now. */
  credits: number;
}

export interface AdStatusView {
  reward: number;
  /** Chip claims still possible today: the free first claim plus one per ad credit ready. */
  remainingToday: number;
  limit: number;
  /** Chip claims already used today. */
  claimedToday: number;
  /** Ad credits ready to use now. */
  credits: number;
}

export interface GameEndPayload {
  state: GameState;
  standings: Standing[];
  rewards: Record<string, EndReward>;
}

export interface GameStartPayload {
  state: GameState;
  chat?: ChatMessage[];
}

export interface GameRemovedPayload {
  reason: 'timeouts' | 'disconnected' | 'forfeit';
  gameId: string;
  message: string;
}

export interface RoomSeat {
  id: string;
  name: string;
  avatarId: string;
  level: number;
  color: PlayerColor;
  isBot: boolean;
  /** False while a human seat is held for reconnection. */
  connected: boolean;
}

export interface RoomState {
  code: string;
  hostId: string;
  tierId: string;
  entry: number;
  players: RoomSeat[];
  maxPlayers: number;
  /** Host choice: fill every open seat with a bot when the game starts. */
  fillBots?: boolean;
  /** Rules set chosen when the room opens. Bots can fill seats in any mode. */
  mode?: GameMode;
  createdAt: number;
}

export interface RoomClosedPayload {
  message: string;
}

export interface Ack {
  ok: boolean;
  error?: string;
  [key: string]: unknown;
}
