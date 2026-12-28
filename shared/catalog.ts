import type { ChipPack, DailyReward, GameEmoji, StoreItem, TableTier } from './types';

/** Chips a new profile starts with: five Flamingo buy-ins. */
export const STARTING_CHIPS = 500;
/** Quick Match seats: a competitive table starts only when all four seats hold real players. */
export const QUICK_MATCH_PLAYERS = 4;
/** Chips paid for the first solo bot win of each UTC day. */
export const BOT_WIN_REWARD = 100;
export const TURN_SECONDS = 10;
export const NO_MOVES_MS = 1500;
/** The player gets this many timeouts; the next timeout removes them from the game. */
export const MAX_TIMEOUTS = 5;

/** Progressive login rewards, Day 1 to Day 14. The full cycle pays 3,050 chips (average 218 a day). */
export const DAILY_LOGIN_REWARDS: DailyReward[] = [
  { day: 1, chips: 100 },
  { day: 2, chips: 100 },
  { day: 3, chips: 125 },
  { day: 4, chips: 150 },
  { day: 5, chips: 175 },
  { day: 6, chips: 200 },
  { day: 7, chips: 350, label: 'Week 1 bonus' },
  { day: 8, chips: 125 },
  { day: 9, chips: 150 },
  { day: 10, chips: 175 },
  { day: 11, chips: 200 },
  { day: 12, chips: 250 },
  { day: 13, chips: 350 },
  { day: 14, chips: 600, label: 'Grand prize' }
];

export interface WheelSegment {
  id: string;
  label: string;
  chips: number;
  weight: number;
  color: string;
  ink: string;
}

/**
 * Daily wheel prizes. Weights add up to 100, so weight = percent chance.
 * The average prize is 211.5 chips. Prizes of 500 or more have an 8% chance in all.
 */
export const DAILY_WHEEL_SEGMENTS: WheelSegment[] = [
  { id: 'wheel_100_a', label: '100', chips: 100, weight: 12, color: '#4b1296', ink: '#ffe9a8' },
  { id: 'wheel_125_a', label: '125', chips: 125, weight: 10, color: '#ffd166', ink: '#2b1606' },
  { id: 'wheel_175_a', label: '175', chips: 175, weight: 8, color: '#c2185b', ink: '#fff2dd' },
  { id: 'wheel_200_a', label: '200', chips: 200, weight: 7, color: '#0fb5aa', ink: '#042322' },
  { id: 'wheel_250_a', label: '250', chips: 250, weight: 5, color: '#7a1fd0', ink: '#ffe9a8' },
  { id: 'wheel_350_a', label: '350', chips: 350, weight: 4, color: '#ffb703', ink: '#2b1606' },
  { id: 'wheel_500_a', label: '500', chips: 500, weight: 3, color: '#d7263d', ink: '#fff2dd' },
  { id: 'wheel_1000_a', label: '1,000', chips: 1000, weight: 2, color: '#19c3b8', ink: '#042322' },
  { id: 'wheel_100_b', label: '100', chips: 100, weight: 13, color: '#5d14b8', ink: '#ffe9a8' },
  { id: 'wheel_125_b', label: '125', chips: 125, weight: 10, color: '#ffe066', ink: '#2b1606' },
  { id: 'wheel_175_b', label: '175', chips: 175, weight: 8, color: '#0e8f8a', ink: '#f2fffc' },
  { id: 'wheel_200_b', label: '200', chips: 200, weight: 7, color: '#e83e8c', ink: '#fff2f8' },
  { id: 'wheel_250_b', label: '250', chips: 250, weight: 4, color: '#6b21c9', ink: '#ffe9a8' },
  { id: 'wheel_350_b', label: '350', chips: 350, weight: 4, color: '#00d4c8', ink: '#042322' },
  { id: 'wheel_500_b', label: '500', chips: 500, weight: 2, color: '#ff5c8a', ink: '#2b0716' },
  { id: 'wheel_1000_b', label: '1,000', chips: 1000, weight: 1, color: '#ffd76a', ink: '#2b1606' }
];

export const DAILY_WHEEL_TOTAL_WEIGHT = DAILY_WHEEL_SEGMENTS.reduce(
  (sum, segment) => sum + segment.weight,
  0
);

/** How long the big wheel turns, in milliseconds. Shared by the rotor and its sound. */
export const WHEEL_SPIN_MS = 6800;
/** Full turns the rotor makes on each spin. */
export const WHEEL_SPIN_TURNS = 7;

/** Mega Wheel: every prize is five times the daily wheel prize. */
export const MEGA_WHEEL_MULTIPLIER = 5;
/**
 * Three Mega Wheel spins for $1.99, the same price as the 2,500-chip Lucky Stack pack.
 * A Mega spin pays 1,057.5 chips on average (3 spins: 3,172.5), so the offer beats a
 * direct chip pack on average but can pay as little as 1,500 chips in total.
 */
export const MEGA_SPIN_PACK = {
  id: 'mega_spin_3',
  name: '3 Mega Spins',
  spins: 3,
  priceUsd: 1.99
};

/** Chips paid by one Mega Wheel segment. */
export function megaSpinPrize(chips: number): number {
  return chips * MEGA_WHEEL_MULTIPLIER;
}

/** Six table levels, from the lowest entry to the highest. */
export const TABLES: TableTier[] = [
  {
    id: 'fremont',
    name: 'Flamingo',
    entry: 100,
    minLevel: 1,
    tagline: 'Small bets. Quick games.',
    color: '#ff7fb0',
    glow: '#ffd3e4',
    xpBonus: 0
  },
  {
    id: 'nugget',
    name: 'Lucky 7',
    entry: 300,
    minLevel: 2,
    tagline: 'Raise the stakes a little',
    color: '#e9bd6d',
    glow: '#ffe7b1',
    xpBonus: 10
  },
  {
    id: 'strip',
    name: 'Jackpot',
    entry: 1000,
    minLevel: 3,
    tagline: 'Bigger pots, brighter play',
    color: '#e06c5a',
    glow: '#ffc9be',
    xpBonus: 25
  },
  {
    id: 'caesars',
    name: 'High Roller',
    entry: 3000,
    minLevel: 5,
    tagline: 'For bold players',
    color: '#8fe2ff',
    glow: '#dcf7ff',
    xpBonus: 50
  },
  {
    id: 'bellagio',
    name: 'Royal Flush',
    entry: 10000,
    minLevel: 7,
    tagline: 'For seasoned players',
    color: '#c7a2ff',
    glow: '#ecdfff',
    xpBonus: 80
  },
  {
    id: 'highroller',
    name: 'Vegas Legend',
    entry: 30000,
    minLevel: 10,
    tagline: 'The top table in the house',
    color: '#ffd36e',
    glow: '#fff2c4',
    xpBonus: 120
  }
];

/** Coin offers from 1,000 chips up to 100,000 chips. The price per chip drops as packs grow. */
export const CHIP_PACKS: ChipPack[] = [
  {
    id: 'pouch',
    name: 'Lucky Pair',
    chips: 1000,
    priceUsd: 0.99,
    tagline: 'A quick top-up for the Flamingo table.',
    accent: '#d28a54'
  },
  {
    id: 'stack',
    name: 'Lucky Stack',
    chips: 2500,
    priceUsd: 1.99,
    tagline: 'Room for a few big nights.',
    accent: '#e9bd6d'
  },
  {
    id: 'vault',
    name: 'Velvet Hand',
    chips: 5000,
    priceUsd: 3.49,
    tagline: 'A warm seat at the Lucky 7 table.',
    badge: 'Popular',
    accent: '#62d6b6'
  },
  {
    id: 'chest',
    name: 'Gold Rush',
    chips: 10000,
    priceUsd: 5.99,
    tagline: 'Chips for Jackpot and above.',
    accent: '#f0cf8e'
  },
  {
    id: 'crown',
    name: 'Royal Vault',
    chips: 25000,
    priceUsd: 12.99,
    tagline: 'Opens the Vault collection for good.',
    accent: '#9fb8ff'
  },
  {
    id: 'whale',
    name: 'High-Roller Chest',
    chips: 50000,
    priceUsd: 22.99,
    tagline: 'Serious chips for serious style.',
    accent: '#c7a2ff'
  },
  {
    id: 'legend',
    name: 'Vegas Legend',
    chips: 100000,
    priceUsd: 39.99,
    tagline: 'The biggest stack in the house.',
    badge: 'Best value',
    accent: '#ffb5c8'
  }
];

/**
 * Two full bonus-break cards (20–30 seconds each) pay 100 chips: one Flamingo entry.
 * The first claim each UTC day is free. A finished paid game earns an ad credit for
 * the second or third claim. A player can claim up to three times a day.
 */
export const AD_COUNT = 2;
export const AD_MIN_SECONDS = 20;
export const AD_MAX_SECONDS = 30;
export const AD_DAILY_LIMIT = 3;
export const AD_REWARD_CHIPS = 100;
/** Real rewarded advert offers need two full adverts for each reward. */
export const REWARDED_AD_COUNT = 2;

/** Extra daily spin advert: two short ads that take about 20 seconds in all. */
export const SPIN_AD_COUNT = 2;
export const SPIN_AD_MIN_SECONDS = 9;
export const SPIN_AD_MAX_SECONDS = 11;
/** Typical length of the extra-spin advert break in whole seconds, for copy. */
export const SPIN_AD_ABOUT_SECONDS = SPIN_AD_COUNT * ((SPIN_AD_MIN_SECONDS + SPIN_AD_MAX_SECONDS) / 2);

export const STORE_ITEMS: StoreItem[] = [
  {
    id: 'avatar_ace',
    type: 'avatar',
    name: 'Lucky Ace',
    description: 'The house table’s favourite host.',
    rarity: 'Starter',
    priceChips: 0,
    default: true,
    swatch: ['#0e5c45', '#e9bd6d']
  },
  {
    id: 'avatar_rose',
    type: 'avatar',
    name: 'Roulette Rose',
    description: 'A lucky rose from Paris.',
    rarity: 'Starter',
    priceChips: 0,
    default: true,
    swatch: ['#7a1f3d', '#f6c6d8']
  },
  {
    id: 'avatar_rani',
    type: 'avatar',
    name: 'Rani of Hearts',
    description: 'A queen of hearts in silk and gold.',
    rarity: 'Starter',
    priceChips: 0,
    default: true,
    swatch: ['#8a1c2b', '#f2c14e']
  },
  {
    id: 'avatar_maharaja',
    type: 'avatar',
    name: 'Maharaja Gold',
    description: 'A royal host in saffron and gold.',
    rarity: 'Starter',
    priceChips: 0,
    default: true,
    swatch: ['#b34a12', '#f6d36b']
  },
  {
    id: 'avatar_jade',
    type: 'avatar',
    name: 'Jade Empress',
    description: 'Calm, clever and dressed in jade.',
    rarity: 'Starter',
    priceChips: 0,
    default: true,
    swatch: ['#0f5a4a', '#9ed9c0']
  },
  {
    id: 'avatar_dragon',
    type: 'avatar',
    name: 'Golden Dragon',
    description: 'Brings dragon luck to the table.',
    rarity: 'Starter',
    priceChips: 0,
    default: true,
    swatch: ['#8c1d1d', '#f2c14e']
  },
  {
    id: 'avatar_amara',
    type: 'avatar',
    name: 'Queen Amara',
    description: 'A radiant queen in gold and colour.',
    rarity: 'Starter',
    priceChips: 0,
    default: true,
    swatch: ['#7a3b12', '#ffd36e']
  },
  {
    id: 'avatar_kwame',
    type: 'avatar',
    name: 'Prince Kwame',
    description: 'A crown prince with a golden smile.',
    rarity: 'Starter',
    priceChips: 0,
    default: true,
    swatch: ['#0d5c3a', '#e8b84a']
  },
  {
    id: 'avatar_rosa',
    type: 'avatar',
    name: 'Fiesta Rosa',
    description: 'A dancer in red and gold.',
    rarity: 'Starter',
    priceChips: 0,
    default: true,
    swatch: ['#a3192f', '#ffd166']
  },
  {
    id: 'avatar_fuego',
    type: 'avatar',
    name: 'Don Fuego',
    description: 'A smiling charro in gold and red.',
    rarity: 'Starter',
    priceChips: 0,
    default: true,
    swatch: ['#5c1b12', '#f4b63f']
  },
  {
    id: 'avatar_tycoon',
    type: 'avatar',
    name: 'Golden Tycoon',
    description: 'Old money. New tricks.',
    rarity: 'Rare',
    priceChips: 900,
    swatch: ['#2a2a30', '#e9bd6d']
  },
  {
    id: 'avatar_roller',
    type: 'avatar',
    name: 'High Roller',
    description: 'Never bluffs. Rarely loses.',
    rarity: 'Rare',
    priceChips: 1800,
    swatch: ['#8e2634', '#ffcf7d']
  },
  {
    id: 'avatar_vip',
    type: 'avatar',
    name: 'Velvet VIP',
    description: 'A level 3 reward for the chosen few.',
    rarity: 'Epic',
    priceChips: 0,
    unlockLevel: 3,
    swatch: ['#4e1b61', '#f3d9ff']
  },
  {
    id: 'avatar_lucky',
    type: 'avatar',
    name: 'Mr. Lucky',
    description: 'Tips his hat at level 5.',
    rarity: 'Epic',
    priceChips: 0,
    unlockLevel: 5,
    swatch: ['#0d6047', '#f7df9c']
  },
  {
    id: 'avatar_duchess',
    type: 'avatar',
    name: 'Diamond Duchess',
    description: 'A Vault-exclusive portrait in ivory and ice.',
    rarity: 'Vault',
    priceChips: 3500,
    vaultOnly: true,
    swatch: ['#d7d7e8', '#8fe2ff']
  },
  {
    id: 'dice_ivory',
    type: 'dice',
    name: 'Casino Ivory',
    description: 'The classic die every table knows.',
    rarity: 'Starter',
    priceChips: 0,
    default: true,
    swatch: ['#f3e4c6', '#1f3a30']
  },
  {
    id: 'dice_ruby',
    type: 'dice',
    name: 'Ruby Pips',
    description: 'Deep red lacquer with warm gold pips.',
    rarity: 'Classic',
    priceChips: 450,
    swatch: ['#c82238', '#ffe4a3']
  },
  {
    id: 'dice_gold',
    type: 'dice',
    name: '24K Roller',
    description: 'A solid-gold look for bold calls.',
    rarity: 'Rare',
    priceChips: 1000,
    swatch: ['#e5ae42', '#3a2509']
  },
  {
    id: 'dice_neon',
    type: 'dice',
    name: 'Neon Nights',
    description: 'Level 4 unlock. Electric cyan on midnight.',
    rarity: 'Epic',
    priceChips: 0,
    unlockLevel: 4,
    swatch: ['#111633', '#5bf5ff']
  },
  {
    id: 'dice_celestial',
    type: 'dice',
    name: 'Celestial Roll',
    description: 'A Vault-exclusive die cut from the night sky.',
    rarity: 'Vault',
    priceChips: 2500,
    vaultOnly: true,
    swatch: ['#2b1d70', '#fff4ce']
  },
  {
    id: 'board_emerald',
    type: 'board',
    name: 'Emerald Classic',
    description: 'The house table. Green felt, ivory squares, brass rail and classic pawns.',
    rarity: 'Starter',
    priceChips: 0,
    default: true,
    swatch: ['#0a5134', '#f4e8c6', '#d9a13d']
  },
  {
    id: 'board_royal',
    type: 'board',
    name: 'Royal Velvet',
    description: 'Level 2 unlock. A burgundy velvet palace with pink damask squares and chess-style court pieces.',
    rarity: 'Epic',
    priceChips: 0,
    unlockLevel: 2,
    swatch: ['#560d2c', '#fbd7cf', '#f0a273']
  },
  {
    id: 'board_gilded',
    type: 'board',
    name: 'Gilded Gala',
    description: 'A black and gold art-deco ballroom. Gold-leaf squares, fan-ray frame and deco gem pieces.',
    rarity: 'Classic',
    priceChips: 800,
    swatch: ['#100c07', '#ffd46a', '#ffd46a']
  },
  {
    id: 'board_midnight',
    type: 'board',
    name: 'Midnight High',
    description: 'A neon nightclub table. Electric cyan grid, hot pink glow and glowing orb pieces.',
    rarity: 'Rare',
    priceChips: 1600,
    swatch: ['#060d26', '#58e8ff', '#ff5fd2']
  },
  {
    id: 'board_empire',
    type: 'board',
    name: 'Diamond Empire',
    description: 'Vault-exclusive. An icy crystal palace of glacier blue, pearl and amethyst with crystal shard pieces.',
    rarity: 'Vault',
    priceChips: 4000,
    vaultOnly: true,
    swatch: ['#12244f', '#dbf2ff', '#b9a6ff']
  }
];

export const DEFAULT_OWNED = [
  'avatar_ace',
  'avatar_rose',
  'avatar_rani',
  'avatar_maharaja',
  'avatar_jade',
  'avatar_dragon',
  'avatar_amara',
  'avatar_kwame',
  'avatar_rosa',
  'avatar_fuego',
  'dice_ivory',
  'board_emerald'
];
export const DEFAULT_EQUIPPED = {
  avatar: 'avatar_ace',
  dice: 'dice_ivory',
  board: 'board_emerald'
};

export const QUICK_PHRASES = [
  'Good luck! 🍀',
  'Nice move! 👏',
  'Play faster ⏱️',
  'Well played! 🎉',
  'Almost there! 😅',
  'Let’s go! 🔥'
];

/** Table emojis players can send to everyone at the table. Each costs 5 or 10 chips. */
export const GAME_EMOJIS: GameEmoji[] = [
  { id: 'laugh', emoji: '😂', label: 'Laugh', cost: 5 },
  { id: 'cool', emoji: '😎', label: 'Cool', cost: 5 },
  { id: 'shock', emoji: '😱', label: 'Shock', cost: 5 },
  { id: 'angry', emoji: '😡', label: 'Angry', cost: 5 },
  { id: 'sad', emoji: '😢', label: 'Sad', cost: 5 },
  { id: 'love', emoji: '😍', label: 'Love', cost: 5 },
  { id: 'thinking', emoji: '🤔', label: 'Thinking', cost: 5 },
  { id: 'sleepy', emoji: '😴', label: 'Sleepy', cost: 5 },
  { id: 'goodgame', emoji: '🤝', label: 'Good game', cost: 5 },
  { id: 'lucky', emoji: '🍀', label: 'Lucky', cost: 5 },
  { id: 'roll', emoji: '🎲', label: 'Roll it', cost: 10 },
  { id: 'wild', emoji: '🃏', label: 'Wild card', cost: 10 },
  { id: 'jackpot', emoji: '🎰', label: 'Jackpot', cost: 10 },
  { id: 'bigwin', emoji: '💰', label: 'Big win', cost: 10 },
  { id: 'highroller', emoji: '👑', label: 'High roller', cost: 10 },
  { id: 'diamond', emoji: '💎', label: 'Diamond', cost: 10 },
  { id: 'cheers', emoji: '🥂', label: 'Cheers', cost: 10 },
  { id: 'party', emoji: '🎉', label: 'Party', cost: 10 },
  { id: 'flamingo', emoji: '🦩', label: 'Flamingo', cost: 10 },
  { id: 'desert', emoji: '🌵', label: 'Desert', cost: 10 },
  { id: 'howdy', emoji: '🤠', label: 'Howdy', cost: 10 },
  { id: 'rockon', emoji: '🎸', label: 'Rock on', cost: 10 }
];

export function getGameEmoji(id: string): GameEmoji | undefined {
  return GAME_EMOJIS.find((item) => item.id === id);
}

export const RARITY_ORDER: Record<string, number> = {
  Starter: 0,
  Classic: 1,
  Rare: 2,
  Epic: 3,
  Vault: 4
};

export function getTier(id: string): TableTier | undefined {
  return TABLES.find((t) => t.id === id);
}

export function getPack(id: string): ChipPack | undefined {
  return CHIP_PACKS.find((p) => p.id === id);
}

export function getItem(id: string): StoreItem | undefined {
  return STORE_ITEMS.find((i) => i.id === id);
}

export function formatChips(amount: number): string {
  return Math.max(0, Math.round(amount)).toLocaleString('en-US');
}

export const MAX_PLAYER_LEVEL = 99;

/** Chips paid for reaching a level: 25 chips for each level number (50 at level 2, 250 at level 10). */
export function levelUpChips(level: number): number {
  if (level <= 1) return 0;
  return level * 25;
}

/** Total level-up chips when a player moves up one or more levels at once. */
export function levelUpChipsBetween(fromLevel: number, toLevel: number): number {
  let total = 0;
  for (let level = Math.max(2, fromLevel + 1); level <= Math.min(MAX_PLAYER_LEVEL, toLevel); level += 1) {
    total += levelUpChips(level);
  }
  return total;
}

/**
 * XP needed to reach a level. The first level-up needs 100 XP. Each later step
 * needs 20 XP more than the step before, so level 50 to 51 needs 1,080 XP.
 */
export function xpToReachLevel(level: number): number {
  if (level <= 1) return 0;
  return 10 * (level - 1) * (level + 8);
}

export function levelFromXp(xp: number): number {
  let level = 1;
  while (xp >= xpToReachLevel(level + 1) && level < MAX_PLAYER_LEVEL) level += 1;
  return level;
}

export function xpProgress(xp: number) {
  const level = levelFromXp(xp);
  const floor = xpToReachLevel(level);
  const ceiling = xpToReachLevel(level + 1);
  const inLevel = xp - floor;
  const needed = ceiling - floor;
  return {
    level,
    inLevel,
    needed,
    toNext: Math.max(0, ceiling - xp),
    pct: Math.min(100, Math.round((inLevel / needed) * 100))
  };
}

export function hasItemAccess(
  profile: { owned: string[]; level: number },
  item: StoreItem
): boolean {
  if (item.default || item.priceChips === 0 && !item.unlockLevel) return true;
  if (item.unlockLevel && profile.level >= item.unlockLevel) return true;
  return profile.owned.includes(item.id);
}

export function avatarImage(avatarId: string): string {
  const key = avatarId.replace(/^avatar_/, '');
  return `/avatars/${key}.jpg`;
}
